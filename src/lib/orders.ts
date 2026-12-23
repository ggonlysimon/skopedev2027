/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  BANK_TRANSFER,
  PRICING_PLANS,
  SERVICES,
  type PaymentMethod,
  type PricingPlan,
  type ServiceItem,
} from '../data/skope';
import { OperationType, db, handleFirestoreError } from './firebase';

export type OrderStatus =
  | 'pending_verification'
  | 'verified'
  | 'in_progress'
  | 'completed'
  | 'rejected';

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; description: string }
> = {
  pending_verification: {
    label: 'Awaiting verification',
    description:
      'Your payment reference ID is locked in our ledger. We check every bank transfer manually before work begins.',
  },
  verified: {
    label: 'Payment verified',
    description:
      'Your transfer has been confirmed. Send your text, photos, and logins on Discord so we can start.',
  },
  in_progress: {
    label: 'In progress',
    description:
      'Your build is underway. Typical turnaround is 1 to 8 days depending on your selected plan.',
  },
  completed: {
    label: 'Completed',
    description:
      'Delivery is complete. If you need any revisions covered by your plan, reach out on Discord.',
  },
  rejected: {
    label: 'Could not verify',
    description:
      'We could not match this reference ID to a received transfer. Please message us on Discord with your receipt screenshot.',
  },
};

export const ADMIN_EMAIL = 'linksundas981@gmail.com';
export const ORDER_ID_REGEX = /^SKP-[0-9]{5}$/;
export const REF_ID_REGEX = /^[A-Z0-9_-]{4,64}$/;

export interface OrderRecord {
  orderId: string;
  serviceId: ServiceItem['id'];
  serviceTitle: string;
  planId: PricingPlan['id'];
  planName: string;
  amountUsd: number;
  referenceHash: string;
  referenceLast4: string;
  status: OrderStatus;
  refundWindowDays: number;
  templateName?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface OrderPrivateDetails {
  orderId: string;
  referenceHash: string;
  rawReferenceId: string;
  paymentMethod: PaymentMethod;
  clientName: string;
  contact: string;
  projectNotes: string;
  createdAt?: Timestamp | null;
}

export interface CreateOrderInput {
  serviceId: ServiceItem['id'];
  planId: PricingPlan['id'];
  templateName?: string;
  rawReferenceId: string;
  paymentMethod: PaymentMethod;
  clientName: string;
  contact: string;
  projectNotes: string;
}

export class OrderSubmissionError extends Error {
  code: 'duplicate_ref' | 'invalid_input' | 'network';

