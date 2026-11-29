import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Plus, Trash2 } from 'lucide-react';
import { ClassWing, InstitutionDetails, InstitutionType } from '../types/timetable';
import { ALL_DAYS, INSTITUTION_META } from '../utils/scheduler';

interface InstitutionDetailsStepProps {
  institutionType: InstitutionType;
  initialDetails: InstitutionDetails;
  onBack: () => void;
  onComplete: (details: InstitutionDetails) => void;
}

export const InstitutionDetailsStep: React.FC<InstitutionDetailsStepProps> = ({
  institutionType,
  initialDetails,
  onBack,
  onComplete,
}) => {
  const meta = INSTITUTION_META[institutionType];
  const isCombined = institutionType === 'school_college';

  const [institutionName, setInstitutionName] = useState(
    initialDetails.institutionName
  );
  const [principalName, setPrincipalName] = useState(
    initialDetails.principalName
  );
  const [sessionLabel, setSessionLabel] = useState(
    initialDetails.sessionLabel || 'Academic Session 2026–2027'
  );
  const [workingDays, setWorkingDays] = useState<string[]>(
    initialDetails.workingDays.length > 0
      ? initialDetails.workingDays
      : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
  );
  const [classes, setClasses] = useState<string[]>(initialDetails.classes);
  const [classWings, setClassWings] = useState<Record<string, ClassWing>>(
    initialDetails.classWings || {}
  );
  const [newClassInput, setNewClassInput] = useState('');
  const [newClassWing, setNewClassWing] = useState<ClassWing>('school');
  const [error, setError] = useState<string | null>(null);

  const toggleDay = (day: string) => {
    setWorkingDays((prev) => {
      if (prev.includes(day)) {
        if (prev.length <= 1) return prev;
        return prev.filter((d) => d !== day);
      }
      return ALL_DAYS.filter((d) => d === day || prev.includes(d));
    });
  };

  const addClass = () => {
    const clean = newClassInput.trim();
    if (!clean) {
      setError(`Please type a ${meta.classUnitLabel.toLowerCase()} name before adding.`);
      return;
    }
    if (classes.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      setError(`"${clean}" is already in your ${meta.classUnitPlural.toLowerCase()} list.`);
      return;
    }
    setClasses((prev) => [...prev, clean]);
    if (isCombined) {
      setClassWings((prev) => ({ ...prev, [clean]: newClassWing }));
    }
    setNewClassInput('');
    setError(null);
  };

  const removeClass = (target: string) => {
    setClasses((prev) => prev.filter((c) => c !== target));
    setClassWings((prev) => {
      const next = { ...prev };
      delete next[target];
      return next;
    });
  };

  const toggleExistingWing = (target: string) => {
    setClassWings((prev) => ({
      ...prev,
      [target]: prev[target] === 'college' ? 'school' : 'college',
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!institutionName.trim()) {
      setError(`Please enter your ${meta.institutionNameLabel}.`);
      return;
    }
    if (!principalName.trim()) {
      setError(`Please enter the ${meta.headTitleLabel}.`);
      return;
    }
    if (classes.length === 0) {
      setError(
        `Please enter at least one ${meta.classUnitLabel.toLowerCase()} yourself before continuing.`
      );
      return;
    }
    setError(null);
    onComplete({
      institutionName: institutionName.trim(),
      principalName: principalName.trim(),
      sessionLabel: sessionLabel.trim() || 'Academic Session 2026–2027',
      workingDays,
      classes,
      classWings: isCombined ? classWings : undefined,
    });
  };

  return (
    <section className="max-w-5xl mx-auto px-6 py-10">
      <div className="mb-8">
        <p className="font-mono text-xs font-semibold text-blue-700">
          Step 02 of 05 · {meta.label} Profile
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1.5">
          {meta.label} Details &amp; Your {meta.classUnitPlural}
        </h1>
        <p className="text-slate-600 mt-1.5 max-w-2xl">
          Enter your {meta.institutionNameLabel.toLowerCase()},{' '}
          {meta.headTitleLabel.toLowerCase()}, working days, and add every{' '}
          {meta.classUnitLabel.toLowerCase()} you want included in the timetable.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left: Institution & Principal Details */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <label
              htmlFor="inst-name"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              {meta.institutionNameLabel}
            </label>
            <input
              id="inst-name"
              type="text"
              value={institutionName}
              onChange={(e) => setInstitutionName(e.target.value)}
              placeholder={meta.institutionPlaceholder}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="principal-name"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              {meta.headTitleLabel}
            </label>
            <input
              id="principal-name"
              type="text"
              value={principalName}
              onChange={(e) => setPrincipalName(e.target.value)}
              placeholder={meta.headPlaceholder}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="session-label"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Academic Term / Session
            </label>
            <input
              id="session-label"
              type="text"
              value={sessionLabel}
              onChange={(e) => setSessionLabel(e.target.value)}
              placeholder="e.g., Academic Session 2026–2027"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-800 mb-2">
              Working Days ({workingDays.length} days selected)
            </span>
            <div className="flex flex-wrap gap-2">
              {ALL_DAYS.map((day) => {
                const active = workingDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: User-Entered Classes / Sections Manager */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Enter Your {meta.classUnitPlural}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isCombined
                  ? 'Add both School classes and College sections below and tag each wing.'
                  : `Type each ${meta.classUnitLabel.toLowerCase()} name and click Add.`}
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
              {classes.length} added
            </span>
          </div>

          {isCombined && (
            <div className="mt-4 flex items-center gap-2">
              <span className="text-xs font-medium text-slate-600">Wing:</span>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setNewClassWing('school')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    newClassWing === 'school'
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  School Wing
                </button>
                <button
                  type="button"
                  onClick={() => setNewClassWing('college')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    newClassWing === 'college'
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  College Wing
                </button>
              </div>
            </div>
          )}

          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={newClassInput}
              onChange={(e) => setNewClassInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addClass();
                }
              }}
              placeholder={meta.classInputPlaceholder}
              className="flex-1 px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="button"
              onClick={addClass}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>

          {/* List of user-entered classes */}
          <ul className="mt-5 divide-y divide-slate-200 border border-slate-200 rounded-lg max-h-72 overflow-y-auto">
            {classes.length === 0 ? (
              <li className="py-8 px-4 text-center text-sm text-slate-500">
                No {meta.classUnitPlural.toLowerCase()} added yet. Type a name above and click Add.
              </li>
            ) : (
              classes.map((cls, idx) => {
                const wing = classWings[cls] || 'school';
                return (
                  <li
                    key={cls}
                    className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs text-slate-400 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-sm font-medium text-slate-900 truncate">
                        {cls}
                      </span>
                      {isCombined && (
                        <button
                          type="button"
                          onClick={() => toggleExistingWing(cls)}
                          title="Click to switch between School and College wing"
                          className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          · {wing === 'college' ? 'College' : 'School'}
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${cls}`}
                      onClick={() => removeClass(cls)}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>

        {/* Footer Controls */}
        <div className="lg:col-span-12 space-y-4">
          {error && (
            <div
              role="alert"
              className="p-3.5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg"
            >
              {error}
            </div>
          )}

          <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Sign Up</span>
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Continue to Daily Periods</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>
    </section>
  );
};
