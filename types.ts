
export interface PeriodStructure {
  id: string;
  label: string;
  startTime: string;
  endTime: string;
  isBreak: boolean;
}

export interface SubjectCategory {
  id: string;
  name: string;
  color: string;
}

export interface Teacher {
  id: string;
  name: string;
  subjects: string[];
  maxPeriodsPerDay: number;
  unavailability: string[];
}

export interface Subject {
  id: string;
  name: string;
  periodsPerWeek: number;
  maxPeriodsPerDay: number;
  categoryId: string;
  allowBackToBack: boolean;
  synchronizedClassIds?: string[];
}

export interface ClassSubjectAssignment {
  subjectId: string;
  teacherId: string;
}

export interface GradeClass {
  id: string;
  name: string;
  assignments: ClassSubjectAssignment[];
}

export interface SynchronizedSession {
  id: string;
  subjectId: string;
  classIds: string[];
}

export interface LessonAssignment {
  subjectId: string;
  teacherId: string;
  classId: string;
  day: string;
  periodId: string;
}

export interface TimetableResponse {
  assignments: LessonAssignment[];
  score: number;
  conflicts: string[];
}

export interface SchoolData {
  teachers: Teacher[];
  subjects: Subject[];
  categories: SubjectCategory[];
  classes: GradeClass[];
  structure: PeriodStructure[];
  synchronizedSessions: SynchronizedSession[];
  workingDays: string[];
  academicYear: string;
  term: string;
}
