'use client';

import Footer from '@/components/Footer';
import Logo from '@/components/Logo';
import Link from 'next/link';
import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { ArrowUpRight, ChevronRight, FileText, Globe, Send, MousePointerClick, History, Languages, Bot, User, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion, type Variants } from 'framer-motion';
import { Show, SignInButton } from '@clerk/nextjs';
import { WAITLIST_ENABLED, EARLY_ACCESS_PATH, SETUP_HELP_EMAIL } from '@/lib/earlyAccess';

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://void.ai';

const TAGLINE = 'An AI support agent that answers from your business docs.';

/* ------------------------------------------------------------------ */
/* Structured data                                                     */
/* ------------------------------------------------------------------ */
const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'VOID',
  url: SITE_URL,
  logo: `${SITE_URL}/icon.svg`,
  description: TAGLINE,
  sameAs: [],
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'VOID',
  url: SITE_URL,
  description: TAGLINE,
};

const softwareApplicationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'VOID',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  url: SITE_URL,
  description: `${TAGLINE} Built for small businesses without an engineering team.`,
  offers: { '@type': 'AggregateOffer', lowPrice: '0', highPrice: '299', priceCurrency: 'USD', offerCount: '4' },
  featureList: ['Answers from your uploaded documents', 'Website chat (share link or embed)', 'WhatsApp and Telegram', 'No-code setup'],
};

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    { '@type': 'Question', name: 'What is VOID?', acceptedAnswer: { '@type': 'Answer', text: 'VOID is an AI support agent that answers customer questions from your business docs, such as your FAQs, policies and product information.' } },
    { '@type': 'Question', name: 'How much does VOID cost?', acceptedAnswer: { '@type': 'Answer', text: 'VOID has a free tier with 50 messages/month, Starter at $29/mo, Pro at $99/mo, and Enterprise at $299/mo. See the pricing page for what each plan includes.' } },
    { '@type': 'Question', name: 'Where can customers talk to my VOID agent?', acceptedAnswer: { '@type': 'Answer', text: 'On your website (through a share link or an embed code), and on WhatsApp and Telegram once you connect them. Channel availability depends on your plan.' } },
    { '@type': 'Question', name: 'How do I teach the agent about my business?', acceptedAnswer: { '@type': 'Answer', text: 'Upload your documents (PDF, DOCX, CSV or TXT). The agent uses them to answer customer questions.' } },
  ],
};

/* ------------------------------------------------------------------ */
/* Demo — real output, captured 2026-12-11                             */
/* ------------------------------------------------------------------ */
// Produced by running VOID's public chat endpoint (/api/public/chat) against an
// agent trained only on a sample store policy. The answer below is the model's
// response verbatim. Re-run and replace it if the prompt or model changes.
const DEMO_QUESTION = 'Can I change my shipping address after ordering?';
const DEMO_POLICY_EXCERPT =
  'You can change the shipping address on an order as long as it has not shipped yet. Address changes are possible within 12 hours of placing the order. To request a change, email support@samplestore.example with your order number and the new address, or reply to your order confirmation email.';
const DEMO_ANSWER =
  'Sure thing! You can update your shipping address **as long as the order hasn’t shipped yet**—and you have to do it within 12 hours of placing the order.\n\n**How to change it:**\n1. **Email us** at support@samplestore.example with your order number and the new address, **or**  \n2. **Reply** directly to the order confirmation email you received.\n\nIf the package has already shipped, we can’t change the address on our end. In that case, you can ask the carrier to redirect the package using the tracking link we’ll send you. Let us know if you need help with anything else!';

/** Renders the small subset of markdown the model used: paragraphs, **bold**, and "1." lists. */
function renderAnswer(text: string): ReactNode {
  const inline = (s: string) =>
    s.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith('**') && part.endsWith('**') ? <strong key={i} className="font-semibold text-white">{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>
    );
  return text.split(/\n\n/).map((block, i) => {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    const listItems = lines.filter((l) => /^\d+\.\s/.test(l));
    if (listItems.length > 0) {
      const heading = lines.filter((l) => !/^\d+\.\s/.test(l));
      return (
        <div key={i}>
          {heading.map((h, j) => <p key={j}>{inline(h)}</p>)}
          <ol className="list-decimal pl-5 mt-1 space-y-1">
            {listItems.map((l, j) => <li key={j}>{inline(l.replace(/^\d+\.\s/, ''))}</li>)}
          </ol>
        </div>
      );
    }
    return <p key={i}>{inline(lines.join(' '))}</p>;
  });
}

