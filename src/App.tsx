import { useEffect, useMemo, useState } from 'react';
import { LandingView } from './components/LandingView';
import { TopBar } from './components/TopBar';
import { StepStepper } from './components/StepStepper';
import { SignUpStep } from './components/SignUpStep';
import { InstitutionDetailsStep } from './components/InstitutionDetailsStep';
import { PeriodsConfigStep } from './components/PeriodsConfigStep';
import { TeachersAssignmentStep } from './components/TeachersAssignmentStep';
import { TimetableResultView } from './components/TimetableResultView';
import {
  AccountProfile,
  AppStep,
  InstitutionDetails,
  InstitutionType,
  PeriodConfig,
  TeacherEntry,
} from './types/timetable';
import {
  generateConflictFreeTimetable,
  INSTITUTION_META,
} from './utils/scheduler';

const STORAGE_KEY = 'createx_state_v1';

interface PersistedState {
  profile: AccountProfile;
  institution: InstitutionDetails;
  periodConfig: PeriodConfig;
  teachers: TeacherEntry[];
  highestStepReached: number;
}

const STEP_ORDER: AppStep[] = [
  'landing',
  'signup',
  'institution',
  'periods',
  'teachers',
  'timetable',
];

function getDefaultState(type: InstitutionType = 'school'): PersistedState {
  const meta = INSTITUTION_META[type];
  return {
    profile: {
      fullName: '',
      email: '',
      institutionType: type,
    },
    institution: {
      institutionName: '',
      principalName: '',
      sessionLabel: 'Academic Session 2026–2027',
      workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      classes: [],
      classWings: {},
    },
    periodConfig: {
      periodsPerDay: 0,
      startTime: meta.defaultStartTime,
      periodDurationMins: meta.defaultDuration,
      hasBreak: true,
      breakAfterPeriod: 3,
      breakDurationMins: 20,
    },
    teachers: [],
    highestStepReached: 0,
  };
}

