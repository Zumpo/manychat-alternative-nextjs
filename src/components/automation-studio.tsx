'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Database,
  Heart,
  MessageCircle,
  Play,
  Radio,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Webhook,
  Zap,
} from 'lucide-react';

export interface EnvStatusItem {
  readonly key: string;
  readonly configured: boolean;
  readonly required: boolean;
  readonly detail: string;
}

interface AutomationStudioProps {
  readonly triggerKeyword: string;
  readonly leadMagnetUrl: string;
  readonly envChecks: readonly EnvStatusItem[];
}

type SimulatorChannel = 'ig-comment' | 'wa-ctwa';

interface SimulationRun {
  readonly id: string;
  readonly channel: SimulatorChannel;
  readonly inputText: string;
  readonly senderHandle: string;
  readonly matched: boolean;
  readonly activeStep: number;
  readonly completedStep: number;
  readonly latenciesMs: readonly [number, number, number, number];
  readonly timestamp: string;
  readonly ctwaClid: string;
  readonly eventId: string;
}

const SAMPLE_COMMENTS = [
  'Send me the GUIDE!',
  'Can I get the GUIDE link?',
  'Love this breakdown, thanks!',
] as const;

function InstagramMark({ className = 'h-4 w-4' }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true" className={className}>
      <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5" />
      <circle cx="12" cy="12" r="4.25" />
      <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function WhatsAppMark({ className = 'h-4 w-4' }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true" className={className}>
      <path d="M20.5 11.8a8.5 8.5 0 0 1-12.5 7.5L3.5 20.5l1.3-4.3A8.5 8.5 0 1 1 20.5 11.8Z" strokeLinejoin="round" />
      <path d="M9.5 9.2c.2-.4.5-.5.8-.3l1.1.8c.3.2.3.6.1.9l-.5.6c.6 1 1.4 1.8 2.4 2.4l.6-.5c.3-.2.7-.2.9.1l.8 1.1c.2.3.1.6-.3.8-.8.5-2 .5-3.2-.2-1.6-.9-3-2.3-3.9-3.9-.7-1.2-.7-2.4-.2-3.2Z" />
    </svg>
  );
}

