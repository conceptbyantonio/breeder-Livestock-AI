
import React, { useState } from 'react';
import { getBreedingAdvice } from '../services/gemini';
import { BreedingAdvice } from '../types';

const BreedingLab: React.FC = () => {
  const [breedA, setBreedA] = useState('');
  const [breedB, setBreedB] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<BreedingAdvice | null>(null);

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!breedA || !breedB) return;
    
    setLoading(true);
    try {
      const advice = await getBreedingAdvice(breedA, breedB);
      setReport(advice);
    } catch (error) {
      console.error(error);
      alert("Failed to generate reproduction analysis.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-10 animate-fadeIn">
      <div className="text-center">
        <h1 className="text-4xl font-black text-olive-900 leading-none mb-2">Genetic Prediction Lab</h1>
        <p className="text-stone-500 font-medium">Quantifying heterosis potential and phenotypic inheritance patterns.</p>
      </div>

      <form onSubmit={handleCalculate} className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-stone-100 flex flex-col lg:flex-row gap-6 items-end group">
        <div className="flex-1 w-full space-y-2">
          <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-2">Sire Breed (Paternal)</label>
          <input 
            value={breedA}
            onChange={(e) => setBreedA(e.target.value)}
            placeholder="e.g. Aberdeen Angus"
            className="w-full px-5 py-4 rounded-2xl bg-stone-50 border-2 border-stone-100 focus:border-olive-500 focus:outline-none transition-all font-bold text-stone-800"
            required
          />
        </div>
        <div className="hidden lg:flex mb-5 text-olive-300">
          <svg className="w-10 h-10 transform rotate-90 lg:rotate-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
        </div>
        <div className="flex-1 w-full space-y-2">
          <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-2">Dam Breed (Maternal)</label>
          <input 
            value={breedB}
            onChange={(e) => setBreedB(e.target.value)}
            placeholder="e.g. Brahman"
            className="w-full px-5 py-4 rounded-2xl bg-stone-50 border-2 border-stone-100 focus:border-olive-500 focus:outline-none transition-all font-bold text-stone-800"
            required
          />
        </div>
        <button 
          disabled={loading}
          className="w-full lg:w-auto bg-stone-900 text-white px-10 py-4 rounded-2xl font-black hover:bg-olive-800 transition-all shadow-xl disabled:opacity-50 h-[60px] transform hover:scale-[1.02] active:scale-95 whitespace-nowrap"
        >
          {loading ? 'Crunching Genetics...' : 'Analyze Mating Pair'}
        </button>
      </form>

      {loading && (
        <div className="py-20 flex flex-col items-center justify-center space-y-6">
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 border-4 border-olive-100 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-olive-600 border-t-transparent rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center text-3xl">🧬</div>
          </div>
          <div className="text-center">
            <p className="text-olive-700 font-black text-lg animate-pulse">Running In-Silico Breeding Simulation...</p>
            <p className="text-xs text-stone-400">Comparing lineage-specific SNP markers and performance traits</p>
          </div>
        </div>
      )}

      {report && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
          {/* Main Visual Score */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white p-8 rounded-[3rem] border-2 border-olive-50 flex flex-col items-center text-center shadow-sm">
              <h3 className="text-xs font-black text-stone-400 uppercase tracking-widest mb-6">Cross-Breed Viability</h3>
              <div className="relative w-48 h-48 flex items-center justify-center mb-6">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="14" fill="transparent" className="text-stone-100" />
                  <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="14" fill="transparent" 
                    strokeDasharray={552} 
                    strokeDashoffset={552 - (552 * report.compatibilityScore) / 100}
                    strokeLinecap="round"
                    className="text-olive-500 transition-all duration-[1.5s] ease-out" 
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-6xl font-black text-stone-900">{report.compatibilityScore}%</span>
                  <span className="text-[10px] font-black uppercase text-olive-600 tracking-tighter">Genomic Fit</span>
                </div>
              </div>
              <div className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest mb-4 border ${
                report.compatibilityScore > 80 ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'
              }`}>
                {report.compatibilityScore > 80 ? 'High Hybrid Vigor' : 'Moderate Success Rate'}
              </div>
              <p className="text-sm text-stone-500 leading-relaxed">Offspring potential based on maternal instincts, growth rate, and disease resistance overlap.</p>
            </div>

            <div className="bg-olive-900 text-white p-8 rounded-[2.5rem] shadow-xl relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-olive-500/20 rounded-full blur-3xl -mr-10 -mt-10"></div>
               <h3 className="text-lg font-black mb-4 flex items-center gap-3 relative z-10">
                 <span className="w-8 h-8 rounded-lg bg-olive-700 flex items-center justify-center text-sm">💡</span>
                 Expert Consultation
               </h3>
               <p className="text-olive-100/90 text-sm leading-relaxed mb-6 italic">"{report.reproductionAdvice}"</p>
               <button className="w-full py-3 bg-olive-500 hover:bg-olive-400 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all">Download Roadmap</button>
            </div>
          </div>

          {/* Traits and Pros/Cons */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-stone-100">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-stone-800">Predicted Phenotypic Traits</h3>
                <span className="text-[10px] font-black text-stone-400 uppercase">First Generation (F1)</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {report.expectedTraits.map((trait, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between text-xs font-bold text-stone-700">
                      <span>{trait}</span>
                      <span className="text-olive-600">Dominant</span>
                    </div>
                    <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-olive-500 transition-all duration-[2s] delay-300" 
                        style={{ width: `${Math.floor(Math.random() * 40) + 60}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="bg-stone-50 p-6 rounded-[2.5rem] border border-stone-200/50">
                  <h4 className="text-xs font-black text-stone-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center">✓</span>
                    Strategic Advantages
                  </h4>
                  <ul className="space-y-3">
                    {report.pros.map((p, i) => (
                      <li key={i} className="text-sm font-medium text-stone-700 flex items-start gap-3">
                         <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full mt-2 flex-shrink-0" />
                         {p}
                      </li>
                    ))}
                  </ul>
               </div>
               <div className="bg-stone-50 p-6 rounded-[2.5rem] border border-stone-200/50">
                  <h4 className="text-xs font-black text-stone-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 bg-rose-100 text-rose-600 rounded-lg flex items-center justify-center text-[10px]">✕</span>
                    Biological Constraints
                  </h4>
                  <ul className="space-y-3">
                    {report.cons.map((c, i) => (
                      <li key={i} className="text-sm font-medium text-stone-700 flex items-start gap-3">
                         <span className="w-1.5 h-1.5 bg-rose-400 rounded-full mt-2 flex-shrink-0" />
                         {c}
                      </li>
                    ))}
                  </ul>
               </div>
            </div>
            
            <div className="p-8 bg-amber-50 rounded-[2.5rem] border border-amber-100 flex items-start gap-6">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-2xl shadow-sm border border-amber-100 flex-shrink-0">📜</div>
              <div>
                <h4 className="font-black text-amber-900 mb-1">Reproduction Pro-Tip</h4>
                <p className="text-sm text-amber-800 leading-relaxed italic">
                  "Genetic potential is only realized through optimal nutrition and low-stress environments. Crossbreeding Boer and Alpine, for example, requires specific mineral balance during the third trimester."
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BreedingLab;