/* ------------------------------------------------------------------ */
/* Content (only what the product does today)                          */
/* ------------------------------------------------------------------ */
const STEPS = [
  {
    tab: 'Describe',
    title: 'Describe your business',
    desc: 'Name your agent and tell it what it helps with, in plain English, through a form.',
    points: ['Start from a template or from scratch', 'Pick its tone and reply language', 'No developer needed'],
  },
  {
    tab: 'Upload',
    title: 'Upload your docs',
    desc: 'Add the documents you already have. That’s what the agent answers from.',
    points: ['FAQs, shipping and return policies, product info', 'PDF, Word, CSV or plain-text files', 'Update them whenever your policies change'],
  },
  {
    tab: 'Share',
    title: 'Put it where customers are',
    desc: 'Give customers a way to reach your agent.',
    points: ['Share a chat link, or paste the embed code into your site', 'Connect a Telegram bot', 'Connect WhatsApp Business (needs a Meta Business account)'],
  },
];

const FEATURES = [
  { icon: FileText, title: 'Answers from your docs' },
  { icon: Globe, title: 'Chat on your website' },
  { icon: Send, title: 'WhatsApp & Telegram' },
  { icon: MousePointerClick, title: 'No code to write' },
  { icon: History, title: 'Every conversation saved' },
  { icon: Languages, title: 'Your language & tone' },
];

const MARQUEE = ['Website chat', 'WhatsApp', 'Telegram', 'PDF', 'Word', 'CSV', 'Plain text', 'Share link', 'Embed code'];

/* ------------------------------------------------------------------ */
/* Motion                                                              */
/* ------------------------------------------------------------------ */
const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];
const viewport = { once: true, margin: '-80px' } as const;
const reveal: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

/** Thick highlighter underline behind a phrase; wraps cleanly across lines. */
function Mark({ children, tone = 'emerald' }: { children: ReactNode; tone?: 'emerald' | 'dark' }) {
  const color = tone === 'emerald' ? 'rgb(52 211 153 / 0.9)' : 'rgb(16 185 129 / 0.55)';
  return (
    <span
      className="[box-decoration-break:clone] [-webkit-box-decoration-break:clone]"
      style={{ backgroundImage: `linear-gradient(transparent 76%, ${color} 76%, ${color} 94%, transparent 94%)` }}
    >
      {children}
    </span>
  );
}

function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`text-sm font-medium mb-4 ${className}`}>{children}</p>;
}

function ArrowBox() {
  return (
    <span className="inline-flex items-center justify-center w-5 h-5 border border-current rounded-[4px] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
      <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2.25} />
    </span>
  );
}

const btnDark = 'group inline-flex items-center gap-3 rounded-lg bg-zinc-950 text-white px-5 py-3 text-sm font-semibold hover:bg-zinc-800 transition-colors active:scale-[0.98]';
const btnLight = 'group inline-flex items-center gap-3 rounded-lg bg-white text-zinc-950 px-5 py-3 text-sm font-semibold hover:bg-zinc-100 transition-colors active:scale-[0.98]';
const btnEmerald = 'group inline-flex items-center gap-3 rounded-lg bg-emerald-400 text-zinc-950 px-5 py-3 text-sm font-semibold hover:bg-emerald-300 transition-colors active:scale-[0.98]';

