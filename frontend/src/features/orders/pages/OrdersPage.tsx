// src/features/orders/pages/OrdersPage.tsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  ChevronRight,
  Clock,
  Loader2,
  Package,
  ShoppingBag,
} from 'lucide-react';
import { orderService } from '../services/orderService';
import { OrderStatus, OrderSummaryResponse } from '../types/orderTypes';

const STATUS_BADGES: Record<OrderStatus, { label: string; className: string }> = {
  PendingPayment: {
    label: 'Pending Payment',
    className: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  Paid: {
    label: 'Paid',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  Processing: {
    label: 'Processing',
    className: 'border-blue-200 bg-blue-50 text-blue-700',
  },
  Shipped: {
    label: 'Shipped',
    className: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  },
  Delivered: {
    label: 'Delivered',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  Cancelled: {
    label: 'Cancelled',
    className: 'border-red-200 bg-red-50 text-red-700',
  },
  Expired: {
    label: 'Expired',
    className: 'border-neutral-200 bg-neutral-100 text-neutral-600',
  },
};

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('es-AR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function OrdersPage() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState<OrderSummaryResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    orderService
      .getMyOrders()
      .then(setOrders)
      .catch((err: unknown) => {
        const message =
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message || 'Could not load your orders.';
        setError(message);
      })
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-neutral-500" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <button
        type="button"
        onClick={() => navigate('/dashboard')}
        className="inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </button>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Package className="h-6 w-6 text-neutral-800" />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
              My Orders
            </h1>
            <p className="text-sm text-neutral-500">
              View and track your purchase history
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!error && orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-neutral-200 bg-white px-6 py-16 text-center">
          <ShoppingBag className="mb-3 h-10 w-10 text-neutral-400" />
          <h2 className="text-base font-medium text-neutral-900">
            No orders yet
          </h2>
          <p className="mt-1 max-w-sm text-sm text-neutral-500">
            When you place an order, it will appear here with its payment and
            shipping status.
          </p>
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="mt-5 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800"
          >
            Browse Products
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const badge = STATUS_BADGES[order.status] ?? {
              label: order.status,
              className: 'border-neutral-200 bg-neutral-100 text-neutral-700',
            };

            return (
              <div
                key={order.id}
                onClick={() => navigate(`/orders/${order.id}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(`/orders/${order.id}`);
                  }
                }}
                className="group flex cursor-pointer flex-col justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-5 transition hover:border-neutral-300 hover:shadow-xs sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-base font-semibold text-neutral-900">
                      {order.orderNumber}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDateTime(order.createdAt)}
                    </span>
                    <span>
                      {order.totalItems}{' '}
                      {order.totalItems === 1 ? 'item' : 'items'}
                    </span>
                    {order.status === 'PendingPayment' && (
                      <span className="inline-flex items-center gap-1 text-amber-700">
                        <Clock className="h-3.5 w-3.5" />
                        Expires {formatDateTime(order.expiresAt)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-neutral-100 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-neutral-400">Total</p>
                    <p className="text-base font-semibold text-neutral-900">
                      ${order.totalAmountArs.toLocaleString('es-AR')} ARS
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-neutral-400 transition group-hover:translate-x-0.5 group-hover:text-neutral-700" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}