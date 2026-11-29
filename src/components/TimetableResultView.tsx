import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Coffee,
  Download,
  Edit3,
  Lock,
  Printer,
  RefreshCw,
} from 'lucide-react';
import {
  GeneratedTimetable,
  InstitutionDetails,
  InstitutionType,
  TeacherEntry,
} from '../types/timetable';
import { exportTimetableToCsv, INSTITUTION_META } from '../utils/scheduler';

interface TimetableResultViewProps {
  institutionType: InstitutionType;
  institution: InstitutionDetails;
  teachers: TeacherEntry[];
  timetable: GeneratedTimetable;
  onShuffle: () => void;
  onEditTeachers: () => void;
  onEditInstitution: () => void;
}

type ViewMode = 'master' | 'class' | 'teacher';

export const TimetableResultView: React.FC<TimetableResultViewProps> = ({
  institutionType,
  institution,
  teachers,
  timetable,
  onShuffle,
  onEditTeachers,
  onEditInstitution,
}) => {
  const meta = INSTITUTION_META[institutionType];
  const isCombined = institutionType === 'school_college';
  const [viewMode, setViewMode] = useState<ViewMode>('master');
  const [wingFilter, setWingFilter] = useState<'all' | 'school' | 'college'>('all');
  const [selectedDay, setSelectedDay] = useState<string>(
    institution.workingDays[0] || 'Monday'
  );
  const [selectedClass, setSelectedClass] = useState<string>(
    institution.classes[0] || ''
  );
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(
    teachers[0]?.id || ''
  );
  const [highlightedTeacherId, setHighlightedTeacherId] = useState<string | null>(
    null
  );

  const visibleMasterClasses = useMemo(() => {
    if (!isCombined || wingFilter === 'all') return institution.classes;
    return institution.classes.filter(
      (cls) => (institution.classWings?.[cls] || 'school') === wingFilter
    );
  }, [institution.classes, institution.classWings, isCombined, wingFilter]);

  // Fast slot lookup
  const slotLookup = useMemo(() => {
    const map = new Map<string, (typeof timetable.slots)[number]>();
    for (const s of timetable.slots) {
      map.set(`${s.day}::${s.periodNumber}::${s.className}`, s);
    }
    return map;
  }, [timetable.slots]);

  const handleDownloadCsv = () => {
    const csv = exportTimetableToCsv(institution, timetable);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    const safeName = institution.institutionName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    anchor.download = `${safeName || 'academic'}-timetable.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const activeTeacher = teachers.find((t) => t.id === selectedTeacherId);

  return (
    <section className="max-w-7xl mx-auto px-6 py-10 space-y-6">
      {/* Official Institution Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 print-container">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
              <span className="text-blue-700 font-semibold">{meta.label} Timetable</span>
              <span aria-hidden="true">·</span>
              <span>{institution.sessionLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {institution.workingDays.length} Working Days
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1.5">
              {institution.institutionName}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {meta.headTitleLabel}:{' '}
              <span className="font-semibold text-slate-900">
                {institution.principalName}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 no-print">
            <button
              type="button"
              onClick={onShuffle}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Shuffle Slots</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Timetable</span>
            </button>
          </div>
        </div>

        {/* 4-Column Verification Metrics */}
        <div className="mt-6 pt-6 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <p className="text-xs text-slate-500">Schedule Coverage</p>
            <p className="font-mono text-lg font-bold text-slate-900 tabular-nums mt-0.5">
              {timetable.audit.filledSlots} / {timetable.audit.totalSlots} slots (
              {timetable.audit.coveragePercent}%)
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">First Period Locks Enforced</p>
            <p className="font-mono text-lg font-bold text-slate-900 tabular-nums mt-0.5">
              {timetable.audit.firstPeriodLocksCount} {meta.classUnitPlural.toLowerCase()}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Simultaneous Teacher Clashes</p>
            <p className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-sm font-bold text-emerald-700 tabular-nums">
              <CheckCircle2 className="w-4 h-4" />
              <span>{timetable.audit.teacherClashes} Clashes Verified</span>
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Period 1 Exclusivity Rule</p>
            <p className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-sm font-bold text-emerald-700 tabular-nums">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {timetable.audit.firstPeriodExclusivityViolations} Violations Verified
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* View Mode Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setViewMode('master')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'master'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Master Matrix (All {meta.classUnitPlural})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('class')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'class'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {meta.classUnitLabel} Weekly Grid
          </button>
          <button
            type="button"
            onClick={() => setViewMode('teacher')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'teacher'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Teacher Weekly Schedule
          </button>
        </div>

        {/* Contextual sub-filter */}
        <div className="flex flex-wrap items-center gap-3">
          {viewMode === 'master' && (
            <>
              <div className="flex flex-wrap items-center gap-1.5">
                {institution.workingDays.map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedDay === day
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
              {isCombined && (
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['all', 'school', 'college'] as const).map((wing) => (
                    <button
                      key={wing}
                      type="button"
                      onClick={() => setWingFilter(wing)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        wingFilter === wing
                          ? 'bg-white text-blue-700 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {wing === 'all'
                        ? 'All'
                        : wing === 'school'
                        ? 'School Wing'
                        : 'College Wing'}
                    </button>
                  ))}
                </div>
              )}
              <select
                aria-label="Highlight teacher across matrix"
                value={highlightedTeacherId || ''}
                onChange={(e) =>
                  setHighlightedTeacherId(e.target.value || null)
                }
                className="px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="">Highlight a teacher...</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.subject})
                  </option>
                ))}
              </select>
            </>
          )}

          {viewMode === 'class' && (
            <div className="flex items-center gap-2">
              <label
                htmlFor="select-class-view"
                className="text-xs font-medium text-slate-600"
              >
                Select {meta.classUnitLabel}:
              </label>
              <select
                id="select-class-view"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="px-3.5 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {institution.classes.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>
          )}

          {viewMode === 'teacher' && (
            <div className="flex items-center gap-2">
              <label
                htmlFor="select-teacher-view"
                className="text-xs font-medium text-slate-600"
              >
                Select Teacher:
              </label>
              <select
                id="select-teacher-view"
                value={selectedTeacherId}
                onChange={(e) => setSelectedTeacherId(e.target.value)}
                className="px-3.5 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} — {t.subject}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="button"
            onClick={onEditTeachers}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-blue-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Faculty</span>
          </button>
          <button
            type="button"
            onClick={onEditInstitution}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-blue-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Institution</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: Master Matrix (Selected Day: Periods x Classes) */}
      {viewMode === 'master' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden print-container">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                {selectedDay} — Master Timetable
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Showing {visibleMasterClasses.length} {meta.classUnitPlural.toLowerCase()}.
                Click any slot to highlight that teacher&apos;s periods across the day.
              </p>
            </div>
            {highlightedTeacherId && (
              <button
                type="button"
                onClick={() => setHighlightedTeacherId(null)}
                className="text-xs font-medium text-blue-700 hover:underline cursor-pointer no-print"
              >
                Clear Highlight
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                  <th className="py-3 px-4 whitespace-nowrap min-w-[140px]">
                    Period &amp; Time
                  </th>
                  {visibleMasterClasses.map((cls) => {
                    const wing = institution.classWings?.[cls];
                    return (
                      <th key={cls} className="py-3 px-4 min-w-[165px]">
                        <div>{cls}</div>
                        {isCombined && wing && (
                          <div className="text-[11px] font-normal text-blue-700 mt-0.5">
                            {wing === 'college' ? 'College Wing' : 'School Wing'}
                          </div>
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {timetable.periodTimings.map((timing, rowIdx) => {
                  if (timing.type === 'break') {
                    return (
                      <tr key={`break-${rowIdx}`} className="bg-amber-50/70">
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="inline-flex items-center gap-2 font-semibold text-amber-900">
                            <Coffee className="w-4 h-4" />
                            <span>{timing.label}</span>
                          </div>
                          <div className="font-mono text-xs text-amber-700 tabular-nums mt-0.5">
                            {timing.startTime} – {timing.endTime}
                          </div>
                        </td>
                        <td
                          colSpan={Math.max(1, visibleMasterClasses.length)}
                          className="py-3 px-4 text-center text-xs font-medium text-amber-800"
                        >
                          Recess / Break Interval across all {meta.classUnitPlural.toLowerCase()}
                        </td>
                      </tr>
                    );
                  }

                  const pNum = timing.periodNumber!;
                  return (
                    <tr key={`period-${pNum}`} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-4 whitespace-nowrap align-top bg-slate-50/40">
                        <div className="font-semibold text-slate-900">
                          {timing.label}
                        </div>
                        <div className="font-mono text-xs text-slate-500 tabular-nums mt-0.5">
                          {timing.startTime} – {timing.endTime}
                        </div>
                      </td>

                      {visibleMasterClasses.map((cls) => {
                        const slot = slotLookup.get(`${selectedDay}::${pNum}::${cls}`);
                        const isHighlighted =
                          highlightedTeacherId &&
                          slot?.teacherId === highlightedTeacherId;
                        const isDimmed =
                          highlightedTeacherId &&
                          slot?.teacherId !== highlightedTeacherId;

                        return (
                          <td
                            key={cls}
                            onClick={() => {
                              if (slot?.teacherId) {
                                setHighlightedTeacherId((prev) =>
                                  prev === slot.teacherId ? null : slot.teacherId
                                );
                              }
                            }}
                            className={`py-3.5 px-4 align-top transition-colors ${
                              slot?.teacherId ? 'cursor-pointer' : ''
                            } ${
                              isHighlighted
                                ? 'bg-blue-50 ring-1 ring-inset ring-blue-500'
                                : isDimmed
                                ? 'opacity-45'
                                : ''
                            }`}
                          >
                            {slot?.teacherId ? (
                              <div>
                                <div className="font-semibold text-slate-900">
                                  {slot.subject}
                                </div>
                                <div className="text-xs text-slate-600 mt-0.5">
                                  {slot.teacherName}
                                </div>
                                {slot.isFirstPeriodLock && (
                                  <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-blue-700">
                                    <Lock className="w-3 h-3" />
                                    <span>1st Period Lock</span>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="text-xs text-slate-400">
                                Self-Study / Free
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 2: Class Weekly Grid (Periods x Working Days) */}
      {viewMode === 'class' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden print-container">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {selectedClass} — Full Weekly Timetable
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Complete weekly schedule for {selectedClass} across{' '}
              {institution.workingDays.length} working days
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                  <th className="py-3 px-4 whitespace-nowrap min-w-[140px]">
                    Period &amp; Time
                  </th>
                  {institution.workingDays.map((day) => (
                    <th key={day} className="py-3 px-4 min-w-[155px]">
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {timetable.periodTimings.map((timing, rowIdx) => {
                  if (timing.type === 'break') {
                    return (
                      <tr key={`break-${rowIdx}`} className="bg-amber-50/70">
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="inline-flex items-center gap-2 font-semibold text-amber-900">
                            <Coffee className="w-4 h-4" />
                            <span>{timing.label}</span>
                          </div>
                          <div className="font-mono text-xs text-amber-700 tabular-nums mt-0.5">
                            {timing.startTime} – {timing.endTime}
                          </div>
                        </td>
                        <td
                          colSpan={institution.workingDays.length}
                          className="py-3 px-4 text-center text-xs font-medium text-amber-800"
                        >
                          Break / Recess
                        </td>
                      </tr>
                    );
                  }

                  const pNum = timing.periodNumber!;
                  return (
                    <tr key={`period-${pNum}`} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-4 whitespace-nowrap align-top bg-slate-50/40">
                        <div className="font-semibold text-slate-900">
                          {timing.label}
                        </div>
                        <div className="font-mono text-xs text-slate-500 tabular-nums mt-0.5">
                          {timing.startTime} – {timing.endTime}
                        </div>
                      </td>

                      {institution.workingDays.map((day) => {
                        const slot = slotLookup.get(`${day}::${pNum}::${selectedClass}`);
                        return (
                          <td key={day} className="py-3.5 px-4 align-top">
                            {slot?.teacherId ? (
                              <div>
                                <div className="font-semibold text-slate-900">
                                  {slot.subject}
                                </div>
                                <div className="text-xs text-slate-600 mt-0.5">
                                  {slot.teacherName}
                                </div>
                                {slot.isFirstPeriodLock && (
                                  <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-blue-700">
                                    <Lock className="w-3 h-3" />
                                    <span>1st Period Lock</span>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="text-xs text-slate-400">
                                Self-Study / Free
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 3: Teacher Weekly Schedule */}
      {viewMode === 'teacher' && activeTeacher && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden print-container">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                {activeTeacher.name} — Personal Weekly Timetable
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Subject: <span className="font-medium">{activeTeacher.subject}</span>
                {activeTeacher.firstPeriodClass ? (
                  <>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span className="text-blue-700 font-medium">
                      First Period Locked Exclusively to {activeTeacher.firstPeriodClass}
                    </span>
                  </>
                ) : null}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                  <th className="py-3 px-4 whitespace-nowrap min-w-[140px]">
                    Period &amp; Time
                  </th>
                  {institution.workingDays.map((day) => (
                    <th key={day} className="py-3 px-4 min-w-[155px]">
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {timetable.periodTimings.map((timing, rowIdx) => {
                  if (timing.type === 'break') {
                    return (
                      <tr key={`break-${rowIdx}`} className="bg-amber-50/70">
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="inline-flex items-center gap-2 font-semibold text-amber-900">
                            <Coffee className="w-4 h-4" />
                            <span>{timing.label}</span>
                          </div>
                          <div className="font-mono text-xs text-amber-700 tabular-nums mt-0.5">
                            {timing.startTime} – {timing.endTime}
                          </div>
                        </td>
                        <td
                          colSpan={institution.workingDays.length}
                          className="py-3 px-4 text-center text-xs font-medium text-amber-800"
                        >
                          Break / Recess
                        </td>
                      </tr>
                    );
                  }

                  const pNum = timing.periodNumber!;
                  return (
                    <tr key={`period-${pNum}`} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-4 whitespace-nowrap align-top bg-slate-50/40">
                        <div className="font-semibold text-slate-900">
                          {timing.label}
                        </div>
                        <div className="font-mono text-xs text-slate-500 tabular-nums mt-0.5">
                          {timing.startTime} – {timing.endTime}
                        </div>
                      </td>

                      {institution.workingDays.map((day) => {
                        const assignedSlot = timetable.slots.find(
                          (s) =>
                            s.day === day &&
                            s.periodNumber === pNum &&
                            s.teacherId === activeTeacher.id
                        );

                        return (
                          <td key={day} className="py-3.5 px-4 align-top">
                            {assignedSlot ? (
                              <div>
                                <div className="font-semibold text-slate-900">
                                  {assignedSlot.className}
                                </div>
                                <div className="text-xs text-slate-600 mt-0.5">
                                  {assignedSlot.subject}
                                </div>
                                {assignedSlot.isFirstPeriodLock && (
                                  <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-blue-700">
                                    <Lock className="w-3 h-3" />
                                    <span>1st Period Lock</span>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="text-xs text-slate-400">
                                Free / Preparation
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Advisories if any */}
      {timetable.advisories.length > 0 && (
        <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-5 space-y-2 no-print">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
            <AlertCircle className="w-4 h-4" />
            <span>Scheduling Notes</span>
          </div>
          <ul className="space-y-1 text-xs text-amber-800 list-disc pl-5">
            {timetable.advisories.map((adv) => (
              <li key={adv.id}>{adv.message}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};
