import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Coffee } from 'lucide-react';
import { InstitutionType, PeriodConfig } from '../types/timetable';
import { computePeriodTimings, INSTITUTION_META } from '../utils/scheduler';

interface PeriodsConfigStepProps {
  institutionType: InstitutionType;
  initialConfig: PeriodConfig;
  onBack: () => void;
  onComplete: (config: PeriodConfig) => void;
}

export const PeriodsConfigStep: React.FC<PeriodsConfigStepProps> = ({
  institutionType,
  initialConfig,
  onBack,
  onComplete,
}) => {
  const meta = INSTITUTION_META[institutionType];
  const [periodsInput, setPeriodsInput] = useState<string>(
    initialConfig.periodsPerDay > 0 ? String(initialConfig.periodsPerDay) : ''
  );
  const [startTime, setStartTime] = useState(initialConfig.startTime);
  const [durationInput, setDurationInput] = useState<string>(
    initialConfig.periodDurationMins > 0
      ? String(initialConfig.periodDurationMins)
      : '40'
  );
  const [hasBreak, setHasBreak] = useState(initialConfig.hasBreak);
  const [breakAfterPeriod, setBreakAfterPeriod] = useState(
    initialConfig.breakAfterPeriod || 3
  );
  const [breakDurationInput, setBreakDurationInput] = useState<string>(
    initialConfig.breakDurationMins > 0
      ? String(initialConfig.breakDurationMins)
      : '20'
  );
  const [error, setError] = useState<string | null>(null);

  const parsedPeriods = Math.max(0, Math.min(16, Number(periodsInput) || 0));
  const parsedDuration = Math.max(15, Math.min(180, Number(durationInput) || 40));
  const parsedBreakDuration = Math.max(
    5,
    Math.min(120, Number(breakDurationInput) || 20)
  );

  const currentConfig: PeriodConfig = {
    periodsPerDay: parsedPeriods,
    startTime,
    periodDurationMins: parsedDuration,
    hasBreak,
    breakAfterPeriod: Math.min(
      Math.max(1, breakAfterPeriod),
      Math.max(1, parsedPeriods - 1)
    ),
    breakDurationMins: parsedBreakDuration,
  };

  const previewTimings = useMemo(
    () => computePeriodTimings(currentConfig),
    [
      parsedPeriods,
      startTime,
      parsedDuration,
      hasBreak,
      breakAfterPeriod,
      parsedBreakDuration,
    ]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(periodsInput);
    if (!periodsInput.trim() || Number.isNaN(num) || num < 1 || num > 16) {
      setError('Please enter how many periods per day (between 1 and 16).');
      return;
    }
    const dur = Number(durationInput);
    if (!durationInput.trim() || Number.isNaN(dur) || dur < 15 || dur > 180) {
      setError('Please enter a valid period duration between 15 and 180 minutes.');
      return;
    }
    setError(null);
    onComplete({
      ...currentConfig,
      periodsPerDay: num,
      periodDurationMins: dur,
      breakDurationMins: parsedBreakDuration,
    });
  };

  return (
    <section className="max-w-5xl mx-auto px-6 py-10">
      <div className="mb-8">
        <p className="font-mono text-xs font-semibold text-blue-700">
          Step 03 of 05 · Bell Schedule
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1.5">
          Enter how many periods per day
        </h1>
        <p className="text-slate-600 mt-1.5 max-w-2xl">
          Specify the exact number of daily periods for your {meta.label.toLowerCase()},
          along with start time, duration per period, and optional break interval.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left: User-Entered Period Controls */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div>
            <label
              htmlFor="periods-count"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Total Periods Per Day (1 – 16)
            </label>
            <input
              id="periods-count"
              type="number"
              min={1}
              max={16}
              value={periodsInput}
              onChange={(e) => {
                setPeriodsInput(e.target.value);
                const val = Number(e.target.value);
                if (val > 1 && breakAfterPeriod >= val) {
                  setBreakAfterPeriod(val - 1);
                }
              }}
              placeholder="Enter number of periods (e.g. 7 or 8)"
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="start-time"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                First Bell Start Time
              </label>
              <input
                id="start-time"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="period-duration"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Minutes Per Period
              </label>
              <input
                id="period-duration"
                type="number"
                min={15}
                max={180}
                value={durationInput}
                onChange={(e) => setDurationInput(e.target.value)}
                placeholder="e.g. 40"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {/* Break toggle */}
          <div className="pt-4 border-t border-slate-200 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Include Break / Recess Interval
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Automatically inserts a break row in your master timetable.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={hasBreak}
                onClick={() => setHasBreak((prev) => !prev)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  hasBreak
                    ? 'bg-blue-700 text-white border-blue-700'
                    : 'bg-slate-100 text-slate-700 border-slate-300'
                }`}
              >
                {hasBreak ? 'Break Enabled' : 'No Break'}
              </button>
            </div>

            {hasBreak && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="break-after"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Break After Which Period?
                  </label>
                  <select
                    id="break-after"
                    value={currentConfig.breakAfterPeriod}
                    onChange={(e) => setBreakAfterPeriod(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {Array.from(
                      { length: Math.max(1, parsedPeriods - 1) },
                      (_, idx) => idx + 1
                    ).map((p) => (
                      <option key={p} value={p}>
                        After Period {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="break-mins"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Break Duration (Minutes)
                  </label>
                  <input
                    id="break-mins"
                    type="number"
                    min={5}
                    max={120}
                    value={breakDurationInput}
                    onChange={(e) => setBreakDurationInput(e.target.value)}
                    placeholder="e.g. 20"
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg"
            >
              {error}
            </div>
          )}
        </div>

        {/* Right: Live Bell Schedule Preview */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Daily Bell Schedule Preview
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Updates live as you type your periods and timings
              </p>
            </div>
            <span className="font-mono text-xs text-slate-600 tabular-nums">
              {parsedPeriods} periods
            </span>
          </div>

          {previewTimings.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Enter the number of periods per day on the left to preview your bell schedule.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-5">Slot</th>
                  <th className="py-2.5 px-5 text-right">Start – End Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {previewTimings.map((slot, idx) => (
                  <tr
                    key={`${slot.label}-${idx}`}
                    className={
                      slot.type === 'break' ? 'bg-amber-50/60' : 'hover:bg-slate-50'
                    }
                  >
                    <td className="py-2.5 px-5 font-medium text-slate-900">
                      {slot.type === 'break' ? (
                        <span className="inline-flex items-center gap-2 text-amber-800">
                          <Coffee className="w-4 h-4" />
                          <span>{slot.label}</span>
                        </span>
                      ) : (
                        <span>
                          {slot.label}
                          {slot.periodNumber === 1 && (
                            <span className="ml-2 text-xs font-normal text-blue-700">
                              · First Period Lock Eligible
                            </span>
                          )}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-5 text-right font-mono text-xs text-slate-700 tabular-nums">
                      {slot.startTime} – {slot.endTime}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer */}
        <div className="lg:col-span-12 flex items-center justify-between gap-4 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to {meta.label} Details</span>
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Continue to Faculty &amp; First Period</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </section>
  );
};
