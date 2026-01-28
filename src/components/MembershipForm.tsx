
import React, { useState, useEffect } from 'react';
import { Camera, FileUp, Trash2, CheckCircle } from 'lucide-react';
import SignaturePad from './SignaturePad';
import { saveRegistration } from '../services/storageService';
import type { RegistrationData } from '../types';

interface MembershipFormProps {
    initialData?: RegistrationData;
    onSuccess?: () => void;
    currentAdmin?: string | null;
}

const MembershipForm: React.FC<MembershipFormProps> = ({ initialData, onSuccess, currentAdmin }) => {
    const [formData, setFormData] = useState<Partial<RegistrationData>>({
        fullName: '',
        phoneNumber: '',
        address: '',
        restorationFees: 'not_done',
        feeAmount: '50',
        dob: '',
        age: 0,
        partyRoll: '',
        parentName: '',
        shapathPatraId: '',
        aadharNumber: '',
        role: 'member',
        email: '',
        isEmailVerified: false,
        documentPhotos: [],
    });

    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [signature, setSignature] = useState<string | null>(null);
    const [docPreviews, setDocPreviews] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [verificationCode, setVerificationCode] = useState('');
    const [inputCode, setInputCode] = useState('');
    const [showVerification, setShowVerification] = useState(false);

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
            if (initialData.photo) setPhotoPreview(initialData.photo);
            if (initialData.signature) setSignature(initialData.signature);
            if (initialData.documentPhotos) setDocPreviews(initialData.documentPhotos);
        }
    }, [initialData]);

    useEffect(() => {
        if (formData.dob) {
            const birthDate = new Date(formData.dob);
            const today = new Date();
            let age = today.getFullYear() - birthDate.getFullYear();
            const m = today.getMonth() - birthDate.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }
            setFormData(prev => ({ ...prev, age }));
        }
    }, [formData.dob]);

    useEffect(() => {
        if (formData.role) {
            if (formData.role === 'adhyaksh') {
                setFormData(prev => ({ ...prev, feeAmount: '100' }));
            } else {
                setFormData(prev => ({ ...prev, feeAmount: '50' }));
            }
        }
    }, [formData.role]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                setPhotoPreview(result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleDocChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files) {
            Array.from(files).forEach(file => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    const result = reader.result as string;
                    setDocPreviews(prev => [...prev, result]);
                };
                reader.readAsDataURL(file);
            });
        }
    };

    const removeDoc = (index: number) => {
        setDocPreviews(prev => prev.filter((_, i) => i !== index));
    };

    const sendVerification = () => {
        if (!formData.email || !formData.email.includes('@')) {
            alert('Please enter a valid email first.');
            return;
        }
        // Simulate sending code
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        setVerificationCode(code);
        setShowVerification(true);
        alert(`Verification Code sent to ${formData.email}: ${code}`); // In real app, this goes to backend
    };

    const verifyCode = () => {
        if (inputCode === verificationCode) {
            setFormData(prev => ({ ...prev, isEmailVerified: true }));
            setShowVerification(false);
            alert('Email Verified Successfully!');
        } else {
            alert('Invalid Code');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setStatusMessage(null);

        if (!formData.fullName || !formData.phoneNumber) {
            setStatusMessage({ type: 'error', text: 'Please fill in required fields.' });
            setIsSubmitting(false);
            return;
        }

        /* 
        // Strict requirement: Must verify email? Or optional?
        if (!formData.isEmailVerified) {
             setStatusMessage({ type: 'error', text: 'Please verify email before submitting.' });
            setIsSubmitting(false);
            return;
        }
        */

        const payload: RegistrationData = {
            ...formData as RegistrationData,
            photo: photoPreview,
            documentPhotos: docPreviews,
            signature: signature,
            timestamp: initialData?.timestamp || new Date().toISOString(),
            addedByAdmin: currentAdmin || undefined
        };

        try {
            const result = await saveRegistration(payload);
            setStatusMessage({ type: 'success', text: result.message });
            if (onSuccess) {
                setTimeout(onSuccess, 1500);
            } else if (!initialData) {
                setFormData({
                    fullName: '', phoneNumber: '', address: '', restorationFees: 'not_done', feeAmount: '50',
                    dob: '', age: 0, partyRoll: '', parentName: '', shapathPatraId: '', aadharNumber: '', role: 'member',
                    email: '', isEmailVerified: false, documentPhotos: []
                });
                setPhotoPreview(null);
                setDocPreviews([]);
                setSignature(null);
            }
        } catch (error) {
            setStatusMessage({ type: 'error', text: 'Failed to save. Try again.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="card">
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginBottom: '1.5rem' }}>
                <h2 style={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '1.25rem' }}>
                    {initialData ? 'Update Membership' : 'Membership Form'}
                </h2>
                {currentAdmin && (
                    <span style={{ fontSize: '0.7rem', padding: '4px 8px', background: '#000', color: '#fff', borderRadius: '4px' }}>
                        ADMIN MODE
                    </span>
                )}
            </div>

            {statusMessage && (
                <div style={{
                    padding: '1rem',
                    borderRadius: 'var(--radius)',
                    backgroundColor: statusMessage.type === 'success' ? '#f0fdf4' : '#fef2f2',
                    color: 'black',
                    border: statusMessage.type === 'success' ? '1px solid #bbf7d0' : '1px solid #fecaca',
                    marginBottom: '1rem',
                    textAlign: 'center',
                    fontWeight: 500
                }}>
                    {statusMessage.text}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label className="label">Full Name</label>
                    <input className="input" name="fullName" value={formData.fullName} onChange={handleChange} required />
                </div>

                <div className="form-group">
                    <label className="label">Phone Number</label>
                    <input className="input" name="phoneNumber" type="tel" value={formData.phoneNumber} onChange={handleChange} required />
                </div>

                <div className="form-group">
                    <label className="label">Email Address</label>
                    <div className="flex gap-2">
                        <input className="input" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="example@email.com" />
                        {!formData.isEmailVerified ? (
                            <button type="button" className="btn" onClick={sendVerification} style={{ width: 'auto', padding: '0 1rem', fontSize: '0.8rem' }}>
                                Verify
                            </button>
                        ) : (
                            <button type="button" className="btn" disabled style={{ width: 'auto', padding: '0 1rem', background: 'transparent', color: '#000', border: '1px solid #000' }}>
                                <CheckCircle size={16} /> Verified
                            </button>
                        )}
                    </div>
                    {showVerification && (
                        <div style={{ marginTop: '0.5rem', display: 'flex', gap: '8px' }}>
                            <input className="input" placeholder="Enter Code" value={inputCode} onChange={(e) => setInputCode(e.target.value)} />
                            <button type="button" className="btn" onClick={verifyCode} style={{ width: 'auto' }}>Confirm</button>
                        </div>
                    )}
                </div>

                <div className="form-group">
                    <label className="label">Address</label>
                    <textarea className="input" name="address" value={formData.address} onChange={handleChange} rows={3} />
                </div>

                <div className="flex gap-2">
                    <div className="form-group" style={{ flex: 1 }}>
                        <label className="label">Date of Birth</label>
                        <input className="input" name="dob" type="date" value={formData.dob} onChange={handleChange} />
                    </div>
                    <div className="form-group" style={{ width: '80px' }}>
                        <label className="label">Age</label>
                        <input className="input" value={formData.age} readOnly style={{ backgroundColor: '#f4f4f5', color: '#71717a' }} />
                    </div>
                </div>

                <div className="form-group">
                    <label className="label">Parent Name</label>
                    <input className="input" name="parentName" value={formData.parentName} onChange={handleChange} />
                </div>

                <hr style={{ margin: '2rem 0', border: 'none', borderTop: '1px solid var(--border)' }} />

                <div className="form-group">
                    <label className="label">Role</label>
                    <div className="flex gap-2">
                        <label style={{
                            display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '1rem',
                            border: '1px solid var(--border)', borderRadius: 'var(--radius)', flex: 1,
                            backgroundColor: formData.role === 'member' ? 'black' : 'white',
                            color: formData.role === 'member' ? 'white' : 'black',
                            transition: 'all 0.2s'
                        }}>
                            <input type="radio" name="role" value="member" checked={formData.role === 'member'} onChange={handleChange} style={{ display: 'none' }} />
                            Member
                        </label>
                        <label style={{
                            display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '1rem',
                            border: '1px solid var(--border)', borderRadius: 'var(--radius)', flex: 1,
                            backgroundColor: formData.role === 'adhyaksh' ? 'black' : 'white',
                            color: formData.role === 'adhyaksh' ? 'white' : 'black',
                            transition: 'all 0.2s'
                        }}>
                            <input type="radio" name="role" value="adhyaksh" checked={formData.role === 'adhyaksh'} onChange={handleChange} style={{ display: 'none' }} />
                            Leader (Adhyaksh)
                        </label>
                    </div>
                </div>

                <div className="flex gap-2">
                    <div className="form-group" style={{ flex: 1 }}>
                        <label className="label">Restoration Fees</label>
                        <select className="input" name="restorationFees" value={formData.restorationFees} onChange={handleChange}>
                            <option value="not_done">Not Done</option>
                            <option value="done">Done</option>
                        </select>
                    </div>
                    <div className="form-group" style={{ flex: 1 }}>
                        <label className="label">Amount</label>
                        <input className="input" value={formData.feeAmount} readOnly style={{ backgroundColor: '#f4f4f5' }} />
                    </div>
                </div>

                <div className="form-group">
                    <label className="label">Party Roll</label>
                    <input className="input" name="partyRoll" value={formData.partyRoll} onChange={handleChange} />
                </div>

                <div className="form-group">
                    <label className="label">Aadhaar / ID</label>
                    <input className="input" name="aadharNumber" value={formData.aadharNumber} onChange={handleChange} />
                </div>

                <div className="form-group">
                    <label className="label">Shapath Patra ID</label>
                    <input className="input" name="shapathPatraId" value={formData.shapathPatraId} onChange={handleChange} />
                </div>

                <hr style={{ margin: '2rem 0', border: 'none', borderTop: '1px solid var(--border)' }} />

                <div className="form-group">
                    <label className="label">Photo</label>
                    <div className="flex gap-2 items-center">
                        <label className="btn btn-secondary" style={{ width: 'auto', flex: 1 }}>
                            <Camera size={18} style={{ marginRight: 8 }} /> Capture / Upload
                            {/* @ts-ignore */}
                            <input type="file" accept="image/*" capture="user" onChange={handlePhotoChange} style={{ display: 'none' }} />
                        </label>
                        {photoPreview && <img src={photoPreview} alt="Preview" style={{ width: 60, height: 60, borderRadius: 'var(--radius)', objectFit: 'cover', border: '1px solid var(--border)' }} />}
                    </div>
                </div>

                <div className="form-group">
                    <label className="label">Documents</label>
                    <div className="flex gap-2 items-center" style={{ marginBottom: '1rem' }}>
                        <label className="btn btn-secondary" style={{ width: '100%' }}>
                            <FileUp size={18} style={{ marginRight: 8 }} /> Add Documents ({docPreviews.length})
                            <input type="file" accept="image/*,.pdf" multiple onChange={handleDocChange} style={{ display: 'none' }} />
                        </label>
                    </div>
                    {docPreviews.length > 0 && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '0.5rem' }}>
                            {docPreviews.map((doc, idx) => (
                                <div key={idx} style={{ position: 'relative', aspectRatio: '1', borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--border)' }}>
                                    <img src={doc} alt={`Doc ${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    <button type="button" onClick={() => removeDoc(idx)} style={{ position: 'absolute', top: 2, right: 2, background: 'rgba(0,0,0,0.7)', color: 'white', border: 'none', borderRadius: '50%', padding: 4 }}>
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="form-group">
                    <label className="label">Signature</label>
                    <SignaturePad onEnd={setSignature} />
                    {signature && !initialData?.signature && <p className="text-sm text-muted" style={{ marginTop: '0.5rem' }}>Signature captured</p>}
                </div>

                <button type="submit" className="btn" disabled={isSubmitting} style={{ marginTop: '1rem' }}>
                    {isSubmitting ? 'Saving...' : initialData ? 'Update Details' : 'Submit Registration'}
                </button>

            </form>
        </div>
    );
};

export default MembershipForm;
