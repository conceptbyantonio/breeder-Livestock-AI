
import React, { useState } from 'react';
import { getNewbornCareAdvice } from '../services/gemini';
import { NewbornCareData } from '../types';

const NewbornCare: React.FC = () => {
  const [selectedSpecies, setSelectedSpecies] = useState('');
  const [loading, setLoading] = useState(false);
  const [careData, setCareData] = useState<NewbornCareData | null>(null);

  const commonSpecies = [
    { id: 'calf', label: 'Calves (Cows)', icon: '🐄' },
    { id: 'kid', label: 'Kids (Goats)', icon: '🐐' },
    { id: 'lamb', label: 'Lambs (Sheep)', icon: '🐑' },
    { id: 'piglet', label: 'Piglets (Pigs)', icon: '🐖' },
    { id: 'chick', label: 'Chicks (Poultry)', icon: '🐣' },
    { id: 'foal', label: 'Foals (Horses)', icon: '🐎' },
    { id: 'puppy', label: 'Puppies (Working Dogs)', icon: '🐕' }
  ];

  const fetchAdvice = async (speciesId: string) => {
    setLoading(true);
    setSelectedSpecies(speciesId);
    try {
      const data = await getNewbornCareAdvice(speciesId);
      setCareData(data);
    } catch (error) {
      console.error(error);
      alert("Failed to load care guide.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-olive-900">Newborn Nursery</h1>
        <p className="text-stone-600">Essential neonatal care guides to ensure a healthy start for your farm's newest members.</p>
      </div>

      <div className="flex flex-wrap justify-center gap-4">
        {commonSpecies.map((s) => (
          <button
            key={s.id}
            onClick={() => fetchAdvice(s.label)}
            className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-bold transition-all shadow-sm border ${
              selectedSpecies === s.label 
                ? 'bg-olive-700 text-white border-olive-700 scale-105' 
                : 'bg-white text-stone-700 border-stone-100 hover:border-olive-200'
            }`}
          >
            <span className="text-xl">{s.icon}</span>
            {s.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 border-4 border-olive-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-olive-700 font-medium italic">Consulting neonatal specialists...</p>
        </div>
      ) : careData ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <section className="bg-white p-8 rounded-[2rem] shadow-sm border border-stone-100">
              <h3 className="text-lg font-bold text-olive-800 mb-6 flex items-center gap-2">
                <span className="w-8 h-8 bg-olive-100 rounded-lg flex items-center justify-center">🍼</span>
                Immediate Post-Birth Actions
              </h3>
              <ul className="space-y-4">
                {careData.immediateActions.map((action, i) => (
                  <li key={i} className="flex gap-4 items-start">
                    <span className="w-6 h-6 rounded-full bg-olive-50 text-olive-600 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-stone-700 text-sm leading-relaxed">{action}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-amber-50 p-8 rounded-[2rem] border border-amber-100">
              <h3 className="text-lg font-bold text-amber-800 mb-4 flex items-center gap-2">
                <span className="text-xl">⚠️</span> Health Watchlist
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {careData.healthWatch.map((item, i) => (
                  <div key={i} className="bg-white/60 p-3 rounded-xl border border-amber-200 text-xs text-amber-900 font-medium">
                    {item}
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[10px] text-amber-700 uppercase font-bold tracking-wider">
                Contact a vet if any signs persist.
              </p>
            </section>
          </div>

          <div className="space-y-6">
            <section className="bg-blue-50 p-8 rounded-[2rem] border border-blue-100">
              <h3 className="text-lg font-bold text-blue-800 mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">🌡️</span>
                Environment & Housing
              </h3>
              <p className="text-stone-700 text-sm leading-relaxed">
                {careData.housingRequirements}
              </p>
            </section>

            <section className="bg-olive-50 p-8 rounded-[2rem] border border-olive-100">
              <h3 className="text-lg font-bold text-olive-800 mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">🌾</span>
                Feeding Schedule (Week 1)
              </h3>
              <p className="text-stone-700 text-sm leading-relaxed">
                {careData.feedingSchedule}
              </p>
            </section>

            <div className="bg-stone-900 text-white p-8 rounded-[2rem] shadow-xl relative overflow-hidden">
               <div className="absolute top-0 right-0 opacity-10">
                 <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
               </div>
               <h4 className="text-olive-400 font-bold uppercase text-[10px] tracking-[0.2em] mb-2">Genie's Pro-Tip</h4>
               <p className="text-stone-200 text-sm leading-relaxed italic">
                 "{careData.proTips}"
               </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border-2 border-dashed border-stone-200 p-20 rounded-[3rem] text-center">
          <div className="text-6xl mb-6">🐣</div>
          <h3 className="text-xl font-bold text-stone-400">Select a species to view the care guide</h3>
          <p className="text-stone-400 mt-2">Comprehensive neonatal roadmaps for better survival rates.</p>
        </div>
      )}
    </div>
  );
};

export default NewbornCare;
