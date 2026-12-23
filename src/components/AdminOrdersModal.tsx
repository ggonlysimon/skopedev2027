/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { X } from 'lucide-react';
import { auth } from '../lib/firebase';
import {
  ADMIN_EMAIL,
  ORDER_STATUS_META,
  getPrivateDetailsForAdmin,
  listRecentOrdersForAdmin,
  updateOrderStatusForAdmin,
  type OrderPrivateDetails,
  type OrderRecord,
  type OrderStatus,
} from '../lib/orders';

interface AdminOrdersModalProps {
  open: boolean;
  onClose: () => void;
}

const ALL_STATUSES: OrderStatus[] = [
  'pending_verification',
  'verified',
  'in_progress',
  'completed',
  'rejected',
];

export function AdminOrdersModal({ open, onClose }: AdminOrdersModalProps) {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [details, setDetails] = useState<OrderPrivateDetails | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const isAuthorizedAdmin =
    !!user && user.email === ADMIN_EMAIL && user.emailVerified;

  const loadOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await listRecentOrdersForAdmin();
      setOrders(list);
    } catch {
      setError('Could not load orders. Confirm you are signed in as the studio admin.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && isAuthorizedAdmin) {
      void loadOrders();
    }
  }, [open, isAuthorizedAdmin]);

  if (!open) return null;

  const handleSignIn = async () => {
    setError('');
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch {
      setError('Sign-in was cancelled or blocked.');
    }
  };

  const handleInspect = async (orderId: string) => {
    setSelectedOrderId(orderId);
    setDetails(null);
    try {
      const priv = await getPrivateDetailsForAdmin(orderId);
      setDetails(priv);
    } catch {
      setError('Could not read private details for that order.');
    }
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    setUpdatingId(orderId);
    setError('');
    try {
      await updateOrderStatusForAdmin(orderId, status);
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? { ...o, status } : o))
      );
    } catch {
      setError('Could not update order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div
      className="skope-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-dialog-title"
      onClick={onClose}
    >
      <div
        className="skope-dialog !w-[min(94vw,680px)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close admin panel"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900"
        >
          <X className="h-4 w-4" />
        </button>

        <h2
          id="admin-dialog-title"
          className="pr-8 text-[22px] font-medium tracking-[-0.025em] text-[#111]"
        >
          Order verification queue
        </h2>

        {!user ? (
          <div className="mt-4">
            <p className="text-[14px] leading-relaxed text-[#595959]">
              Sign in with your verified studio admin Google account to review
              submitted payment references and update order statuses.
            </p>
            <button
              type="button"
              onClick={handleSignIn}
              className="mt-5 rounded-full bg-[#111] px-5 py-2.5 text-[13.5px] font-medium text-white transition-transform hover:-translate-y-0.5"
            >
              Sign in with Google
            </button>
          </div>
        ) : !isAuthorizedAdmin ? (
          <div className="mt-4">
            <p className="text-[14px] leading-relaxed text-[#595959]">
              Signed in as <strong className="text-[#111]">{user.email}</strong>.
              Only the verified studio admin account can access order details.
            </p>
            <button
              type="button"
              onClick={() => void signOut(auth)}
              className="mt-4 rounded-full border border-black/15 px-4 py-2 text-[13px] font-medium text-[#111]"
            >
              Sign out
            </button>
          </div>
        ) : (
          <div className="mt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-3 text-[13px] text-[#595959]">
              <span>Signed in as {user.email}</span>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => void loadOrders()}
                  className="font-medium text-[#111] hover:underline"
                >
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={() => void signOut(auth)}
                  className="hover:text-[#111]"
                >
                  Sign out
                </button>
              </div>
            </div>

            {error && (
              <p className="mt-3 text-[13px] text-red-700" role="alert">
                {error}
              </p>
            )}

            {loading ? (
              <p className="py-8 text-[14px] text-[#6b6b6b]">
                Loading recent orders...
              </p>
            ) : orders.length === 0 ? (
              <p className="py-8 text-[14px] text-[#6b6b6b]">
                No orders submitted yet.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-black/10 border-y border-black/10">
                {orders.map((order) => (
                  <div key={order.orderId} className="py-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-mono text-[14px] font-semibold text-[#111]">
                          {order.orderId}
                        </p>
                        <p className="text-[12.5px] text-[#595959]">
                          {order.serviceTitle} · {order.planName} · $
                          {order.amountUsd} USD · ••••{order.referenceLast4}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleInspect(order.orderId)}
                          className="rounded-full border border-black/15 px-3 py-1 text-[12px] font-medium text-[#111] hover:border-[#111]"
                        >
                          Details
                        </button>
                        <select
                          value={order.status}
                          disabled={updatingId === order.orderId}
                          onChange={(e) =>
                            void handleStatusChange(
                              order.orderId,
                              e.target.value as OrderStatus
                            )
                          }
                          aria-label={`Status for ${order.orderId}`}
                          className="rounded-full border border-black/15 bg-white px-3 py-1 text-[12px] text-[#111] focus:border-[#111] focus:outline-none"
                        >
                          {ALL_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {ORDER_STATUS_META[st].label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {selectedOrderId === order.orderId && details && (
                      <div className="mt-3 rounded-xl border border-black/10 bg-white p-3.5 text-[12.5px] leading-relaxed text-[#3a3a3a]">
                        <p>
                          <strong>Reference ID:</strong>{' '}
                          <span className="font-mono">
                            {details.rawReferenceId}
                          </span>{' '}
                          ({details.paymentMethod})
                        </p>
                        <p>
                          <strong>Client:</strong> {details.clientName} ·{' '}
                          {details.contact}
                        </p>
                        {details.projectNotes && (
                          <p className="mt-1">
                            <strong>Notes:</strong> {details.projectNotes}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
