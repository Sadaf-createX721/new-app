import {
  ConflictAdvisory,
  GeneratedTimetable,
  InstitutionDetails,
  InstitutionType,
  PeriodConfig,
  PeriodTiming,
  TeacherEntry,
  TimetableSlot,
} from '../types/timetable';

export interface InstitutionMeta {
  type: InstitutionType;
  label: string;
  shortTitle: string;
  institutionNameLabel: string;
  institutionPlaceholder: string;
  headTitleLabel: string;
  headPlaceholder: string;
  classUnitLabel: string;
  classUnitPlural: string;
  classInputPlaceholder: string;
  defaultDuration: number;
  defaultStartTime: string;
}

export const INSTITUTION_META: Record<InstitutionType, InstitutionMeta> = {
  school: {
    type: 'school',
    label: 'School',
    shortTitle: 'Primary, Middle & High School',
    institutionNameLabel: 'School Name',
    institutionPlaceholder: 'Enter your school name',
    headTitleLabel: 'Principal Name',
    headPlaceholder: 'Enter principal name',
    classUnitLabel: 'Class',
    classUnitPlural: 'Classes',
    classInputPlaceholder: 'Enter class name (e.g. Class 9)',
    defaultDuration: 40,
    defaultStartTime: '08:00',
  },
  college: {
    type: 'college',
    label: 'College',
    shortTitle: 'Intermediate & Degree College',
    institutionNameLabel: 'College Name',
    institutionPlaceholder: 'Enter your college name',
    headTitleLabel: 'Principal / Dean Name',
    headPlaceholder: 'Enter principal or dean name',
    classUnitLabel: 'Section',
    classUnitPlural: 'Sections & Programs',
    classInputPlaceholder: 'Enter section name (e.g. 1st Year ICS)',
    defaultDuration: 45,
    defaultStartTime: '08:30',
  },
  school_college: {
    type: 'school_college',
    label: 'School & College',
    shortTitle: 'Combined School & College Campus',
    institutionNameLabel: 'School & College Name',
    institutionPlaceholder: 'Enter combined school & college name',
    headTitleLabel: 'Principal Name',
    headPlaceholder: 'Enter principal name',
    classUnitLabel: 'Class / Section',
    classUnitPlural: 'School Classes & College Sections',
    classInputPlaceholder: 'Enter class or college section (e.g. Class 10 or 1st Year Pre-Med)',
    defaultDuration: 40,
    defaultStartTime: '08:00',
  },
  university: {
    type: 'university',
    label: 'University',
    shortTitle: 'Departments, Faculties & Semesters',
    institutionNameLabel: 'University / Department Name',
    institutionPlaceholder: 'Enter university or department name',
    headTitleLabel: 'Vice Chancellor / Dean / HoD Name',
    headPlaceholder: 'Enter dean or HoD name',
    classUnitLabel: 'Batch / Semester',
    classUnitPlural: 'Semesters & Batches',
    classInputPlaceholder: 'Enter semester or batch (e.g. BSCS Sem 1)',
    defaultDuration: 50,
    defaultStartTime: '09:00',
  },
};

export const ALL_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

