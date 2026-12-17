import { Logo } from './Logo';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { KeyRound } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useScholar } from './ScholarProvider';

export function ResetPasswordView() {
  const navigate = useNavigate();
  const { authReady, signedIn, showToast } = useScholar();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The emailed link carries type=recovery in the address; note it before it is cleared.
  const [isRecoveryLink, setIsRecoveryLink] = useState(false);

  useEffect(() => {
    if (window.location.hash.includes('type=recovery')) setIsRecoveryLink(true);
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setIsRecoveryLink(true);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    showToast('Password updated');
    navigate({ to: '/', replace: true });
  };

  const canReset = authReady && signedIn;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-light-surface text-light-on-surface">
      <main className="w-full max-w-md flex flex-col gap-8">
        <div className="flex flex-col items-center text-center gap-3">
          <Logo className="w-12 h-12" />
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Choose a new password
          </h1>
        </div>

        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-8 flex flex-col gap-4">
          {!authReady || (isRecoveryLink && !signedIn) ? (
            <p role="status" className="font-body text-body-md text-light-on-surface-variant">
              Checking your reset link…
            </p>
          ) : canReset ? (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  New password
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
              {error && (
                <p
                  role="alert"
                  className="rounded bg-light-error-container text-light-on-error-container px-3 py-2 font-body text-body-sm"
                >
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={busy}
                className="w-full h-11 inline-flex items-center justify-center gap-2 px-4 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-100 disabled:opacity-60"
              >
                <KeyRound className="w-[18px] h-[18px]" aria-hidden="true" />
                <span className="font-label text-label-lg">Save new password</span>
              </button>
            </form>
          ) : (
            <>
              <p className="font-body text-body-md text-light-on-surface-variant">
                This reset link is no longer valid. Request a new one from the
                sign-in screen.
              </p>
              <Link
                to="/auth"
                className="font-label text-label-lg text-light-secondary hover:underline"
              >
                Back to sign in
              </Link>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
