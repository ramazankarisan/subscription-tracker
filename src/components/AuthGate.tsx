/**
 * Gate that requires a signed-in user before rendering the app.
 *
 * Sign-in is passwordless: the user enters their email and gets a one-time
 * magic link (Supabase Auth `signInWithOtp`). Clicking it returns them here and
 * `detectSessionInUrl` completes the session. While signed out, only the
 * email-link form is shown.
 */
import { useEffect, useState, type ReactNode } from 'react';

import { passkeysSupported, signInWithPasskey } from '../lib/passkeys';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { AuthedUser } from '../state/useAppData';
import { FingerprintIcon, MailIcon } from './icons';
import styles from './AuthGate.module.css';

type LinkState = 'idle' | 'sending' | 'error';

export function AuthGate({
  children,
}: {
  children: (user: AuthedUser) => ReactNode;
}) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AuthedUser | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setReady(true);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user;
      setUser(u ? { id: u.id, email: u.email ?? '' } : null);
      setReady(true);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user;
      setUser(u ? { id: u.id, email: u.email ?? '' } : null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  if (!isSupabaseConfigured) {
    return <ConfigNeeded />;
  }
  if (!ready) {
    return <Centered>Loading…</Centered>;
  }
  if (user) {
    return <>{children(user)}</>;
  }
  return <SignIn />;
}

function SignIn() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [stage, setStage] = useState<'email' | 'code'>('email');
  const [state, setState] = useState<LinkState>('idle');
  const [message, setMessage] = useState('');
  const [passkeyBusy, setPasskeyBusy] = useState(false);

  // Biometric sign-in. On success AuthGate's onAuthStateChange takes over; a
  // dismissed prompt stays silent, any real failure points back to the code.
  const signInPasskey = async () => {
    setPasskeyBusy(true);
    setMessage('');
    setState('idle');
    const result = await signInWithPasskey();
    setPasskeyBusy(false);
    if (!result.ok && !result.cancelled) {
      setState('error');
      setMessage(result.message);
    }
  };

  // Email a one-time code (and a magic link). On phones the code is the reliable
  // path: an installed iOS PWA can't receive the link's session from Safari, but
  // typing the code signs you in right here.
  const sendCode = async (event: React.FormEvent) => {
    event.preventDefault();
    setState('sending');
    setMessage('');
    const trimmedEmail = email.trim();
    const { error } = await supabase.auth.signInWithOtp({
      email: trimmedEmail,
      options: { emailRedirectTo: window.location.href },
    });
    if (error) {
      setState('error');
      setMessage(
        error.name === 'AuthRetryableFetchError'
          ? "Couldn't send the code. Check your connection and try again."
          : error.message,
      );
    } else {
      setStage('code');
      setState('idle');
    }
  };

  const verifyCode = async (event: React.FormEvent) => {
    event.preventDefault();
    setState('sending');
    setMessage('');
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: 'email',
    });
    if (error) {
      setState('error');
      setMessage(
        'That code did not work. Check it and try again, or request a new one.',
      );
    }
    // On success, AuthGate's onAuthStateChange signs the user in.
  };

  return (
    <Centered>
      <h1>SubTrack</h1>
      <p className={styles.lead}>
        Know what is about to charge you, and what you still owe.
      </p>

      {stage === 'email' ? (
        <>
          {passkeysSupported() && (
            <div>
              <button
                type="button"
                className="button button-primary button-block"
                onClick={signInPasskey}
                disabled={passkeyBusy}
              >
                <FingerprintIcon size={18} />
                {passkeyBusy ? 'Waiting…' : 'Sign in with Face ID / Touch ID'}
              </button>
            </div>
          )}
          <p className="hint">
            {passkeysSupported() ? 'Or sign in' : 'Sign in'} with a code sent to
            your email. There is no password.
          </p>
          <form onSubmit={sendCode} className="form">
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                required
                autoFocus
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </label>
            <button
              type="submit"
              className={`button button-block ${passkeysSupported() ? '' : 'button-primary'}`}
              disabled={state === 'sending' || !email}
            >
              <MailIcon size={18} />
              {state === 'sending' ? 'Sending…' : 'Email me a code'}
            </button>
          </form>
        </>
      ) : (
        <>
          <p className="hint" role="status">
            We sent a code to {email.trim()}. Check spam if it's not there. Type
            it here, because the link in the email may not open the installed
            app.
          </p>
          <form onSubmit={verifyCode} className="form">
            <label className="field">
              <span>Code</span>
              <input
                type="text"
                required
                autoFocus
                value={code}
                // Keep only digits; Supabase OTP length is configurable (6–10).
                onChange={(event) =>
                  setCode(event.target.value.replace(/\D/g, ''))
                }
                placeholder="123456"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={10}
              />
            </label>
            <button
              type="submit"
              className="button button-primary button-block"
              disabled={state === 'sending' || code.trim().length < 6}
            >
              {state === 'sending' ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </>
      )}

      {message && (
        <p
          className={`status ${state === 'error' ? 'status-error' : ''}`}
          role={state === 'error' ? 'alert' : 'status'}
          aria-live={state === 'error' ? 'assertive' : 'polite'}
        >
          {message}
        </p>
      )}

      {stage === 'code' && (
        <button
          type="button"
          className="text-button"
          onClick={() => {
            setStage('email');
            setCode('');
            setState('idle');
            setMessage('');
          }}
        >
          Change email or get a new code
        </button>
      )}
    </Centered>
  );
}

function ConfigNeeded() {
  return (
    <Centered>
      <h1>SubTrack</h1>
      <p className="hint">
        Backend not configured. Set <code>VITE_SUPABASE_URL</code> and{' '}
        <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> (see{' '}
        <code>docs/supabase-setup.md</code>
        ), then reload. Or run <code>pnpm dev:demo</code> to try it with sample
        data.
      </p>
    </Centered>
  );
}

function Centered({ children }: { children: ReactNode }) {
  return (
    <main className={styles.screen}>
      <img
        className={styles.mark}
        src={`${import.meta.env.BASE_URL}favicon.svg`}
        alt=""
        width={64}
        height={64}
      />
      {children}
    </main>
  );
}
