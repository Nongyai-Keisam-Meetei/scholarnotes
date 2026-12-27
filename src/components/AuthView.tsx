import { Logo } from './Logo';
import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { motion } from 'motion/react';
import { Eye, EyeOff, LogIn, MailCheck, UserPlus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { SEMESTERS } from '@/lib/semester';
import { useScholar } from './ScholarProvider';

type Mode = 'sign-in' | 'sign-up' | 'forgot';

const inputClass =
  'rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none';
const providerButtonClass =
  'w-full h-11 inline-flex items-center justify-center gap-[10px] px-3 rounded text-[14px] leading-5 font-medium transition-colors duration-100 disabled:opacity-60';

export function AuthView() {
  const navigate = useNavigate();
  const { authReady, signedIn } = useScholar();

  const [mode, setMode] = useState<Mode>('sign-in');
  const [name, setName] = useState('');
  const [semester, setSemester] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Once a session exists (email or Google), go to the dashboard.
  useEffect(() => {
    if (authReady && signedIn) navigate({ to: '/', replace: true });
  }, [authReady, signedIn, navigate]);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setNotice(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (mode === 'sign-in') {
        const { error: err } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (err) setError(err.message);
      } else if (mode === 'sign-up') {
        const { data, error: err } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth`,
            data: { display_name: name.trim(), semester: Number(semester) },
          },
        });
        if (err) setError(err.message);
        else if (!data.session)
          setNotice(
            `Check ${email.trim()} for a confirmation link to finish creating your account.`
          );
      } else {
        const { error: err } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          { redirectTo: `${window.location.origin}/reset-password` }
        );
        if (err) setError(err.message);
        else
          setNotice(
            `If an account exists for ${email.trim()}, a password reset link is on its way.`
          );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setNotice(null);
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth` },
    });
    if (err) setError(err.message);
  };

  const title =
    mode === 'sign-up'
      ? 'Create your account'
      : mode === 'forgot'
        ? 'Reset your password'
        : 'Scholar Notes';
  const subtitle =
    mode === 'sign-up'
      ? 'Sign up to keep your class notes, attendance and calendar on every device.'
      : mode === 'forgot'
        ? 'Enter your email and we will send you a link to choose a new password.'
        : 'Sign in to access your class notes, slides, and attendance.';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-light-surface text-light-on-surface">
      <motion.main
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
        className="w-full max-w-md flex flex-col gap-8"
      >
        <div className="flex flex-col items-center text-center gap-3">
          <Logo className="w-12 h-12" />
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {title}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-balance">
              {subtitle}
            </p>
          </div>
        </div>

        <section
          aria-label={title}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-8 flex flex-col gap-6"
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === 'sign-up' && (
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Your name
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  maxLength={80}
                  autoComplete="name"
                  className={inputClass}
                />
              </label>
            )}

            {mode === 'sign-up' && (
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Semester
                </span>
                <select
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  required
                  className={inputClass}
                >
                  <option value="" disabled>
                    Choose your semester
                  </option>
                  {SEMESTERS.map((n) => (
                    <option key={n} value={n}>
                      Semester {n}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Email
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className={inputClass}
              />
            </label>

            {mode !== 'forgot' && (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="auth-password"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Password
                  </label>
                  {mode === 'sign-in' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="font-label text-label-sm text-light-secondary hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={mode === 'sign-up' ? 8 : undefined}
                    autoComplete={
                      mode === 'sign-up' ? 'new-password' : 'current-password'
                    }
                    className={`w-full pr-10 ${inputClass}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Toggle password visibility"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-on-surface"
                  >
                    {showPassword ? (
                      <EyeOff className="w-[18px] h-[18px]" aria-hidden="true" />
                    ) : (
                      <Eye className="w-[18px] h-[18px]" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded bg-light-error-container text-light-on-error-container px-3 py-2 font-body text-body-sm"
              >
                {error}
              </p>
            )}
            {notice && (
              <p
                role="status"
                className="rounded bg-pale-sky text-light-on-secondary-container px-3 py-2 font-body text-body-sm flex items-start gap-2"
              >
                <MailCheck className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{notice}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full h-11 inline-flex items-center justify-center gap-2 px-4 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-100 disabled:opacity-60"
            >
              {mode === 'sign-up' ? (
                <UserPlus className="w-[18px] h-[18px]" aria-hidden="true" />
              ) : (
                <LogIn className="w-[18px] h-[18px]" aria-hidden="true" />
              )}
              <span className="font-label text-label-lg">
                {mode === 'sign-up'
                  ? 'Create account'
                  : mode === 'forgot'
                    ? 'Send reset link'
                    : 'Sign in to Scholar Notes'}
              </span>
            </button>
          </form>

          {mode !== 'forgot' && import.meta.env['VITE_ENABLE_GOOGLE_AUTH'] === 'true' && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 font-mono text-label-sm text-light-on-surface-variant">
                <span className="h-px flex-1 bg-light-outline-variant" />
                or
                <span className="h-px flex-1 bg-light-outline-variant" />
              </div>
              {/* Colors follow Google's sign-in branding rules (light theme), not the app palette. */}
              <button
                type="button"
                onClick={handleGoogle}
                className={`${providerButtonClass} bg-[#FFFFFF] border border-[#747775] text-[#1F1F1F] hover:bg-[#F2F2F2]`}
              >
                <svg
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                >
                  <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
                  <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
                </svg>
                Continue with Google
              </button>
            </div>
          )}

          <p className="text-center font-body text-body-sm text-light-on-surface-variant">
            {mode === 'sign-in' ? (
              <>
                New here?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('sign-up')}
                  className="font-label text-light-secondary hover:underline"
                >
                  Create an account (Only NITM students!)
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('sign-in')}
                  className="font-label text-light-secondary hover:underline"
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </section>

        <p className="text-center font-mono text-label-sm text-light-on-surface-variant">
          2026 · NIT Manipur Study Workspace
        </p>
      </motion.main>
    </div>
  );
}