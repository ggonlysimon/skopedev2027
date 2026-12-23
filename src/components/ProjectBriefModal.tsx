/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, X } from 'lucide-react';
import { DISCORD_URL, PRICING_PLANS, SERVICES } from '../data/skope';

interface ProjectBriefModalProps {
  open: boolean;
  initialServiceId: string;
  initialPlanId: string;
  initialTemplateName?: string;
  onClose: () => void;
}

export function ProjectBriefModal({
  open,
  initialServiceId,
  initialPlanId,
  initialTemplateName,
  onClose,
}: ProjectBriefModalProps) {
  const [serviceId, setServiceId] = useState(initialServiceId);
  const [planId, setPlanId] = useState(initialPlanId);
  const [templateName, setTemplateName] = useState(initialTemplateName || '');
  const [projectName, setProjectName] = useState('');
  const [notes, setNotes] = useState('');
  const [hasText, setHasText] = useState(false);
  const [hasPhotos, setHasPhotos] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setServiceId(initialServiceId);
      setPlanId(initialPlanId);
      setTemplateName(initialTemplateName || '');
      setCopied(false);
    }
  }, [open, initialServiceId, initialPlanId, initialTemplateName]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const selectedService =
    SERVICES.find((s) => s.id === serviceId) || SERVICES[0];
  const selectedPlan =
    planId === 'custom'
      ? { name: 'Custom quote', price: 'Custom' }
      : PRICING_PLANS.find((p) => p.id === planId) || PRICING_PLANS[0];

  const assetsLine =
    hasText && hasPhotos
      ? 'Text and photos ready'
      : hasText
        ? 'Text ready (photos coming)'
        : hasPhotos
          ? 'Photos ready (text coming)'
          : 'Still preparing text and photos';

  const summaryMessage = [
    'Hi Skope — I’d like to start a project.',
    `Service: ${selectedService.title}`,
    `Plan: ${selectedPlan.name}${selectedPlan.price === 'Custom' ? '' : ` (${selectedPlan.price} USD one-time)`}`,
    templateName ? `Template: ${templateName}` : null,
    projectName.trim() ? `Project / Brand: ${projectName.trim()}` : null,
    `Materials: ${assetsLine}`,
    notes.trim() ? `Details: ${notes.trim()}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="skope-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="brief-dialog-title"
      onClick={onClose}
    >
      <div className="skope-dialog" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close project brief"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900"
        >
          <X className="h-4 w-4" />
        </button>

        <h2
          id="brief-dialog-title"
          className="pr-8 text-[22px] font-medium tracking-[-0.025em] text-[#111]"
        >
          Prepare your project brief
        </h2>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#595959]">
          Copy this summary and paste it in our Discord server. Nothing is charged here—payment is arranged by USD bank transfer after we confirm your scope.
        </p>

        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-medium text-[#4a4a4a]">
                Service
              </span>
              <select
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="w-full rounded-xl border border-black/15 bg-white px-3 py-2.5 text-[13.5px] text-[#111] focus:border-[#111] focus:outline-none"
              >
                {SERVICES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[12px] font-medium text-[#4a4a4a]">
                Plan (USD one-time)
              </span>
              <select
                value={planId}
                onChange={(e) => setPlanId(e.target.value)}
                className="w-full rounded-xl border border-black/15 bg-white px-3 py-2.5 text-[13.5px] text-[#111] focus:border-[#111] focus:outline-none"
              >
                {PRICING_PLANS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.price}
                  </option>
                ))}
                <option value="custom">Bigger project — Custom quote</option>
              </select>
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-[12px] font-medium text-[#4a4a4a]">
              Brand or project name
            </span>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g. Harbor Bakery"
              className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-[13.5px] text-[#111] placeholder:text-[#9a9a9a] focus:border-[#111] focus:outline-none"
            />
          </label>

          {templateName && (
            <div className="flex items-center justify-between border-b border-black/10 pb-2.5 text-[13px] text-[#4a4a4a]">
              <span>
                Template: <strong className="font-medium text-[#111]">{templateName}</strong>
              </span>
              <button
                type="button"
                onClick={() => setTemplateName('')}
                className="text-[12px] text-[#6b6b6b] underline-offset-2 hover:text-[#111] hover:underline"
              >
                Remove
              </button>
            </div>
          )}

          <label className="block">
            <span className="mb-1.5 block text-[12px] font-medium text-[#4a4a4a]">
              Short description
            </span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What pages, features, or goals should we include?"
              className="w-full resize-none rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-[13.5px] text-[#111] placeholder:text-[#9a9a9a] focus:border-[#111] focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-[#4a4a4a]">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={hasText}
                onChange={(e) => setHasText(e.target.checked)}
                className="h-4 w-4 rounded border-black/25 accent-[#111]"
              />
              <span>Text ready</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={hasPhotos}
                onChange={(e) => setHasPhotos(e.target.checked)}
                className="h-4 w-4 rounded border-black/25 accent-[#111]"
              />
              <span>Photos ready</span>
            </label>
          </div>

          <pre className="whitespace-pre-wrap rounded-xl border border-black/10 bg-white/80 p-3.5 font-mono text-[11.5px] leading-relaxed text-[#3a3a3a]">
            {summaryMessage}
          </pre>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-full bg-[#111] px-5 py-2.5 text-[13.5px] font-medium text-white transition-transform hover:-translate-y-0.5"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Brief copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy brief</span>
                </>
              )}
            </button>

            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-white px-4 py-2.5 text-[13.5px] font-medium text-[#111] transition-colors hover:border-black/35"
            >
              <span>Open Discord</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <p className="text-[12px] leading-relaxed text-[#6b6b6b]">
            Domains, paid hosting and AI usage fees are separate from one-time studio prices.
          </p>
        </div>
      </div>
    </div>
  );
}
