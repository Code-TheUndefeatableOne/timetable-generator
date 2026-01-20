
import React, { useState } from 'react';
import { PeriodStructure } from '../types';
import Button from './ui/Button';

interface StructureManagerProps {
  structure: PeriodStructure[];
  onUpdate: (structure: PeriodStructure[]) => void;
}

const StructureManager: React.FC<StructureManagerProps> = ({ structure, onUpdate }) => {
  const [newSlot, setNewSlot] = useState({ label: '', start: '08:00', end: '09:00', isBreak: false });

  const addSlot = () => {
    const slot: PeriodStructure = {
      id: Math.random().toString(36).substr(2, 4),
      label: newSlot.label || (newSlot.isBreak ? 'Break' : `Period ${structure.filter(s => !s.isBreak).length + 1}`),
      startTime: newSlot.start,
      endTime: newSlot.end,
      isBreak: newSlot.isBreak
    };
    onUpdate([...structure, slot].sort((a, b) => a.startTime.localeCompare(b.startTime)));
    setNewSlot({ label: '', start: newSlot.end, end: '', isBreak: false });
  };

  const removeSlot = (id: string) => onUpdate(structure.filter(s => s.id !== id));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm h-fit space-y-4 transition-colors">
        <h3 className="text-lg font-bold dark:text-white">Add Period/Break</h3>
        <div>
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Label (Optional)</label>
          <input 
            type="text" className="w-full p-2 border rounded-lg bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500" 
            placeholder="e.g. Lunch or Math"
            value={newSlot.label} onChange={e => setNewSlot({...newSlot, label: e.target.value})} 
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Start</label>
            <input type="time" className="w-full p-2 border rounded-lg bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white" value={newSlot.start} onChange={e => setNewSlot({...newSlot, start: e.target.value})} />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">End</label>
            <input type="time" className="w-full p-2 border rounded-lg bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white" value={newSlot.end} onChange={e => setNewSlot({...newSlot, end: e.target.value})} />
          </div>
        </div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={newSlot.isBreak} onChange={e => setNewSlot({...newSlot, isBreak: e.target.checked})} className="rounded text-indigo-600 w-4 h-4" />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">This is a Break / Recess</span>
        </label>
        <Button onClick={addSlot} className="w-full">Add to Timeline</Button>
      </div>

      <div className="lg:col-span-2 space-y-3">
        {structure.length === 0 ? (
          <div className="p-12 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-3xl text-center text-slate-400 dark:text-slate-600 font-bold transition-colors">
            No periods defined yet. Start by adding your first class period.
          </div>
        ) : (
          structure.map((slot, index) => (
            <div key={slot.id} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${slot.isBreak ? 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-500'}`}>
              <div className="w-16 text-center">
                <p className="text-xs font-bold text-slate-400 dark:text-slate-600 uppercase">#{index + 1}</p>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h4 className={`font-bold ${slot.isBreak ? 'text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-white'}`}>{slot.label}</h4>
                  {slot.isBreak && <span className="text-[10px] font-bold bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400 px-1.5 py-0.5 rounded uppercase">Break</span>}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-500">{slot.startTime} — {slot.endTime}</p>
              </div>
              <button onClick={() => removeSlot(slot.id)} className="text-slate-300 dark:text-slate-600 hover:text-red-500 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default StructureManager;
