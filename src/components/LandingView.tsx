import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  Clock,
  GraduationCap,
  Layers,
  Lock,
  School,
  Users,
} from 'lucide-react';
import { InstitutionType } from '../types/timetable';

interface LandingViewProps {
  onStartSignUp: (preselectedType?: InstitutionType) => void;
  hasSavedDraft: boolean;
  onContinueDraft: () => void;
}

const SAMPLE_CLASSES = ['Class 8', 'Class 9', 'Class 10'];
const SAMPLE_ROWS = [
  {
    period: 'Period 1',
    time: '08:00 - 08:40',
    isLock: true,
    cells: [
      { teacher: 'Mr. Tariq', subject: 'Mathematics' },
      { teacher: 'Ms. Ayesha', subject: 'English' },
      { teacher: 'Mr. Bilal', subject: 'Physics' },
    ],
  },
  {
    period: 'Period 2',
    time: '08:40 - 09:20',
    isLock: false,
    cells: [
      { teacher: 'Mrs. Nadia', subject: 'Urdu' },
      { teacher: 'Mr. Tariq', subject: 'Mathematics' },
      { teacher: 'Ms. Ayesha', subject: 'English' },
    ],
  },
  {
    period: 'Period 3',
    time: '09:20 - 10:00',
    isLock: false,
    cells: [
      { teacher: 'Mr. Salman', subject: 'Computer' },
      { teacher: 'Mr. Bilal', subject: 'Physics' },
      { teacher: 'Mrs. Nadia', subject: 'Urdu' },
    ],
  },
];

