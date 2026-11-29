import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lock,
  Plus,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { InstitutionDetails, InstitutionType, TeacherEntry } from '../types/timetable';
import { INSTITUTION_META } from '../utils/scheduler';

interface TeachersAssignmentStepProps {
  institutionType: InstitutionType;
  institution: InstitutionDetails;
  initialTeachers: TeacherEntry[];
  onBack: () => void;
  onGenerate: (teachers: TeacherEntry[]) => void;
}

export const TeachersAssignmentStep: React.FC<TeachersAssignmentStepProps> = ({
  institutionType,
  institution,
  initialTeachers,
  onBack,
  onGenerate,
}) => {
  const meta = INSTITUTION_META[institutionType];
  const isCombined = institutionType === 'school_college';

  const [teachers, setTeachers] = useState<TeacherEntry[]>(initialTeachers);
  const [teacherName, setTeacherName] = useState('');
  const [subjectName, setSubjectName] = useState('');
  const [selectedClassesForNew, setSelectedClassesForNew] = useState<string[]>([]);
  const [firstPeriodForNew, setFirstPeriodForNew] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  // Lookup: which teacher currently holds Period 1 for a given class
  const getFirstPeriodHolder = (className: string): TeacherEntry | undefined =>
    teachers.find((t) => t.firstPeriodClass === className);

  const handleToggleNewTeacherClass = (cls: string) => {
    setSelectedClassesForNew((prev) => {
      const next = prev.includes(cls)
        ? prev.filter((c) => c !== cls)
        : [...prev, cls];
      if (!next.includes(firstPeriodForNew)) {
        setFirstPeriodForNew('');
      }
      return next;
    });
  };

  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = teacherName.trim();
    const cleanSubject = subjectName.trim();

    if (!cleanName) {
      setError('Please enter the teacher name.');
      return;
    }
    if (!cleanSubject) {
      setError('Please enter the subject taught by this teacher.');
      return;
    }
    if (selectedClassesForNew.length === 0) {
      setError(
        `Select at least one ${meta.classUnitLabel.toLowerCase()} where ${cleanName} has a period.`
      );
      return;
    }

    const chosenFirstClass = firstPeriodForNew || null;
    if (chosenFirstClass) {
      const existingHolder = getFirstPeriodHolder(chosenFirstClass);
      if (existingHolder) {
        setError(
          `${existingHolder.name} already has First Period (Period 1) locked in ${chosenFirstClass}. Clear that lock first or pick another class.`
        );
        return;
      }
    }

    const newEntry: TeacherEntry = {
      id: `teacher-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      subject: cleanSubject,
      assignedClasses: selectedClassesForNew,
      firstPeriodClass: chosenFirstClass,
    };

    setTeachers((prev) => [...prev, newEntry]);
    setTeacherName('');
    setSubjectName('');
    setSelectedClassesForNew([]);
    setFirstPeriodForNew('');
    setError(null);
  };

  const toggleExistingTeacherClass = (teacherId: string, cls: string) => {
    setTeachers((prev) =>
      prev.map((t) => {
        if (t.id !== teacherId) return t;
        const exists = t.assignedClasses.includes(cls);
        const updatedClasses = exists
          ? t.assignedClasses.filter((c) => c !== cls)
          : [...t.assignedClasses, cls];
        const updatedFirst =
          t.firstPeriodClass === cls && exists ? null : t.firstPeriodClass;
        return {
          ...t,
          assignedClasses: updatedClasses,
          firstPeriodClass: updatedFirst,
        };
      })
    );
  };

  const setExistingFirstPeriod = (teacherId: string, className: string | null) => {
    setTeachers((prev) =>
      prev.map((t) => {
        if (t.id === teacherId) {
          const updatedClasses =
            className && !t.assignedClasses.includes(className)
              ? [...t.assignedClasses, className]
              : t.assignedClasses;
          return {
            ...t,
            assignedClasses: updatedClasses,
            firstPeriodClass: className,
          };
        }
        if (className && t.firstPeriodClass === className) {
          return {
            ...t,
            firstPeriodClass: null,
          };
        }
        return t;
      })
    );
  };

  const removeTeacher = (teacherId: string) => {
    setTeachers((prev) => prev.filter((t) => t.id !== teacherId));
  };

  const handleGenerateClick = () => {
    if (teachers.length === 0) {
      setError('Please enter at least one teacher before generating the timetable.');
      return;
    }
    const invalidTeacher = teachers.find((t) => t.assignedClasses.length === 0);
    if (invalidTeacher) {
      setError(
        `${invalidTeacher.name} is not assigned to any ${meta.classUnitLabel.toLowerCase()}. Assign at least one class or remove them.`
      );
      return;
    }
    setError(null);
    onGenerate(teachers);
  };

  return (
    <section className="max-w-7xl mx-auto px-6 py-10">
      <div className="mb-8">
        <p className="font-mono text-xs font-semibold text-blue-700">
          Step 04 of 05 · Faculty &amp; First-Period Rules
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1.5">
          Enter teachers, class assignments &amp; first period locks
        </h1>
        <p className="text-slate-600 mt-1.5 max-w-3xl">
          Enter each teacher yourself, select which {meta.classUnitPlural.toLowerCase()} they
          teach, and pick which {meta.classUnitLabel.toLowerCase()} has their First Period
          (Period 1). A teacher locked to Period 1 in one class will never have Period 1 in
          any other class.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Add Teacher Form + Roster List */}
        <div className="lg:col-span-8 space-y-6">
          {/* Add New Teacher Form */}
          <form
            onSubmit={handleAddTeacher}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
          >
            <div className="flex items-center gap-2.5">
              <UserPlus className="w-5 h-5 text-blue-700" />
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Add Teacher
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="new-teacher-name"
                  className="block text-sm font-medium text-slate-800 mb-1.5"
                >
                  Teacher Name
                </label>
                <input
                  id="new-teacher-name"
                  type="text"
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                  placeholder="Enter teacher name"
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="new-teacher-subject"
                  className="block text-sm font-medium text-slate-800 mb-1.5"
                >
                  Subject / Course
                </label>
                <input
                  id="new-teacher-subject"
                  type="text"
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  placeholder="Enter subject name"
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            {/* Which classes does this teacher teach? */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-800">
                  Which {meta.classUnitPlural.toLowerCase()} does this teacher have periods in?
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedClassesForNew(
                      selectedClassesForNew.length === institution.classes.length
                        ? []
                        : institution.classes
                    )
                  }
                  className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
                >
                  {selectedClassesForNew.length === institution.classes.length
                    ? 'Clear all'
                    : 'Select all'}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {institution.classes.map((cls) => {
                  const active = selectedClassesForNew.includes(cls);
                  const wing = institution.classWings?.[cls];
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => handleToggleNewTeacherClass(cls)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-blue-700 text-white border-blue-700'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {cls}
                      {isCombined && wing ? ` (${wing === 'college' ? 'College' : 'School'})` : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Which class does this teacher take First Period in? */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end pt-2 border-t border-slate-200">
              <div className="sm:col-span-8">
                <label
                  htmlFor="new-teacher-first-period"
                  className="block text-sm font-medium text-slate-800 mb-1.5"
                >
                  First Period (Period 1) Assignment — Exclusive Lock
                </label>
                <select
                  id="new-teacher-first-period"
                  value={firstPeriodForNew}
                  onChange={(e) => setFirstPeriodForNew(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="">No fixed First Period (Flexible across periods)</option>
                  {selectedClassesForNew.map((cls) => {
                    const holder = getFirstPeriodHolder(cls);
                    return (
                      <option key={cls} value={cls} disabled={Boolean(holder)}>
                        Period 1 in {cls}
                        {holder ? ` (Already locked to ${holder.name})` : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="sm:col-span-4 flex justify-end">
                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Teacher</span>
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg"
              >
                {error}
              </div>
            )}
          </form>

          {/* Teachers List */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Faculty Roster &amp; Period 1 Locks
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Edit class assignments or Period 1 lock for any teacher below
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                {teachers.length} teachers
              </span>
            </div>

            {teachers.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-medium text-slate-800">
                  No teachers entered yet.
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Enter your teachers above, select their classes, and assign any First Period
                  locks.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {teachers.map((teacher, idx) => (
                  <div key={teacher.id} className="p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-xs text-slate-400 tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <h3 className="font-display text-base font-semibold text-slate-900">
                            {teacher.name}
                          </h3>
                          <span className="text-xs text-slate-500">·</span>
                          <span className="text-sm font-medium text-blue-700">
                            {teacher.subject}
                          </span>
                        </div>
                        {teacher.firstPeriodClass && (
                          <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                            <Lock className="w-3.5 h-3.5" />
                            <span>
                              First Period Locked: Period 1 exclusively in{' '}
                              {teacher.firstPeriodClass} (blocked from Period 1 in all other classes)
                            </span>
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => removeTeacher(teacher.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      {/* Classes Taught Toggles */}
                      <div className="md:col-span-7">
                        <p className="text-xs font-medium text-slate-600 mb-1.5">
                          Classes Taught:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {institution.classes.map((cls) => {
                            const active = teacher.assignedClasses.includes(cls);
                            return (
                              <button
                                key={cls}
                                type="button"
                                onClick={() =>
                                  toggleExistingTeacherClass(teacher.id, cls)
                                }
                                className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                  active
                                    ? 'bg-slate-900 text-white border-slate-900'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                                }`}
                              >
                                {cls}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* First Period Lock Selector */}
                      <div className="md:col-span-5">
                        <label
                          htmlFor={`fp-${teacher.id}`}
                          className="block text-xs font-medium text-slate-600 mb-1.5"
                        >
                          First Period (Period 1) Class:
                        </label>
                        <select
                          id={`fp-${teacher.id}`}
                          value={teacher.firstPeriodClass || ''}
                          onChange={(e) =>
                            setExistingFirstPeriod(
                              teacher.id,
                              e.target.value ? e.target.value : null
                            )
                          }
                          className="w-full px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                        >
                          <option value="">None (Flexible)</option>
                          {institution.classes.map((cls) => {
                            const holder = getFirstPeriodHolder(cls);
                            const heldByOther = holder && holder.id !== teacher.id;
                            return (
                              <option key={cls} value={cls}>
                                Period 1: {cls}
                                {heldByOther ? ` (Reassign from ${holder.name})` : ''}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Class Coverage & Period 1 Audit Panel */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-base font-semibold text-slate-900">
              {meta.classUnitLabel} Coverage &amp; Period 1 Status
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Verify every class has assigned teachers and review Period 1 locks.
            </p>

            <ul className="mt-4 divide-y divide-slate-200">
              {institution.classes.map((cls) => {
                const count = teachers.filter((t) =>
                  t.assignedClasses.includes(cls)
                ).length;
                const fpTeacher = getFirstPeriodHolder(cls);
                const wing = institution.classWings?.[cls];

                return (
                  <li key={cls} className="py-3 flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">
                        {cls}
                        {isCombined && wing && (
                          <span className="ml-1.5 text-xs font-normal text-slate-500">
                            · {wing === 'college' ? 'College' : 'School'}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {fpTeacher ? (
                          <span className="text-blue-700 font-medium">
                            Period 1: {fpTeacher.name}
                          </span>
                        ) : (
                          <span>Period 1: Auto-assigned</span>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      {count > 0 ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span className="tabular-nums">{count} teachers</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>0 teachers</span>
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-6 pt-5 border-t border-slate-200 space-y-3">
              <button
                type="button"
                onClick={handleGenerateClick}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer"
              >
                <span>Generate Full Timetable</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onBack}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Daily Periods</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
};
