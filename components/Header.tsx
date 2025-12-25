
import React from 'react';
import { AppTab } from '../types';

interface HeaderProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
}

const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  return (
    <header className="hidden md:block fixed top-0 left-0 right-0 bg-white shadow-sm z-50 print:hidden">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab(AppTab.DASHBOARD)}>
          <div className="w-8 h-8 bg-olive-700 rounded-lg flex items-center justify-center text-white">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
          </div>
          <span className="font-bold text-xl text-olive-900">Breeder</span>
        </div>
        <nav className="flex gap-2">
          <TabButton 
            active={activeTab === AppTab.DASHBOARD} 
            onClick={() => setActiveTab(AppTab.DASHBOARD)}
            label="Dashboard"
          />
          <TabButton 
            active={activeTab === AppTab.SCANNER} 
            onClick={() => setActiveTab(AppTab.SCANNER)}
            label="Scanner"
          />
          <TabButton 
            active={activeTab === AppTab.NEWBORN_CARE} 
            onClick={() => setActiveTab(AppTab.NEWBORN_CARE)}
            label="Nursery"
          />
          <TabButton 
            active={activeTab === AppTab.HEALTH_RECORDS} 
            onClick={() => setActiveTab(AppTab.HEALTH_RECORDS)}
            label="Health Logs"
          />
          <TabButton 
            active={activeTab === AppTab.BREEDING_LAB} 
            onClick={() => setActiveTab(AppTab.BREEDING_LAB)}
            label="Lab"
          />
          <TabButton 
            active={activeTab === AppTab.WIKI} 
            onClick={() => setActiveTab(AppTab.WIKI)}
            label="Wiki"
          />
          <TabButton 
            active={activeTab === AppTab.VET_FINDER} 
            onClick={() => setActiveTab(AppTab.VET_FINDER)}
            label="Vets"
          />
          <button 
            onClick={() => setActiveTab(AppTab.SECURITY)}
            className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all ml-2 ${activeTab === AppTab.SECURITY ? 'bg-olive-100 text-olive-700' : 'text-stone-400 hover:bg-stone-50'}`}
            title="Security Settings"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
          </button>
        </nav>
      </div>
    </header>
  );
};

const TabButton: React.FC<{ active: boolean; onClick: () => void; label: string }> = ({ active, onClick, label }) => (
  <button 
    onClick={onClick}
    className={`px-3 py-1.5 rounded-lg transition-all text-xs font-bold uppercase tracking-wider ${active ? 'text-olive-700 bg-olive-50 border border-olive-100' : 'text-stone-500 hover:text-olive-600 hover:bg-stone-50'}`}
  >
    {label}
  </button>
);

export default Header;
