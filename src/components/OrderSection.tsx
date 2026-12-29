/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  BANK_TRANSFER,
  DISCORD_URL,
  PAYMENT_METHODS,
  PRICING_PLANS,
  SERVICES,
  type PaymentMethod,
  type PricingPlan,
  type ServiceItem,
} from '../data/skope';
import {
  ORDER_STATUS_META,
  OrderSubmissionError,
  createSkopeOrder,
  lookupOrderStatus,
  type OrderRecord,
} from '../lib/orders';

interface OrderSectionProps {
  selectedServiceId: ServiceItem['id'];
  selectedPlanId: PricingPlan['id'];
  selectedTemplate: string;
  onChangeService: (serviceId: ServiceItem['id']) => void;
  onChangePlan: (planId: PricingPlan['id']) => void;
  onClearTemplate: () => void;
  onOpenCustomQuote: () => void;
}

const ORDER_STEPS = [
  {
    num: '01',
    text: 'Select a package above to lock in your exact order total.',
  },
  {
    num: '02',
    text: 'Send via international bank transfer or wire using our IBAN and SWIFT / BIC code.',
  },
  {
    num: '03',
    text: 'Copy your reference ID (TRX, STAN, or RRN) from the payment receipt screenshot.',
  },
  {
    num: '04',
    text: 'Submit the form and save your Order ID to track verification below.',
  },
] as const;

