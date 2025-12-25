
import React, { useState } from 'react';
import { hashPin, encryptData, decryptData } from '../services/crypto';
import { HealthRecord } from '../types';

interface SecuritySettingsProps {
  currentPin: string | null;
  onPinChange: (newPin: string | null) => void;
}

const SecuritySettings: React.FC<SecuritySettingsProps> = ({ currentPin, onPinChange }) => {
  const [newPin, setNewPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSetPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.length < 4) return;
    setLoading(true);

    try {
      // 1. Hash PIN for storage (authentication)
      const hash = await hashPin(newPin);
      
      // 2. Encrypt existing data if it's currently plain text
      const existingData = localStorage.getItem('breeder_health_records');
      if (existingData) {
        let records: HealthRecord[] = [];
        try {
          // Try to parse as JSON (Plain text)
          records = JSON.parse(existingData);
        } catch (e) {
          // If already encrypted (shouldn't happen here if logic flows right), leave it
        }

        if (Array.isArray(records)) {
          const encrypted = await encryptData(records, newPin);
          localStorage.setItem('breeder_health_records', encrypted);
        }
      }

      localStorage.setItem('breeder_security_hash', hash);
      onPinChange(newPin);
      setNewPin('');
      setStatus('success');
    } catch (err) {
      console.error(err);
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  const handleRemovePin = async () => {
    if (!currentPin) return;
    if (!confirm("Removing the PIN will decrypt all your data and store it as plain text. Continue?")) return;
    
    setLoading(true);
    try {
      // 1. Decrypt data using current PIN
      const encryptedData = localStorage.getItem('breeder_health_records');
      if (encryptedData) {
        try {
          const decrypted = await decryptData(encryptedData, currentPin);
          // 2. Save as plain text
          localStorage.setItem('breeder_health_records', JSON.stringify(decrypted));
        } catch (e) {
          // If failed to decrypt (maybe empty), just remove hash
        }
      }

      localStorage.removeItem('breeder_security_hash');
      onPinChange(null);
      setStatus('success');
    } catch (err) {
      console.error(err);
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-fadeIn">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-olive-900">Security Center</h1>
        <p className="text-stone-600">Manage encryption settings for your health records.</p>
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-stone-100">
        <div className="flex items-center gap-4 mb-8 p-4 bg-stone-50 rounded-2xl">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${currentPin ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
            {currentPin ? '🔒' : '🔓'}
          </div>
          <div>
            <h3 className="font-bold text-stone-800">Status: {currentPin ? 'Encrypted' : 'Unsecured'}</h3>
            <p className="text-xs text-stone-500">
              {currentPin 
                ? "Your health records are encrypted using AES-GCM." 
                : "Records are stored in plain text in your browser."}
            </p>
          </div>
        </div>

        {currentPin ? (
          <div className="space-y-6">
            <p className="text-stone-600 text-sm">
              To disable encryption, click the button below. This will decrypt your data and remove the lock screen.
            </p>
            <button 
              onClick={handleRemovePin}
              disabled={loading}
              className="w-full py-4 border-2 border-rose-100 text-rose-600 font-bold rounded-xl hover:bg-rose-50 transition-colors"
            >
              {loading ? 'Decrypting...' : 'Remove PIN & Decrypt Data'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSetPin} className="space-y-6">
             <div className="space-y-2">
               <label className="text-xs font-bold uppercase text-stone-400 tracking-wider">Create Security PIN</label>
               <input 
                 type="text" // Using text to see it, or password
                 value={newPin}
                 onChange={(e) => setNewPin(e.target.value)}
                 placeholder="Enter 4-8 character PIN"
                 className="w-full px-4 py-3 rounded-xl bg-stone-50 border-2 border-stone-100 focus:border-olive-500 focus:outline-none font-bold text-lg"
                 minLength={4}
                 required
               />
             </div>
             <button 
               type="submit" 
               disabled={loading}
               className="w-full bg-olive-700 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-olive-800 transition-colors"
             >
               {loading ? 'Encrypting...' : 'Enable Encryption'}
             </button>
          </form>
        )}

        {status === 'success' && (
          <div className="mt-4 p-3 bg-emerald-50 text-emerald-700 text-sm font-bold text-center rounded-xl animate-fadeIn">
            Security settings updated successfully.
          </div>
        )}
      </div>
    </div>
  );
};

export default SecuritySettings;
