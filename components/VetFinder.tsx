
import React, { useState, useEffect } from 'react';
import { searchNearbyVets } from '../services/gemini';

const VetFinder: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<{ text?: string, grounding?: any[] } | null>(null);
  const [coords, setCoords] = useState<{ lat: number, lng: number } | null>(null);

  useEffect(() => {
    handleGetLocation();
  }, []);

  const handleGetLocation = () => {
    setLoading(true);
    setError(null);
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const newCoords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        setCoords(newCoords);
        fetchVets(newCoords.lat, newCoords.lng);
      },
      (err) => {
        setError("Location access denied. Please enable location permissions to find nearby vets.");
        setLoading(false);
      }
    );
  };

  const fetchVets = async (lat: number, lng: number) => {
    try {
      const data = await searchNearbyVets(lat, lng);
      setResults(data);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch veterinarian data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-olive-900">Nearby Veterinarian Care</h1>
        <p className="text-stone-600">Quickly locate specialized livestock and animal care professionals near your farm.</p>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-6">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-olive-100 rounded-full"></div>
            <div className="absolute inset-0 w-16 h-16 border-4 border-olive-500 border-t-transparent rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center text-olive-600">
               <svg className="w-6 h-6 animate-pulse" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
            </div>
          </div>
          <p className="text-olive-700 font-medium">Scanning local veterinary networks...</p>
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-100 p-8 rounded-[2rem] text-center space-y-4">
          <div className="text-4xl">📍</div>
          <h3 className="text-lg font-bold text-rose-800">Location Required</h3>
          <p className="text-rose-600 max-w-sm mx-auto">{error}</p>
          <button 
            onClick={handleGetLocation}
            className="bg-olive-700 text-white px-6 py-2 rounded-xl font-bold hover:bg-olive-800 transition-colors"
          >
            Retry Location Access
          </button>
        </div>
      ) : results ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
              <h3 className="text-lg font-bold text-olive-800 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                AI Assistant Recommendations
              </h3>
              <div className="text-stone-600 text-sm leading-relaxed whitespace-pre-line prose prose-olive">
                {results.text}
              </div>
            </div>

            <div className="bg-olive-900 text-white p-8 rounded-[2rem] shadow-xl relative overflow-hidden">
               <div className="absolute top-0 right-0 opacity-10 -mr-8 -mt-8">
                 <svg className="w-48 h-48" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
               </div>
               <h4 className="text-lg font-bold mb-2">Need Urgent Help?</h4>
               <p className="text-olive-100/80 text-sm mb-6">Always keep local emergency livestock vet numbers on speed dial for critical situations.</p>
               <div className="flex gap-4">
                 <button className="bg-white text-olive-900 px-6 py-2 rounded-xl font-bold text-sm shadow-lg hover:bg-olive-50 transition-colors">
                   Emergency Protocol
                 </button>
               </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-black text-stone-400 uppercase tracking-widest px-4">Found Near You</h3>
            <div className="grid grid-cols-1 gap-4">
              {results.grounding?.map((chunk, i) => {
                if (!chunk.maps) return null;
                return (
                  <div key={i} className="bg-white p-5 rounded-2xl border border-stone-100 shadow-sm hover:shadow-md transition-all group flex items-start gap-4">
                    <div className="w-12 h-12 bg-olive-50 rounded-xl flex items-center justify-center text-olive-600 flex-shrink-0 group-hover:bg-olive-600 group-hover:text-white transition-colors">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-stone-800">{chunk.maps.title || "Veterinary Clinic"}</h4>
                      <div className="mt-3 flex items-center gap-3">
                        <a 
                          href={chunk.maps.uri} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-xs font-bold text-olive-600 bg-olive-50 px-3 py-1.5 rounded-lg hover:bg-olive-600 hover:text-white transition-all flex items-center gap-2"
                        >
                          View on Maps
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
              {(!results.grounding || results.grounding.length === 0) && (
                <div className="text-center py-10 bg-stone-50 border border-dashed border-stone-200 rounded-3xl">
                  <p className="text-stone-400 italic text-sm">No direct map links found. Refer to the AI analysis on the left.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-stone-400 space-y-4">
          <div className="text-6xl opacity-20">🏥</div>
          <p>Please allow location access to continue.</p>
        </div>
      )}
    </div>
  );
};

export default VetFinder;