export function OrderSection({
  selectedServiceId,
  selectedPlanId,
  selectedTemplate,
  onChangeService,
  onChangePlan,
  onClearTemplate,
  onOpenCustomQuote,
}: OrderSectionProps) {
  const [copiedField, setCopiedField] = useState<'iban' | 'swift' | 'amount' | 'all' | 'orderId' | null>(null);

  // Order form state
  const [clientName, setClientName] = useState('');
  const [contact, setContact] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PAYMENT_METHODS[0]);
  const [referenceId, setReferenceId] = useState('');
  const [projectNotes, setProjectNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [createdOrder, setCreatedOrder] = useState<OrderRecord | null>(null);

  // Status checker state
  const [lookupInput, setLookupInput] = useState('');
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupResult, setLookupResult] = useState<OrderRecord | null | undefined>(undefined);

  const activeService =
    SERVICES.find((s) => s.id === selectedServiceId) || SERVICES[0];
  const activePlan =
    PRICING_PLANS.find((p) => p.id === selectedPlanId) || PRICING_PLANS[0];

  const amountDisplay = `${activePlan.price} USD`;

  const hasIban = Boolean(BANK_TRANSFER.iban);
  const hasSwift = Boolean(BANK_TRANSFER.swift);
  const ibanDisplay = BANK_TRANSFER.iban || 'Shared on Discord';
  const swiftDisplay = BANK_TRANSFER.swift || 'Shared on Discord if required';

  const flashCopy = async (
    value: string,
    field: 'iban' | 'swift' | 'amount' | 'all' | 'orderId'
  ) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2200);
    } catch {
      setCopiedField(null);
    }
  };

  const handleCopyAll = () => {
    const text = [
      `Skope Transfer Details`,
      `IBAN: ${ibanDisplay}`,
      hasSwift ? `SWIFT / BIC: ${BANK_TRANSFER.swift}` : null,
      `Channels: ${BANK_TRANSFER.channelsNote}`,
      `Amount to send: ${amountDisplay}`,
      `Package: ${activePlan.name} (${activeService.title})`,
      `Refund window: ${BANK_TRANSFER.refundWindowDays} days`,
    ]
      .filter(Boolean)
      .join('\n');
    void flashCopy(text, 'all');
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (clientName.trim().length < 2) {
      setSubmitError('Please enter your name.');
      return;
    }
    if (contact.trim().length < 3) {
      setSubmitError('Please enter your Discord handle or email.');
      return;
    }
    if (referenceId.trim().length < 4) {
      setSubmitError('Please enter your payment reference ID (TRX, STAN, or RRN).');
      return;
    }

    setSubmitting(true);
    try {
      const order = await createSkopeOrder({
        serviceId: selectedServiceId,
        planId: selectedPlanId,
        templateName: selectedTemplate || undefined,
        rawReferenceId: referenceId,
        paymentMethod,
        clientName,
        contact,
        projectNotes,
      });
      setCreatedOrder(order);
      setLookupInput(order.orderId);
      setLookupResult(order);
      setLookupError('');
      setReferenceId('');
      setProjectNotes('');
    } catch (err) {
      if (err instanceof OrderSubmissionError) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Unable to submit your order right now. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setLookupResult(undefined);

    setLookingUp(true);
    try {
      const record = await lookupOrderStatus(lookupInput);
      setLookupResult(record);
    } catch (err) {
      if (err instanceof OrderSubmissionError) {
        setLookupError(err.message);
      } else {
        setLookupError('Unable to look up that order right now. Please try again.');
      }
    } finally {
      setLookingUp(false);
    }
  };

  const formatDate = (ts?: OrderRecord['createdAt']) => {
    if (!ts || typeof ts.toDate !== 'function') return 'Just now';
    return ts.toDate().toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <section id="order" className="border-t border-black/10 py-20 md:py-28">
      <div className="max-w-[660px]">
        <p className="text-[13px] font-medium text-[#6b6b6b]">
          Order &amp; payment
        </p>
        <h2 className="mt-3 text-[30px] font-medium leading-[1.1] tracking-[-0.03em] text-[#111] md:text-[38px]">
          Bank transfer instructions and order verification.
        </h2>
        <p className="mt-4 text-[15px] leading-[1.6] text-[#595959]">
          Transfer your locked package total via bank transfer or international
          wire, then submit your receipt reference ID below to receive your
          unique Order ID.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Transfer details + Summary + 4 steps */}
        <div className="space-y-8 lg:col-span-5">
          {/* International IBAN Transfer Card */}
          <div className="rounded-2xl border border-black/12 bg-white p-6">
            <div className="space-y-4">
              <div>
                <p className="text-[12.5px] font-medium text-[#6b6b6b]">
                  IBAN
                </p>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2.5">
                  <span
                    className={`tabular-nums break-all font-mono text-[14.5px] font-semibold tracking-[0.01em] sm:text-[15.5px] ${
                      hasIban ? 'text-[#111]' : 'text-[#595959]'
                    }`}
                  >
                    {ibanDisplay}
                  </span>
                  {hasIban && (
                    <button
                      type="button"
                      onClick={() => flashCopy(BANK_TRANSFER.iban, 'iban')}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/15 px-3 py-1.5 text-[12px] font-medium text-[#111] transition-colors hover:border-[#111]"
                    >
                      {copiedField === 'iban' ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy IBAN</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div className="border-t border-black/8 pt-4">
                <p className="text-[12.5px] font-medium text-[#6b6b6b]">
                  SWIFT / BIC
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-3">
                  <span
                    className={`tabular-nums font-mono text-[13.5px] ${
                      hasSwift ? 'font-medium text-[#111]' : 'font-sans text-[#595959]'
                    }`}
                  >
                    {swiftDisplay}
                  </span>
                  {hasSwift && (
                    <button
                      type="button"
                      onClick={() => flashCopy(BANK_TRANSFER.swift, 'swift')}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/15 px-3 py-1.5 text-[12px] font-medium text-[#111] transition-colors hover:border-[#111]"
                    >
                      {copiedField === 'swift' ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy SWIFT</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <p className="mt-4 text-[13px] leading-[1.5] text-[#595959]">
              {BANK_TRANSFER.channelsNote}
            </p>

            <div className="my-5 border-t border-black/10" />

            <p className="text-[12.5px] font-medium text-[#6b6b6b]">
              Amount to send
            </p>
            <div className="mt-1.5 flex items-center justify-between gap-3">
              <span className="tabular-nums text-[28px] font-medium tracking-[-0.03em] text-[#111]">
                {amountDisplay}
              </span>
              <button
                type="button"
                onClick={() => flashCopy(amountDisplay, 'amount')}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/15 px-3 py-1.5 text-[12px] font-medium text-[#111] transition-colors hover:border-[#111]"
              >
                {copiedField === 'amount' ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Amount</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyAll}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#111] px-4 py-2.5 text-[13px] font-medium text-white transition-transform hover:-translate-y-0.5"
            >
              {copiedField === 'all' ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>All transfer details copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy All Transfer Details</span>
                </>
              )}
            </button>

            {/* Locked Order Summary */}
            <dl className="mt-6 divide-y divide-black/10 border-t border-black/10 text-[13.5px]">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-[#6b6b6b]">Package</dt>
                <dd className="font-medium text-[#111]">{activePlan.name}</dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-[#6b6b6b]">Service</dt>
                <dd className="text-[#111]">{activeService.title}</dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-[#6b6b6b]">Total</dt>
                <dd className="tabular-nums font-semibold text-[#111]">
                  {amountDisplay}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-[#6b6b6b]">Refund window</dt>
                <dd className="font-medium text-[#111]">
                  {BANK_TRANSFER.refundWindowDays} days
                </dd>
              </div>
            </dl>
          </div>

          {/* 4-step payment instruction guide */}
          <ol className="divide-y divide-black/10 border-y border-black/10">
            {ORDER_STEPS.map((step) => (
              <li key={step.num} className="flex items-start gap-4 py-4">
                <span className="tabular-nums pt-0.5 text-[12.5px] font-medium text-[#7b7b7b]">
                  {step.num}
                </span>
                <p className="text-[14px] leading-[1.55] text-[#3a3a3a]">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>

          <p className="flex items-start gap-2.5 text-[13px] leading-[1.55] text-[#595959]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#111]" />
            <span>
              Every payment is checked manually before work begins, and
              duplicate reference IDs are blocked automatically.
            </span>
          </p>
        </div>

        {/* Right: Order submission form */}
        <div className="lg:col-span-7">
          {createdOrder ? (
            <div className="rounded-2xl border border-black/12 bg-white p-7">
              <p className="text-[13px] font-medium text-[#6b6b6b]">
                Order submitted · Awaiting verification
              </p>
              <h3 className="mt-2 text-[26px] font-medium tracking-[-0.025em] text-[#111]">
                Save your Order ID
              </h3>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-y border-black/10 py-4">
                <span className="tabular-nums font-mono text-[28px] font-semibold tracking-[0.02em] text-[#111]">
                  {createdOrder.orderId}
                </span>
                <button
                  type="button"
                  onClick={() => flashCopy(createdOrder.orderId, 'orderId')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/15 px-4 py-2 text-[13px] font-medium text-[#111] transition-colors hover:border-[#111]"
                >
                  {copiedField === 'orderId' ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Order ID</span>
                    </>
                  )}
                </button>
              </div>
              <p className="mt-4 text-[14px] leading-[1.6] text-[#595959]">
                Your payment reference ending in{' '}
                <strong className="font-mono font-medium text-[#111]">
                  ••••{createdOrder.referenceLast4}
                </strong>{' '}
                has been locked for{' '}
                <strong className="font-medium text-[#111]">
                  {createdOrder.planName} ({createdOrder.serviceTitle}) — $
                  {createdOrder.amountUsd} USD
                </strong>
                . Every payment is checked manually before work begins.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={DISCORD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#111] px-5 py-2.5 text-[13.5px] font-medium text-white transition-transform hover:-translate-y-0.5"
                >
                  <span>Send receipt on Discord</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setCreatedOrder(null)}
                  className="px-3 py-2 text-[13.5px] font-medium text-[#595959] transition-colors hover:text-[#111]"
                >
                  Place another order
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmitOrder}
              noValidate
              className="rounded-2xl border border-black/12 bg-white p-6 md:p-8"
            >
              <h3 className="text-[20px] font-medium tracking-[-0.02em] text-[#111]">
                Confirm your payment &amp; create order
              </h3>
              <p className="mt-1 text-[13.5px] text-[#595959]">
                Submit this form after completing your bank transfer.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-[12.5px] font-medium text-[#3a3a3a]">
                    Service
                  </span>
                  <select
                    value={selectedServiceId}
                    onChange={(e) =>
                      onChangeService(e.target.value as ServiceItem['id'])
                    }
                    className="w-full rounded-xl border border-black/15 bg-[#f7f7f5] px-3.5 py-2.5 text-[14px] text-[#111] focus:border-[#111] focus:bg-white focus:outline-none"
                  >
                    {SERVICES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[12.5px] font-medium text-[#3a3a3a]">
                    Package (USD one-time)
                  </span>
                  <select
                    value={selectedPlanId}
                    onChange={(e) =>
                      onChangePlan(e.target.value as PricingPlan['id'])
                    }
                    className="w-full rounded-xl border border-black/15 bg-[#f7f7f5] px-3.5 py-2.5 text-[14px] text-[#111] focus:border-[#111] focus:bg-white focus:outline-none"
                  >
                    {PRICING_PLANS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {p.price} USD
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {selectedTemplate && (
                <div className="mt-4 flex items-center justify-between border-b border-black/10 pb-2.5 text-[13px] text-[#4a4a4a]">
                  <span>
                    Selected template:{' '}
                    <strong className="font-medium text-[#111]">
                      {selectedTemplate}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={onClearTemplate}
                    className="text-[12px] text-[#6b6b6b] hover:text-[#111] hover:underline"
                  >
                    Remove
                  </button>
                </div>
              )}

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-[12.5px] font-medium text-[#3a3a3a]">
                    Your name
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-xl border border-black/15 bg-[#f7f7f5] px-3.5 py-2.5 text-[14px] text-[#111] placeholder:text-[#9a9a9a] focus:border-[#111] focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[12.5px] font-medium text-[#3a3a3a]">
                    Discord username or email
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="@handle or you@email.com"
                    className="w-full rounded-xl border border-black/15 bg-[#f7f7f5] px-3.5 py-2.5 text-[14px] text-[#111] placeholder:text-[#9a9a9a] focus:border-[#111] focus:bg-white focus:outline-none"
                  />
                </label>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-[12.5px] font-medium text-[#3a3a3a]">
                    Transfer channel
                  </span>
                  <select
                    value={paymentMethod}
                    onChange={(e) =>
                      setPaymentMethod(e.target.value as PaymentMethod)
                    }
                    className="w-full rounded-xl border border-black/15 bg-[#f7f7f5] px-3.5 py-2.5 text-[14px] text-[#111] focus:border-[#111] focus:bg-white focus:outline-none"
                  >
                    {PAYMENT_METHODS.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[12.5px] font-medium text-[#3a3a3a]">
                    Reference ID (TRX, STAN, or RRN)
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={64}
                    value={referenceId}
                    onChange={(e) => setReferenceId(e.target.value)}
                    placeholder="e.g. TRX90481273"
                    className="w-full rounded-xl border border-black/15 bg-[#f7f7f5] px-3.5 py-2.5 font-mono text-[13.5px] uppercase text-[#111] placeholder:font-sans placeholder:normal-case placeholder:text-[#9a9a9a] focus:border-[#111] focus:bg-white focus:outline-none"
                  />
                </label>
              </div>

              <label className="mt-4 block">
                <span className="mb-1.5 block text-[12.5px] font-medium text-[#3a3a3a]">
                  Project notes (optional)
                </span>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={projectNotes}
                  onChange={(e) => setProjectNotes(e.target.value)}
                  placeholder="Share a quick summary of what you need, pages, or links."
                  className="w-full resize-none rounded-xl border border-black/15 bg-[#f7f7f5] px-3.5 py-2.5 text-[14px] text-[#111] placeholder:text-[#9a9a9a] focus:border-[#111] focus:bg-white focus:outline-none"
                />
              </label>

              {submitError && (
                <p
                  className="mt-3 text-[13px] leading-snug text-red-700"
                  role="alert"
                >
                  {submitError}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-[#111] px-6 py-2.5 text-[13.5px] font-medium text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                >
                  <span>
                    {submitting
                      ? 'Submitting order...'
                      : `Submit order (${amountDisplay})`}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={onOpenCustomQuote}
                  className="text-[13px] text-[#595959] underline-offset-4 hover:text-[#111] hover:underline"
                >
                  Need a custom quote?
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Existing order status tracker */}
      <div className="mt-14 border-t border-black/10 pt-10">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h3 className="text-[20px] font-medium tracking-[-0.02em] text-[#111]">
              Check existing order status
            </h3>
            <p className="mt-1.5 text-[14px] leading-[1.55] text-[#595959]">
              Enter the Order ID saved after submitting your transfer reference.
            </p>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleLookup}
              noValidate
              className="flex flex-col gap-2.5 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7b7b7b]" />
                <input
                  type="text"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value)}
                  placeholder="e.g. SKP-48219"
                  maxLength={12}
                  aria-label="Order ID"
                  className="w-full rounded-full border border-black/15 bg-white py-2.5 pl-10 pr-4 font-mono text-[13.5px] uppercase text-[#111] placeholder:font-sans placeholder:normal-case placeholder:text-[#9a9a9a] focus:border-[#111] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={lookingUp}
                className="shrink-0 whitespace-nowrap rounded-full bg-[#111] px-5 py-2.5 text-[13.5px] font-medium text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60"
              >
                {lookingUp ? 'Checking...' : 'Check status'}
              </button>
            </form>

            {lookupError && (
              <p className="mt-2.5 text-[13px] text-red-700" role="alert">
                {lookupError}
              </p>
            )}

            {lookupResult === null && (
              <p className="mt-4 border-t border-black/10 pt-4 text-[14px] text-[#595959]">
                No order matched that ID. Double-check the exact format (for
                example <span className="font-mono text-[#111]">SKP-48219</span>
                ) or reach out on Discord.
              </p>
            )}

            {lookupResult && (
              <div className="mt-4 rounded-2xl border border-black/12 bg-white p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="font-mono text-[16px] font-semibold text-[#111]">
                      {lookupResult.orderId}
                    </p>
                    <p className="mt-0.5 text-[13px] text-[#6b6b6b]">
                      {lookupResult.serviceTitle} · {lookupResult.planName} ·{' '}
                      <span className="tabular-nums">
                        ${lookupResult.amountUsd} USD
                      </span>
                    </p>
                  </div>
                  <span className="text-[13px] font-medium text-[#111]">
                    {ORDER_STATUS_META[lookupResult.status].label}
                  </span>
                </div>

                <p className="mt-3 text-[13.5px] leading-[1.55] text-[#595959]">
                  {ORDER_STATUS_META[lookupResult.status].description}
                </p>

                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1.5 border-t border-black/10 pt-3 text-[12.5px] text-[#6b6b6b]">
                  <span>
                    Ref ending:{' '}
                    <span className="font-mono text-[#111]">
                      ••••{lookupResult.referenceLast4}
                    </span>
                  </span>
                  <span>
                    Refund window:{' '}
                    <span className="text-[#111]">
                      {lookupResult.refundWindowDays} days
                    </span>
                  </span>
                  <span>
                    Submitted:{' '}
                    <span className="text-[#111]">
                      {formatDate(lookupResult.createdAt)}
                    </span>
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