export function AutomationStudio({
  triggerKeyword,
  leadMagnetUrl,
  envChecks,
}: AutomationStudioProps) {
  const [origin, setOrigin] = useState<string>('https://your-domain.com');
  const [copiedWebhook, setCopiedWebhook] = useState<boolean>(false);
  const [copiedPayload, setCopiedPayload] = useState<boolean>(false);

  const [channel, setChannel] = useState<SimulatorChannel>('ig-comment');
  const [commentInput, setCommentInput] = useState<string>(`Send me the ${triggerKeyword}!`);
  const [senderHandle, setSenderHandle] = useState<string>('alex.growth');
  const [simRun, setSimRun] = useState<SimulationRun | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.origin) {
      setOrigin(window.location.origin);
    }
    return () => {
      for (const timer of timersRef.current) {
        window.clearTimeout(timer);
      }
    };
  }, []);

  const envMap = useMemo(
    () => Object.fromEntries(envChecks.map((item) => [item.key, item.configured])),
    [envChecks],
  );

  const isCoreLive = Boolean(envMap.ZUMPO_API_KEY && envMap.ZUMPO_WEBHOOK_SECRET);
  const isCrmLive = Boolean(envMap.ZUMPO_API_KEY && (envMap.ZUMPO_CRM_ACCOUNT_ID || envMap.ZUMPO_PROFILE_ID));
  const webhookUrl = `${origin}/api/webhooks/zumpo`;

  const clearTimers = () => {
    for (const timer of timersRef.current) {
      window.clearTimeout(timer);
    }
    timersRef.current = [];
  };

  const triggerSimulation = (overrideText?: string, overrideChannel?: SimulatorChannel) => {
    clearTimers();
    const activeChannel = overrideChannel ?? channel;
    const text = (overrideText ?? commentInput).trim();
    if (!text) return;

    const matched =
      activeChannel === 'wa-ctwa' ||
      text.toLowerCase().includes(triggerKeyword.toLowerCase());
    const runId = `run_${Date.now().toString(36)}`;
    const ctwaClid = `ctwa_${Math.random().toString(36).slice(2, 10)}`;
    const eventId = `ctwa_${Date.now().toString(36)}_${Math.random().toString(16).slice(2, 8)}`;
    const timestamp = new Date().toISOString();

    const baseRun: SimulationRun = {
      id: runId,
      channel: activeChannel,
      inputText: text,
      senderHandle: senderHandle.trim() || 'alex.growth',
      matched,
      activeStep: 1,
      completedStep: 0,
      latenciesMs: [14, 48, 72, 96],
      timestamp,
      ctwaClid,
      eventId,
    };

    setSimRun(baseRun);

    if (!matched) {
      const t1 = window.setTimeout(() => {
        setSimRun((prev) =>
          prev && prev.id === runId ? { ...prev, activeStep: 0, completedStep: 1 } : prev,
        );
      }, 360);
      timersRef.current.push(t1);
      return;
    }

    const scheduleStep = (delay: number, activeStep: number, completedStep: number) => {
      const id = window.setTimeout(() => {
        setSimRun((prev) =>
          prev && prev.id === runId ? { ...prev, activeStep, completedStep } : prev,
        );
      }, delay);
      timersRef.current.push(id);
    };

    scheduleStep(340, 2, 1);
    scheduleStep(760, 3, 2);
    scheduleStep(1180, 4, 3);
    scheduleStep(1560, 0, 4);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    triggerSimulation();
  };

  const handleCopyWebhook = async () => {
    try {
      await navigator.clipboard.writeText(webhookUrl);
      setCopiedWebhook(true);
      window.setTimeout(() => setCopiedWebhook(false), 1800);
    } catch {
      // Ignore clipboard unavailability.
    }
  };

  const webhookPayload = useMemo(() => {
    const activeHandle = simRun?.senderHandle ?? senderHandle;
    const text = simRun?.inputText ?? commentInput;
    const activeChannel = simRun?.channel ?? channel;

    if (activeChannel === 'wa-ctwa') {
      return {
        event: 'message.received',
        signature: 'sha256=verified_hmac_digest',
        data: {
          accountId: 'acc_wa_business_01',
          conversationId: 'conv_wa_98412',
          platform: 'whatsapp',
          senderId: 'wa_14155550192',
          senderName: activeHandle,
          text,
          sender: { phoneNumber: '+14155550192' },
          metadata: {
            referral: {
              source_type: 'ad',
              headline: 'Free Social Automation Playbook',
              ctwa_clid: simRun?.ctwaClid ?? 'ctwa_9f28k1a0',
            },
          },
        },
        executedActions: [
          {
            step: 3,
            sdkCall: 'client.whatsapp.sendWhatsAppConversion',
            eventName: 'LeadSubmitted',
            eventId: simRun?.eventId ?? 'ctwa_preview_01',
          },
          {
            step: 4,
            sdkCall: 'client.crm.createCrmContact',
            source: 'ctwa-ad',
            createAs: 'lead',
          },
        ],
      };
    }

    const matched = text.toLowerCase().includes(triggerKeyword.toLowerCase());
    return {
      event: 'comment.created',
      signature: 'sha256=verified_hmac_digest',
      data: {
        accountId: 'acc_ig_creator_01',
        platform: 'instagram',
        senderId: 'ig_usr_2940182',
        senderName: activeHandle,
        text,
        metadata: {
          postId: '18029140219481022',
          commentId: '17988412093418204',
        },
      },
      keywordMatch: {
        expectedKeyword: triggerKeyword,
        matched,
      },
      executedActions: matched
        ? [
            {
              step: 2,
              sdkCall: 'adapter.sendPrivateReplyToComment',
              message: 'Here is the guide you asked for! Tap below to open it:',
              button: { type: 'url', title: 'Open Free Guide', url: leadMagnetUrl },
            },
            {
              step: 2,
              sdkCall: 'adapter.replyToComment',
              publicReply: 'Sent to your DMs!',
            },
            {
              step: 4,
              sdkCall: 'client.crm.createCrmContact',
              source: 'ig-comment-keyword',
              createAs: 'lead',
            },
          ]
        : [],
    };
  }, [simRun, senderHandle, commentInput, channel, triggerKeyword, leadMagnetUrl]);

  const formattedPayload = useMemo(
    () => JSON.stringify(webhookPayload, null, 2),
    [webhookPayload],
  );

  const handleCopyPayload = async () => {
    try {
      await navigator.clipboard.writeText(formattedPayload);
      setCopiedPayload(true);
      window.setTimeout(() => setCopiedPayload(false), 1800);
    } catch {
      // Ignore clipboard unavailability.
    }
  };

  const flowNodes = [
    {
      step: 1,
      title: `Instagram Comment Trigger`,
      subtitle: `Matches keyword "${triggerKeyword}"`,
      detail: 'POST /api/webhooks/zumpo verifies HMAC-SHA256 and routes to onComment().',
      badge: isCoreLive ? 'LIVE' : 'DEMO',
      badgeLive: isCoreLive,
      icon: InstagramMark,
      accent: 'bg-rose-50 text-rose-600 ring-rose-200',
    },
    {
      step: 2,
      title: 'Private DM + Public Reply',
      subtitle: 'CTA Button + "Sent to your DMs!"',
      detail: 'Dispatches sendPrivateReplyToComment with URL CTA card and replies publicly.',
      badge: isCoreLive ? 'LIVE' : 'DEMO',
      badgeLive: isCoreLive,
      icon: Send,
      accent: 'bg-blue-50 text-blue-600 ring-blue-200',
    },
    {
      step: 3,
      title: 'WhatsApp CTWA CAPI',
      subtitle: 'LeadSubmitted via ctwa_clid',
      detail: 'Detects referral.ctwa_clid on inbound DMs and emits Meta WhatsApp CAPI.',
      badge: isCoreLive ? 'LIVE' : 'DEMO',
      badgeLive: isCoreLive,
      icon: WhatsAppMark,
      accent: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    },
    {
      step: 4,
      title: 'HubSpot / Pipedrive Sync',
      subtitle: 'Unified Contact + CRM Lead',
      detail: 'Writes tagged contact into Zumpo Profile and creates CRM lead automatically.',
      badge: isCrmLive ? 'LIVE' : 'DEMO',
      badgeLive: isCrmLive,
      icon: Database,
      accent: 'bg-amber-50 text-amber-700 ring-amber-200',
    },
  ] as const;

  const getNodeVisualState = (step: number): 'idle' | 'active' | 'done' | 'skipped' => {
    if (!simRun) return 'idle';
    if (!simRun.matched && step > 1) return 'skipped';
    if (simRun.activeStep === step) return 'active';
    if (simRun.completedStep >= step) return 'done';
    return 'idle';
  };

  return (
    <div className="min-h-screen bg-[#f6f5f1] text-[#161614]">
      {/* Architectural Top Bar */}
      <header className="sticky top-0 z-30 border-b border-black/[0.07] bg-[#f6f5f1]/90 backdrop-blur-md">
        <div className="mx-auto flex h-15 max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#161614] text-white shadow-sm">
              <Zap className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-semibold tracking-tight text-[#161614]">
                  ManyChat Alternative
                </h1>
                <span className="hidden rounded-full bg-black/[0.06] px-2 py-0.5 font-mono text-[10px] font-medium text-neutral-600 sm:inline">
                  @zumpo/chat-sdk-adapter
                </span>
              </div>
              <p className="text-xs text-neutral-500">
                Visual comment-to-DM, WhatsApp CTWA attribution, and CRM lead sync
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-semibold ${
                isCoreLive
                  ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300'
                  : 'bg-amber-100 text-amber-900 ring-1 ring-amber-300/80'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isCoreLive ? 'bg-emerald-600' : 'bg-amber-600'
                }`}
              />
              {isCoreLive ? 'WEBHOOK LIVE' : 'INTERACTIVE DEMO'}
            </span>
            <a
              href="https://docs.zumpo.io"
              target="_blank"
              rel="noreferrer"
              className="flow-press hidden items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-[#161614] shadow-[0_0_0_1px_rgba(22,22,20,0.1)] hover:bg-neutral-50 sm:inline-flex"
            >
              <span>Docs</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-neutral-500" />
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1380px] space-y-6 px-4 py-6 sm:px-6">
        {/* SECTION 1: Visual 4-Step Automation Flow Canvas */}
        <section className="animate-flow-in flow-stagger-1 overflow-hidden rounded-[20px] shadow-[0_0_0_1px_rgba(22,22,20,0.09),0_18px_40px_-24px_rgba(22,22,20,0.16)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.07] bg-white px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 ring-1 ring-blue-200">
                <Radio className="h-3.5 w-3.5" />
              </span>
              <div>
                <h2 className="text-sm font-semibold tracking-tight text-[#161614] [text-wrap:balance]">
                  4-Step Growth Automation Pipeline
                </h2>
                <p className="text-xs text-neutral-500">
                  Defined in <code className="font-mono text-[11px] text-neutral-700">src/lib/bot.ts</code> -- runs on every verified webhook event
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {simRun && (
                <button
                  type="button"
                  onClick={() => {
                    clearTimers();
                    setSimRun(null);
                  }}
                  className="flow-press inline-flex items-center gap-1.5 rounded-lg bg-neutral-100 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-200"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset Flow
                </button>
              )}
              <button
                type="button"
                onClick={() => triggerSimulation(`Send me the ${triggerKeyword}!`, 'ig-comment')}
                className="flow-press inline-flex items-center gap-1.5 rounded-lg bg-[#161614] px-3 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800"
              >
                <Play className="h-3 w-3 fill-current" />
                Run Live Trace
              </button>
            </div>
          </div>

          {/* Dot-Grid Visual Flow Canvas */}
          <div className="flow-dot-grid p-5 sm:p-6">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 lg:gap-5">
              {flowNodes.map((node, idx) => {
                const Icon = node.icon;
                const state = getNodeVisualState(node.step);
                const latency = simRun?.latenciesMs[idx];

                return (
                  <div key={node.step} className="relative flex flex-col">
                    <div
                      className={`relative flex h-full flex-col justify-between rounded-2xl p-4 transition-[box-shadow,transform,opacity] duration-250 ${
                        state === 'active'
                          ? 'flow-card-active -translate-y-0.5'
                          : state === 'done'
                            ? 'flow-card-done'
                            : state === 'skipped'
                              ? 'flow-card opacity-55'
                              : 'flow-card'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex h-8 w-8 items-center justify-center rounded-[10px] ring-1 ${node.accent}`}
                            >
                              <Icon className="h-4 w-4" />
                            </span>
                            <span className="font-mono text-[11px] font-semibold text-neutral-400 tabular-nums">
                              0{node.step}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {state === 'done' && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 tabular-nums ring-1 ring-emerald-200">
                                <CheckCircle2 className="h-3 w-3" />
                                {latency}ms
                              </span>
                            )}
                            {state === 'active' && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-700 ring-1 ring-blue-200">
                                RUNNING
                              </span>
                            )}
                            <span
                              className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                                node.badgeLive
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-neutral-100 text-neutral-600'
                              }`}
                            >
                              {node.badge}
                            </span>
                          </div>
                        </div>

                        <h3 className="mt-3 text-sm font-semibold tracking-tight text-[#161614]">
                          {node.title}
                        </h3>
                        <p className="mt-0.5 font-mono text-[11px] font-medium text-blue-700">
                          {node.subtitle}
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-neutral-600 [text-wrap:pretty]">
                          {node.detail}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-black/[0.06] pt-2.5 font-mono text-[10px] text-neutral-500">
                        <span>
                          {state === 'done'
                            ? 'Dispatched'
                            : state === 'active'
                              ? 'Executing node...'
                              : state === 'skipped'
                                ? 'Filtered out'
                                : 'Listening'}
                        </span>
                        <span
                          className={`h-2 w-2 rounded-full transition-colors duration-200 ${
                            state === 'active'
                              ? 'bg-blue-600'
                              : state === 'done'
                                ? 'bg-emerald-500'
                                : 'bg-neutral-300'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Desktop Horizontal Flow Connector Arrow */}
                    {idx < flowNodes.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 -right-4 z-10 hidden -translate-y-1/2 items-center justify-center lg:flex"
                      >
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full border transition-colors duration-200 ${
                            simRun && simRun.matched && simRun.completedStep >= node.step
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                              : 'border-black/[0.1] bg-white text-neutral-400'
                          }`}
                        >
                          <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 2: Interactive Comment-to-DM Live Simulator + DM / Payload Output */}
        <section className="animate-flow-in flow-stagger-2 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Mini Instagram Post / WhatsApp Ad Simulator */}
          <div className="flow-card rounded-[20px] p-5 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold tracking-tight text-[#161614]">
                  Interactive Live Simulator
                </h2>
                <p className="mt-0.5 text-xs text-neutral-500">
                  Post a comment or simulate a Click-to-WhatsApp ad reply
                </p>
              </div>

              <div
                className="inline-flex rounded-[10px] bg-neutral-100 p-1"
                role="tablist"
                aria-label="Simulation channel"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={channel === 'ig-comment'}
                  onClick={() => {
                    setChannel('ig-comment');
                    setCommentInput(`Send me the ${triggerKeyword}!`);
                  }}
                  className={`flow-press inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-xs font-medium ${
                    channel === 'ig-comment'
                      ? 'bg-white text-[#161614] shadow-sm'
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  <InstagramMark className="h-3.5 w-3.5" />
                  IG Comment
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={channel === 'wa-ctwa'}
                  onClick={() => {
                    setChannel('wa-ctwa');
                    setCommentInput('Hi! I tapped your ad for the automation playbook.');
                  }}
                  className={`flow-press inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-xs font-medium ${
                    channel === 'wa-ctwa'
                      ? 'bg-white text-[#161614] shadow-sm'
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  <WhatsAppMark className="h-3.5 w-3.5" />
                  WhatsApp CTWA
                </button>
              </div>
            </div>

            {/* Mini Instagram Post Card */}
            <div className="mt-4 overflow-hidden rounded-2xl border border-black/[0.08] bg-[#faf9f6]">
              <div className="flex items-center justify-between border-b border-black/[0.06] bg-white px-3.5 py-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-pink-500 p-[2px]">
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-white font-mono text-[10px] font-bold text-[#161614]">
                      ZM
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#161614]">zumpo.studio</p>
                    <p className="font-mono text-[10px] text-neutral-500">
                      {channel === 'ig-comment' ? 'Instagram Reel / Post' : 'Click-to-WhatsApp Ad'}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-700">
                  Keyword: {triggerKeyword}
                </span>
              </div>

              {/* Editorial Post Graphic */}
              <div className="relative bg-[#161614] px-5 py-6 text-white">
                <p className="font-mono text-[10px] tracking-[0.14em] text-emerald-400 uppercase">
                  {channel === 'ig-comment'
                    ? '2026 Growth Automation Playbook'
                    : 'Sponsored -- Click-to-WhatsApp'}
                </p>
                <p className="mt-2 text-lg font-semibold leading-snug tracking-tight [text-wrap:balance]">
                  {channel === 'ig-comment'
                    ? `Comment "${triggerKeyword}" below and we will DM you the Next.js starter kit instantly.`
                    : 'Tap Send Message to receive the open-source CRM attribution guide on WhatsApp.'}
                </p>
                <div className="mt-4 flex items-center justify-between font-mono text-[10px] text-neutral-400">
                  <span>Zero third-party SaaS tax</span>
                  <span>~55 lines TypeScript</span>
                </div>
              </div>

              {/* Action Strip + Simulated Thread */}
              <div className="bg-white px-3.5 py-3">
                <div className="flex items-center justify-between text-neutral-700">
                  <div className="flex items-center gap-3.5">
                    <Heart className="h-4 w-4 text-rose-500" />
                    <MessageCircle className="h-4 w-4" />
                    <Send className="h-4 w-4" />
                  </div>
                  <Bookmark className="h-4 w-4" />
                </div>

                {/* Live Comment + Public Reply Feed */}
                <div className="mt-3 space-y-2 border-t border-black/[0.06] pt-3 text-xs">
                  <div className="flex items-start gap-2">
                    <span className="font-semibold text-[#161614]">zumpo.studio</span>
                    <span className="text-neutral-600">
                      Drop <code className="rounded bg-neutral-100 px-1 font-mono text-[11px]">{triggerKeyword}</code> in the comments to trigger the live bot!
                    </span>
                  </div>

                  {simRun && simRun.channel === 'ig-comment' && (
                    <div className="space-y-1.5 rounded-xl bg-neutral-50 p-2.5 ring-1 ring-black/[0.06]">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="mr-1.5 font-semibold text-[#161614]">
                            {simRun.senderHandle}
                          </span>
                          <span className="text-neutral-800">{simRun.inputText}</span>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                            simRun.matched
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-neutral-200 text-neutral-600'
                          }`}
                        >
                          {simRun.matched ? 'MATCH' : 'IGNORED'}
                        </span>
                      </div>

                      {simRun.matched && simRun.completedStep >= 2 && (
                        <div className="ml-4 flex items-center gap-2 border-l-2 border-blue-500 pl-2.5 text-neutral-700">
                          <span className="font-semibold text-[#161614]">zumpo.studio</span>
                          <span>Sent to your DMs!</span>
                          <span className="font-mono text-[10px] text-blue-600">auto-reply</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Interactive Input Form */}
                <form onSubmit={handleSubmit} className="mt-3 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={senderHandle}
                      onChange={(e) => setSenderHandle(e.target.value)}
                      aria-label="Simulated handle"
                      placeholder="username"
                      className="w-28 shrink-0 rounded-xl bg-neutral-100 px-3 py-2 font-mono text-xs text-[#161614] ring-1 ring-black/[0.07] focus:bg-white focus:ring-blue-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      aria-label="Simulated comment or message"
                      placeholder={`Type a comment containing ${triggerKeyword}...`}
                      className="min-w-0 flex-1 rounded-xl bg-neutral-100 px-3 py-2 text-xs text-[#161614] ring-1 ring-black/[0.07] focus:bg-white focus:ring-blue-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="flow-press inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Fire</span>
                    </button>
                  </div>

                  {channel === 'ig-comment' && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[10px] text-neutral-400">Presets:</span>
                      {SAMPLE_COMMENTS.map((sample) => (
                        <button
                          key={sample}
                          type="button"
                          onClick={() => {
                            const text = sample.replace('GUIDE', triggerKeyword);
                            setCommentInput(text);
                            triggerSimulation(text, 'ig-comment');
                          }}
                          className="flow-press rounded-lg bg-neutral-100 px-2 py-1 font-mono text-[10px] text-neutral-700 hover:bg-neutral-200"
                        >
                          {sample.replace('GUIDE', triggerKeyword)}
                        </button>
                      ))}
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>

          {/* Right: Private DM Bubble + CTA Preview & JSON Webhook Payload Side-by-Side */}
          <div className="grid grid-cols-1 gap-5 lg:col-span-7 xl:grid-cols-2">
            {/* Private DM Output Card */}
            <div className="flow-card flex flex-col justify-between rounded-[20px] p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 ring-1 ring-blue-200">
                      <MessageCircle className="h-3.5 w-3.5" />
                    </span>
                    <h3 className="text-sm font-semibold text-[#161614]">
                      Private DM &amp; CTA Preview
                    </h3>
                  </div>
                  <span className="font-mono text-[10px] text-neutral-500">
                    {simRun
                      ? simRun.matched
                        ? simRun.completedStep >= 2
                          ? 'Delivered'
                          : 'Dispatching...'
                        : 'No trigger match'
                      : 'Ready'}
                  </span>
                </div>

                {/* DM Conversation Window */}
                <div className="mt-4 rounded-2xl border border-black/[0.07] bg-[#f8f7f4] p-4">
                  <div className="mb-3 flex items-center justify-between border-b border-black/[0.06] pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#161614] font-mono text-[10px] font-bold text-white">
                        GB
                      </span>
                      <span className="text-xs font-semibold text-[#161614]">growth-bot</span>
                    </div>
                    <span className="font-mono text-[10px] text-neutral-500">
                      to @{simRun?.senderHandle ?? senderHandle}
                    </span>
                  </div>

                  {!simRun ? (
                    <div className="py-8 text-center">
                      <Sparkles className="mx-auto h-5 w-5 text-neutral-400" />
                      <p className="mt-2 text-xs font-medium text-neutral-700">
                        Fire a comment to render the live Private DM
                      </p>
                      <p className="mt-1 text-[11px] text-neutral-500">
                        Includes CTA button card, public reply, and CRM lead tag.
                      </p>
                    </div>
                  ) : !simRun.matched ? (
                    <div className="rounded-xl bg-amber-50 p-3.5 text-xs text-amber-900 ring-1 ring-amber-200">
                      <p className="font-semibold">Comment ignored by keyword filter</p>
                      <p className="mt-1 text-amber-800/90">
                        &quot;{simRun.inputText}&quot; does not contain{' '}
                        <code className="rounded bg-amber-100 px-1 font-mono">{triggerKeyword}</code>.
                        Zero DM quota consumed.
                      </p>
                    </div>
                  ) : simRun.channel === 'wa-ctwa' ? (
                    <div className="space-y-3">
                      <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-emerald-600 px-3.5 py-2.5 text-xs text-white">
                        <p className="font-mono text-[10px] text-emerald-100">
                          ctwa_clid: {simRun.ctwaClid}
                        </p>
                        <p className="mt-1">{simRun.inputText}</p>
                      </div>
                      <div className="max-w-[90%] rounded-2xl rounded-bl-md bg-white p-3 text-xs text-[#161614] shadow-sm ring-1 ring-black/[0.07]">
                        <p>
                          Welcome! Thanks for reaching out from &quot;Free Social Automation
                          Playbook&quot;.
                        </p>
                        <div className="mt-2 flex items-center gap-1.5 font-mono text-[10px] text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Meta CAPI LeadSubmitted emitted</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="max-w-[92%] rounded-2xl rounded-bl-md bg-white p-3.5 shadow-sm ring-1 ring-black/[0.08]">
                        <p className="text-xs leading-relaxed text-[#161614]">
                          Here is the guide you asked for! Tap below to open it:
                        </p>
                        <a
                          href={leadMagnetUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flow-press mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          <span>Open Free Guide</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                        <p className="mt-2 truncate text-center font-mono text-[10px] text-neutral-400">
                          {leadMagnetUrl}
                        </p>
                      </div>

                      {simRun.completedStep >= 4 && (
                        <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 text-[11px] text-emerald-800 ring-1 ring-emerald-200">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <UserCheck className="h-3.5 w-3.5" />
                            Synced @{simRun.senderHandle} to CRM
                          </span>
                          <span className="font-mono text-[10px]">ig-comment-keyword</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl bg-neutral-50 px-3 py-2 font-mono text-[11px] text-neutral-600 ring-1 ring-black/[0.06]">
                <span>Trigger keyword</span>
                <code className="font-semibold text-[#161614]">{triggerKeyword}</code>
              </div>
            </div>

            {/* Webhook JSON Payload Inspector */}
            <div className="flow-card flex flex-col rounded-[20px] p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-100 text-neutral-700 ring-1 ring-black/[0.08]">
                    <Code2 className="h-3.5 w-3.5" />
                  </span>
                  <h3 className="text-sm font-semibold text-[#161614]">Webhook Payload</h3>
                </div>

                <button
                  type="button"
                  onClick={() => void handleCopyPayload()}
                  className="flow-press relative inline-flex h-8 items-center gap-1.5 rounded-lg bg-neutral-100 px-2.5 font-mono text-[11px] font-medium text-neutral-700 hover:bg-neutral-200"
                >
                  <span className="relative flex h-3.5 w-3.5 items-center justify-center">
                    <Copy
                      className={`h-3.5 w-3.5 transition-[opacity,transform,filter] duration-200 ${
                        copiedPayload ? 'scale-25 opacity-0 blur-[4px]' : 'scale-100 opacity-100 blur-0'
                      }`}
                    />
                    <Check
                      className={`absolute h-3.5 w-3.5 text-emerald-600 transition-[opacity,transform,filter] duration-200 ${
                        copiedPayload ? 'scale-100 opacity-100 blur-0' : 'scale-25 opacity-0 blur-[4px]'
                      }`}
                    />
                  </span>
                  <span>{copiedPayload ? 'Copied' : 'Copy JSON'}</span>
                </button>
              </div>

              <pre className="mt-3.5 max-h-[340px] flex-1 overflow-auto rounded-2xl bg-[#161614] p-4 font-mono text-[11.5px] leading-[1.6] text-neutral-200">
                <code>{formattedPayload}</code>
              </pre>
            </div>
          </div>
        </section>

        {/* SECTION 3: Webhook Endpoint Widget + Environment Readiness Checklist */}
        <section className="animate-flow-in flow-stagger-3 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Webhook Endpoint Copy Widget */}
          <div className="flow-card flex flex-col justify-between rounded-[20px] p-5 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                  <Webhook className="h-3.5 w-3.5" />
                </span>
                <h2 className="text-sm font-semibold text-[#161614]">Live Webhook Endpoint</h2>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-neutral-600 [text-wrap:pretty]">
                Register this App Router endpoint in your Zumpo dashboard. Inbound events are
                HMAC-SHA256 verified before triggering DMs or CRM writes.
              </p>

              <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#f6f5f1] p-2 ring-1 ring-black/[0.08]">
                <span className="rounded-md bg-[#161614] px-2 py-1 font-mono text-[10px] font-semibold text-white">
                  POST
                </span>
                <code className="min-w-0 flex-1 truncate font-mono text-xs text-[#161614]">
                  {webhookUrl}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopyWebhook()}
                  className="flow-press relative inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-white px-2.5 font-mono text-[11px] font-medium text-[#161614] shadow-sm ring-1 ring-black/[0.08] hover:bg-neutral-50"
                >
                  <span className="relative flex h-3.5 w-3.5 items-center justify-center">
                    <Copy
                      className={`h-3.5 w-3.5 transition-[opacity,transform,filter] duration-200 ${
                        copiedWebhook ? 'scale-25 opacity-0 blur-[4px]' : 'scale-100 opacity-100 blur-0'
                      }`}
                    />
                    <Check
                      className={`absolute h-3.5 w-3.5 text-emerald-600 transition-[opacity,transform,filter] duration-200 ${
                        copiedWebhook ? 'scale-100 opacity-100 blur-0' : 'scale-25 opacity-0 blur-[4px]'
                      }`}
                    />
                  </span>
                  <span>{copiedWebhook ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-xl bg-blue-50/70 px-3 py-2.5 text-xs text-blue-900 ring-1 ring-blue-200/80">
              <ShieldCheck className="h-4 w-4 shrink-0 text-blue-600" />
              <span>
                Health check available at <code className="font-mono text-[11px]">GET /api/webhooks/zumpo</code>
              </span>
            </div>
          </div>

          {/* Environment Readiness Checklist */}
          <div className="flow-card rounded-[20px] p-5 lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#161614]">Environment Readiness</h2>
              <span className="font-mono text-[11px] text-neutral-500 tabular-nums">
                {envChecks.filter((c) => c.configured).length}/{envChecks.length} configured
              </span>
            </div>

            <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {envChecks.map((item) => (
                <div
                  key={item.key}
                  className="flex flex-col justify-between rounded-xl bg-[#faf9f6] p-3.5 ring-1 ring-black/[0.07]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <code className="font-mono text-xs font-semibold text-[#161614]">
                        {item.key}
                      </code>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          item.configured
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.required
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-neutral-200 text-neutral-600'
                        }`}
                      >
                        {item.configured ? 'LIVE' : item.required ? 'REQUIRED' : 'OPTIONAL'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
