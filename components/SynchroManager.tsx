
import React, { useState } from 'react';
import { GradeClass, Subject, SynchronizedSession } from '../types';
import Button from './ui/Button';

interface SynchroManagerProps {
  sessions: SynchronizedSession[];
  classes: GradeClass[];
  subjects: Subject[];
  onUpdate: (sessions: SynchronizedSession[]) => void;
}

const SynchroManager: React.FC<SynchroManagerProps> = ({ sessions, classes, subjects, onUpdate }) => {
  const [newSession, setNewSession] = useState<Partial<SynchronizedSession>>({ subjectId: '', classIds: [] });

  const addSession = () => {
    if (!newSession.subjectId || !newSession.classIds?.length) return;
    const session: SynchronizedSession = {
      id: Math.random().toString(36).substr(2, 4),
      subjectId: newSession.subjectId,
      classIds: newSession.classIds
    };
    onUpdate([...sessions, session]);
    setNewSession({ subjectId: '', classIds: [] });
  };

  const toggleClass = (id: string) => {
    setNewSession(prev => ({
      ...prev,
      classIds: prev.classIds?.includes(id) ? prev.classIds.filter(cid => cid !== id) : [...(prev.classIds || []), id]
    }));
  };

  const removeSession = (id: string) => onUpdate(sessions.filter(s => s.id !== id));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4 transition-colors">
        <h3 className="text-lg font-bold dark:text-white">Create Synchronized Block</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">Classes selected here will share the same subject, teacher, and time period.</p>
        
        <div>
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">1. Select Subject</label>
          <select 
            className="w-full p-2 border rounded-xl mt-1 bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white transition-colors"
            value={newSession.subjectId}
            onChange={e => setNewSession({...newSession, subjectId: e.target.value})}
          >
            <option value="">Select subject...</option>
            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase block mb-2">2. Combine Sections</label>
          <div className="flex flex-wrap gap-2">
            {classes.map(c => (
              <button 
                key={c.id} 
                onClick={() => toggleClass(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs border transition-all ${
                  newSession.classIds?.includes(c.id) 
                    ? 'bg-indigo-600 text-white border-indigo-600' 
                    : 'bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        <Button onClick={addSession} className="w-full">Link Sessions</Button>
      </div>

      <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
        {sessions.map(s => (
          <div key={s.id} className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 p-5 rounded-2xl flex justify-between items-center transition-colors shadow-sm">
            <div>
              <span className="text-[10px] font-black text-indigo-400 dark:text-indigo-500 uppercase tracking-widest">Combined Block</span>
              <h4 className="font-bold text-indigo-900 dark:text-indigo-300 text-lg">{subjects.find(sub => sub.id === s.subjectId)?.name}</h4>
              <div className="flex flex-wrap gap-1 mt-2">
                {s.classIds.map(cid => (
                  <span key={cid} className="px-2 py-0.5 bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 text-indigo-600 dark:text-indigo-400 rounded-md text-[10px] font-bold">
                    {classes.find(c => c.id === cid)?.name}
                  </span>
                ))}
              </div>
            </div>
            <button onClick={() => removeSession(s.id)} className="text-indigo-300 dark:text-indigo-700 hover:text-red-500 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
          </div>
        ))}
        {sessions.length === 0 && (
          <div className="col-span-full py-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-[2.5rem] text-slate-400 dark:text-slate-600 font-bold transition-colors">
            No synchronized sessions created.
          </div>
        )}
      </div>
    </div>
  );
};

export default SynchroManager;
