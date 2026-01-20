
import React, { useState, useEffect, useRef } from 'react';
import { SchoolData, Teacher, Subject, SubjectCategory, GradeClass, TimetableResponse, PeriodStructure, SynchronizedSession } from './types';
import { INITIAL_SUBJECTS, INITIAL_TEACHERS, INITIAL_CATEGORIES, WORKING_DAYS } from './constants';
import { generateTimetable } from './services/geminiService';
import TeacherManager from './components/TeacherManager';
import SubjectManager from './components/SubjectManager';
import StructureManager from './components/StructureManager';
import ClassManager from './components/ClassManager';
import SynchroManager from './components/SynchroManager';
import TimetableDisplay from './components/TimetableDisplay';
import Button from './components/ui/Button';

type WorkflowStep = 'subjects' | 'teachers' | 'structure' | 'classes' | 'synchro' | 'timetable';

const STORAGE_KEY = 'banu_timetable_v1';

const App: React.FC = () => {
  const [activeStep, setActiveStep] = useState<WorkflowStep>('subjects');
  const [teachers, setTeachers] = useState<Teacher[]>(INITIAL_TEACHERS);
  const [categories, setCategories] = useState<SubjectCategory[]>(INITIAL_CATEGORIES);
  const [subjects, setSubjects] = useState<Subject[]>(INITIAL_SUBJECTS);
  const [classes, setClasses] = useState<GradeClass[]>([]);
  const [structure, setStructure] = useState<PeriodStructure[]>([]);
  const [synchronizedSessions, setSynchronizedSessions] = useState<SynchronizedSession[]>([]);
  const [academicYear, setAcademicYear] = useState('2024-25');
  const [term, setTerm] = useState('Term I');
  const [darkMode, setDarkMode] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<TimetableResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load from storage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const data: SchoolData = JSON.parse(saved);
        setTeachers(data.teachers || INITIAL_TEACHERS);
        setCategories(data.categories || INITIAL_CATEGORIES);
        setSubjects(data.subjects || INITIAL_SUBJECTS);
        setClasses(data.classes || []);
        setStructure(data.structure || []);
        setSynchronizedSessions(data.synchronizedSessions || []);
        setAcademicYear(data.academicYear || '2024-25');
        setTerm(data.term || 'Term I');
        setLastSaved(new Date().toLocaleTimeString());
      } catch (e) {
        console.error("Failed to load saved config", e);
      }
    }
  }, []);

  // Sync to storage on changes
  useEffect(() => {
    const data: SchoolData = {
      teachers,
      subjects,
      categories,
      classes,
      structure,
      synchronizedSessions,
      workingDays: WORKING_DAYS,
      academicYear,
      term
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setLastSaved(new Date().toLocaleTimeString());
  }, [teachers, subjects, categories, classes, structure, synchronizedSessions, academicYear, term]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const schoolData: SchoolData = {
    teachers,
    subjects,
    categories,
    classes,
    structure,
    synchronizedSessions,
    workingDays: WORKING_DAYS,
    academicYear,
    term
  };

  const handleGenerate = async () => {
    if (classes.length === 0 || structure.length === 0) {
      setError("Please define your Sections and Daily Structure (Timings) first.");
      return;
    }
    setIsGenerating(true);
    setError(null);
    try {
      const response = await generateTimetable(schoolData);
      setResult(response);
      setActiveStep('timetable');
    } catch (err: any) {
      console.error(err);
      setError("AI Engine optimization failed. This usually happens if constraints are mathematically impossible (e.g., more periods requested than exist in the day).");
    } finally {
      setIsGenerating(false);
    }
  };

  const exportProject = () => {
    const blob = new Blob([JSON.stringify(schoolData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `BANU_School_Config_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const importProject = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data: SchoolData = JSON.parse(event.target?.result as string);
        setTeachers(data.teachers);
        setSubjects(data.subjects);
        setCategories(data.categories);
        setClasses(data.classes);
        setStructure(data.structure);
        setSynchronizedSessions(data.synchronizedSessions);
        setAcademicYear(data.academicYear || '2024-25');
        setTerm(data.term || 'Term I');
        setError(null);
        alert("Project imported successfully!");
      } catch (err) {
        setError("Invalid project file format.");
      }
    };
    reader.readAsText(file);
  };

  const resetProject = () => {
    if (confirm("Are you sure? This will wipe all faculty, sections, and timing data permanently.")) {
      setTeachers(INITIAL_TEACHERS);
      setSubjects(INITIAL_SUBJECTS);
      setCategories(INITIAL_CATEGORIES);
      setClasses([]);
      setStructure([]);
      setSynchronizedSessions([]);
      setAcademicYear('2024-25');
      setTerm('Term I');
      setResult(null);
      localStorage.removeItem(STORAGE_KEY);
      setActiveStep('subjects');
    }
  };

  const steps = [
    { id: 'subjects', label: '1. Subjects' },
    { id: 'teachers', label: '2. Teachers' },
    { id: 'structure', label: '3. Timings' },
    { id: 'classes', label: '4. Sections' },
    { id: 'synchro', label: '5. Synchro' },
    { id: 'timetable', label: 'View Result' }
  ];

  return (
    <div className={`min-h-screen flex flex-col antialiased transition-all duration-300 ${darkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <header className={`border-b sticky top-0 z-30 px-6 py-4 transition-all ${darkMode ? 'bg-slate-800 border-slate-700 shadow-xl' : 'bg-white border-slate-200'}`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 rounded-2xl text-white shadow-xl shadow-indigo-100 dark:shadow-none">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h1 className={`text-xl font-black tracking-tighter leading-none ${darkMode ? 'text-white' : 'text-slate-900'}`}>BANU <span className="text-indigo-400">AI</span></h1>
              <div className="flex items-center gap-2 mt-1">
                <p className={`text-[9px] font-black uppercase tracking-[0.2em] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Timetable Generator</p>
                {lastSaved && (
                  <span className="text-[8px] font-bold text-green-500 uppercase tracking-widest animate-pulse">● Auto-Saved {lastSaved}</span>
                )}
              </div>
            </div>
          </div>

          <div className={`flex p-1.5 rounded-2xl overflow-x-auto w-full md:w-auto max-w-full ${darkMode ? 'bg-slate-900' : 'bg-slate-100'}`}>
            {steps.map(step => (
              <button
                key={step.id}
                onClick={() => setActiveStep(step.id as WorkflowStep)}
                className={`flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all ${
                  activeStep === step.id 
                    ? (darkMode ? 'bg-slate-700 text-white shadow-sm' : 'bg-white text-indigo-600 shadow-sm') 
                    : (darkMode ? 'text-slate-500 hover:text-slate-300' : 'text-slate-500 hover:text-slate-700')
                }`}
              >
                {step.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
             <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
               <button onClick={exportProject} title="Export Config" className="p-2 text-slate-500 hover:text-indigo-500 transition-colors">
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
               </button>
               <button onClick={() => fileInputRef.current?.click()} title="Import Config" className="p-2 text-slate-500 hover:text-indigo-500 transition-colors">
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
               </button>
               <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={importProject} />
               <button onClick={resetProject} title="Reset All" className="p-2 text-slate-500 hover:text-red-500 transition-colors">
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
               </button>
             </div>
             <Button onClick={handleGenerate} isLoading={isGenerating} className="shadow-lg shadow-indigo-200 dark:shadow-none px-6 py-3 text-xs rounded-xl font-black">
               Compile Master
             </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-6 md:p-10">
        {error && (
          <div className={`mb-10 p-5 border rounded-3xl flex items-center gap-4 shadow-sm ${darkMode ? 'bg-red-900/40 border-red-800 text-red-200' : 'bg-red-50 border-red-200 text-red-600'}`}>
            <div className="bg-red-500 text-white p-2 rounded-xl shrink-0">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            </div>
            <span className="font-black text-xs uppercase tracking-tight leading-relaxed">{error}</span>
          </div>
        )}

        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex-1">
            <div className={`flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] mb-3 ${darkMode ? 'text-slate-500' : 'text-slate-300'}`}>
              <span>Stage {steps.findIndex(s => s.id === activeStep) + 1} of 6</span>
              <div className={`h-[2px] flex-1 rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-slate-200/50'}`}>
                 <div className="h-full bg-indigo-500 transition-all duration-500" style={{width: `${((steps.findIndex(s => s.id === activeStep) + 1) / 6) * 100}%`}}></div>
              </div>
            </div>
            <h2 className={`text-4xl font-black tracking-tighter text-center md:text-left ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              {steps.find(t => t.id === activeStep)?.label.split('. ')[1]}
            </h2>
          </div>

          <div className="flex gap-4 bg-white dark:bg-slate-800 p-4 rounded-[2rem] border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Academic Year</label>
              <input 
                type="text" 
                value={academicYear} 
                onChange={e => setAcademicYear(e.target.value)}
                placeholder="2024-25"
                className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none w-32"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Term / Session</label>
              <input 
                type="text" 
                value={term} 
                onChange={e => setTerm(e.target.value)}
                placeholder="Term I"
                className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none w-32"
              />
            </div>
          </div>
        </div>

        <div className={`p-8 rounded-[2.5rem] border transition-all ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'}`}>
          {activeStep === 'subjects' && (
            <SubjectManager 
              subjects={subjects} 
              categories={categories} 
              onUpdateSubjects={setSubjects} 
              onUpdateCategories={setCategories} 
            />
          )}
          {activeStep === 'teachers' && <TeacherManager teachers={teachers} subjects={subjects} onUpdate={setTeachers} />}
          {activeStep === 'structure' && <StructureManager structure={structure} onUpdate={setStructure} />}
          {activeStep === 'classes' && <ClassManager classes={classes} subjects={subjects} teachers={teachers} onUpdate={setClasses} />}
          {activeStep === 'synchro' && <SynchroManager sessions={synchronizedSessions} classes={classes} subjects={subjects} onUpdate={setSynchronizedSessions} />}
          {activeStep === 'timetable' && (
            <div className="space-y-6">
              {!result ? (
                <div className={`p-24 rounded-[4rem] border border-dashed text-center shadow-inner transition-colors ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-300'}`}>
                  <div className="max-w-md mx-auto flex flex-col items-center space-y-8">
                    <div className={`w-28 h-28 rounded-[2.5rem] flex items-center justify-center transform rotate-12 transition-colors ${darkMode ? 'bg-indigo-900/50 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                      <svg className="w-14 h-14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    </div>
                    <div>
                      <h3 className={`text-3xl font-black tracking-tighter ${darkMode ? 'text-white' : 'text-slate-900'}`}>Ready for Lift-off</h3>
                      <p className={`font-bold mt-3 leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Infrastructure defined. Workforce assigned. BANU AI is ready to compile your institutional master plan.</p>
                    </div>
                    <Button onClick={handleGenerate} isLoading={isGenerating} className="px-12 py-5 text-xl font-black shadow-2xl shadow-indigo-100 rounded-3xl transform hover:scale-105 active:scale-95 transition-all">Engage Timetable Generator</Button>
                  </div>
                </div>
              ) : (
                <TimetableDisplay 
                  assignments={result.assignments} 
                  classes={classes} 
                  teachers={teachers} 
                  subjects={subjects} 
                  structure={structure}
                  categories={categories}
                  academicYear={academicYear}
                  term={term}
                />
              )}
            </div>
          )}
        </div>
      </main>

      <footer className={`py-10 text-center text-[10px] font-black uppercase tracking-[0.4em] border-t transition-all ${darkMode ? 'bg-slate-800 border-slate-700 text-slate-500' : 'bg-white border-slate-200 text-slate-300'}`}>
        Banu's Scheduler Engine · Optimized for Academic Excellence · V1
      </footer>

      <button 
        onClick={() => setDarkMode(!darkMode)}
        className={`fixed bottom-6 right-6 p-4 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110 z-50 ${darkMode ? 'bg-white text-slate-900' : 'bg-slate-900 text-white'}`}
        aria-label="Toggle Dark Mode"
      >
        {darkMode ? (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 5a7 7 0 100 14 7 7 0 000-14z" /></svg>
        ) : (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
        )}
      </button>
    </div>
  );
};

export default App;