  constructor(code: 'duplicate_ref' | 'invalid_input' | 'network', message: string) {
    super(message);
    this.code = code;
  }
}

export function normalizeOrderId(input: string): string {
  return input.trim().toUpperCase().replace(/\s+/g, '');
}

export function normalizeReferenceId(input: string): string {
  return input.trim().toUpperCase().replace(/\s+/g, '');
}

export async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateOrderId(): string {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  const num = 10000 + (arr[0] % 90000);
  return `SKP-${num}`;
}

export async function createSkopeOrder(input: CreateOrderInput): Promise<OrderRecord> {
  const service = SERVICES.find((s) => s.id === input.serviceId);
  const plan = PRICING_PLANS.find((p) => p.id === input.planId);
  if (!service || !plan) {
    throw new OrderSubmissionError('invalid_input', 'Please select a valid service and package.');
  }

  const normalizedRef = normalizeReferenceId(input.rawReferenceId);
  if (!REF_ID_REGEX.test(normalizedRef)) {
    throw new OrderSubmissionError(
      'invalid_input',
      'Reference ID (TRX, STAN, or RRN) must be 4–64 letters, numbers, hyphens, or underscores.'
    );
  }

  const clientName = input.clientName.trim().slice(0, 80);
  const contact = input.contact.trim().slice(0, 120);
  const projectNotes = input.projectNotes.trim().slice(0, 1000);
  const templateName = (input.templateName || '').trim().slice(0, 60);

  if (clientName.length < 2) {
    throw new OrderSubmissionError('invalid_input', 'Please enter your name.');
  }
  if (contact.length < 3) {
    throw new OrderSubmissionError('invalid_input', 'Please enter your Discord handle or email.');
  }

  const referenceHash = await sha256Hex(normalizedRef);
  const cleanAlnum = normalizedRef.replace(/[^A-Z0-9]/g, '');
  const referenceLast4 = (cleanAlnum.slice(-4) || 'REF').slice(0, 6);

  // Retry once on the rare 1-in-90,000 orderId collision
  for (let attempt = 0; attempt < 2; attempt++) {
    const orderId = generateOrderId();

    try {
      const existingOrder = await getDoc(doc(db, 'orders', orderId));
      if (existingOrder.exists()) {
        continue;
      }
    } catch {
      // Proceed to atomic batch; server rules enforce invariants
    }

    const orderPayload: Record<string, unknown> = {
      orderId,
      serviceId: service.id,
      serviceTitle: service.title,
      planId: plan.id,
      planName: plan.name,
      amountUsd: plan.numericPrice,
      referenceHash,
      referenceLast4,
      status: 'pending_verification',
      refundWindowDays: BANK_TRANSFER.refundWindowDays,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (templateName) {
      orderPayload.templateName = templateName;
    }

    const privatePayload = {
      orderId,
      referenceHash,
      rawReferenceId: normalizedRef,
      paymentMethod: input.paymentMethod,
      clientName,
      contact,
      projectNotes,
      createdAt: serverTimestamp(),
    };

    const refLockPayload = {
      refHash: referenceHash,
      orderId,
      amountUsd: plan.numericPrice,
      createdAt: serverTimestamp(),
    };

    const batch = writeBatch(db);
    batch.set(doc(db, 'paymentRefs', referenceHash), refLockPayload);
    batch.set(doc(db, 'orders', orderId), orderPayload);
    batch.set(doc(db, 'orders', orderId, 'private', 'details'), privatePayload);

    try {
      await batch.commit();
      return {
        orderId,
        serviceId: service.id,
        serviceTitle: service.title,
        planId: plan.id,
        planName: plan.name,
        amountUsd: plan.numericPrice,
        referenceHash,
        referenceLast4,
        status: 'pending_verification',
        refundWindowDays: BANK_TRANSFER.refundWindowDays,
        ...(templateName ? { templateName } : {}),
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
      if (msg.includes('permission') || msg.includes('already exists') || msg.includes('insufficient')) {
        throw new OrderSubmissionError(
          'duplicate_ref',
          'This reference ID (TRX, STAN, or RRN) has already been submitted. Duplicate reference IDs are blocked automatically. Double-check your receipt or contact us on Discord.'
        );
      }
      throw new OrderSubmissionError(
        'network',
        'Could not submit your order right now. Please check your connection and try again.'
      );
    }
  }

  throw new OrderSubmissionError(
    'network',
    'Could not allocate a unique Order ID. Please try submitting again.'
  );
}

export async function lookupOrderStatus(rawOrderId: string): Promise<OrderRecord | null> {
  const orderId = normalizeOrderId(rawOrderId);
  if (!ORDER_ID_REGEX.test(orderId)) {
    throw new OrderSubmissionError(
      'invalid_input',
      'Enter an Order ID in the format SKP-48219.'
    );
  }

  const path = `orders/${orderId}`;
  try {
    const snap = await getDoc(doc(db, 'orders', orderId));
    if (!snap.exists()) return null;
    return snap.data() as OrderRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function listRecentOrdersForAdmin(): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as OrderRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getPrivateDetailsForAdmin(
  orderId: string
): Promise<OrderPrivateDetails | null> {
  const path = `orders/${orderId}/private/details`;
  try {
    const snap = await getDoc(doc(db, 'orders', orderId, 'private', 'details'));
    if (!snap.exists()) return null;
    return snap.data() as OrderPrivateDetails;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateOrderStatusForAdmin(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
