
import type { RegistrationData } from '../types';

const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbweN8fl3p5OI0tagRHlL0LyaA3Ht1tYacI9omTGOYzI9Nh2quiL8PdAlsEaexSiOTsLwQ/exec';

export const saveRegistration = async (data: RegistrationData): Promise<{ success: boolean; message: string }> => {
    console.log('Saving data:', data);

    // Simulation of network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Local storage backup (Always store FULL data including images)
    const existing = JSON.parse(localStorage.getItem('enkjs_registrations') || '[]');

    // Check if we are updating an existing record (by timestamp)
    const index = existing.findIndex((r: RegistrationData) => r.timestamp === data.timestamp);
    if (index >= 0) {
        existing[index] = data;
    } else {
        existing.push(data);
    }

    localStorage.setItem('enkjs_registrations', JSON.stringify(existing));

    if (GOOGLE_SCRIPT_URL) {
        try {
            // Create a payload WITHOUT large images for Google Sheets
            const { photo, documentPhotos, signature, syncedToCloud, ...sheetData } = data;

            const payload = {
                ...sheetData,
                hasPhoto: !!photo,
                documentCount: documentPhotos ? documentPhotos.length : 0,
                hasSignature: !!signature
            };

            console.log('Sending Payload to Sheet:', payload);

            await fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            // Mark as synced locally
            data.syncedToCloud = true;
            // Update local storage with synced status
            const updatedIndex = existing.findIndex((r: RegistrationData) => r.timestamp === data.timestamp);
            if (updatedIndex >= 0) {
                existing[updatedIndex] = data;
                localStorage.setItem('enkjs_registrations', JSON.stringify(existing));
            }

        } catch (e) {
            console.error('Failed to send to Google Sheets', e);
            return { success: true, message: 'Saved locally (Sheet update failed - Check Console)' };
        }
    }

    return { success: true, message: 'Registration saved & synced successfully!' };
};

export const syncUnsyncedData = async (): Promise<{ total: number; success: number }> => {
    if (!GOOGLE_SCRIPT_URL) return { total: 0, success: 0 };

    const existing: RegistrationData[] = JSON.parse(localStorage.getItem('enkjs_registrations') || '[]');
    const unsynced = existing.filter(r => !r.syncedToCloud);
    let successCount = 0;

    console.log(`Found ${unsynced.length} unsynced records.`);

    for (const data of unsynced) {
        try {
            const { photo, documentPhotos, signature, syncedToCloud, ...sheetData } = data;
            const payload = {
                ...sheetData,
                hasPhoto: !!photo,
                documentCount: documentPhotos ? documentPhotos.length : 0,
                hasSignature: !!signature
            };

            await fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            // Mark this specific record as synced
            data.syncedToCloud = true;
            successCount++;

            // Add a small delay to avoid rate limiting
            await new Promise(r => setTimeout(r, 500));
        } catch (e) {
            console.error('Sync failed for', data.fullName, e);
        }
    }

    // Save all updates back to local storage
    if (successCount > 0) {
        localStorage.setItem('enkjs_registrations', JSON.stringify(existing));
    }

    return { total: unsynced.length, success: successCount };
};

export const deleteRegistration = async (timestamp: string): Promise<boolean> => {
    try {
        const existing: RegistrationData[] = JSON.parse(localStorage.getItem('enkjs_registrations') || '[]');
        const updated = existing.filter(r => r.timestamp !== timestamp);

        if (existing.length === updated.length) return false;

        localStorage.setItem('enkjs_registrations', JSON.stringify(updated));

        // Note: We cannot easily delete from Google Sheets via a simple POST without a more complex API on the GAS side.
        // For now, this only deletes locally.

        return true;
    } catch (e) {
        console.error('Delete failed', e);
        return false;
    }
};
