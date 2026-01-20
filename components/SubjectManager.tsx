
import React, { useState } from 'react';
import { Subject, SubjectCategory } from '../types';
import Button from './ui/Button';

interface SubjectManagerProps {
  subjects: Subject[];
  categories: SubjectCategory[];
  onUpdateSubjects: (subjects: Subject[]) => void;
  onUpdateCategories: (categories: SubjectCategory[]) => void;
}

const SubjectManager: React.FC<SubjectManagerProps> = ({ subjects, categories, onUpdateSubjects, onUpdateCategories }) => {
  const [newSub, setNewSub] = useState<Partial<Subject>>({
    name: '', periodsPerWeek: 6, maxPeriodsPerDay: 2, categoryId: '', allowBackToBack: false
  });
  const [newCatName, setNewCatName] = useState('');

  const addSubject = () => {
    if (!newSub.name || !newSub.categoryId) return;
    const sub: Subject = {
      id: 's' + Math.random().toString(36).substr(2, 4),
      name: newSub.name as string,
      periodsPerWeek: newSub.periodsPerWeek || 6,
      maxPeriodsPerDay: newSub.maxPeriodsPerDay || 2,
      categoryId: newSub.categoryId,
      allowBackToBack: !!newSub.allowBackToBack
    };
    onUpdateSubjects([...subjects, sub]);
    setNewSub({ name: '', periodsPerWeek: 6, maxPeriodsPerDay: 2, categoryId: '', allowBackToBack: false });
  };

  const addCategory = () => {
    if (!newCatName) return;
    const colors = [
      'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800',
      'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800',
      'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800',
      'bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800',
      'bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:border-teal-800'
    ];
    const cat: SubjectCategory = {
      id: 'cat-' + Math.random().toString(36).substr(2, 4),
      name: newCatName,
      color: colors[categories.length % colors.length]
    };
    onUpdateCategories([...categories, cat]);
    setNewCatName('');
  };

  const deleteCategory = (id: string) => {
    onUpdateCategories(categories.filter(c => c.id !== id));
    onUpdateSubjects(subjects.filter(s => s.categoryId !== id));
  };

  return (
    <div className="space-y-8">
      {/* Category Management */}
      <section className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 transition-colors">
        <h3 className="text-lg font-bold mb-4 dark:text-white">Subject Categories</h3>
        <div className="flex gap-2 mb-6">
          <input 
            type="text" placeholder="New Category (e.g. Fine Arts)"
            className="flex-1 px-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white transition-colors"
            value={newCatName} onChange={e => setNewCatName(e.target.value)}
          />
          <Button onClick={addCategory}>Add Category</Button>
        </div>
        <div className="flex flex-wrap gap-3">
          {categories.map(cat => (
            <div key={cat.id} className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border ${cat.color}`}>
              <span className="text-sm font-bold">{cat.name}</span>
              <button onClick={() => deleteCategory(cat.id)} className="opacity-50 hover:opacity-100">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Subject Creator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4 transition-colors">
          <h3 className="text-lg font-bold dark:text-white">Subject Builder</h3>
          <input 
            type="text" placeholder="Subject Name (e.g. Science)"
            className="w-full px-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white transition-colors"
            value={newSub.name} onChange={e => setNewSub({...newSub, name: e.target.value})}
          />
          <select 
            className="w-full p-2 border rounded-xl bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white transition-colors"
            value={newSub.categoryId}
            onChange={e => setNewSub({...newSub, categoryId: e.target.value})}
          >
            <option value="">Select Category...</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Periods/Week</label>
              <input type="number" className="w-full p-2 border rounded-lg bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white" value={newSub.periodsPerWeek} onChange={e => setNewSub({...newSub, periodsPerWeek: +e.target.value})} />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Max/Day</label>
              <input type="number" className="w-full p-2 border rounded-lg bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white" value={newSub.maxPeriodsPerDay} onChange={e => setNewSub({...newSub, maxPeriodsPerDay: +e.target.value})} />
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl transition-colors">
            <input type="checkbox" checked={newSub.allowBackToBack} onChange={e => setNewSub({...newSub, allowBackToBack: e.target.checked})} className="rounded text-indigo-600 w-4 h-4" />
            <div className="flex-1">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Allow Back-to-Back</span>
              <p className="text-[10px] text-slate-400 dark:text-slate-500">Enables double periods for this subject</p>
            </div>
          </label>
          <Button onClick={addSubject} className="w-full py-4 text-lg">Register Subject</Button>
        </div>

        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {subjects.map(s => {
            const cat = categories.find(c => c.id === s.categoryId);
            const sideColor = cat?.color.split(' ')[0] || 'bg-slate-200 dark:bg-slate-700';
            const textColor = cat?.color.split(' ')[1] || 'text-slate-500 dark:text-slate-400';
            return (
              <div key={s.id} className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 flex justify-between items-center group relative overflow-hidden transition-colors">
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${sideColor}`}></div>
                <div>
                  <h4 className="font-black text-slate-900 dark:text-white">{s.name}</h4>
                  <p className={`text-[10px] font-bold uppercase mt-1 ${textColor}`}>{cat?.name || 'Uncategorized'}</p>
                  <div className="flex gap-3 text-[10px] mt-3 font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter">
                    <span>{s.periodsPerWeek} P/WK</span>
                    <span>MAX {s.maxPeriodsPerDay}/DAY</span>
                    {s.allowBackToBack && <span className="text-indigo-500">CONSECUTIVE OK</span>}
                  </div>
                </div>
                <button onClick={() => onUpdateSubjects(subjects.filter(sub => sub.id !== s.id))} className="text-slate-300 dark:text-slate-600 hover:text-red-500 transition-colors">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SubjectManager;
