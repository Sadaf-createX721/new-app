import React from 'react';
import { Check } from 'lucide-react';
import { AppStep } from '../types/timetable';

interface StepStepperProps {
  currentStep: AppStep;
  onSelectStep: (step: AppStep) => void;
  canJumpToStep: (step: AppStep) => boolean;
}

const STEPS: Array<{ key: AppStep; num: string; label: string }> = [
  { key: 'signup', num: '01', label: 'Sign Up & Type' },
  { key: 'institution', num: '02', label: 'Institution & Classes' },
  { key: 'periods', num: '03', label: 'Daily Periods' },
  { key: 'teachers', num: '04', label: 'Faculty & 1st Period' },
  { key: 'timetable', num: '05', label: 'Full Timetable' },
];

export const StepStepper: React.FC<StepStepperProps> = ({
  currentStep,
  onSelectStep,
  canJumpToStep,
}) => {
  const currentIdx = STEPS.findIndex((s) => s.key === currentStep);

  return (
    <div className="bg-white border-b border-slate-200 no-print">
      <div className="max-w-7xl mx-auto px-6 py-3.5 overflow-x-auto">
        <ol className="flex items-center justify-between gap-4 min-w-max">
          {STEPS.map((step, index) => {
            const isActive = step.key === currentStep;
            const isPast = index < currentIdx;
            const accessible = canJumpToStep(step.key);

            return (
              <li key={step.key} className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={!accessible}
                  onClick={() => accessible && onSelectStep(step.key)}
                  className={`flex items-center gap-2.5 text-left transition-colors whitespace-nowrap shrink-0 rounded-md px-2.5 py-1.5 ${
                    isActive
                      ? 'bg-blue-50 text-blue-800 font-semibold'
                      : accessible
                      ? 'text-slate-700 hover:bg-slate-100 cursor-pointer'
                      : 'text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-mono tabular-nums font-semibold ${
                      isActive
                        ? 'bg-blue-700 text-white'
                        : isPast
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {isPast ? <Check className="w-3.5 h-3.5" /> : step.num}
                  </span>
                  <span className="text-sm">{step.label}</span>
                </button>
                {index < STEPS.length - 1 && (
                  <span className="w-6 h-px bg-slate-200 hidden sm:block" aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
};
