import React, { useEffect, useState } from 'react';
import type { RegistrationData } from '../types';
import { syncUnsyncedData, deleteRegistration } from '../services/storageService';
import { Search, UserCheck, ChevronDown, ChevronUp, Lock, Edit, LogOut, CloudUpload, RefreshCw, Trash2 } from 'lucide-react';

interface DashboardProps {
    onEdit: (data: RegistrationData) => void;
    onAdminLogin: (email: string) => void;
    onAdminLogout: () => void;
    currentAdmin: string | null;
}

const Dashboard: React.FC<DashboardProps> = ({ onEdit, onAdminLogin, onAdminLogout, currentAdmin }) => {
    const [registrations, setRegistrations] = useState<RegistrationData[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [pin, setPin] = useState('');
    const [adminEmail, setAdminEmail] = useState('');
    const [showLogin, setShowLogin] = useState(!currentAdmin);
    const [isSyncing, setIsSyncing] = useState(false);

    const ADMIN_PIN = '2245'; // Updated PIN

    useEffect(() => {
        const loadData = () => {
            const data = JSON.parse(localStorage.getItem('enkjs_registrations') || '[]');
            setRegistrations(data.reverse());
        };
        loadData();
        // Refresh data every 5 seconds to catch new saves
        const interval = setInterval(loadData, 5000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (currentAdmin) setShowLogin(false);
        else setShowLogin(true);
    }, [currentAdmin]);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (pin === ADMIN_PIN && adminEmail.includes('@')) {
            onAdminLogin(adminEmail);
        } else {
            alert('Invalid PIN or Email');
        }
    };

    const handleLogout = () => {
        onAdminLogout();
    };

    const handleSync = async () => {
        if (isSyncing) return;
        setIsSyncing(true);
        try {
            const result = await syncUnsyncedData();
            if (result.total === 0) {
                alert('All data is already synced!');
            } else {
                alert(`Sync Complete! Successfully uploaded ${result.success} of ${result.total} unsynced records.`);
                // Force reload
                const data = JSON.parse(localStorage.getItem('enkjs_registrations') || '[]');
                setRegistrations(data.reverse());
            }
        } catch (error) {
            alert('Error during sync.');
        } finally {
            setIsSyncing(false);
        }
    };

    const filtered = registrations.filter(r =>
        r.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.phoneNumber.includes(searchTerm) ||
        r.partyRoll.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const toggleExpand = (timestamp: string) => {
        setExpandedId(expandedId === timestamp ? null : timestamp);
    };

    if (showLogin) {
        return (
            <div className="card" style={{ maxWidth: '400px', margin: '2rem auto', textAlign: 'center' }}>
                <Lock size={48} style={{ marginBottom: '1rem', color: 'var(--text-muted)' }} />
                <h3 style={{ marginBottom: '1rem' }}>Admin Access Required</h3>
                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <input
                        type="email"
                        className="input"
                        placeholder="Admin Email"
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        required
                    />
                    <input
                        type="password"
                        className="input"
                        placeholder="Enter PIN"
                        value={pin}
                        onChange={(e) => setPin(e.target.value)}
                        style={{ textAlign: 'center', letterSpacing: '0.5em' }}
                        maxLength={4}
                    />
                    <button type="submit" className="btn">Unlock Dashboard</button>
                    <p className="text-sm text-muted">PIN: 2245</p>
                </form>
            </div>
        );
    }

    return (
        <div className="card" style={{ padding: '0', overflow: 'hidden', border: 'none', background: 'transparent', boxShadow: 'none' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div className="text-sm text-muted">
                    Logged in as: <strong>{currentAdmin}</strong>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button onClick={handleSync} className="btn-secondary" disabled={isSyncing} style={{ width: 'auto', padding: '0.5rem 1rem', fontSize: '0.8rem', display: 'flex', gap: '6px' }}>
                        {isSyncing ? <RefreshCw className="animate-spin" size={14} /> : <CloudUpload size={14} />}
                        {isSyncing ? 'Syncing...' : 'Sync to Sheet'}
                    </button>
                    <button onClick={handleLogout} className="btn-secondary" style={{ width: 'auto', padding: '0.5rem 1rem', fontSize: '0.8rem', display: 'flex', gap: '6px' }}>
                        <LogOut size={14} /> Logout
                    </button>
                </div>
            </div>

            <div style={{ marginBottom: '2rem' }}>
                <div className="form-group">
                    <div style={{ position: 'relative' }}>
                        <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-primary)' }} />
                        <input
                            className="input"
                            placeholder="SEARCH RECORDS..."
                            style={{ paddingLeft: '3rem', textTransform: 'uppercase' }}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {filtered.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '3rem', border: '1px dashed var(--border)', borderRadius: 'var(--radius)' }}>
                        <p className="text-muted">NO RECORDS FOUND</p>
                    </div>
                )}

                {filtered.map((reg, index) => (
                    <div key={index} style={{
                        background: 'var(--surface)',
                        padding: '1.5rem',
                        borderRadius: 'var(--radius)',
                        border: '1px solid var(--border)',
                    }}>
                        <div
                            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                            onClick={() => toggleExpand(reg.timestamp)}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    background: reg.photo ? `url(${reg.photo}) center/cover` : '#000',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'white'
                                }}>
                                    {!reg.photo && <UserCheck size={18} />}
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1rem', lineHeight: 1 }}>{reg.fullName} {reg.syncedToCloud && <span style={{ fontSize: '0.8rem' }}>☁️</span>}</h3>
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                        <span className="text-sm text-muted">{reg.phoneNumber}</span>
                                        {reg.addedByAdmin && <span className="text-sm" style={{ fontSize: '0.7rem', padding: '2px 6px', background: '#f4f4f5', borderRadius: '4px' }}>By: {reg.addedByAdmin}</span>}
                                    </div>
                                </div>
                            </div>
                            {expandedId === reg.timestamp ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </div>

                        {expandedId === reg.timestamp && (
                            <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
                                    <div><label className="label">Roll Number</label><p>{reg.partyRoll || '-'}</p></div>
                                    <div><label className="label">Age</label><p>{reg.age} Years</p></div>
                                    <div><label className="label">Address</label><p>{reg.address || '-'}</p></div>
                                    <div><label className="label">Fee Status</label><p>{reg.restorationFees === 'done' ? 'PAID' : 'PENDING'} ({reg.feeAmount})</p></div>
                                    <div><label className="label">Role</label><p style={{ textTransform: 'uppercase' }}>{reg.role}</p></div>
                                    <div><label className="label">Email</label><p>{reg.email} {reg.isEmailVerified ? '✅' : '❌'}</p></div>
                                    {reg.documentPhotos && reg.documentPhotos.length > 0 && (
                                        <div><label className="label">Documents</label><p>{reg.documentPhotos.length} Files Attached</p></div>
                                    )}
                                    <div><label className="label">Synced</label><p>{reg.syncedToCloud ? 'YES' : 'NO'}</p></div>
                                </div>

                                <div className="flex gap-2">
                                    <button className="btn" onClick={() => onEdit(reg)} style={{ flex: 1, gap: '8px' }}>
                                        <Edit size={16} /> Edit Details
                                    </button>
                                    {currentAdmin && (
                                        <button className="btn" onClick={async (e) => {
                                            e.stopPropagation();
                                            if (window.confirm(`Are you sure you want to delete ${reg.fullName}? This cannot be undone.`)) {
                                                const success = await deleteRegistration(reg.timestamp);
                                                if (success) {
                                                    alert('Record deleted successfully (Local Storage Only).');
                                                    // Force reload
                                                    const data = JSON.parse(localStorage.getItem('enkjs_registrations') || '[]');
                                                    setRegistrations(data.reverse());
                                                } else {
                                                    alert('Failed to delete.');
                                                }
                                            }
                                        }} style={{ width: 'auto', background: '#dc2626', color: 'white', border: '1px solid #dc2626' }}>
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Dashboard;
