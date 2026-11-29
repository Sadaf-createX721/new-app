export type InstitutionType =
  | 'school'
  | 'college'
  | 'school_college'
  | 'university';

export type ClassWing = 'school' | 'college';

export type AppStep =
  | 'landing'
  | 'signup'
  | 'institution'
  | 'periods'
  | 'teachers'
  | 'timetable';

export interface AccountProfile {
  fullName: string;
  email: string;
  institutionType: InstitutionType;
}

export interface InstitutionDetails {
  institutionName: string;
  principalName: string;
  sessionLabel: string;
  workingDays: string[];
  classes: string[];
  classWings?: Record<string, ClassWing>;
}

export interface PeriodConfig {
  periodsPerDay: number;
  startTime: string; // HH:MM 24h format e.g. "08:00"
  periodDurationMins: number;
  hasBreak: boolean;
  breakAfterPeriod: number;
  breakDurationMins: number;
}

export interface PeriodTiming {
  type: 'period' | 'break';
  periodNumber?: number;
  label: string;
  startTime: string;
  endTime: string;
}

export interface TeacherEntry {
  id: string;
  name: string;
  subject: string;
  assignedClasses: string[];
  firstPeriodClass: string | null;
}

export interface TimetableSlot {
  day: string;
  periodNumber: number;
  className: string;
  teacherId: string | null;
  teacherName: string;
  subject: string;
  isFirstPeriodLock: boolean;
}

export interface ConflictAdvisory {
  id: string;
  severity: 'info' | 'warning';
  message: string;
}

export interface TimetableAudit {
  totalSlots: number;
  filledSlots: number;
  coveragePercent: number;
  firstPeriodLocksCount: number;
  teacherClashes: number;
  firstPeriodExclusivityViolations: number;
}

export interface GeneratedTimetable {
  slots: TimetableSlot[];
  periodTimings: PeriodTiming[];
  advisories: ConflictAdvisory[];
  audit: TimetableAudit;
}
