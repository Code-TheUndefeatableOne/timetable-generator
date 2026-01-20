
import React, { useState } from 'react';
import { Teacher, Subject } from '../types';
import Button from './ui/Button';

interface TeacherManagerProps {
  teachers: Teacher[];
  subjects: Subject[];
  onUpdate: (teachers: Teacher[]) => void;
}

const TeacherManager: React.FC<TeacherManagerProps> = ({ teachers, subjects, onUpdate }) => {
  const [newTeacher, setNewTeacher] = useState({ name: '', subjects: [] as string[], maxPeriods: 5 });

  const addTeacher = () => {
    if (!newTeacher.name) return;
    const teacher: Teacher = {
      id: 't' + Math.random().toString(36).substr(2, 4),
      name: newTeacher.name,
      subjects: newTeacher.subjects,
      maxPeriodsPerDay: newTeacher.maxPeriods,
      unavailability: []
    };
    onUpdate([...teachers, teacher]);
    setNewTeacher({ name: '', subjects: [], maxPeriods: 5 });
  };

  const removeTeacher = (id: string) => {
    onUpdate(teachers.filter(t => t.id !== id));
  };

  const toggleSubject = (subjId: string) => {
    setNewTeacher(prev => ({
      ...prev,
      subjects: prev.subjects.includes(subjId) 
        ? prev.subjects.filter(s => s !== subjId) 
        : [...prev.subjects, subjId]
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-6 h-fit transition-colors">
        <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Onboard Faculty</h3>
        
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1">Full Name</label>
            <input 
              type="text" 
              placeholder="e.g. Dr. Julian Casablancas" 
              className="w-full px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 dark:bg-slate-700 dark:border-slate-600 dark:text-white transition-all font-medium"
              value={newTeacher.name}
              onChange={(e) => setNewTeacher({...newTeacher, name: e.target.value})}
            />
          </div>

          <div>
            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1">Workload (Max Periods/Day)</label>
            <input 
              type="number" 
              className="w-full px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 dark:bg-slate-700 dark:border-slate-600 dark:text-white transition-all font-medium"
              value={newTeacher.maxPeriods}
              onChange={(e) => setNewTeacher({...newTeacher, maxPeriods: +e.target.value})}
            />
          </div>

          <div>
            <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Teaching Portfolio</p>
            <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-1">
              {subjects.map(s => (
                <button
                  key={s.id}
                  onClick={() => toggleSubject(s.id)}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                    newTeacher.subjects.includes(s.id) 
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-100 dark:shadow-none' 
                      : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-indigo-400'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
          
          <Button onClick={addTeacher} className="w-full py-4 rounded-2xl text-lg font-black shadow-xl shadow-indigo-50 dark:shadow-none">
            Add to Staff
          </Button>
        </div>
      </div>

      <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
        {teachers.map(teacher => (
          <div key={teacher.id} className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-slate-200 dark:border-slate-700 flex justify-between items-start group hover:border-indigo-200 dark:hover:border-indigo-500 transition-all duration-300 shadow-sm hover:shadow-md">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase">
                  {teacher.name.charAt(0)}
                </div>
                <p className="font-black text-slate-900 dark:text-white">{teacher.name}</p>
              </div>
              <div className="flex flex-wrap gap-1 mb-3">
                {teacher.subjects.map(sid => {
                  const s = subjects.find(sub => sub.id === sid);
                  return (
                    <span key={sid} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-[10px] font-bold text-slate-500 dark:text-slate-400 rounded-md uppercase tracking-tighter">
                      {s?.name || sid}
                    </span>
                  );
                })}
              </div>
              <p className="text-[10px] font-black text-indigo-400 dark:text-indigo-500 uppercase tracking-widest">
                Quota: {teacher.maxPeriodsPerDay} Periods / Day
              </p>
            </div>
            <button 
              onClick={() => removeTeacher(teacher.id)}
              className="text-slate-300 dark:text-slate-600 hover:text-red-500 transition-colors p-2"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        ))}
        {teachers.length === 0 && (
          <div className="col-span-full py-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-[2.5rem] text-slate-400 dark:text-slate-600 font-bold">
            No faculty members assigned yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherManager;
