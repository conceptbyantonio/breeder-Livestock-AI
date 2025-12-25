
import React, { useState, useEffect } from 'react';
import { AppTab, HealthRecord } from '../types';
import { decryptData } from '../services/crypto';

interface DashboardProps {
  setActiveTab: (tab: AppTab) => void;
  sessionPin: string | null;
}

const Dashboard: React.FC<DashboardProps> = ({ setActiveTab, sessionPin }) => {
  const [recentHealth, setRecentHealth] = useState<HealthRecord[]>([]);
  const [farmStats, setFarmStats] = useState({ animals: 0, healthLogs: 0 });
  const [isEncrypted, setIsEncrypted] = useState(false);

  useEffect(() => {
    // Check if encryption is enabled generally
    const hasSecurity = localStorage.getItem('breeder_security_hash');
    setIsEncrypted(!!hasSecurity);

    const loadStats = async () => {
      const saved = localStorage.getItem('breeder_health_records');
      if (saved) {
        try {
          let parsed: HealthRecord[] = [];
          if (sessionPin) {
            try {
               parsed = await decryptData(saved, sessionPin);
            } catch (e) {
               // Fallback if not encrypted or error
               try { parsed = JSON.parse(saved); } catch (err) {}
            }
          } else {
             try { parsed = JSON.parse(saved); } catch (err) {}
          }
          
          if (Array.isArray(parsed)) {
            setRecentHealth(parsed.slice(0, 4));
            const uniqueAnimals = new Set(parsed.map(r => r.animalId)).size;
            setFarmStats({ animals: uniqueAnimals, healthLogs: parsed.length });
          }
        } catch (e) {
          console.error(e);
        }
      }
    };
    loadStats();
  }, [sessionPin]);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Cinematic Hero Section */}
      <div className="relative rounded-[3rem] p-8 md:p-16 text-white overflow-hidden shadow-2xl min-h-[450px] flex items-center group">
        <video 
          autoPlay 
          muted 
          loop 
          playsInline 
          className="absolute inset-0 w-full h-full object-cover z-0 brightness-[0.35] group-hover:scale-105 transition-transform duration-[10s]"
        >
          <source src="https://cdn.pixabay.com/video/2021/07/28/83038-583162060_large.mp4" type="video/mp4" />
          <div className="absolute inset-0 bg-olive-900"></div>
        </video>
        
        <div className="absolute inset-0 bg-gradient-to-tr from-olive-950/80 via-olive-900/40 to-transparent z-0"></div>

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-olive-500/20 border border-olive-400/30 backdrop-blur-md text-olive-300 text-[10px] font-bold uppercase tracking-widest mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-olive-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-olive-500"></span>
            </span>
            Precision Agriculture AI
          </div>
          <h2 className="text-5xl md:text-7xl font-black mb-6 leading-[1.1] tracking-tight">
            The Future of <br/><span className="text-olive-400">Breeding</span> is Here.
          </h2>
          <p className="text-olive-50/80 mb-10 leading-relaxed text-xl max-w-lg font-medium">
            Optimize your herd genetics, track vital health metrics, and identify breeds with the world's most advanced livestock AI.
          </p>
          <div className="flex flex-wrap gap-4">
            <button 
              onClick={() => setActiveTab(AppTab.SCANNER)}
              className="bg-olive-500 hover:bg-olive-400 text-white px-10 py-5 rounded-[1.5rem] font-bold transition-all shadow-xl flex items-center gap-3 transform hover:-translate-y-1 active:scale-95"
            >
              Analyze Specimen
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </button>
            <button 
              onClick={() => setActiveTab(AppTab.BREEDING_LAB)}
              className="glass-morphism hover:bg-white/20 text-white border border-white/20 px-10 py-5 rounded-[1.5rem] font-bold transition-all transform hover:-translate-y-1 active:scale-95"
            >
              Open Breeding Lab
            </button>
          </div>
        </div>
      </div>

      {/* Farm Metrics & Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 grid grid-cols-2 gap-4">
          <StatCard label="Registered Herd" value={farmStats.animals.toString()} sub="Unique Animals" icon="🐄" />
          <StatCard label="Health Logs" value={farmStats.healthLogs.toString()} sub="Total Records" icon="💉" />
          
          <div className="col-span-2 bg-white p-6 rounded-[2rem] border border-stone-100 shadow-sm flex flex-col md:flex-row items-center gap-6">
            <div className="w-full md:w-1/3 text-center md:text-left cursor-pointer hover:opacity-75 transition-opacity" onClick={() => setActiveTab(AppTab.SECURITY)}>
              <h3 className="text-sm font-black text-stone-400 uppercase tracking-widest mb-1">Vault Status</h3>
              <div className="flex items-center justify-center md:justify-start gap-2">
                <span className={`w-3 h-3 rounded-full ${isEncrypted ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`}></span>
                <p className={`text-xl font-bold ${isEncrypted ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {isEncrypted ? 'Encrypted' : 'Standard'}
                </p>
              </div>
            </div>
            <div className="flex-1 w-full bg-stone-50 rounded-2xl p-4 flex justify-around">
               <ActionButton icon="🧬" label="Genetic Sim" onClick={() => setActiveTab(AppTab.BREEDING_LAB)} />
               <ActionButton icon="🐣" label="Neonatal" onClick={() => setActiveTab(AppTab.NEWBORN_CARE)} />
               <ActionButton icon="🔍" label="Wiki Search" onClick={() => setActiveTab(AppTab.WIKI)} />
               <ActionButton icon="🏥" label="Find Vet" onClick={() => setActiveTab(AppTab.VET_FINDER)} />
            </div>
          </div>
        </div>

        <div className="bg-stone-900 rounded-[2rem] p-6 text-white shadow-xl relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 opacity-10 -mr-4 -mt-4">
            <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
          </div>
          <div>
            <h3 className="text-olive-400 text-xs font-black uppercase tracking-[0.2em] mb-4">Upcoming Schedule</h3>
            <div className="space-y-4">
              <ScheduleItem time="Next 48h" task="Deworming Flock A" type="Health" />
              <ScheduleItem time="This Week" task="Check Cattle Hybridity" type="Lab" />
            </div>
          </div>
          <button 
            onClick={() => setActiveTab(AppTab.HEALTH_RECORDS)}
            className="mt-6 w-full py-3 bg-olive-700 hover:bg-olive-600 rounded-xl text-sm font-bold transition-all"
          >
            Manage Records
          </button>
        </div>
      </div>

      {/* Main Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Health Logs (8 columns) */}
        <div className="lg:col-span-8 space-y-4">
          <h3 className="text-xl font-bold text-stone-800 px-2 flex justify-between items-center">
            Recent Health Logs
            <button onClick={() => setActiveTab(AppTab.HEALTH_RECORDS)} className="text-xs text-olive-600 font-bold hover:underline">View History</button>
          </h3>
          <div className="bg-white p-6 rounded-[2.5rem] border border-stone-100 shadow-sm min-h-[300px]">
            {recentHealth.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-10">
                <div className="w-20 h-20 bg-stone-50 rounded-full flex items-center justify-center text-4xl mb-4">🏥</div>
                <p className="text-stone-400 font-medium">Your animal health diary is empty.</p>
                <button 
                  onClick={() => setActiveTab(AppTab.HEALTH_RECORDS)}
                  className="mt-4 text-xs font-bold text-olive-600 bg-olive-50 px-4 py-2 rounded-xl border border-olive-100 hover:bg-olive-100 transition-colors"
                >
                  Create First Record
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {recentHealth.map(record => (
                  <div key={record.id} className="group p-4 bg-stone-50 rounded-2xl border border-stone-200/50 hover:bg-white hover:shadow-md transition-all cursor-pointer">
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${record.type === 'Ailment' ? 'bg-rose-100 text-rose-600' : 'bg-olive-100 text-olive-600'}`}>
                        {record.type === 'Vaccination' ? '💉' : record.type === 'Ailment' ? '🩹' : '📋'}
                      </div>
                      <h4 className="font-bold text-stone-800 truncate">{record.animalId}</h4>
                      <span className="text-[9px] font-black text-stone-400 uppercase ml-auto">{new Date(record.date).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs text-stone-500 line-clamp-1">{record.details}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Categories Spotlight (4 columns) */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="text-xl font-bold text-stone-800 px-2">Knowledge Base</h3>
          <div className="space-y-3">
             <SpotlightCard title="Cattle" icon="🐄" count="45+ breeds" onClick={() => setActiveTab(AppTab.WIKI)} />
             <SpotlightCard title="Goats" icon="🐐" count="32+ breeds" onClick={() => setActiveTab(AppTab.WIKI)} />
             <SpotlightCard title="Sheep" icon="🐑" count="40+ breeds" onClick={() => setActiveTab(AppTab.WIKI)} />
             <SpotlightCard title="Poultry" icon="🐥" count="70+ breeds" onClick={() => setActiveTab(AppTab.WIKI)} />
             <button 
              onClick={() => setActiveTab(AppTab.WIKI)}
              className="w-full py-4 text-sm font-bold text-stone-500 hover:text-olive-700 transition-colors border-2 border-dashed border-stone-200 rounded-2xl hover:border-olive-300 hover:bg-olive-50"
             >
               Explore All Categories
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: string; sub: string; icon: string }> = ({ label, value, sub, icon }) => (
  <div className="bg-white p-6 rounded-[2rem] border border-stone-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
    <div className="flex justify-between items-start">
      <div className="text-3xl">{icon}</div>
      <div className="text-[10px] font-black text-stone-400 uppercase tracking-widest">{label}</div>
    </div>
    <div className="mt-4">
      <div className="text-3xl font-black text-stone-800">{value}</div>
      <div className="text-xs text-stone-400 font-medium">{sub}</div>
    </div>
  </div>
);

const ActionButton: React.FC<{ icon: string; label: string; onClick: () => void }> = ({ icon, label, onClick }) => (
  <button onClick={onClick} className="flex flex-col items-center gap-1 group">
    <div className="w-10 h-10 rounded-xl bg-white border border-stone-200 flex items-center justify-center text-lg group-hover:bg-olive-50 group-hover:border-olive-200 transition-all shadow-sm">
      {icon}
    </div>
    <span className="text-[9px] font-bold text-stone-500 uppercase">{label}</span>
  </button>
);

const SpotlightCard: React.FC<{ title: string; icon: string; count: string; onClick: () => void }> = ({ title, icon, count, onClick }) => (
  <div 
    onClick={onClick}
    className="bg-white p-4 rounded-2xl border border-stone-100 shadow-sm flex items-center gap-4 cursor-pointer hover:border-olive-200 hover:shadow-md transition-all group"
  >
    <div className="text-2xl group-hover:scale-110 transition-transform">{icon}</div>
    <div className="flex-1">
      <h4 className="text-sm font-bold text-stone-800">{title}</h4>
      <p className="text-[10px] text-stone-400 font-bold uppercase">{count}</p>
    </div>
    <svg className="w-4 h-4 text-stone-300 group-hover:text-olive-500 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
  </div>
);

const ScheduleItem: React.FC<{ time: string; task: string; type: string }> = ({ time, task, type }) => (
  <div className="flex items-center gap-3">
    <div className={`w-1 h-8 rounded-full ${type === 'Health' ? 'bg-olive-500' : 'bg-amber-500'}`} />
    <div>
      <p className="text-[9px] text-stone-400 uppercase font-black">{time}</p>
      <p className="text-xs font-bold text-white line-clamp-1">{task}</p>
    </div>
  </div>
);

export default Dashboard;
