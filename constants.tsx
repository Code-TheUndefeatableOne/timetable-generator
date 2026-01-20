
export const WORKING_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export const INITIAL_CATEGORIES = [
  { 
    id: 'cat-1', 
    name: 'Core Academic', 
    color: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-800' 
  },
  { 
    id: 'cat-2', 
    name: 'Elective', 
    color: 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/40 dark:text-purple-300 dark:border-purple-800' 
  },
  { 
    id: 'cat-3', 
    name: 'Laboratory', 
    color: 'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/40 dark:text-orange-300 dark:border-orange-800' 
  },
  { 
    id: 'cat-4', 
    name: 'Physical Education', 
    color: 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/40 dark:text-green-300 dark:border-green-800' 
  },
];

export const INITIAL_SUBJECTS = [
  { id: 'math', name: 'Mathematics', periodsPerWeek: 6, maxPeriodsPerDay: 2, categoryId: 'cat-1', allowBackToBack: false },
  { id: 'eng', name: 'English', periodsPerWeek: 6, maxPeriodsPerDay: 2, categoryId: 'cat-1', allowBackToBack: false },
  { id: 'sci', name: 'Science', periodsPerWeek: 6, maxPeriodsPerDay: 2, categoryId: 'cat-1', allowBackToBack: true },
  { id: 'pe', name: 'PE', periodsPerWeek: 2, maxPeriodsPerDay: 2, categoryId: 'cat-4', allowBackToBack: true },
];

export const INITIAL_TEACHERS = [
  { id: 't1', name: 'Dr. Sarah Smith', subjects: ['math'], maxPeriodsPerDay: 5, unavailability: [] },
  { id: 't2', name: 'Mr. James Wilson', subjects: ['eng'], maxPeriodsPerDay: 5, unavailability: [] },
  { id: 't3', name: 'Ms. Elena Rodriguez', subjects: ['sci'], maxPeriodsPerDay: 4, unavailability: [] },
  { id: 't4', name: 'Coach Miller', subjects: ['pe'], maxPeriodsPerDay: 6, unavailability: [] },
];
