
import React, { useState, useRef } from 'react';
import { identifyBreed } from '../services/gemini';
import { BreedInfo } from '../types';

const Scanner: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BreedInfo | null>(null);
  const [media, setMedia] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const isVideo = file.type.startsWith('video/');
      setMediaType(isVideo ? 'video' : 'image');
      
      const reader = new FileReader();
      reader.onload = async (event) => {
        const resultStr = event.target?.result as string;
        const base64 = resultStr.split(',')[1];
        setMedia(resultStr);
        await performScan(base64, file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  const performScan = async (base64: string, mimeType: string) => {
    setLoading(true);
    setResult(null);
    try {
      const data = await identifyBreed(base64, mimeType);
      setResult(data);
    } catch (error) {
      console.error("Scanning failed", error);
      alert("Failed to identify the breed. Please try a clearer media file.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setMedia(null);
    setResult(null);
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-olive-900">Breed Scanner</h1>
        <p className="text-stone-600">Upload a photo or video of your animal to identify its breed.</p>
      </div>

      {!media ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="border-4 border-dashed border-stone-200 rounded-3xl p-12 text-center hover:border-olive-300 hover:bg-olive-50 transition-all cursor-pointer bg-white"
        >
          <div className="bg-olive-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-olive-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
          </div>
          <p className="font-semibold text-stone-700">Click to Upload or Take Photo/Video</p>
          <p className="text-sm text-stone-500 mt-2">Supports JPG, PNG, MP4, MOV (Max 5MB)</p>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
            accept="image/*,video/*" 
            capture="environment"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <div className="relative group">
            {mediaType === 'video' ? (
              <video 
                src={media} 
                controls 
                className="w-full h-auto rounded-3xl shadow-lg border-4 border-white bg-black" 
              />
            ) : (
              <img 
                src={media} 
                alt="Scan preview" 
                className="w-full h-auto rounded-3xl shadow-lg border-4 border-white" 
              />
            )}
            
            <button 
              onClick={reset}
              className="absolute top-4 right-4 bg-stone-900/80 hover:bg-stone-900 text-white p-3 rounded-full shadow-lg backdrop-blur-sm transition-all z-10"
              title="Remove Media"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <div className="glass-morphism p-6 rounded-3xl shadow-md min-h-[400px] flex flex-col">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-full space-y-4 flex-1">
                <div className="w-12 h-12 border-4 border-olive-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-olive-700 font-medium animate-pulse">Analyzing Livestock Genetic Traits...</p>
                <p className="text-xs text-stone-400">Identifying species and specific breed markings</p>
              </div>
            ) : result ? (
              <div className="space-y-4 flex-1">
                <div>
                  <span className="inline-block px-2 py-1 bg-olive-100 text-olive-700 text-xs font-bold rounded uppercase mb-1">{result.species}</span>
                  <h2 className="text-2xl font-bold text-stone-800">{result.name}</h2>
                </div>
                
                <p className="text-stone-600 text-sm leading-relaxed italic border-l-4 border-olive-500 pl-4">{result.description}</p>
                
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="bg-white/50 p-3 rounded-xl border border-white">
                    <p className="text-[10px] uppercase font-bold text-stone-400">Origin</p>
                    <p className="text-sm font-semibold">{result.origin}</p>
                  </div>
                  <div className="bg-white/50 p-3 rounded-xl border border-white">
                    <p className="text-[10px] uppercase font-bold text-stone-400">Climate</p>
                    <p className="text-sm font-semibold">{result.climateAdaptability}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-stone-700 flex items-center gap-1">
                    <svg className="w-4 h-4 text-olive-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                    Key Characteristics
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {result.characteristics.map((c, i) => (
                      <span key={i} className="px-3 py-1 bg-white border border-stone-200 rounded-full text-xs text-stone-600">{c}</span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-stone-700 flex items-center gap-1">
                    <svg className="w-4 h-4 text-olive-500" fill="currentColor" viewBox="0 0 20 20"><path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM5.884 6.607a1 1 0 011.414 0l.707.707a1 1 0 11-1.414 1.414l-.707-.707a1 1 0 010-1.414zm9.9 0a1 1 0 010 1.414l-.707.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM8.883 14h2.234a1 1 0 00.993-.883l.5-4.167a1 1 0 10-1.986-.234l-.407 3.393H9.784l-.407-3.393a1 1 0 10-1.986.234l.5 4.167a1 1 0 00.993.883z" /></svg>
                    Best Agricultural Uses
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {result.bestUses.map((u, i) => (
                      <span key={i} className="px-3 py-1 bg-olive-700 text-white rounded-full text-xs font-medium">{u}</span>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={reset}
                  className="w-full mt-6 py-4 bg-stone-100 hover:bg-stone-200 text-stone-600 font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  Scan Another Animal
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-stone-400 italic">
                Awaiting scan results...
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Scanner;
