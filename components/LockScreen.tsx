
import React, { useState } from 'react';
import { hashPin } from '../services/crypto';

interface LockScreenProps {
  onUnlock: (pin: string) => void;
}

const LockScreen: React.FC<LockScreenProps> = ({ onUnlock }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const storedHash = localStorage.getItem('breeder_security_hash');
    
    if (storedHash) {
      const inputHash = await hashPin(pin);
      if (inputHash === storedHash) {
        onUnlock(pin);
      } else {
        triggerError();
      }
    }
  };

  const triggerError = () => {
    setError(true);
    setShake(true);
    setPin('');
    setTimeout(() => {
      setShake(false);
      setError(false);
    }, 500);
  };

  return (
    <div className="fixed inset-0 bg-stone-900 z-[100] flex items-center justify-center p-4">
      <div className={`bg-white w-full max-w-md p-8 rounded-[2.5rem] shadow-2xl text-center ${shake ? 'animate-pulse' : ''}`}>
        <div className="w-20 h-20 bg-olive-100 text-olive-600 rounded-3xl mx-auto flex items-center justify-center text-4xl mb-6 shadow-inner">
          🔒
        </div>
        <h1 className="text-2xl font-black text-stone-800 mb-2">Breeder Secure Vault</h1>
        <p className="text-stone-500 mb-8">Enter your security PIN to decrypt your health records.</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <input 
            type="password" 
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            className={`w-full text-center text-4xl font-black tracking-[0.5em] py-4 border-b-4 focus:outline-none bg-transparent transition-colors ${
              error ? 'border-rose-500 text-rose-600' : 'border-stone-200 focus:border-olive-500 text-stone-800'
            }`}
            placeholder="••••"
            maxLength={8}
            autoFocus
          />
          
          <button 
            type="submit" 
            className="w-full bg-olive-700 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-olive-800 transform active:scale-95 transition-all"
          >
            Unlock Registry
          </button>
        </form>
        
        <p className="mt-6 text-xs text-stone-400">
          <span className="font-bold">Encryption:</span> AES-GCM (256-bit)
        </p>
      </div>
    </div>
  );
};

export default LockScreen;
