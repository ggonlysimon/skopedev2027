/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ArrowRight, Check, Copy, ExternalLink } from 'lucide-react';
import { AdminOrdersModal } from './components/AdminOrdersModal';
import { DotMatrixCanvas } from './components/DotMatrixCanvas';
import { OrderSection } from './components/OrderSection';
import { ProjectBriefModal } from './components/ProjectBriefModal';
import { StackLogos } from './components/StackLogos';
import { TemplatePreview } from './components/TemplatePreview';
import {
  DISCORD_URL,
  PORTFOLIO_URL,
  PRICING_PLANS,
  PROCESS_STEPS,
  SERVICES,
  TEMPLATE_NICHES,
  type PricingPlan,
  type ServiceItem,
} from './data/skope';

const NAV_ITEMS = [
  { label: 'Services', href: '#services' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Order', href: '#order' },
  { label: 'Templates', href: '#templates' },
  { label: 'Course', href: '#course' },
] as const;

export default function App() {
  const [selectedServiceId, setSelectedServiceId] = useState<ServiceItem['id']>(
    SERVICES[0].id
  );
  const [selectedPlanId, setSelectedPlanId] = useState<PricingPlan['id']>(
    PRICING_PLANS[0].id
  );
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [briefOpen, setBriefOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  const [courseEmail, setCourseEmail] = useState('');
  const [courseError, setCourseError] = useState('');
  const [courseSubmitted, setCourseSubmitted] = useState(false);
  const [discordCopied, setDiscordCopied] = useState(false);

  const scrollToOrder = () => {
    const el = document.getElementById('order');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const selectPackageAndScroll = (
    serviceId: ServiceItem['id'],
    planId: PricingPlan['id'] = selectedPlanId,
    templateName?: string
  ) => {
    setSelectedServiceId(serviceId);
    setSelectedPlanId(planId);
    if (templateName !== undefined) {
      setSelectedTemplate(templateName);
    }
    scrollToOrder();
  };

  const toggleStep = (num: string) => {
    setCheckedSteps((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  const handleCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = courseEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setCourseError('Please enter a valid email address.');
      return;
    }
    setCourseError('');
    setCourseSubmitted(true);
  };

  const handleCopyDiscord = async () => {
    try {
      await navigator.clipboard.writeText(DISCORD_URL);
      setDiscordCopied(true);
      setTimeout(() => setDiscordCopied(false), 2200);
    } catch {
      setDiscordCopied(false);
    }
  };

  const activeService =
    SERVICES.find((s) => s.id === selectedServiceId) || SERVICES[0];

  return (
    <div className="min-h-screen bg-[#f7f7f5] text-[#111111]">
      {/* Hero with live dot-matrix halftone hands canvas */}
      <section className="hero" id="top">
        <DotMatrixCanvas />

        <nav className="skope-nav" aria-label="Primary">
          <a href="#top" className="skope-brand">
            <svg
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M14.6 4.8C13.6 3.2 12 2.4 10 2.4 6.9 2.4 4.6 4 4.6 6.2c0 2.1 1.9 3.2 5.4 3.8 3.5.6 5.4 1.7 5.4 3.8 0 2.2-2.3 3.8-5.4 3.8-2 0-3.6-.8-4.6-2.4" />
            </svg>
            <span>Skope</span>
          </a>

          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} className="skope-nav-link">
              {item.label}
            </a>
          ))}

          <a
            href={DISCORD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="skope-pill"
          >
            Join Discord
          </a>
        </nav>

        <div className="copy">
          <h1>
            <span className="mute">Websites, AI &amp; Discord</span>
            Built Worldwide.
          </h1>
          <p>
            A global, fully online digital studio for businesses, freelancers,
            students and individuals.
          </p>
          <div className="cta">
            <button
              type="button"
              className="cta-btn"
              onClick={scrollToOrder}
            >
              <span>Start a project</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <StackLogos />
      </section>

      <main className="mx-auto w-full max-w-[1160px] px-6 md:px-10">
        {/* 01. Services */}
        <section
          id="services"
          className="border-t border-black/10 py-20 md:py-28"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="text-[13px] font-medium text-[#6b6b6b]">
                What we do
              </p>
              <h2 className="mt-3 text-[30px] font-medium leading-[1.1] tracking-[-0.03em] text-[#111] md:text-[38px]">
                Five services, built fully online.
              </h2>
              <p className="mt-4 max-w-[34ch] text-[15px] leading-[1.6] text-[#595959]">
                Whether you need a crisp website, a moving 3D header, a helpful
                AI assistant, or a finished Discord setup, we deliver worldwide.
              </p>
              <a
                href={PORTFOLIO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#111] underline-offset-4 hover:underline"
              >
                <span>View founder portfolio</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="lg:col-span-8">
              <div className="divide-y divide-black/10 border-y border-black/10">
                {SERVICES.map((service) => (
                  <div
                    key={service.id}
                    className="group flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-5">
                      <span className="tabular-nums pt-1 text-[13px] font-medium text-[#7b7b7b]">
                        {service.num}
                      </span>
                      <div>
                        <h3 className="text-[19px] font-medium tracking-[-0.02em] text-[#111]">
                          {service.title}
                        </h3>
                        <p className="mt-1.5 text-[14.5px] leading-[1.55] text-[#595959]">
                          {service.description}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        selectPackageAndScroll(service.id, selectedPlanId)
                      }
                      className="inline-flex shrink-0 items-center gap-1.5 self-start whitespace-nowrap text-[13.5px] font-medium text-[#3a3a3a] transition-colors hover:text-[#111] sm:self-center"
                    >
                      <span>Select</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 02. Pricing */}
        <section
          id="pricing"
          className="border-t border-black/10 py-20 md:py-28"
        >
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <p className="text-[13px] font-medium text-[#6b6b6b]">
                Prices · USD, one-time
              </p>
              <h2 className="mt-3 text-[30px] font-medium leading-[1.1] tracking-[-0.03em] text-[#111] md:text-[38px]">
                Same transparent price for every service.
              </h2>
              <p className="mt-4 max-w-[56ch] text-[15px] leading-[1.6] text-[#595959]">
                Each plan includes everything in the one below it. Bigger
                projects get a custom quote. Domains, paid hosting and AI usage
                fees are separate.
              </p>
            </div>

            <div
              className="flex flex-wrap gap-1 rounded-xl border border-black/10 bg-[#efefec] p-1"
              role="tablist"
              aria-label="Preview service for pricing"
            >
              {SERVICES.map((s) => {
                const active = s.id === selectedServiceId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedServiceId(s.id)}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                      active
                        ? 'bg-white text-[#111] shadow-sm'
                        : 'text-[#595959] hover:text-[#111]'
                    }`}
                  >
                    {s.short}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 divide-y divide-black/10 border-y border-black/10 md:grid-cols-5 md:divide-x md:divide-y-0">
            {PRICING_PLANS.map((plan) => {
              const isSelected = plan.id === selectedPlanId;
              return (
                <div
                  key={plan.id}
                  className="flex flex-col justify-between py-7 md:px-5 md:first:pl-0 md:last:pr-0"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2 md:block">
                      <h3 className="text-[16px] font-medium text-[#111]">
                        {plan.name}
                      </h3>
                      <p className="tabular-nums mt-0 text-[34px] font-medium tracking-[-0.035em] text-[#111] md:mt-3">
                        {plan.price}
                      </p>
                    </div>
                    <p className="mt-1 text-[12.5px] text-[#6b6b6b]">
                      USD · one-time · {activeService.short}
                    </p>
                    <p className="mt-4 text-[13.5px] leading-[1.55] text-[#4a4a4a]">
                      {plan.summary}
                    </p>
                    <p className="mt-3 text-[12.5px] leading-[1.5] text-[#6b6b6b]">
                      {plan.includesLine}.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      selectPackageAndScroll(selectedServiceId, plan.id)
                    }
                    className={`mt-7 w-full rounded-full border px-4 py-2.5 text-[13px] font-medium transition-colors ${
                      isSelected
                        ? 'border-[#111] bg-[#111] text-white'
                        : 'border-black/18 bg-transparent text-[#111] hover:border-[#111] hover:bg-[#111] hover:text-white'
                    }`}
                  >
                    {isSelected ? `Selected · ${plan.name}` : `Choose ${plan.name}`}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col justify-between gap-3 text-[13.5px] text-[#595959] sm:flex-row sm:items-center">
            <p>
              Need more than Supreme? Bigger projects receive a custom quote on
              Discord before work begins.
            </p>
            <button
              type="button"
              onClick={() => setBriefOpen(true)}
              className="inline-flex shrink-0 items-center gap-1.5 font-medium text-[#111] underline-offset-4 hover:underline"
            >
              <span>Request custom quote</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        {/* 03. Bank Transfer, Order Form & Order Status Tracker */}
        <OrderSection
          selectedServiceId={selectedServiceId}
          selectedPlanId={selectedPlanId}
          selectedTemplate={selectedTemplate}
          onChangeService={setSelectedServiceId}
          onChangePlan={setSelectedPlanId}
          onClearTemplate={() => setSelectedTemplate('')}
          onOpenCustomQuote={() => setBriefOpen(true)}
        />

        {/* 03. How it works (book-like client handbook) */}
        <section
          id="process"
          className="border-t border-black/10 py-20 md:py-28"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="text-[13px] font-medium text-[#6b6b6b]">
                How it works
              </p>
              <h2 className="mt-3 text-[30px] font-medium leading-[1.1] tracking-[-0.03em] text-[#111] md:text-[38px]">
                Clear steps from first message to handover.
              </h2>
              <p className="mt-4 max-w-[36ch] text-[15px] leading-[1.6] text-[#595959]">
                Every build follows the same five-step manual so you always know
                what happens next and what to prepare.
              </p>

              <div className="mt-8 border-t border-black/10 pt-5 text-[13.5px] leading-[1.6] text-[#595959]">
                <p className="font-medium text-[#111]">Before you transfer</p>
                <p className="mt-1.5">
                  We confirm your service, tier, and exact scope on Discord
                  first. Domains, paid hosting, and AI usage fees are always
                  kept separate so there are no surprise charges.
                </p>
                <button
                  type="button"
                  onClick={scrollToOrder}
                  className="mt-4 inline-flex items-center gap-1.5 font-medium text-[#111] underline-offset-4 hover:underline"
                >
                  <span>Go to transfer &amp; order form</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-8">
              <ol className="divide-y divide-black/10 border-y border-black/10">
                {PROCESS_STEPS.map((step) => {
                  const done = !!checkedSteps[step.num];
                  return (
                    <li key={step.num} className="py-6">
                      <div className="flex items-start gap-5">
                        <span className="tabular-nums pt-0.5 text-[13px] font-medium text-[#7b7b7b]">
                          {step.num}
                        </span>
                        <div className="flex-1">
                          <h3 className="text-[18px] font-medium tracking-[-0.018em] text-[#111]">
                            {step.title}
                          </h3>
                          <p className="mt-1.5 max-w-[62ch] text-[14.5px] leading-[1.6] text-[#595959]">
                            {step.detail}
                          </p>
                          <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-[12.5px] text-[#595959] select-none">
                            <input
                              type="checkbox"
                              checked={done}
                              onChange={() => toggleStep(step.num)}
                              className="h-3.5 w-3.5 rounded border-black/25 accent-[#111]"
                            />
                            <span className={done ? 'line-through text-[#8a8a8a]' : ''}>
                              {step.checklist}
                            </span>
                          </label>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </section>

        {/* 04. Ready-made templates */}
        <section
          id="templates"
          className="border-t border-black/10 py-20 md:py-28"
        >
          <div className="max-w-[640px]">
            <p className="text-[13px] font-medium text-[#6b6b6b]">
              New at Skope · Templates
            </p>
            <h2 className="mt-3 text-[30px] font-medium leading-[1.1] tracking-[-0.03em] text-[#111] md:text-[38px]">
              Ready-made templates for common industries.
            </h2>
            <p className="mt-4 text-[15px] leading-[1.6] text-[#595959]">
              Start from a proven structure tailored to your business or
              portfolio, then swap in your text, colors, and photos.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {TEMPLATE_NICHES.map((template) => (
              <article key={template.id} className="group flex flex-col">
                <a
                  href={template.previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open live preview for ${template.title}`}
                  className="block"
                >
                  <TemplatePreview id={template.id} />
                </a>
                <div className="mt-4 flex flex-1 flex-col justify-between">
                  <div>
                    <h3 className="text-[17px] font-medium tracking-[-0.015em] text-[#111]">
                      {template.title}
                    </h3>
                    <p className="mt-1 text-[13.5px] leading-[1.55] text-[#595959]">
                      {template.subtitle}
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-5">
                    <a
                      href={template.previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#111] transition-opacity hover:opacity-70"
                    >
                      <span>Live preview</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        selectPackageAndScroll('websites', selectedPlanId, template.title)
                      }
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#595959] transition-colors hover:text-[#111]"
                    >
                      <span>Use this template</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 05. Skope AI Course (coming soon) */}
        <section
          id="course"
          className="border-t border-black/10 py-20 md:py-28"
        >
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <p className="text-[13px] font-medium text-[#6b6b6b]">
                Coming soon · Skope AI Course
              </p>
              <h2 className="mt-3 text-[30px] font-medium leading-[1.1] tracking-[-0.03em] text-[#111] md:text-[38px]">
                30 short beginner lessons on AI, agents and websites.
              </h2>
              <p className="mt-4 max-w-[54ch] text-[15px] leading-[1.6] text-[#595959]">
                Written in plain language with no coding needed. Learn how
                modern websites, AI assistants, and simple automated workflows
                fit together from scratch.
              </p>
            </div>

            <div className="lg:col-span-5">
              {courseSubmitted ? (
                <div className="border-t border-black/12 pt-5">
                  <p className="text-[16px] font-medium text-[#111]">
                    You’re noted for launch updates.
                  </p>
                  <p className="mt-1.5 text-[14px] leading-[1.6] text-[#595959]">
                    We saved <strong className="font-medium text-[#111]">{courseEmail.trim()}</strong> for
                    this session. Join our Discord server to catch the course
                    announcement as soon as the 30 lessons open.
                  </p>
                  <a
                    href={DISCORD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#111] underline-offset-4 hover:underline"
                  >
                    <span>Follow updates on Discord</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              ) : (
                <form
                  onSubmit={handleCourseSubmit}
                  noValidate
                  className="border-t border-black/12 pt-5"
                >
                  <label className="block">
                    <span className="mb-2 block text-[13px] font-medium text-[#111]">
                      Get notified when lessons open
                    </span>
                    <div className="flex flex-col gap-2.5 sm:flex-row">
                      <input
                        type="email"
                        value={courseEmail}
                        onChange={(e) => setCourseEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="min-w-0 flex-1 rounded-full border border-black/15 bg-white px-4 py-2.5 text-[13.5px] text-[#111] placeholder:text-[#9a9a9a] focus:border-[#111] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="shrink-0 whitespace-nowrap rounded-full bg-[#111] px-5 py-2.5 text-[13.5px] font-medium text-white transition-transform hover:-translate-y-0.5"
                      >
                        Notify me
                      </button>
                    </div>
                  </label>
                  {courseError && (
                    <p
                      className="mt-2 text-[12.5px] text-red-700"
                      role="alert"
                    >
                      {courseError}
                    </p>
                  )}
                  <p className="mt-2.5 text-[12px] text-[#6b6b6b]">
                    30 short beginner lessons · No coding needed.
                  </p>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* 06. Contact / Footer */}
        <footer
          id="contact"
          className="border-t border-black/10 pb-14 pt-20 md:pt-24"
        >
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <p className="text-[13px] font-medium text-[#6b6b6b]">Contact</p>
              <h2 className="mt-3 text-[32px] font-medium leading-[1.08] tracking-[-0.03em] text-[#111] md:text-[44px]">
                Tell us what you’re building.
              </h2>
              <p className="mt-3 max-w-[46ch] text-[15px] leading-[1.6] text-[#595959]">
                Skope works directly through Discord so every message, file, and
                revision stays organized in one place.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="cta !mt-0">
                <a
                  href={DISCORD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-btn"
                >
                  <span>Join Skope on Discord</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <button
                type="button"
                onClick={handleCopyDiscord}
                className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-transparent px-4 py-2.5 text-[13.5px] font-medium text-[#111] transition-colors hover:border-black/40"
              >
                {discordCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied link</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy invite</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-16 flex flex-col justify-between gap-4 border-t border-black/10 pt-6 text-[13px] text-[#6b6b6b] sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="font-semibold text-[#111]">Skope</span>
              <span>Global, fully online digital studio</span>
              <span aria-hidden="true">·</span>
              <span>skopedev.com</span>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="transition-colors hover:text-[#111]"
                >
                  {item.label}
                </a>
              ))}
              <a
                href={PORTFOLIO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[#111]"
              >
                <span>Portfolio</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <button
                type="button"
                onClick={() => setAdminOpen(true)}
                className="transition-colors hover:text-[#111]"
              >
                Studio Admin
              </button>
            </div>
          </div>
        </footer>
      </main>

      <ProjectBriefModal
        open={briefOpen}
        initialServiceId={selectedServiceId}
        initialPlanId="custom"
        initialTemplateName={selectedTemplate}
        onClose={() => setBriefOpen(false)}
      />

      <AdminOrdersModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
      />
    </div>
  );
}
