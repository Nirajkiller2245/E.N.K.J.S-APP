
import { useState } from 'react'
import MembershipForm from './components/MembershipForm'
import Dashboard from './components/Dashboard'
import ChatBot from './components/ChatBot'
import { LayoutDashboard, UserPlus } from 'lucide-react'
import type { RegistrationData } from './types'

function App() {
  const [activeTab, setActiveTab] = useState<'form' | 'dashboard'>('form');
  const [editData, setEditData] = useState<RegistrationData | undefined>(undefined);
  const [currentAdmin, setCurrentAdmin] = useState<string | null>(null);

  const handleEdit = (data: RegistrationData) => {
    setEditData(data);
    setActiveTab('form');
  };

  const handleFormSuccess = () => {
    setEditData(undefined); // Reset edit mode after successful save
    // Maybe stay on form or go to dashboard? Let's stay on form for new entry or show success
    // Logic in Form component resets form state, so we just clear our App-level edit data
  };

  const handleTabChange = (tab: 'form' | 'dashboard') => {
    if (tab === 'form') {
      setEditData(undefined); // Reset edit mode if manually switching to "New Registration"
    }
    setActiveTab(tab);
  };

  const handleAdminLogin = (email: string) => {
    setCurrentAdmin(email);
  };

  const handleAdminLogout = () => {
    setCurrentAdmin(null);
  };

  return (
    <div style={{ minHeight: '100vh', padding: '1rem', display: 'flex', flexDirection: 'column' }}>
      <div className="container" style={{ flex: 1 }}>
        <header style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>E.N.K.J.S</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Membership Portal</p>
        </header>

        <div className="tabs">
          <div
            className={`tab ${activeTab === 'form' ? 'active' : ''}`}
            onClick={() => handleTabChange('form')}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <UserPlus size={16} /> <span>{editData ? 'EDIT DETAILS' : 'NEW ENTRY'}</span>
            </div>
          </div>
          <div
            className={`tab ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => handleTabChange('dashboard')}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <LayoutDashboard size={16} /> <span>DASHBOARD</span>
            </div>
          </div>
        </div>

        {activeTab === 'form' ? (
          <MembershipForm initialData={editData} onSuccess={handleFormSuccess} currentAdmin={currentAdmin} />
        ) : (
          <Dashboard
            onEdit={handleEdit}
            onAdminLogin={handleAdminLogin}
            onAdminLogout={handleAdminLogout}
            currentAdmin={currentAdmin}
          />
        )}

        <footer style={{ textAlign: 'center', marginTop: 'auto', padding: '2rem 0', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>
          &copy; {new Date().getFullYear()} E.N.K.J.S Organization
        </footer>
      </div>

      <ChatBot />
    </div>
  )
}

export default App
