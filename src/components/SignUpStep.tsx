import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  GraduationCap,
  Layers,
  School,
} from 'lucide-react';
import { AccountProfile, InstitutionType } from '../types/timetable';
import { INSTITUTION_META } from '../utils/scheduler';

interface SignUpStepProps {
  initialProfile: AccountProfile;
  onComplete: (profile: AccountProfile) => void;
}

const TYPE_OPTIONS: Array<{
  type: InstitutionType;
  title: string;
  subtitle: string;
  examples: string;
  Icon: React.FC<{ className?: string }>;
}> = [
  {
    type: 'school',
    title: 'School',
    subtitle: 'Primary, Middle & High School',
    examples: 'Prompts for School Name, Principal Name, and your School classes.',
    Icon: School,
  },
  {
    type: 'college',
    title: 'College',
    subtitle: 'Intermediate & Degree College',
    examples: 'Prompts for College Name, Principal/Dean Name, and College sections.',
    Icon: Building2,
  },
  {
    type: 'school_college',
    title: 'School & College (Combined)',
    subtitle: 'Both School & College in one timetable',
    examples: 'Create one unified timetable covering both School classes and College sections together.',
    Icon: Layers,
  },
  {
    type: 'university',
    title: 'University',
    subtitle: 'Departments, Faculties & Semesters',
    examples: 'Prompts for University/Dept Name, Dean/HoD Name, and semester batches.',
    Icon: GraduationCap,
  },
];

export const SignUpStep: React.FC<SignUpStepProps> = ({
  initialProfile,
  onComplete,
}) => {
  const [fullName, setFullName] = useState(initialProfile.fullName);
  const [email, setEmail] = useState(initialProfile.email);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [institutionType, setInstitutionType] = useState<InstitutionType>(
    initialProfile.institutionType
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Please enter your full name to create your coordinator account.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 6 && !initialProfile.email) {
      setError('Please enter a password with at least 6 characters.');
      return;
    }
    setError(null);
    onComplete({
      fullName: fullName.trim(),
      email: email.trim(),
      institutionType,
    });
  };

  const selectedMeta = INSTITUTION_META[institutionType];

  return (
    <section className="max-w-5xl mx-auto px-6 py-10">
      <div className="mb-8">
        <p className="font-mono text-xs font-semibold text-blue-700">
          Step 01 of 05 · Coordinator Sign Up
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1.5">
          Create your account &amp; choose institution type
        </h1>
        <p className="text-slate-600 mt-1.5 max-w-2xl">
          Tell us who is coordinating the schedule and whether this timetable is for a
          School, College, or University. The next steps will adapt automatically.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left: Account Form */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Coordinator Account
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Saved locally in your browser so you can resume anytime.
            </p>
          </div>

          <div>
            <label
              htmlFor="signup-name"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Full Name
            </label>
            <input
              id="signup-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Adeel Akhtar"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Work or Institutional Email
            </label>
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="coordinator@institution.edu"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="signup-password"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  initialProfile.email
                    ? 'Leave blank to keep existing password'
                    : 'Minimum 6 characters'
                }
                className="w-full px-3.5 py-2.5 pr-10 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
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
        </div>

        {/* Right: Institution Type Selection */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Select your institution category
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Choose School, College, School &amp; College (Combined), or University.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3.5">
              {TYPE_OPTIONS.map(({ type, title, subtitle, examples, Icon }) => {
                const selected = institutionType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setInstitutionType(type)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors flex items-start gap-4 cursor-pointer ${
                      selected
                        ? 'bg-blue-50/70 border-blue-600 ring-1 ring-blue-600'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                        selected
                          ? 'bg-blue-700 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-display font-semibold text-slate-900">
                          {title}
                        </span>
                        <span
                          className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                            selected ? 'text-blue-700' : 'text-slate-500'
                          }`}
                        >
                          {selected ? 'Selected' : 'Select'}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-slate-700 mt-0.5">
                        {subtitle}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">{examples}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-xs text-slate-600">
                Next page will ask for:{' '}
                <span className="font-semibold text-slate-900">
                  {selectedMeta.institutionNameLabel}
                </span>{' '}
                &amp;{' '}
                <span className="font-semibold text-slate-900">
                  {selectedMeta.headTitleLabel}
                </span>
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Continue to {selectedMeta.label} Details</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </form>
    </section>
  );
};