export const LandingView: React.FC<LandingViewProps> = ({
  onStartSignUp,
  hasSavedDraft,
  onContinueDraft,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <main className="bg-slate-50">
      {/* Hero Split Section */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Copy */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-sm font-medium text-blue-700 mb-4">
                Createx Academic Scheduler · School · College · School &amp; College · University
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12] [text-wrap:balance] max-w-xl">
                Conflict-free timetables built around your institution.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Create a complete, zero-clash weekly schedule in five guided steps.
                Specify your institution type, principal and class roster, daily bell
                periods, and lock each teacher&apos;s exclusive first period without double-booking.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onStartSignUp()}
                  className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  <span>Create Timetable Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {hasSavedDraft && (
                  <button
                    type="button"
                    onClick={onContinueDraft}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Resume Saved Setup</span>
                  </button>
                )}
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
              <span>Zero Teacher Clashes</span>
              <span aria-hidden="true">·</span>
              <span>Exclusive Period 1 Locking</span>
              <span aria-hidden="true">·</span>
              <span>Print &amp; CSV Export Ready</span>
            </div>
          </div>

          {/* Right Media */}
          <div className="lg:col-span-6">
            <div className="h-full min-h-[320px] lg:min-h-[420px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/hero_academic_campus_1795916363676.jpg"
                  alt="Modern sunlit academic campus library atrium with oak study tables"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-10 bg-gradient-to-br from-slate-100 to-blue-50 text-center">
                  <School className="w-12 h-12 text-blue-700 mb-3" />
                  <p className="font-display text-lg font-semibold text-slate-800">
                    Academic Master Scheduler
                  </p>
                  <p className="text-sm text-slate-500 mt-1">
                    Structured schedules for schools, colleges, and universities.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-width 4-Column Capability Strip */}
        <div
          id="workflow"
          className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="font-mono text-xs font-semibold text-blue-700 tabular-nums mb-2">
              01. Sign Up &amp; Category
            </p>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Institution Mode
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Choose School, College, or University to tailor class labels and academic structure.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="font-mono text-xs font-semibold text-blue-700 tabular-nums mb-2">
              02. Leadership &amp; Classes
            </p>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Principal &amp; Roster
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Enter your institution name, principal or dean name, working days, and active classes.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="font-mono text-xs font-semibold text-blue-700 tabular-nums mb-2">
              03. Bell Schedule
            </p>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Daily Period Count
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Configure total daily periods, period minutes, start time, and recess break timing.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="font-mono text-xs font-semibold text-blue-700 tabular-nums mb-2">
              04. Faculty &amp; Locks
            </p>
            <h2 className="font-display text-base font-semibold text-slate-900">
              First-Period Exclusivity
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Assign teachers to classes and lock their Period 1 class so it never clashes elsewhere.
            </p>
          </div>
        </div>
      </section>

      {/* Institution Types Section */}
      <section id="institutions" className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 [text-wrap:balance]">
              Tailored setup for every academic level
            </h2>
            <p className="mt-2.5 text-slate-600">
              Select your institution type during sign-up and the entire workflow adapts
              automatically to your terminology and class structure.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <button
              type="button"
              onClick={() => onStartSignUp('school')}
              className="text-left bg-slate-50 hover:bg-white border border-slate-200 hover:border-blue-600 rounded-xl p-6 transition-colors cursor-pointer group"
            >
              <School className="w-7 h-7 text-blue-700 mb-4" />
              <h3 className="font-display text-lg font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                School
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                For Primary, Middle, and High Schools. Enter your School Name, Principal
                Name, classes, periods, and teachers directly.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-blue-700">
                <span>Start School Setup</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onStartSignUp('college')}
              className="text-left bg-slate-50 hover:bg-white border border-slate-200 hover:border-blue-600 rounded-xl p-6 transition-colors cursor-pointer group"
            >
              <Building2 className="w-7 h-7 text-blue-700 mb-4" />
              <h3 className="font-display text-lg font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                College
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                For Intermediate and Degree Colleges. Enter your College Name, Principal
                or Dean Name, and program sections.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-blue-700">
                <span>Start College Setup</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onStartSignUp('school_college')}
              className="text-left bg-slate-50 hover:bg-white border border-slate-200 hover:border-blue-600 rounded-xl p-6 transition-colors cursor-pointer group"
            >
              <Layers className="w-7 h-7 text-blue-700 mb-4" />
              <h3 className="font-display text-lg font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                School &amp; College
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Combined campus mode to schedule both School classes and College sections
                together with unified clash prevention.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-blue-700">
                <span>Start Combined Setup</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onStartSignUp('university')}
              className="text-left bg-slate-50 hover:bg-white border border-slate-200 hover:border-blue-600 rounded-xl p-6 transition-colors cursor-pointer group"
            >
              <GraduationCap className="w-7 h-7 text-blue-700 mb-4" />
              <h3 className="font-display text-lg font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                University
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                For University Departments and Semesters. Enter University/Dept Name, Dean
                or HoD Name, and semester batches.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-blue-700">
                <span>Start University Setup</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Constraint & Sample Grid Section */}
      <section id="constraints" className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 [text-wrap:balance]">
              Strict First-Period Exclusivity &amp; Clash Prevention
            </h2>
            <p className="mt-3 text-slate-600 leading-relaxed">
              When you assign a teacher&apos;s First Period to a specific class, the solver
              guarantees two unbreakable rules across every working day:
            </p>

            <div className="mt-6 space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4 text-blue-700" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    One Teacher, One First-Period Class
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    If Mr. Tariq has Period 1 in Class 8, he is automatically blocked from
                    holding Period 1 in Class 9, Class 10, or any other class.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4 text-emerald-700" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Zero Simultaneous Teacher Clashes
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    No teacher is ever placed in two classrooms during the same period,
                    while distributing periods evenly across the week.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-slate-700" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Automatic Bell Timings &amp; Break Slots
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    Set your period count, duration, and recess timing once—every table
                    displays exact start and end times.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Sample Grid Preview */}
          <div id="preview" className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Sample Master Matrix Preview
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Monday · Period 1 locked per class without teacher overlap
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <CalendarCheck2 className="w-4 h-4" />
                <span>0 Clashes Verified</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Period &amp; Time</th>
                    {SAMPLE_CLASSES.map((cls) => (
                      <th key={cls} className="py-3 px-4">
                        {cls}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {SAMPLE_ROWS.map((row) => (
                    <tr key={row.period} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-semibold text-slate-900">{row.period}</div>
                        <div className="font-mono text-xs text-slate-500 tabular-nums">
                          {row.time}
                        </div>
                      </td>
                      {row.cells.map((cell, idx) => (
                        <td key={idx} className="py-3.5 px-4">
                          <div className="font-medium text-slate-900">{cell.subject}</div>
                          <div className="text-xs text-slate-600 mt-0.5">{cell.teacher}</div>
                          {row.isLock && (
                            <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-blue-700">
                              <Lock className="w-3 h-3" />
                              <span>1st Period Lock</span>
                            </div>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <span className="font-display font-semibold text-slate-800">Createx</span>
          <div className="flex items-center gap-6">
            <span>School · College · School &amp; College · University Timetable Builder</span>
          </div>
        </div>
      </footer>
    </main>
  );
};
