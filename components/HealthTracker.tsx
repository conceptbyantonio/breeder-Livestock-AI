
import React, { useState, useEffect, useMemo } from 'react';
import { HealthRecord } from '../types';
import { decryptData, encryptData } from '../services/crypto';

interface HealthTrackerProps {
  sessionPin: string | null;
}

const HealthTracker: React.FC<HealthTrackerProps> = ({ sessionPin }) => {
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState<Partial<HealthRecord>>({
    type: 'Vaccination',
    date: new Date().toISOString().split('T')[0]
  });

  // Autocomplete state
  const [idSuggestions, setIdSuggestions] = useState<string[]>([]);
  const [showIdSuggestions, setShowIdSuggestions] = useState(false);

  useEffect(() => {
    const loadRecords = async () => {
      setIsLoading(true);
      const saved = localStorage.getItem('breeder_health_records');
      if (saved) {
        try {
          // If sessionPin exists, we assume data is encrypted (or we attempt to decrypt)
          // Note: If data was saved as plain text before security was enabled, JSON.parse works immediately.
          // If encrypted, JSON.parse might look like {s:[], i:[], c:[]} or fail if we treat it as array directly
          
          if (sessionPin) {
            // Attempt decrypt
            try {
               const decrypted = await decryptData(saved, sessionPin);
               setRecords(decrypted);
            } catch (e) {
               // Fallback: maybe it wasn't encrypted yet? 
               // In a real app we'd have a flag, but here we try parse
               setRecords(JSON.parse(saved));
            }
          } else {
             // Plain text mode
             setRecords(JSON.parse(saved));
          }
        } catch (e) {
          console.error("Failed to parse health records", e);
          setRecords([]);
        }
      }
      setIsLoading(false);
    };
    loadRecords();
  }, [sessionPin]);

  const uniqueAnimalIds = useMemo(() => {
    return Array.from(new Set(records.map(r => r.animalId)));
  }, [records]);

  const saveRecords = async (newRecords: HealthRecord[]) => {
    setRecords(newRecords);
    if (sessionPin) {
       const encrypted = await encryptData(newRecords, sessionPin);
       localStorage.setItem('breeder_health_records', encrypted);
    } else {
       localStorage.setItem('breeder_health_records', JSON.stringify(newRecords));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.animalId || !formData.details) return;

    const newRecord: HealthRecord = {
      id: crypto.randomUUID(),
      animalId: formData.animalId!,
      species: formData.species || 'Unknown',
      type: formData.type as any,
      date: formData.date || new Date().toISOString().split('T')[0],
      details: formData.details!,
      medication: formData.medication
    };

    saveRecords([newRecord, ...records]);
    setFormData({ type: 'Vaccination', date: new Date().toISOString().split('T')[0] });
    setShowForm(false);
  };

  const deleteRecord = (id: string) => {
    if (confirm("Permanently delete this medical record?")) {
      saveRecords(records.filter(r => r.id !== id));
    }
  };

  const filteredRecords = records.filter(r => {
    const matchesSearch = r.animalId.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         r.details.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'All' || r.type === filterType;
    
    // Date range filtering
    const matchesStart = !dateRange.start || r.date >= dateRange.start;
    const matchesEnd = !dateRange.end || r.date <= dateRange.end;

    return matchesSearch && matchesFilter && matchesStart && matchesEnd;
  });

  const getTypeStyle = (type: string) => {
    switch (type) {
      case 'Vaccination': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'Deworming': return 'bg-purple-50 text-purple-700 border-purple-100';
      case 'Ailment': return 'bg-rose-50 text-rose-700 border-rose-100';
      case 'Treatment': return 'bg-olive-50 text-olive-700 border-olive-100';
      default: return 'bg-stone-50 text-stone-700 border-stone-100';
    }
  };

  const handleIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData({ ...formData, animalId: value });
    
    if (value.trim()) {
      const matches = uniqueAnimalIds.filter(id => 
        id.toLowerCase().includes(value.toLowerCase()) && 
        id !== value // Don't show if exact match
      );
      setIdSuggestions(matches);
      setShowIdSuggestions(true);
    } else {
      setIdSuggestions(uniqueAnimalIds.slice(0, 5)); // Show recent few if empty
      setShowIdSuggestions(true);
    }
  };

  const selectSuggestion = (id: string) => {
    // Find previous species for this animal ID if available
    const existingRecord = records.find(r => r.animalId === id);
    setFormData({
      ...formData,
      animalId: id,
      species: existingRecord ? existingRecord.species : formData.species
    });
    setShowIdSuggestions(false);
  };

  if (isLoading) {
     return <div className="text-center py-20 opacity-50">Loading Secure Records...</div>;
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="text-center md:text-left">
          <h1 className="text-4xl font-black text-olive-900 leading-none">Health Registry</h1>
          <p className="text-stone-500 mt-1 font-medium italic">Maintaining digital sovereignty over your herd's health.</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-olive-700 text-white px-8 py-4 rounded-[1.2rem] font-bold hover:bg-olive-800 transition-all shadow-xl flex items-center gap-2 transform active:scale-95"
        >
          {showForm ? 'Close Form' : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
              Log New Event
            </>
          )}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-stone-100 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 relative">
              <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Animal Identifier</label>
              <input 
                required
                value={formData.animalId || ''}
                onChange={handleIdChange}
                onFocus={() => {
                   if (formData.animalId) {
                      handleIdChange({ target: { value: formData.animalId } } as React.ChangeEvent<HTMLInputElement>);
                   } else {
                      setIdSuggestions(uniqueAnimalIds.slice(0, 5));
                      setShowIdSuggestions(true);
                   }
                }}
                onBlur={() => setTimeout(() => setShowIdSuggestions(false), 200)}
                autoComplete="off"
                placeholder="e.g. Bull #12, Flock Omega"
                className="w-full px-4 py-3.5 rounded-xl bg-stone-50 border border-stone-200 focus:ring-2 focus:ring-olive-500 focus:outline-none font-medium"
              />
              {showIdSuggestions && idSuggestions.length > 0 && (
                <ul className="absolute z-10 w-full bg-white border border-stone-200 rounded-xl mt-1 max-h-40 overflow-y-auto shadow-xl animate-fadeIn">
                  {idSuggestions.map(id => (
                    <li 
                      key={id}
                      onClick={() => selectSuggestion(id)}
                      className="px-4 py-2 hover:bg-olive-50 cursor-pointer text-sm text-stone-700 font-medium border-b border-stone-50 last:border-none flex items-center justify-between"
                    >
                      <span>{id}</span>
                      <span className="text-[10px] text-stone-400 font-bold uppercase">History Found</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Category</label>
              <select 
                value={formData.type}
                onChange={e => setFormData({...formData, type: e.target.value as any})}
                className="w-full px-4 py-3.5 rounded-xl bg-stone-50 border border-stone-200 focus:ring-2 focus:ring-olive-500 focus:outline-none font-bold"
              >
                <option value="Vaccination">Vaccination</option>
                <option value="Deworming">Deworming</option>
                <option value="Ailment">Ailment / Illness</option>
                <option value="Treatment">Treatment</option>
                <option value="Other">Miscellaneous</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Species Reference</label>
              <input 
                value={formData.species || ''}
                onChange={e => setFormData({...formData, species: e.target.value})}
                placeholder="e.g. Cattle"
                className="w-full px-4 py-3.5 rounded-xl bg-stone-50 border border-stone-200 focus:ring-2 focus:ring-olive-500 focus:outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Event Date</label>
              <input 
                type="date"
                required
                value={formData.date || ''}
                onChange={e => setFormData({...formData, date: e.target.value})}
                className="w-full px-4 py-3.5 rounded-xl bg-stone-50 border border-stone-200 focus:ring-2 focus:ring-olive-500 focus:outline-none"
              />
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Pharmaceutical / Product</label>
              <input 
                value={formData.medication || ''}
                onChange={e => setFormData({...formData, medication: e.target.value})}
                placeholder="e.g. Foot-and-mouth vaccine, Antibiotics..."
                className="w-full px-4 py-3.5 rounded-xl bg-stone-50 border border-stone-200 focus:ring-2 focus:ring-olive-500 focus:outline-none"
              />
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Observations & Clinical Notes</label>
              <textarea 
                required
                value={formData.details || ''}
                onChange={e => setFormData({...formData, details: e.target.value})}
                placeholder="Detail symptoms, dosage administered, or post-event results..."
                rows={3}
                className="w-full px-4 py-3.5 rounded-xl bg-stone-50 border border-stone-200 focus:ring-2 focus:ring-olive-500 focus:outline-none resize-none"
              />
            </div>
          </div>
          <button type="submit" className="w-full bg-stone-900 text-white py-4 rounded-xl font-black shadow-lg hover:bg-olive-800 hover:scale-[1.01] transition-all">
            Commit to Ledger
          </button>
        </form>
      )}

      {/* Registry Controls */}
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <input 
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search by ID or details..."
              className="w-full px-12 py-3.5 rounded-[1.2rem] bg-white border border-stone-200 shadow-sm focus:ring-2 focus:ring-olive-500 focus:outline-none h-[52px]"
            />
            <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
          
          <div className="flex gap-3">
            <div className="relative flex-1 lg:flex-none lg:w-40">
               <label className="absolute -top-2.5 left-3 px-1.5 bg-stone-50 text-[10px] font-bold text-stone-400 uppercase z-10">From Date</label>
               <input 
                 type="date"
                 value={dateRange.start}
                 onChange={e => setDateRange({...dateRange, start: e.target.value})}
                 className="w-full px-4 py-3.5 rounded-[1.2rem] bg-white border border-stone-200 shadow-sm focus:ring-2 focus:ring-olive-500 focus:outline-none text-sm font-medium text-stone-600 h-[52px]"
               />
            </div>
            <div className="relative flex-1 lg:flex-none lg:w-40">
               <label className="absolute -top-2.5 left-3 px-1.5 bg-stone-50 text-[10px] font-bold text-stone-400 uppercase z-10">To Date</label>
               <input 
                 type="date"
                 value={dateRange.end}
                 onChange={e => setDateRange({...dateRange, end: e.target.value})}
                 className="w-full px-4 py-3.5 rounded-[1.2rem] bg-white border border-stone-200 shadow-sm focus:ring-2 focus:ring-olive-500 focus:outline-none text-sm font-medium text-stone-600 h-[52px]"
               />
            </div>
            {(dateRange.start || dateRange.end) && (
              <button 
                onClick={() => setDateRange({start: '', end: ''})}
                className="w-[52px] h-[52px] flex items-center justify-center bg-stone-100 text-stone-400 rounded-[1.2rem] hover:bg-stone-200 hover:text-stone-600 transition-colors"
                title="Clear Dates"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            )}
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {['All', 'Vaccination', 'Deworming', 'Ailment', 'Treatment'].map(type => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest border transition-all whitespace-nowrap ${
                filterType === type ? 'bg-olive-700 text-white border-olive-700 shadow-lg' : 'bg-white text-stone-500 border-stone-200 hover:border-olive-300'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* History Feed */}
      <div className="space-y-4 pb-10">
        {filteredRecords.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-stone-200 rounded-[3rem] py-20 text-center flex flex-col items-center">
             <div className="text-7xl mb-6 opacity-30">📋</div>
             <h3 className="text-xl font-bold text-stone-400">No records found matching criteria</h3>
             <p className="text-stone-300 max-w-xs mt-2">Adjust your filters, search terms, or date range.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRecords.map((record) => (
               <HealthRecordItem key={record.id} record={record} onDelete={deleteRecord} getTypeStyle={getTypeStyle} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Extracted Subcomponent for better mobile optimization and accordion logic
const HealthRecordItem: React.FC<{ record: HealthRecord, onDelete: (id: string) => void, getTypeStyle: (type: string) => string }> = ({ record, onDelete, getTypeStyle }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div 
      className="bg-white rounded-[2rem] border border-stone-100 shadow-sm transition-all overflow-hidden"
    >
      <div 
        onClick={() => setExpanded(!expanded)}
        className="p-6 flex items-center gap-4 cursor-pointer hover:bg-stone-50/50"
      >
        <div className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl border-2 flex items-center justify-center text-xl md:text-2xl flex-shrink-0 transition-transform ${getTypeStyle(record.type)}`}>
          {record.type === 'Vaccination' && '💉'}
          {record.type === 'Deworming' && '💊'}
          {record.type === 'Ailment' && '🩹'}
          {record.type === 'Treatment' && '🛠️'}
          {record.type === 'Other' && '📋'}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
             <h4 className="font-black text-lg md:text-xl text-stone-800 leading-none truncate">{record.animalId}</h4>
             <span className={`text-[9px] px-2 py-0.5 rounded-full font-black border uppercase tracking-wider ${getTypeStyle(record.type)}`}>
               {record.type}
             </span>
          </div>
          <div className="flex items-center gap-2 text-stone-500 text-xs font-bold">
            <span>{new Date(record.date).toLocaleDateString()}</span>
            <span>•</span>
            <span className="truncate max-w-[120px] md:max-w-xs">{record.species}</span>
          </div>
        </div>

        <button className={`w-8 h-8 flex items-center justify-center rounded-full bg-stone-50 text-stone-400 transition-transform ${expanded ? 'rotate-180' : ''}`}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
        </button>
      </div>

      {expanded && (
        <div className="px-6 pb-6 pt-0 animate-fadeIn space-y-4">
           <div className="border-t border-stone-100 pt-4">
             <p className="text-sm text-stone-600 leading-relaxed font-medium">{record.details}</p>
           </div>
           
           {record.medication && (
             <div className="flex items-center gap-2 p-3 bg-olive-50 text-olive-700 rounded-xl text-xs font-bold border border-olive-100">
               <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
               {record.medication}
             </div>
           )}

           <div className="flex justify-end pt-2">
             <button 
               onClick={(e) => { e.stopPropagation(); onDelete(record.id); }}
               className="flex items-center gap-2 text-rose-500 hover:bg-rose-50 px-4 py-2 rounded-xl text-xs font-bold transition-colors"
             >
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
               Delete Record
             </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default HealthTracker;