export default function App() {
  const [savedFlag, setSavedFlag] = useState(false);
  const [currentStep, setCurrentStep] = useState<AppStep>('landing');
  const [shuffleSeed, setShuffleSeed] = useState(1);

  const [state, setState] = useState<PersistedState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedState;
        if (parsed?.profile && parsed?.institution && parsed?.periodConfig) {
          return parsed;
        }
      }
    } catch {
      // Ignore invalid localStorage payload
    }
    return getDefaultState('school');
  });

  useEffect(() => {
    setSavedFlag(
      Boolean(state.profile.email || state.institution.institutionName)
    );
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const canJumpToStep = (step: AppStep): boolean => {
    if (step === 'landing' || step === 'signup') return true;
    const idx = STEP_ORDER.indexOf(step);
    return idx <= state.highestStepReached;
  };

  const navigateTo = (step: AppStep) => {
    setCurrentStep(step);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartFromLanding = (preselectedType?: InstitutionType) => {
    if (preselectedType && preselectedType !== state.profile.institutionType) {
      const meta = INSTITUTION_META[preselectedType];
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, institutionType: preselectedType },
        periodConfig: {
          ...prev.periodConfig,
          periodDurationMins: meta.defaultDuration,
          startTime: meta.defaultStartTime,
        },
      }));
    }
    navigateTo('signup');
  };

  const handleResumeDraft = () => {
    const step = STEP_ORDER[Math.max(1, state.highestStepReached)] || 'signup';
    navigateTo(step);
  };

  const handleSignUpComplete = (profile: AccountProfile) => {
    const typeChanged = profile.institutionType !== state.profile.institutionType;
    const meta = INSTITUTION_META[profile.institutionType];

    setState((prev) => ({
      ...prev,
      profile,
      institution: typeChanged
        ? {
            ...prev.institution,
            classes: [],
            classWings: {},
          }
        : prev.institution,
      periodConfig: typeChanged
        ? {
            ...prev.periodConfig,
            periodDurationMins: meta.defaultDuration,
            startTime: meta.defaultStartTime,
          }
        : prev.periodConfig,
      teachers: typeChanged ? [] : prev.teachers,
      highestStepReached: Math.max(prev.highestStepReached, 2),
    }));
    navigateTo('institution');
  };

  const handleInstitutionComplete = (institution: InstitutionDetails) => {
    // Prune any class references from teachers if classes were removed
    const validSet = new Set(institution.classes);
    const cleanedTeachers = state.teachers.map((t) => ({
      ...t,
      assignedClasses: t.assignedClasses.filter((c) => validSet.has(c)),
      firstPeriodClass:
        t.firstPeriodClass && validSet.has(t.firstPeriodClass)
          ? t.firstPeriodClass
          : null,
    }));

    setState((prev) => ({
      ...prev,
      institution,
      teachers: cleanedTeachers,
      highestStepReached: Math.max(prev.highestStepReached, 3),
    }));
    navigateTo('periods');
  };

  const handlePeriodsComplete = (periodConfig: PeriodConfig) => {
    setState((prev) => ({
      ...prev,
      periodConfig,
      highestStepReached: Math.max(prev.highestStepReached, 4),
    }));
    navigateTo('teachers');
  };

  const handleTeachersComplete = (teachers: TeacherEntry[]) => {
    setState((prev) => ({
      ...prev,
      teachers,
      highestStepReached: Math.max(prev.highestStepReached, 5),
    }));
    navigateTo('timetable');
  };

  const generatedTimetable = useMemo(() => {
    if (
      state.institution.classes.length === 0 ||
      state.teachers.length === 0
    ) {
      return null;
    }
    return generateConflictFreeTimetable(
      state.institution,
      state.periodConfig,
      state.teachers,
      shuffleSeed
    );
  }, [state.institution, state.periodConfig, state.teachers, shuffleSeed]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        currentStep={currentStep}
        onNavigate={navigateTo}
        hasGeneratedTimetable={Boolean(
          generatedTimetable && state.highestStepReached >= 5
        )}
        canJumpToStep={canJumpToStep}
      />

      {currentStep !== 'landing' && (
        <StepStepper
          currentStep={currentStep}
          onSelectStep={navigateTo}
          canJumpToStep={canJumpToStep}
        />
      )}

      <div className="flex-1">
        {currentStep === 'landing' && (
          <LandingView
            onStartSignUp={handleStartFromLanding}
            hasSavedDraft={savedFlag}
            onContinueDraft={handleResumeDraft}
          />
        )}

        {currentStep === 'signup' && (
          <SignUpStep
            initialProfile={state.profile}
            onComplete={handleSignUpComplete}
          />
        )}

        {currentStep === 'institution' && (
          <InstitutionDetailsStep
            institutionType={state.profile.institutionType}
            initialDetails={state.institution}
            onBack={() => navigateTo('signup')}
            onComplete={handleInstitutionComplete}
          />
        )}

        {currentStep === 'periods' && (
          <PeriodsConfigStep
            institutionType={state.profile.institutionType}
            initialConfig={state.periodConfig}
            onBack={() => navigateTo('institution')}
            onComplete={handlePeriodsComplete}
          />
        )}

        {currentStep === 'teachers' && (
          <TeachersAssignmentStep
            institutionType={state.profile.institutionType}
            institution={state.institution}
            initialTeachers={state.teachers}
            onBack={() => navigateTo('periods')}
            onGenerate={handleTeachersComplete}
          />
        )}

        {currentStep === 'timetable' && generatedTimetable && (
          <TimetableResultView
            institutionType={state.profile.institutionType}
            institution={state.institution}
            teachers={state.teachers}
            timetable={generatedTimetable}
            onShuffle={() => setShuffleSeed((s) => s + 1)}
            onEditTeachers={() => navigateTo('teachers')}
            onEditInstitution={() => navigateTo('institution')}
          />
        )}
      </div>
    </div>
  );
}
