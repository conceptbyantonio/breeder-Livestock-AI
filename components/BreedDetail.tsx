
import React, { useEffect, useState, useRef } from 'react';
import { BreedInfo } from '../types';
import { getBreedDetails, generateBreedImage } from '../services/gemini';

interface BreedDetailProps {
  breedName: string;
  onBack: () => void;
}

const BreedDetail: React.FC<BreedDetailProps> = ({ breedName, onBack }) => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<BreedInfo | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const shareRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      try {
        const details = await getBreedDetails(breedName);
        setData(details);
        
        if (details) {
          setImageLoading(true);
          const url = await generateBreedImage(details.name, details.species);
          setImageUrl(url);
          setImageLoading(false);
        }
      } catch (error) {
        console.error("Error fetching breed details:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllData();
  }, [breedName]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (shareRef.current && !shareRef.current.contains(event.target as Node)) {
        setShowShareMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleShare = (platform: 'twitter' | 'facebook' | 'copy') => {
    const shareUrl = window.location.href;
    const shareText = `Check out the ${data?.name} breed on Breeder AI!`;

    switch (platform) {
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
        break;
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank');
        break;
      case 'copy':
        navigator.clipboard.writeText(shareUrl).then(() => {
          setCopyFeedback(true);
          setTimeout(() => setCopyFeedback(false), 2000);
        });
        break;
    }
    if (platform !== 'copy') setShowShareMenu(false);
  };

  const handlePrint = () => {
    window.print();
  };

  // Define handleRegenerateImage to call the image generation service again.
  const handleRegenerateImage = async () => {
    if (!data) return;
    setImageLoading(true);
    try {
      const url = await generateBreedImage(data.name, data.species);
      setImageUrl(url);
    } catch (error) {
      console.error("Error regenerating image:", error);
    } finally {
      setImageLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-olive-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-olive-700 font-medium">Gathering detailed breed data for {breedName}...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-20 space-y-4">
        <p className="text-stone-500">Could not find details for this breed.</p>
        <button onClick={onBack} className="text-olive-700 font-bold hover:underline">Go Back</button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn max-w-5xl mx-auto pb-12">
      <div className="flex justify-between items-center mb-4 print:hidden">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-stone-500 hover:text-olive-700 transition-colors font-medium"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Back to Wiki
        </button>

        <div className="flex items-center gap-3">
          <button 
            onClick={handlePrint}
            className="bg-white border border-stone-200 text-stone-600 hover:text-olive-700 hover:border-olive-200 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-sm active:scale-95"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
            Print
          </button>

          <div className="relative" ref={shareRef}>
            <button 
              onClick={() => setShowShareMenu(!showShareMenu)}
              className="bg-white border border-stone-200 text-stone-600 hover:text-olive-700 hover:border-olive-200 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-sm active:scale-95"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
              Share
            </button>

            {showShareMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-stone-100 overflow-hidden z-[60] animate-fadeIn origin-top-right">
                <button 
                  onClick={() => handleShare('twitter')}
                  className="w-full text-left px-4 py-3 text-sm font-bold text-stone-600 hover:bg-olive-50 hover:text-olive-700 transition-colors flex items-center gap-3"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.045 4.126H5.078z"/></svg>
                  Twitter (X)
                </button>
                <button 
                  onClick={() => handleShare('facebook')}
                  className="w-full text-left px-4 py-3 text-sm font-bold text-stone-600 hover:bg-olive-50 hover:text-olive-700 transition-colors flex items-center gap-3"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-3.12c0-2.508 1.044-3.891 3.823-3.891 1.056 0 2.164.189 2.164.189v2.379h-1.22c-1.243 0-1.631.771-1.631 1.562v1.882h2.683l-.429 3.667h-2.254v7.98h-2.91z"/></svg>
                  Facebook
                </button>
                <button 
                  onClick={() => handleShare('copy')}
                  className="w-full text-left px-4 py-3 text-sm font-bold text-stone-600 hover:bg-olive-50 hover:text-olive-700 transition-colors flex items-center gap-3"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                  {copyFeedback ? 'Link Copied!' : 'Copy Link'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-2xl border border-stone-100 print:shadow-none print:border-none">
        <div className="relative min-h-[400px] flex items-end print:min-h-0 print:block">
          {imageLoading ? (
            <div className="absolute inset-0 bg-stone-900 flex flex-col items-center justify-center text-white/50 space-y-3 z-20 print:hidden">
              <div className="w-8 h-8 border-2 border-olive-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs font-bold uppercase tracking-widest">Generating Specimen Photo...</span>
            </div>
          ) : null}
          
          {imageUrl ? (
            <img src={imageUrl} alt={data.name} className="absolute inset-0 w-full h-full object-cover print:relative print:max-h-[300px] print:w-auto print:mx-auto print:mb-6" />
          ) : !imageLoading ? (
            <div className="absolute inset-0 bg-olive-950 flex items-center justify-center text-white/10 print:hidden">
              <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/></svg>
            </div>
          ) : null}
          
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/40 to-transparent z-10 print:hidden" />
          
          <button 
            onClick={handleRegenerateImage}
            disabled={imageLoading}
            className="absolute top-6 right-6 z-30 bg-white/10 backdrop-blur-md border border-white/20 text-white px-4 py-2 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-white/20 transition-all flex items-center gap-2 disabled:opacity-50 print:hidden"
          >
            <svg className={`w-4 h-4 ${imageLoading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            {imageLoading ? 'Regenerating...' : 'Regenerate Photo'}
          </button>
          
          <div className="relative z-10 p-8 md:p-12 w-full print:p-0 print:text-black">
            <span className="inline-block px-3 py-1 bg-olive-500 text-white rounded-full text-xs font-bold uppercase tracking-widest mb-3 shadow-lg print:bg-stone-200 print:text-black print:shadow-none">
              {data.species}
            </span>
            <h1 className="text-4xl md:text-6xl font-black text-white drop-shadow-lg print:text-black print:drop-shadow-none">{data.name}</h1>
            <p className="mt-4 text-stone-100 max-w-3xl text-lg leading-relaxed font-medium drop-shadow-sm print:text-black print:drop-shadow-none">
              {data.description}
            </p>
          </div>
        </div>

        <div className="p-8 md:p-12 grid grid-cols-1 md:grid-cols-3 gap-8 print:p-0 print:block print:mt-8">
          <div className="space-y-6 print:mb-8">
            <h3 className="text-xs font-black text-stone-400 uppercase tracking-widest print:text-black">Breeding Profile</h3>
            <div className="space-y-4">
              <DetailCard label="Origin" value={data.origin} icon="🌍" />
              <DetailCard label="Lifespan" value={data.lifespan} icon="⏳" />
              <DetailCard label="Climate" value={data.climateAdaptability} icon="☀️" />
            </div>

            <div className="bg-stone-50 p-6 rounded-3xl border border-stone-100 shadow-sm print:bg-transparent print:border-none print:shadow-none print:p-0 print:mt-4">
              <h4 className="text-xs font-black text-stone-400 uppercase tracking-widest mb-4 flex items-center gap-2 print:text-black">
                <svg className="w-4 h-4 print:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                Lifespan Timeline
              </h4>
              <LifespanChart lifespanStr={data.lifespan} />
            </div>

            <div className="bg-olive-700 text-white p-6 rounded-3xl shadow-lg relative overflow-hidden group print:bg-stone-100 print:text-black print:shadow-none print:p-4 print:mt-4">
              <div className="absolute top-0 right-0 -mr-4 -mt-4 w-20 h-20 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform print:hidden"></div>
              <h4 className="font-bold mb-2 flex items-center gap-2 relative z-10">
                <svg className="w-5 h-5 print:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                Best Uses
              </h4>
              <ul className="space-y-1 relative z-10">
                {data.bestUses.map((use, i) => (
                  <li key={i} className="text-sm font-medium flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-olive-200 rounded-full print:bg-black" />
                    {use}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100 shadow-inner print:bg-stone-50 print:border-stone-200 print:mt-4">
              <h4 className="text-amber-800 font-bold text-sm uppercase tracking-wider mb-2 flex items-center gap-2 print:text-black">
                <span className="text-xl print:hidden">✨</span> Did You Know?
              </h4>
              <p className="text-amber-900 text-sm italic leading-relaxed print:text-black">
                "{data.funFact}"
              </p>
            </div>
          </div>

          <div className="md:col-span-2 space-y-10 print:space-y-6">
            <section className="bg-blue-50/50 rounded-[2rem] p-8 border border-blue-100 print:bg-transparent print:border-none print:p-0">
              <h3 className="text-xs font-black text-blue-400 uppercase tracking-widest mb-4 flex items-center gap-2 print:text-black">
                <svg className="w-4 h-4 print:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 15.546c-.523 0-1.046.151-1.5.454a2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.701 2.701 0 00-1.5-.454M9 16v2m3-6v6m3-8v8m-9-4h12" /></svg>
                Feeding & Nutrition
              </h3>
              <div className="flex gap-4 items-start">
                <div className="hidden sm:flex w-12 h-12 bg-white rounded-2xl shadow-sm border border-blue-100 flex-shrink-0 items-center justify-center text-xl print:hidden">🌾</div>
                <div className="space-y-3">
                  <p className="text-stone-700 leading-relaxed text-sm md:text-base print:text-black">
                    {data.feedingManagement}
                  </p>
                </div>
              </div>
            </section>

            <section className="bg-olive-50/50 rounded-[2rem] p-8 border border-olive-100 print:bg-transparent print:border-none print:p-0">
              <h3 className="text-xs font-black text-olive-400 uppercase tracking-widest mb-4 flex items-center gap-2 print:text-black">
                <svg className="w-4 h-4 print:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                Expert Care Notes
              </h3>
              <div className="flex gap-4 items-start">
                <div className="hidden sm:flex w-12 h-12 bg-white rounded-2xl shadow-sm border border-olive-100 flex-shrink-0 items-center justify-center text-xl print:hidden">🛡️</div>
                <div className="space-y-3">
                  <p className="text-stone-700 leading-relaxed text-sm md:text-base italic print:text-black">
                    {data.expertNotes}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2 print:hidden">
                    <span className="px-3 py-1 bg-white border border-olive-100 rounded-full text-[10px] font-bold text-olive-600 uppercase">Handling</span>
                    <span className="px-3 py-1 bg-white border border-olive-100 rounded-full text-[10px] font-bold text-olive-600 uppercase">Housing</span>
                    <span className="px-3 py-1 bg-white border border-olive-100 rounded-full text-[10px] font-bold text-olive-600 uppercase">Hygiene</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="print:mt-6">
              <h3 className="text-xs font-black text-stone-400 uppercase tracking-widest mb-6 border-b border-stone-100 pb-2 print:text-black print:border-black">Physical Traits</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 print:block print:space-y-2">
                {data.characteristics.map((c, i) => (
                  <div key={i} className="flex items-start gap-4 p-4 bg-stone-50 rounded-2xl border border-stone-100 transition-colors hover:bg-olive-50 group print:bg-transparent print:border-none print:p-0">
                    <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-lg group-hover:bg-olive-100 transition-colors print:hidden">🧬</div>
                    <div>
                      <p className="text-sm font-bold text-stone-700 print:text-black">• {c}</p>
                      <p className="text-xs text-stone-500 mt-1 print:hidden">Distinct genetic marker for this variety.</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-stone-900 rounded-[2rem] p-8 text-white relative overflow-hidden print:bg-transparent print:text-black print:p-0 print:border-t print:border-black print:pt-4">
               <div className="absolute bottom-0 right-0 opacity-10 print:hidden">
                <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
               </div>
               <div className="relative z-10">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-olive-400 print:text-black">
                  <svg className="w-5 h-5 print:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                  Management Insights
                </h3>
                <p className="text-stone-300 leading-relaxed text-sm md:text-base print:text-black">
                  Expert farmers recommend {data.name} for operations focused on {data.bestUses.join(' and ').toLowerCase()}. 
                  Their resilience in {data.climateAdaptability.toLowerCase()} conditions makes them a versatile choice for sustainable agriculture. 
                  Proper herd management should account for their unique {data.characteristics[0].toLowerCase()} traits to ensure maximum productivity.
                </p>
                <button 
                  onClick={() => {
                     window.scrollTo({ top: 0, behavior: 'smooth' });
                     const event = new CustomEvent('navigate', { detail: 'breeding_lab' });
                     window.dispatchEvent(event);
                  }}
                  className="mt-6 text-olive-400 font-bold flex items-center gap-2 hover:text-olive-300 transition-colors print:hidden"
                >
                  Simulate Breeding
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                </button>
               </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

const DetailCard: React.FC<{ label: string, value: string, icon: string }> = ({ label, value, icon }) => (
  <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100 flex items-center gap-4 print:bg-transparent print:border-none print:p-0">
    <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-xl print:hidden">{icon}</div>
    <div>
      <p className="text-[10px] uppercase font-black text-stone-400 tracking-widest print:text-black print:text-[8px]">{label}</p>
      <p className="font-bold text-stone-800 print:text-black">{value}</p>
    </div>
  </div>
);

const LifespanChart: React.FC<{ lifespanStr: string }> = ({ lifespanStr }) => {
  const numbers = lifespanStr.match(/\d+/g);
  if (!numbers || numbers.length === 0) return <p className="text-xs text-stone-500">{lifespanStr}</p>;

  const min = parseInt(numbers[0]);
  const max = numbers[1] ? parseInt(numbers[1]) : min;
  const chartMax = 30;
  const leftPos = (min / chartMax) * 100;
  const widthPos = ((max - min) / chartMax) * 100;
  const safeWidth = Math.max(widthPos, 5);

  return (
    <div className="space-y-4 print:space-y-2">
      <div className="relative h-2 bg-stone-200 rounded-full w-full print:bg-stone-100">
        {[0, 10, 20, 30].map(year => (
          <div key={year} className="absolute top-4 flex flex-col items-center print:hidden" style={{ left: `${(year / chartMax) * 100}%`, transform: 'translateX(-50%)' }}>
            <div className="w-px h-1 bg-stone-300 mb-1" />
            <span className="text-[8px] font-black text-stone-400">{year}y</span>
          </div>
        ))}
        <div 
          className="absolute h-full bg-olive-500 rounded-full shadow-[0_0_10px_rgba(122,134,43,0.3)] transition-all duration-1000 ease-out print:bg-black print:shadow-none"
          style={{ left: `${leftPos}%`, width: `${safeWidth}%` }}
        />
        <div className="absolute -top-6 text-[10px] font-bold text-olive-700 bg-white px-2 py-0.5 rounded border border-olive-100 shadow-sm whitespace-nowrap print:relative print:top-0 print:left-0 print:transform-none print:border-none print:shadow-none print:p-0" style={{ left: `${leftPos + (safeWidth / 2)}%`, transform: 'translateX(-50%)' }}>
          {lifespanStr}
        </div>
      </div>
      <div className="pt-2 print:pt-0">
        <p className="text-[10px] text-stone-400 leading-tight print:text-black">
          Typical longevity under optimal herd management conditions.
        </p>
      </div>
    </div>
  );
};

export default BreedDetail;