function formatMinutesToTime(totalMins: number): string {
  const normalized = ((totalMins % (24 * 60)) + 24 * 60) % (24 * 60);
  const hours24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const suffix = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${String(hours12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${suffix}`;
}

export function computePeriodTimings(config: PeriodConfig): PeriodTiming[] {
  if (!config.periodsPerDay || config.periodsPerDay <= 0) {
    return [];
  }
  const [hStr, mStr] = config.startTime.split(':');
  const startHours = Number(hStr) || 8;
  const startMins = Number(mStr) || 0;
  let cursor = startHours * 60 + startMins;

  const result: PeriodTiming[] = [];
  for (let p = 1; p <= config.periodsPerDay; p++) {
    const pStart = cursor;
    const pEnd = cursor + config.periodDurationMins;
    result.push({
      type: 'period',
      periodNumber: p,
      label: `Period ${p}`,
      startTime: formatMinutesToTime(pStart),
      endTime: formatMinutesToTime(pEnd),
    });
    cursor = pEnd;

    if (
      config.hasBreak &&
      config.breakAfterPeriod === p &&
      p < config.periodsPerDay
    ) {
      const bStart = cursor;
      const bEnd = cursor + config.breakDurationMins;
      result.push({
        type: 'break',
        label: 'Break / Recess',
        startTime: formatMinutesToTime(bStart),
        endTime: formatMinutesToTime(bEnd),
      });
      cursor = bEnd;
    }
  }
  return result;
}

// Deterministic pseudo-random generator for reproducible shuffles
function createSeededRandom(seed: number): () => number {
  let state = (seed || 1) % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

export function generateConflictFreeTimetable(
  institution: InstitutionDetails,
  periodConfig: PeriodConfig,
  teachers: TeacherEntry[],
  seed = 1
): GeneratedTimetable {
  const periodTimings = computePeriodTimings(periodConfig);
  const rand = createSeededRandom(seed);
  const days = institution.workingDays;
  const classes = institution.classes;
  const periodsPerDay = periodConfig.periodsPerDay;

  const allSlots: TimetableSlot[] = [];
  const advisories: ConflictAdvisory[] = [];

  // Map firstPeriodClass -> TeacherEntry (enforcing 1 teacher per class and 1 class per teacher)
  const firstPeriodByClass = new Map<string, TeacherEntry>();
  const teachersWithFirstPeriodLock = new Set<string>();

  for (const teacher of teachers) {
    if (
      teacher.firstPeriodClass &&
      classes.includes(teacher.firstPeriodClass) &&
      teacher.assignedClasses.includes(teacher.firstPeriodClass) &&
      !firstPeriodByClass.has(teacher.firstPeriodClass) &&
      !teachersWithFirstPeriodLock.has(teacher.id)
    ) {
      firstPeriodByClass.set(teacher.firstPeriodClass, teacher);
      teachersWithFirstPeriodLock.add(teacher.id);
    }
  }

  // Track weekly total load per teacher across all days for fairness
  const weeklyTeacherLoad = new Map<string, number>();
  const weeklyClassTeacherCount = new Map<string, number>();

  for (const t of teachers) {
    weeklyTeacherLoad.set(t.id, 0);
  }

  for (let dayIdx = 0; dayIdx < days.length; dayIdx++) {
    const day = days[dayIdx];
    // Grid for this day: key = `${period}::${className}` -> TeacherEntry | null
    const dayGrid = new Map<string, TeacherEntry | null>();
    // Track which teachers are busy in each period on this day
    const busyInPeriod = new Map<number, Set<string>>();
    // Track how many periods a teacher teaches a given class on this day
    const dailyClassTeacherCount = new Map<string, number>();

    for (let p = 1; p <= periodsPerDay; p++) {
      busyInPeriod.set(p, new Set<string>());
    }

    // Step 1: Lock Period 1 for all classes that have a designated First Period Teacher
    for (const className of classes) {
      const lockedTeacher = firstPeriodByClass.get(className);
      if (lockedTeacher) {
        dayGrid.set(`1::${className}`, lockedTeacher);
        busyInPeriod.get(1)!.add(lockedTeacher.id);
        dailyClassTeacherCount.set(
          `${className}::${lockedTeacher.id}`,
          (dailyClassTeacherCount.get(`${className}::${lockedTeacher.id}`) || 0) + 1
        );
        weeklyTeacherLoad.set(
          lockedTeacher.id,
          (weeklyTeacherLoad.get(lockedTeacher.id) || 0) + 1
        );
        weeklyClassTeacherCount.set(
          `${className}::${lockedTeacher.id}`,
          (weeklyClassTeacherCount.get(`${className}::${lockedTeacher.id}`) || 0) + 1
        );
      }
    }

    // Step 2: Build list of remaining (period, className) tasks for this day
    interface SlotTask {
      period: number;
      className: string;
    }

    const tasks: SlotTask[] = [];
    for (let p = 1; p <= periodsPerDay; p++) {
      for (const className of classes) {
        if (!dayGrid.has(`${p}::${className}`)) {
          tasks.push({ period: p, className });
        }
      }
    }

    // Eligible check respecting ALL constraints:
    // 1. Teacher teaches this class
    // 2. Teacher is not already busy in this period (zero clashes)
    // 3. If period === 1, teacher MUST NOT have a firstPeriodClass lock for any other class!
    const getEligibleTeachers = (period: number, className: string): TeacherEntry[] => {
      return teachers.filter((t) => {
        if (!t.assignedClasses.includes(className)) return false;
        if (busyInPeriod.get(period)?.has(t.id)) return false;
        if (period === 1 && t.firstPeriodClass !== null && t.firstPeriodClass !== className) {
          return false;
        }
        return true;
      });
    };

    // Sort tasks dynamically using Minimum Remaining Values (MRV) + greedy assignment with tie-breaking
    const unassigned = [...tasks];
    while (unassigned.length > 0) {
      // Pick the slot with fewest eligible teachers right now
      let bestIdx = 0;
      let minCandidates = Infinity;
      for (let i = 0; i < unassigned.length; i++) {
        const count = getEligibleTeachers(unassigned[i].period, unassigned[i].className).length;
        if (count < minCandidates) {
          minCandidates = count;
          bestIdx = i;
        }
      }

      const [task] = unassigned.splice(bestIdx, 1);
      const candidates = getEligibleTeachers(task.period, task.className);

      if (candidates.length === 0) {
        dayGrid.set(`${task.period}::${task.className}`, null);
        continue;
      }

      // Score candidates so schedules look balanced, varied across days, and avoid consecutive repeats
      const prevTeacher =
        task.period > 1
          ? dayGrid.get(`${task.period - 1}::${task.className}`)
          : null;

      const scored = candidates.map((t) => {
        const dailySameClass = dailyClassTeacherCount.get(`${task.className}::${t.id}`) || 0;
        const weeklySameClass = weeklyClassTeacherCount.get(`${task.className}::${t.id}`) || 0;
        const totalLoad = weeklyTeacherLoad.get(t.id) || 0;
        const isConsecutiveSameClass = prevTeacher?.id === t.id ? 1 : 0;

        // Lower score is better
        const score =
          isConsecutiveSameClass * 50 +
          dailySameClass * 25 +
          weeklySameClass * 4 +
          totalLoad * 1.5 +
          rand() * 2.5 +
          (dayIdx * 0.1);

        return { teacher: t, score };
      });

      scored.sort((a, b) => a.score - b.score);
      const chosen = scored[0].teacher;

      dayGrid.set(`${task.period}::${task.className}`, chosen);
      busyInPeriod.get(task.period)!.add(chosen.id);
      dailyClassTeacherCount.set(
        `${task.className}::${chosen.id}`,
        (dailyClassTeacherCount.get(`${task.className}::${chosen.id}`) || 0) + 1
      );
      weeklyTeacherLoad.set(chosen.id, (weeklyTeacherLoad.get(chosen.id) || 0) + 1);
      weeklyClassTeacherCount.set(
        `${task.className}::${chosen.id}`,
        (weeklyClassTeacherCount.get(`${task.className}::${chosen.id}`) || 0) + 1
      );
    }

    // Materialize slots for this day
    for (let p = 1; p <= periodsPerDay; p++) {
      for (const className of classes) {
        const assigned = dayGrid.get(`${p}::${className}`) || null;
        const isLock =
          p === 1 &&
          assigned !== null &&
          assigned.firstPeriodClass === className;

        allSlots.push({
          day,
          periodNumber: p,
          className,
          teacherId: assigned?.id || null,
          teacherName: assigned ? assigned.name : 'Unassigned / Self-Study',
          subject: assigned ? assigned.subject : 'Free Period',
          isFirstPeriodLock: isLock,
        });
      }
    }
  }

  // Audit & Verification
  let filledSlots = 0;
  let teacherClashes = 0;
  let firstPeriodExclusivityViolations = 0;
  const seenTeacherPeriod = new Set<string>();

  for (const slot of allSlots) {
    if (slot.teacherId) {
      filledSlots++;
      const clashKey = `${slot.day}::${slot.periodNumber}::${slot.teacherId}`;
      if (seenTeacherPeriod.has(clashKey)) {
        teacherClashes++;
      }
      seenTeacherPeriod.add(clashKey);

      const teacherObj = teachers.find((t) => t.id === slot.teacherId);
      if (
        slot.periodNumber === 1 &&
        teacherObj?.firstPeriodClass &&
        teacherObj.firstPeriodClass !== slot.className
      ) {
        firstPeriodExclusivityViolations++;
      }
    }
  }

  // Helpful advisories for the user if any slots were left open
  for (const className of classes) {
    const classTeachers = teachers.filter((t) => t.assignedClasses.includes(className));
    if (classTeachers.length === 0) {
      advisories.push({
        id: `adv-no-teacher-${className}`,
        severity: 'warning',
        message: `${className} has no teachers assigned. Go back to the Faculty step to assign teachers.`,
      });
    } else {
      const emptyForClass = allSlots.filter(
        (s) => s.className === className && s.teacherId === null
      ).length;
      if (emptyForClass > 0) {
        advisories.push({
          id: `adv-partial-${className}`,
          severity: 'info',
          message: `${className} has ${emptyForClass} self-study slot(s) across the week because assigned teachers were occupied in other classes during those periods.`,
        });
      }
    }
  }

  const totalSlots = allSlots.length;
  const coveragePercent =
    totalSlots > 0 ? Math.round((filledSlots / totalSlots) * 100) : 0;

  return {
    slots: allSlots,
    periodTimings,
    advisories,
    audit: {
      totalSlots,
      filledSlots,
      coveragePercent,
      firstPeriodLocksCount: firstPeriodByClass.size,
      teacherClashes,
      firstPeriodExclusivityViolations,
    },
  };
}

export function exportTimetableToCsv(
  institution: InstitutionDetails,
  timetable: GeneratedTimetable
): string {
  const headers = ['Day', 'Period', 'Time', 'Class', 'Teacher', 'Subject', 'First Period Lock'];
  const timingMap = new Map<number, PeriodTiming>();
  for (const item of timetable.periodTimings) {
    if (item.type === 'period' && item.periodNumber) {
      timingMap.set(item.periodNumber, item);
    }
  }

  const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;

  const rows = timetable.slots.map((s) => {
    const timing = timingMap.get(s.periodNumber);
    const timeLabel = timing ? `${timing.startTime} - ${timing.endTime}` : `Period ${s.periodNumber}`;
    return [
      escapeCsv(s.day),
      escapeCsv(`Period ${s.periodNumber}`),
      escapeCsv(timeLabel),
      escapeCsv(s.className),
      escapeCsv(s.teacherName),
      escapeCsv(s.subject),
      escapeCsv(s.isFirstPeriodLock ? 'Yes (Locked)' : 'No'),
    ].join(',');
  });

  const metaHeader = [
    `${escapeCsv('Institution')},${escapeCsv(institution.institutionName)}`,
    `${escapeCsv('Head / Principal')},${escapeCsv(institution.principalName)}`,
    `${escapeCsv('Session')},${escapeCsv(institution.sessionLabel)}`,
    '',
  ];

  return [...metaHeader, headers.join(','), ...rows].join('\n');
}
