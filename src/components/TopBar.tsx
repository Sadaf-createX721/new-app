import React from 'react';
import { AppStep } from '../types/timetable';

interface TopBarProps {
  currentStep: AppStep;
  onNavigate: (step: AppStep) => void;
  hasGeneratedTimetable: boolean;
  canJumpToStep: (step: AppStep) => boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentStep,
  onNavigate,
  hasGeneratedTimetable,
  canJumpToStep,
}) => {
  const isLanding = currentStep === 'landing';

  const scrollToSection = (id: string) => {
    if (!isLanding) {
      onNavigate('landing');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Left-side Createx Logo */}
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="28" height="28" rx="7" fill="#1D4ED8" />
            <path
              d="M19 9.5C17.8 8.4 16.2 7.75 14.4 7.75C10.7 7.75 7.75 10.55 7.75 14C7.75 17.45 10.7 20.25 14.4 20.25C16.25 20.25 17.85 19.6 19.05 18.45"
              stroke="white"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <rect x="14.5" y="12.5" width="6" height="3" rx="1.5" fill="#93C5FD" />
          </svg>
          <span>Createx</span>
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        {isLanding ? (
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={() => scrollToSection('workflow')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Workflow
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('institutions')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Institutions
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('constraints')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              First-Period Rule
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('preview')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sample Grid
            </button>
          </nav>
        ) : (
          <nav
            aria-label="Builder navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={() => onNavigate('signup')}
              className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:underline underline-offset-4 ${
                currentStep === 'signup' ? 'text-blue-700 font-semibold' : 'hover:text-slate-900'
              }`}
            >
              Account
            </button>
            <button
              type="button"
              disabled={!canJumpToStep('institution')}
              onClick={() => onNavigate('institution')}
              className={`transition-colors whitespace-nowrap shrink-0 ${
                !canJumpToStep('institution')
                  ? 'text-slate-300 cursor-not-allowed'
                  : currentStep === 'institution'
                  ? 'text-blue-700 font-semibold cursor-pointer'
                  : 'hover:text-slate-900 hover:underline underline-offset-4 cursor-pointer'
              }`}
            >
              Institution
            </button>
            <button
              type="button"
              disabled={!canJumpToStep('periods')}
              onClick={() => onNavigate('periods')}
              className={`transition-colors whitespace-nowrap shrink-0 ${
                !canJumpToStep('periods')
                  ? 'text-slate-300 cursor-not-allowed'
                  : currentStep === 'periods'
                  ? 'text-blue-700 font-semibold cursor-pointer'
                  : 'hover:text-slate-900 hover:underline underline-offset-4 cursor-pointer'
              }`}
            >
              Periods
            </button>
            <button
              type="button"
              disabled={!canJumpToStep('teachers')}
              onClick={() => onNavigate('teachers')}
              className={`transition-colors whitespace-nowrap shrink-0 ${
                !canJumpToStep('teachers')
                  ? 'text-slate-300 cursor-not-allowed'
                  : currentStep === 'teachers'
                  ? 'text-blue-700 font-semibold cursor-pointer'
                  : 'hover:text-slate-900 hover:underline underline-offset-4 cursor-pointer'
              }`}
            >
              Teachers
            </button>
          </nav>
        )}

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          {isLanding ? (
            <button
              type="button"
              onClick={() => onNavigate('signup')}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              Start Timetable
            </button>
          ) : hasGeneratedTimetable && currentStep !== 'timetable' ? (
            <button
              type="button"
              onClick={() => onNavigate('timetable')}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              View Timetable
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Back to Home
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
