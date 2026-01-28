
export interface RegistrationData {
    fullName: string;
    phoneNumber: string;
    address: string;
    restorationFees: 'done' | 'not_done';
    feeAmount: string;
    dob: string;
    age: number;
    partyRoll: string;
    parentName: string;
    photo?: string | null;
    email: string;
    isEmailVerified: boolean;
    addedByAdmin?: string;
    shapathPatraId: string;
    documentPhotos: string[];
    aadharNumber: string;
    signature?: string | null;
    role: 'adhyaksh' | 'member';
    timestamp: string;
    syncedToCloud?: boolean;
}
