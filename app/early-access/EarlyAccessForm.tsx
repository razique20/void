'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { FORMSPREE_ENDPOINT, SETUP_HELP_EMAIL } from '@/lib/earlyAccess';

type Status = 'idle' | 'submitting' | 'success' | 'error';

const inputClass =
  'w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20';
const labelClass = 'block text-sm font-semibold text-zinc-800 mb-1.5';

export default function EarlyAccessForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  if (!FORMSPREE_ENDPOINT) {
    return (
      <div role="status">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 mb-3">Requests aren&apos;t open yet</h2>
        <p className="text-zinc-500 text-sm leading-relaxed mb-6">
          The early-access list isn&apos;t accepting requests right now. Please check back soon, or email us at{' '}
          {SETUP_HELP_EMAIL}.
        </p>
        <a href={`mailto:${SETUP_HELP_EMAIL}?subject=${encodeURIComponent('VOID early access')}`} className="inline-flex items-center gap-2 text-sm font-bold text-zinc-900 hover:text-emerald-600">
          Email {SETUP_HELP_EMAIL} <ArrowRight className="w-4 h-4" />
        </a>
      </div>
    );
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('submitting');
    setError('');
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        body: new FormData(e.currentTarget),
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        setStatus('success');
        return;
      }
      const data = await res.json().catch(() => null);
      const message = Array.isArray(data?.errors)
        ? data.errors.map((x: { message?: string }) => x.message).filter(Boolean).join(' ')
        : '';
      setError(message || 'We couldn’t save your request. Please try again.');
      setStatus('error');
    } catch {
      setError('We couldn’t reach the server. Check your connection and try again.');
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div role="status" aria-live="polite">
        <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mb-6">
          <Check className="w-6 h-6 text-emerald-600" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 mb-3">You&apos;re on the list</h2>
        <p className="text-zinc-500 text-sm leading-relaxed mb-6">
          Thanks — we&apos;ve received your early-access request. We&apos;ll email you when your spot opens.
        </p>
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-zinc-900 hover:text-emerald-600">
          Back to home <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const submitting = status === 'submitting';

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate={false}>
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 mb-1">Request early access</h2>
        <p className="text-zinc-500 text-sm">Takes about a minute.</p>
      </div>

      <input type="hidden" name="_subject" value="New VOID early-access request" />
      {/* Honeypot: Formspree drops submissions that fill this in. */}
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div>
        <label htmlFor="ea-email" className={labelClass}>Work email *</label>
        <input id="ea-email" name="email" type="email" required autoComplete="email" placeholder="you@yourbusiness.com" className={inputClass} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="ea-name" className={labelClass}>Your name *</label>
          <input id="ea-name" name="name" type="text" required autoComplete="name" className={inputClass} />
        </div>
        <div>
          <label htmlFor="ea-business" className={labelClass}>Business name</label>
          <input id="ea-business" name="business" type="text" autoComplete="organization" className={inputClass} />
        </div>
      </div>
      <div>
        <label htmlFor="ea-website" className={labelClass}>Website</label>
        <input id="ea-website" name="website" type="text" inputMode="url" placeholder="yourbusiness.com" className={inputClass} />
      </div>
      <div>
        <label htmlFor="ea-channel" className={labelClass}>Where do customers usually message you?</label>
        <select id="ea-channel" name="channel" defaultValue="" className={inputClass}>
          <option value="">Choose one</option>
          <option value="website">My website</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="telegram">Telegram</option>
          <option value="email">Email</option>
          <option value="other">Somewhere else</option>
        </select>
      </div>
      <div>
        <label htmlFor="ea-questions" className={labelClass}>What do customers ask most?</label>
        <textarea id="ea-questions" name="questions" rows={3} placeholder="e.g. shipping times, returns, opening hours" className={inputClass} />
      </div>

      {status === 'error' && (
        <p role="alert" className="text-sm font-semibold text-red-600">{error}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="group w-full inline-flex items-center justify-center gap-3 rounded-lg bg-zinc-950 text-white px-8 py-4 text-sm font-semibold hover:bg-zinc-800 transition-all active:scale-[0.98] disabled:opacity-60 cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Sending…
          </>
        ) : (
          <>
            Join the waitlist <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </>
        )}
      </button>
      <p className="text-xs text-zinc-400">
        By joining you agree to our <Link href="/privacy" className="underline hover:text-zinc-600">privacy policy</Link>.
      </p>
    </form>
  );
}