function EarlyAccessBadge({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  return (
    <span
      className={
        tone === 'light'
          ? 'inline-flex items-center gap-2 rounded-full border border-emerald-600/25 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800'
          : 'inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300'
      }
    >
      <span className={`w-1.5 h-1.5 rounded-full ${tone === 'light' ? 'bg-emerald-600' : 'bg-emerald-400'}`} />
      Early access
    </span>
  );
}

/**
 * Main call to action. Signed-in users go to onboarding. Signed-out visitors
 * see "Join the waitlist" only when the Formspree form is configured;
 * otherwise the existing sign-up flow is kept so the CTA always works.
 */
function PrimaryCta({ className, fallbackLabel, signedInLabel = 'Set up your agent', signedInHref = '/onboarding' }: { className: string; fallbackLabel: string; signedInLabel?: string; signedInHref?: string }) {
  return (
    <>
      <Show when="signed-in">
        <Link href={signedInHref} className={className}>
          {signedInLabel} <ArrowBox />
        </Link>
      </Show>
      <Show when="signed-out">
        {WAITLIST_ENABLED ? (
          <Link href={EARLY_ACCESS_PATH} className={className}>
            Join the waitlist <ArrowBox />
          </Link>
        ) : (
          <SignInButton mode="modal" fallbackRedirectUrl="/onboarding" signUpFallbackRedirectUrl="/onboarding">
            <button className={`${className} cursor-pointer`}>
              {fallbackLabel} <ArrowBox />
            </button>
          </SignInButton>
        )}
      </Show>
    </>
  );
}

const HERO_DOCS = [
  { name: 'faq.pdf', rotate: -5, x: 0, y: 0 },
  { name: 'shipping-policy.docx', rotate: 2, x: 18, y: 54 },
  { name: 'returns.txt', rotate: -2, x: 6, y: 108 },
];

/**
 * Hero illustration of what VOID does: business docs flow into VOID, which
 * answers a customer in a chat widget. The chat text is the first sentence
 * of the real demo answer below (sample data).
 */
function HeroVisual() {
  const reduce = useReducedMotion();
  const float = (delay: number) =>
    reduce ? undefined : { y: [0, -6, 0], transition: { duration: 5, delay, repeat: Infinity, ease: 'easeInOut' as const } };
  const firstSentence = 'You can update your shipping address as long as the order hasn’t shipped yet—and you have to do it within 12 hours of placing the order.';

  return (
    <div aria-hidden className="relative w-full aspect-square max-w-[540px] mx-auto select-none">
      {/* Soft brand glow + dot grid */}
      <div className="absolute inset-[8%] rounded-full blur-3xl opacity-60" style={{ background: 'radial-gradient(circle, #6ee7b7 0%, #10b98155 45%, transparent 70%)' }} />
      <div className="absolute inset-0 opacity-[0.35] [mask-image:radial-gradient(circle,black_45%,transparent_72%)]" style={{ backgroundImage: 'radial-gradient(#a1a1aa 1px, transparent 1px)', backgroundSize: '18px 18px' }} />

      {/* Connectors: docs → VOID → chat */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
        <motion.path
          d="M 44 22 C 58 22, 62 30, 73 33"
          fill="none" stroke="#10b981" strokeWidth="0.5" strokeDasharray="1.6 1.6" vectorEffect="non-scaling-stroke"
          style={{ strokeWidth: 2 }}
          animate={reduce ? undefined : { strokeDashoffset: [0, -12] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
        />
        <motion.path
          d="M 78 46 C 78 52, 74 54, 70 56"
          fill="none" stroke="#10b981" strokeWidth="0.5" strokeDasharray="1.6 1.6" vectorEffect="non-scaling-stroke"
          style={{ strokeWidth: 2 }}
          animate={reduce ? undefined : { strokeDashoffset: [0, -12] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
        />
      </svg>

      {/* Document stack */}
      <div className="absolute left-[2%] top-[4%] w-[46%]">
        {HERO_DOCS.map((d, i) => (
          <motion.div
            key={d.name}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 + i * 0.12, ease }}
            className="absolute w-full"
            style={{ left: d.x, top: d.y }}
          >
            <motion.div
              animate={float(i * 0.6)}
              style={{ rotate: d.rotate }}
              className="rounded-xl border border-zinc-200 bg-white shadow-[0_10px_30px_-12px_rgba(0,0,0,0.25)] p-3"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded-md bg-emerald-50 flex items-center justify-center">
                  <FileText className="w-3.5 h-3.5 text-emerald-600" />
                </span>
                <span className="text-[11px] font-semibold text-zinc-800 truncate">{d.name}</span>
              </div>
              <div className="space-y-1.5">
                <div className="h-1.5 rounded-full bg-zinc-100 w-full" />
                <div className="h-1.5 rounded-full bg-zinc-100 w-4/5" />
              </div>
            </motion.div>
          </motion.div>
        ))}
      </div>

      {/* VOID node */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.5, ease }}
        className="absolute right-[12%] top-[22%]"
      >
        <div className="relative">
          {!reduce && (
            <motion.span
              className="absolute inset-0 rounded-2xl ring-2 ring-emerald-400"
              animate={{ scale: [1, 1.35], opacity: [0.7, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
            />
          )}
          <div className="relative w-16 h-16 rounded-2xl bg-zinc-950 shadow-xl flex items-center justify-center">
            <Logo iconOnly compact />
          </div>
          <span className="absolute left-1/2 -translate-x-1/2 top-full mt-2 whitespace-nowrap text-[10px] font-semibold text-zinc-500">reads your docs</span>
        </div>
      </motion.div>

      {/* Chat widget */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.7, ease }}
        className="absolute left-[8%] right-[2%] bottom-[3%]"
      >
        <motion.div animate={float(1.2)} className="rounded-2xl border border-zinc-200 bg-white shadow-[0_24px_60px_-20px_rgba(0,0,0,0.3)] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-semibold text-zinc-900">Sample Store · Support</span>
            </div>
            <span className="text-[10px] font-medium text-zinc-400">Sample data</span>
          </div>
          <div className="p-4 space-y-3">
            <div className="flex justify-end">
              <p className="rounded-2xl rounded-tr-sm bg-zinc-900 text-white text-xs font-medium px-3 py-2 max-w-[80%]">{DEMO_QUESTION}</p>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-6 h-6 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                <Bot className="w-3.5 h-3.5 text-emerald-600" />
              </span>
              <p className="rounded-2xl rounded-tl-sm bg-emerald-50 text-emerald-950 text-xs leading-relaxed px-3 py-2 max-w-[85%]">{firstSentence}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-4 pb-3">
            {[{ icon: Globe, label: 'Website' }, { icon: MessageCircle, label: 'WhatsApp' }, { icon: Send, label: 'Telegram' }].map((c) => (
              <span key={c.label} className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-2 py-0.5 text-[10px] font-semibold text-zinc-600">
                <c.icon className="w-3 h-3 text-emerald-600" /> {c.label}
              </span>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

function Marquee() {
  const reduce = useReducedMotion();
  const row = (
    <div className="flex items-center shrink-0">
      {MARQUEE.map((t) => (
        <span key={t} className="flex items-center text-2xl md:text-4xl font-semibold tracking-tight text-zinc-900 whitespace-nowrap">
          {t}
          <span className="mx-5 md:mx-7 text-emerald-500 text-base md:text-xl">✦</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
      <motion.div
        className="flex w-max"
        animate={reduce ? undefined : { x: ['0%', '-50%'] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
      >
        {row}
        {row}
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function LandingPage() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const scripts = [
      { id: 'ld-org', data: organizationJsonLd },
      { id: 'ld-website', data: websiteJsonLd },
      { id: 'ld-software', data: softwareApplicationJsonLd },
      { id: 'ld-faq', data: faqJsonLd },
    ];
    scripts.forEach(({ id, data }) => {
      if (document.getElementById(id)) return;
      const script = document.createElement('script');
      script.id = id;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(data);
      document.head.appendChild(script);
    });
    return () => { scripts.forEach(({ id }) => document.getElementById(id)?.remove()); };
  }, []);

  const active = STEPS[step];

  return (
    <div className="flex flex-col min-h-screen bg-white text-zinc-900 selection:bg-emerald-300/40 overflow-x-hidden">
      <main className="flex-1">
        {/* ============================================================ */}
        {/* HERO — white, headline left, orb right                       */}
        {/* ============================================================ */}
        <section className="relative bg-white">
          <div className="max-w-[1240px] mx-auto px-6 sm:px-10 pt-28 md:pt-36 pb-16 md:pb-24 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-16 items-center">
            <motion.div initial="hidden" animate="visible" variants={reveal}>
              <Eyebrow className="text-zinc-700">AI customer support for small businesses</Eyebrow>
              <h1 className="text-[2.5rem] leading-[1.08] sm:text-5xl md:text-6xl lg:text-[64px] font-bold tracking-[-0.03em] text-zinc-950 mb-6">
                An AI support agent that answers from <Mark>your business docs.</Mark>
              </h1>
              <p className="text-zinc-600 text-base md:text-lg leading-relaxed max-w-xl mb-8">
                Upload your FAQs and policies. VOID answers customer questions on your website, WhatsApp and Telegram. Made for teams without an engineer: setup is forms and file uploads, <strong className="font-semibold text-zinc-900">no code</strong>.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <PrimaryCta className={btnDark} fallbackLabel="Set up your agent" />
                <EarlyAccessBadge />
              </div>
              <Link href="#demo" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 hover:text-zinc-950 transition-colors">
                See a real answer from a sample policy <ChevronRight className="w-4 h-4" />
              </Link>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, ease }} className="hidden sm:block">
              <HeroVisual />
            </motion.div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* DEMO — charcoal band with a rounded card                     */}
        {/* ============================================================ */}
        <section id="demo" className="relative bg-zinc-800 text-white scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-6 sm:px-10 py-20 md:py-28 grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-10 lg:gap-16 items-start">
            <motion.div variants={reveal} initial="hidden" whileInView="visible" viewport={viewport}>
              <Eyebrow className="text-emerald-300">Demo using sample data</Eyebrow>
              <h2 className="text-3xl sm:text-4xl md:text-[44px] leading-[1.1] font-bold tracking-[-0.02em] mb-6">
                One policy doc in.
                <br />
                <span className="text-emerald-400">A clear answer out.</span>
              </h2>
              <p className="text-white/70 text-base md:text-lg leading-relaxed mb-8 max-w-md">
                We gave VOID a sample store&apos;s shipping policy and asked a common customer question. On the right is its actual reply.
              </p>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <div className="flex items-center gap-2 mb-3 text-white/50">
                  <FileText className="w-4 h-4" />
                  <span className="text-xs font-semibold">sample-store-policy.txt</span>
                </div>
                <p className="text-sm text-white/70 leading-relaxed">{DEMO_POLICY_EXCERPT}</p>
              </div>
            </motion.div>

            <motion.div
              variants={reveal}
              initial="hidden"
              whileInView="visible"
              viewport={viewport}
              className="rounded-[28px] bg-zinc-700/70 border border-white/10 p-5 sm:p-8 space-y-5"
            >
              <div className="flex items-start gap-3 justify-end">
                <p className="rounded-2xl rounded-tr-sm bg-emerald-400 text-zinc-950 text-sm font-medium px-4 py-3 max-w-[85%]">{DEMO_QUESTION}</p>
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4 text-white/70" />
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-400/15 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-emerald-300" />
                </div>
                <div className="rounded-2xl rounded-tl-sm bg-zinc-900/50 text-sm text-white/80 leading-relaxed px-4 py-3 space-y-3 max-w-[85%]">
                  {renderAnswer(DEMO_ANSWER)}
                </div>
              </div>
              <p className="text-xs text-white/50 border-t border-white/10 pt-4">
                Demo using sample data. The agent only knows what&apos;s in the uploaded document. It can&apos;t see or change real orders.
              </p>
            </motion.div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* HOW IT WORKS — centred heading + pill tabs                   */}
        {/* ============================================================ */}
        <section id="how-it-works" className="bg-white scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-6 sm:px-10 py-20 md:py-28">
            <motion.div variants={reveal} initial="hidden" whileInView="visible" viewport={viewport} className="text-center max-w-3xl mx-auto mb-10 md:mb-12">
              <Eyebrow className="text-zinc-700">How it works</Eyebrow>
              <h2 className="text-3xl sm:text-4xl md:text-[44px] leading-[1.1] font-bold tracking-[-0.02em] text-zinc-950 mb-5">
                Three steps. <Mark>No code.</Mark>
              </h2>
              <p className="text-zinc-600 text-base md:text-lg">Describe → Upload → Share. Change your docs any time and the answers follow.</p>
            </motion.div>

            <div role="tablist" aria-label="Setup steps" className="mx-auto mb-8 flex w-full max-w-md items-center justify-between gap-1 rounded-xl bg-zinc-100 p-1">
              {STEPS.map((s, i) => (
                <button
                  key={s.tab}
                  role="tab"
                  aria-selected={step === i}
                  aria-controls="step-panel"
                  onClick={() => setStep(i)}
                  className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors cursor-pointer ${step === i ? 'bg-zinc-950 text-white' : 'text-zinc-700 hover:text-zinc-950'}`}
                >
                  <span className="text-xs opacity-60 mr-1">{String(i + 1).padStart(2, '0')}</span> {s.tab}
                </button>
              ))}
            </div>

            <div id="step-panel" role="tabpanel" className="rounded-[28px] border border-zinc-200 bg-zinc-50 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.3, ease }}
                  className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-8 p-8 md:p-12 items-center"
                >
                  <div>
                    <p className="text-sm font-semibold text-emerald-700 mb-2">Step {step + 1} of {STEPS.length}</p>
                    <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-950 mb-3">{active.title}</h3>
                    <p className="text-zinc-600 mb-6 max-w-xl">{active.desc}</p>
                    <ul className="space-y-3">
                      {active.points.map((p) => (
                        <li key={p} className="flex items-start gap-2 text-zinc-800 font-medium">
                          <ChevronRight className="w-4 h-4 text-emerald-600 mt-1 shrink-0" strokeWidth={3} />
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <span aria-hidden className="hidden md:block text-[160px] leading-none font-bold tracking-tighter text-zinc-200 select-none">
                    {String(step + 1).padStart(2, '0')}
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>

            <p className="mt-6 text-center text-sm text-zinc-600">
              Need help with setup?{' '}
              <a href={`mailto:${SETUP_HELP_EMAIL}?subject=${encodeURIComponent('VOID setup help')}`} className="font-semibold text-zinc-950 underline decoration-emerald-400 decoration-2 underline-offset-4 hover:text-emerald-700">
                Email {SETUP_HELP_EMAIL}
              </a>
            </p>
          </div>
        </section>

        {/* ============================================================ */}
        {/* STATEMENT BAND — black                                       */}
        {/* ============================================================ */}
        <section className="bg-zinc-950 text-white">
          <div className="max-w-[1240px] mx-auto px-6 sm:px-10 py-16 md:py-20">
            <div className="flex flex-wrap gap-x-10 gap-y-2 md:justify-end mb-8 text-emerald-400 font-semibold text-base md:text-lg">
              <span>Answers from your docs</span>
              <span>Web, WhatsApp &amp; Telegram</span>
              <span>No code</span>
            </div>
            <div className="border-t border-white/15 pt-10 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
              <h2 className="text-3xl sm:text-4xl md:text-[44px] leading-[1.1] font-bold tracking-[-0.02em]">
                Your documents become <span className="text-emerald-400">your support desk.</span>
              </h2>
              <div className="shrink-0">
                <PrimaryCta className={btnLight} fallbackLabel="Set up your agent" />
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* WORKS WITH — light grey + marquee                            */}
        {/* ============================================================ */}
        <section className="bg-zinc-50">
          <div className="max-w-[1240px] mx-auto px-6 sm:px-10 pt-20 md:pt-28 pb-10">
            <motion.div variants={reveal} initial="hidden" whileInView="visible" viewport={viewport}>
              <Eyebrow className="text-zinc-700">Works with what you have</Eyebrow>
              <h2 className="text-3xl sm:text-4xl md:text-[44px] leading-[1.1] font-bold tracking-[-0.02em] text-zinc-950">
                Your files in.
                <br />
                <Mark>Your channels</Mark> out.
              </h2>
            </motion.div>
          </div>
          <div className="pb-20 md:pb-28">
            <Marquee />
          </div>
        </section>

        {/* ============================================================ */}
        {/* WHAT YOU GET — black with rounded charcoal card              */}
        {/* ============================================================ */}
        <section className="bg-zinc-950 py-16 md:py-24">
          <div className="max-w-[1240px] mx-auto px-6 sm:px-10">
            <div className="rounded-[28px] bg-zinc-900 border border-white/5 p-8 md:p-14 grid grid-cols-1 lg:grid-cols-[0.9fr_auto_1.1fr] gap-10 lg:gap-12">
              <motion.div variants={reveal} initial="hidden" whileInView="visible" viewport={viewport}>
                <Eyebrow className="text-white/60">What you get</Eyebrow>
                <h2 className="text-3xl sm:text-4xl md:text-[44px] leading-[1.1] font-bold tracking-[-0.02em] text-white mb-6">
                  Support answers, <Mark tone="dark">minus the busywork.</Mark>
                </h2>
                <p className="text-white/60 text-base md:text-lg leading-relaxed mb-8 max-w-md">
                  Stop typing the same replies about shipping, returns and opening hours. VOID answers from your documents, and you can read every conversation in your dashboard.
                </p>
                <Link href="/pricing" className={btnEmerald}>
                  See pricing <ArrowBox />
                </Link>
              </motion.div>

              <div className="hidden lg:block w-px bg-white/10" />

              <div>
                <p className="text-white/50 text-sm mb-5">Available today:</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {FEATURES.map((f, i) => (
                    <motion.div
                      key={f.title}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={viewport}
                      transition={{ duration: 0.5, delay: i * 0.05, ease }}
                      className="group aspect-[4/3] rounded-xl bg-white/[0.03] hover:bg-emerald-400/10 border border-white/5 hover:border-emerald-400/30 p-4 flex flex-col justify-between transition-colors"
                    >
                      <f.icon className="w-5 h-5 text-emerald-400" strokeWidth={1.75} />
                      <span className="text-sm font-semibold text-white/85 leading-snug">{f.title}</span>
                    </motion.div>
                  ))}
                </div>
                <p className="text-white/40 text-xs mt-5">WhatsApp needs a Meta Business account. Channel availability depends on your plan.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* FINAL CTA                                                    */}
        {/* ============================================================ */}
        <section className="bg-zinc-50 border-t border-zinc-200">
          <div className="max-w-[1240px] mx-auto px-6 sm:px-10 py-20 md:py-28 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-10 items-end">
            <motion.div variants={reveal} initial="hidden" whileInView="visible" viewport={viewport}>
              <Eyebrow className="text-zinc-700">Early access</Eyebrow>
              <h2 className="text-4xl sm:text-5xl md:text-6xl leading-[1.05] font-bold tracking-[-0.03em] text-zinc-950">
                Let your docs <Mark>answer the questions.</Mark>
              </h2>
            </motion.div>
            <div>
              <p className="text-zinc-600 text-base md:text-lg mb-6">
                VOID is in early access.{' '}
                {WAITLIST_ENABLED ? 'Join the waitlist and we’ll email you when your spot opens.' : 'Create your agent and try it with your own documents.'}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <PrimaryCta className={btnDark} fallbackLabel="Start free" signedInLabel="Open your dashboard" signedInHref="/dashboard" />
                <Link href="/pricing" className="group inline-flex items-center gap-2 px-3 py-3 text-sm font-semibold text-zinc-700 hover:text-zinc-950">
                  Pricing <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
              <p className="mt-5 text-sm text-zinc-500">
                Need help getting set up? Email{' '}
                <a href={`mailto:${SETUP_HELP_EMAIL}?subject=${encodeURIComponent('VOID setup help')}`} className="font-semibold text-zinc-800 underline decoration-emerald-400 decoration-2 underline-offset-4 hover:text-emerald-700">
                  {SETUP_HELP_EMAIL}
                </a>
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
