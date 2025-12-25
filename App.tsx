
import React, { useState, useEffect } from 'react';
import { AppTab } from './types';
import Scanner from './components/Scanner';
import BreedingLab from './components/BreedingLab';
import BreedWiki from './components/BreedWiki';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import VetFinder from './components/VetFinder';
import NewbornCare from './components/NewbornCare';
import HealthTracker from './components/HealthTracker';
import LockScreen from './components/LockScreen';
import SecuritySettings from './components/SecuritySettings';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.DASHBOARD);
  const [isLocked, setIsLocked] = useState(true);
  const [sessionPin, setSessionPin] = useState<string | null>(null);

  useEffect(() => {
    // Check if security is enabled on mount
    const hasSecurity = localStorage.getItem('breeder_security_hash');
    if (!hasSecurity) {
      setIsLocked(false);
    }
    
    const handleNavigation = (e: any) => {
      if (e.detail) {
        setActiveTab(e.detail as AppTab);
      }
    };
    window.addEventListener('navigate', handleNavigation);
    return () => window.removeEventListener('navigate', handleNavigation);
  }, []);

  const handleUnlock = (pin: string) => {
    setSessionPin(pin);
    setIsLocked(false);
  };

  const handlePinChange = (newPin: string | null) => {
    setSessionPin(newPin);
  };

  const renderContent = () => {
    switch (activeTab) {
      case AppTab.SCANNER:
        return <Scanner />;
      case AppTab.BREEDING_LAB:
        return <BreedingLab />;
      case AppTab.WIKI:
        return <BreedWiki />;
      case AppTab.VET_FINDER:
        return <VetFinder />;
      case AppTab.NEWBORN_CARE:
        return <NewbornCare />;
      case AppTab.HEALTH_RECORDS:
        return <HealthTracker sessionPin={sessionPin} />;
      case AppTab.SECURITY:
        return <SecuritySettings currentPin={sessionPin} onPinChange={handlePinChange} />;
      case AppTab.DASHBOARD:
      default:
        return <Dashboard setActiveTab={setActiveTab} sessionPin={sessionPin} />;
    }
  };

  if (isLocked) {
    return <LockScreen onUnlock={handleUnlock} />;
  }

  return (
    <div className="min-h-screen pb-24 md:pb-0 md:pt-16 bg-stone-50 flex flex-col">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="max-w-4xl mx-auto p-4 md:p-8 flex-grow w-full">
        {renderContent()}
      </main>

      <footer className="py-8 text-center text-stone-400 text-xs print:hidden">
        <p className="font-bold">© 2024 Breeder AI. Precision Livestock Intelligence.</p>
        <p className="mt-1">Powered by Google Gemini Models</p>
      </footer>

      {/* Mobile Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-stone-200 grid grid-cols-5 p-2 md:hidden z-50 print:hidden">
        <NavButton active={activeTab === AppTab.DASHBOARD} onClick={() => setActiveTab(AppTab.DASHBOARD)} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>} label="Home" />
        <NavButton active={activeTab === AppTab.SCANNER} onClick={() => setActiveTab(AppTab.SCANNER)} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>} label="Scan" />
        <NavButton active={activeTab === AppTab.NEWBORN_CARE} onClick={() => setActiveTab(AppTab.NEWBORN_CARE)} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>} label="Nursery" />
        <NavButton active={activeTab === AppTab.HEALTH_RECORDS} onClick={() => setActiveTab(AppTab.HEALTH_RECORDS)} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>} label="Health" />
        <NavButton active={activeTab === AppTab.VET_FINDER} onClick={() => setActiveTab(AppTab.VET_FINDER)} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>} label="Vets" />
      </nav>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center transition-colors ${active ? 'text-olive-600' : 'text-stone-400'}`}
  >
    {icon}
    <span className="text-[9px] mt-1 font-bold">{label}</span>
  </button>
);

export default App;
