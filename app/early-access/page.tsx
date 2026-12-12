import type { Metadata } from 'next';
import Footer from '@/components/Footer';
import EarlyAccessForm from './EarlyAccessForm';
import { SETUP_HELP_EMAIL } from '@/lib/earlyAccess';

export const metadata: Metadata = {
  title: 'Early access',
  description:
    'Request early access to VOID, an AI support agent that answers customer questions from your business docs.',
};

const mark = {
  backgroundImage:
    'linear-gradient(transparent 76%, rgb(52 211 153 / 0.9) 76%, rgb(52 211 153 / 0.9) 94%, transparent 94%)',
} as const;

export default function EarlyAccessPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white text-zinc-900">
      <main className="flex-1">
        <section className="bg-white">
          <div className="max-w-[1240px] mx-auto px-6 sm:px-10 pt-28 md:pt-36 pb-20 md:pb-28 grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-12 lg:gap-16 items-start">
            <div className="lg:sticky lg:top-32">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-600/25 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                Early access
              </span>
              <h1 className="text-[2.5rem] leading-[1.08] sm:text-5xl md:text-[56px] font-bold tracking-[-0.03em] text-zinc-950 mb-6">
                Join the <span className="[box-decoration-break:clone] [-webkit-box-decoration-break:clone]" style={mark}>VOID waitlist.</span>
              </h1>
              <p className="text-zinc-600 text-base md:text-lg leading-relaxed max-w-lg mb-8">
                VOID is an AI support agent that answers customer questions from your business docs. We&apos;re
                opening access in small batches, starting with small businesses that don&apos;t have an
                engineering team.
              </p>
              <ul className="space-y-3 text-sm font-medium text-zinc-700">
                <li className="flex gap-2"><span className="text-emerald-600 font-bold">›</span> We&apos;ll email you when your spot opens.</li>
                <li className="flex gap-2"><span className="text-emerald-600 font-bold">›</span> We only use your details to contact you about VOID.</li>
                <li className="flex gap-2">
                  <span className="text-emerald-600 font-bold">›</span>
                  <span>
                    Need help with setup? Email{' '}
                    <a href={`mailto:${SETUP_HELP_EMAIL}?subject=${encodeURIComponent('VOID setup help')}`} className="font-semibold text-zinc-950 underline decoration-emerald-400 decoration-2 underline-offset-4 hover:text-emerald-700">
                      {SETUP_HELP_EMAIL}
                    </a>
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-[28px] border border-zinc-200 bg-zinc-50 p-6 sm:p-8 md:p-10">
              <EarlyAccessForm />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
