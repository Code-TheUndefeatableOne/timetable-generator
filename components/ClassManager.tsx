
import React, { useState, useEffect } from 'react';
import { GradeClass, Subject, Teacher, ClassSubjectAssignment } from '../types';
import Button from './ui/Button';

interface ClassManagerProps {
  classes: GradeClass[];
  subjects: Subject[];
  teachers: Teacher[];
  onUpdate: (classes: GradeClass[]) => void;
}

const ClassManager: React.FC<ClassManagerProps> = ({ classes, subjects, teachers, onUpdate }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [currentAssignments, setCurrentAssignments] = useState<ClassSubjectAssignment[]>([]);

  useEffect(() => {
    if (editingId) {
      const target = classes.find(c => c.id === editingId);
      if (target) {
        setNewName(target.name);
        setCurrentAssignments(target.assignments);
      }
    } else {
      setNewName('');
      setCurrentAssignments([]);
    }
  }, [editingId, classes]);

  const saveClass = () => {
    if (!newName || currentAssignments.length === 0) return;
    
    if (editingId) {
      onUpdate(classes.map(c => c.id === editingId ? { ...c, name: newName, assignments: currentAssignments } : c));
      setEditingId(null);
    } else {
      const newClass: GradeClass = {
        id: 'c' + Math.random().toString(36).substr(2, 4),
        name: newName,
        assignments: currentAssignments
      };
      onUpdate([...classes, newClass]);
    }
    setNewName('');
    setCurrentAssignments([]);
  };

  const toggleSubject = (subId: string) => {
    setCurrentAssignments(prev => {
      const exists = prev.find(a => a.subjectId === subId);
      if (exists) return prev.filter(a => a.subjectId !== subId);
      return [...prev, { subjectId: subId, teacherId: '' }];
    });
  };

  const setTeacherForSubject = (subId: string, teacherId: string) => {
    setCurrentAssignments(prev => prev.map(a => 
      a.subjectId === subId ? { ...a, teacherId } : a
    ));
  };

  const removeClass = (id: string) => onUpdate(classes.filter(c => c.id !== id));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className={`p-6 rounded-3xl border shadow-sm space-y-6 transition-all ${editingId ? 'bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold dark:text-white">{editingId ? 'Edit Section' : 'New Section'}</h3>
          {editingId && <button onClick={() => setEditingId(null)} className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline">Cancel Edit</button>}
        </div>

        <div>
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Section Name</label>
          <input 
            type="text" placeholder="e.g. 10-Alpha"
            className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none mt-1 bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white transition-colors"
            value={newName} onChange={e => setNewName(e.target.value)}
          />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase block mb-2">1. Select Subjects</label>
          <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-2 border rounded-xl bg-slate-50 dark:bg-slate-900/50 dark:border-slate-700">
            {subjects.map(s => (
              <button 
                key={s.id} onClick={() => toggleSubject(s.id)}
                className={`px-3 py-1.5 rounded-xl text-xs border transition-all font-bold ${
                  currentAssignments.find(a => a.subjectId === s.id) 
                    ? 'bg-indigo-600 text-white border-indigo-600' 
                    : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600'
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>

        {currentAssignments.length > 0 && (
          <div className="space-y-4">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase block">2. Assigned Workforce</label>
            {currentAssignments.map(a => {
              const sub = subjects.find(s => s.id === a.subjectId);
              const eligibleTeachers = teachers.filter(t => t.subjects.includes(a.subjectId));
              return (
                <div key={a.subjectId} className="space-y-1">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{sub?.name}</p>
                  <select 
                    className="w-full p-2 text-sm border rounded-xl bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                    value={a.teacherId}
                    onChange={(e) => setTeacherForSubject(a.subjectId, e.target.value)}
                  >
                    <option value="">Select teacher...</option>
                    {eligibleTeachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
              );
            })}
          </div>
        )}

        <Button onClick={saveClass} className={`w-full py-4 text-lg ${editingId ? 'bg-amber-600 hover:bg-amber-700' : ''}`} disabled={!newName || currentAssignments.some(a => !a.teacherId)}>
          {editingId ? 'Save Changes' : 'Register Section'}
        </Button>
      </div>

      <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
        {classes.map(c => (
          <div key={c.id} className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 flex flex-col group relative transition-colors shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h4 className="font-black text-slate-900 dark:text-white text-xl">{c.name}</h4>
                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{c.assignments.length} Subjects Assigned</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditingId(c.id)} className="p-2 bg-slate-50 dark:bg-slate-700 rounded-xl text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                </button>
                <button onClick={() => removeClass(c.id)} className="p-2 bg-slate-50 dark:bg-slate-700 rounded-xl text-slate-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>
            <div className="space-y-2 mt-auto">
              {c.assignments.map(a => (
                <div key={a.subjectId} className="flex items-center justify-between text-[11px] p-2 bg-slate-50/50 dark:bg-slate-900/30 rounded-xl border border-slate-100/50 dark:border-slate-700/50">
                  <span className="font-bold text-slate-600 dark:text-slate-400">{subjects.find(s => s.id === a.subjectId)?.name}</span>
                  <span className="text-indigo-600 dark:text-indigo-400 font-black">{teachers.find(t => t.id === a.teacherId)?.name}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
        {classes.length === 0 && (
          <div className="col-span-full py-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-[2.5rem] text-slate-400 dark:text-slate-600 font-bold">
            No sections registered yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default ClassManager;
