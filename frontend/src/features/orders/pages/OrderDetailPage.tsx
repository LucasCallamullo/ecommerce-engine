// src/features/orders/pages/OrderDetailPage.tsx
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  Phone,
  ShoppingBag,
  User,
  XCircle,
} from 'lucide-react';
import { paymentService } from '@features/payments/services/paymentService';
import { orderService } from '../services/orderService';
import { OrderResponse, OrderStatus } from '../types/orderTypes';

const STATUS_STYLES: Record<
  OrderStatus,
  { label: string; className: string }
> = {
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

function formatDateTime(isoString: string) {
  return new Date(isoString).toLocaleString('es-AR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();

  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPaying, setIsPaying] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const id = Number(orderId);
    if (!orderId || Number.isNaN(id)) {
      navigate('/orders', { replace: true });
      return;
    }

    orderService
      .getOrderById(id)
      .then(setOrder)
      .catch((err: unknown) => {
        const message =
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message || 'Could not load order details.';
        setError(message);
      })
      .finally(() => setIsLoading(false));
  }, [orderId, navigate]);

  const handlePayWithMercadoPago = async () => {
    if (!order || order.status !== 'PendingPayment') return;

    setError(null);
    setIsPaying(true);

    try {
      const preference = await paymentService.createCheckoutPreference(
        order.id
      );
      // window.location.href = preference.sandboxInitPoint || preference.initPoint;
      window.location.href = preference.initPoint || preference.sandboxInitPoint;
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to initiate Mercado Pago checkout.';
      setError(message);
      setIsPaying(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!order || order.status !== 'PendingPayment') return;
    if (!window.confirm('Are you sure you want to cancel this order?')) return;

    setError(null);
    setIsCancelling(true);

    try {
      await orderService.cancelOrder(order.id);
      setOrder((prev) => (prev ? { ...prev, status: 'Cancelled' } : null));
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to cancel order.';
      setError(message);
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-neutral-500" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl py-12">
        <button
          type="button"
          onClick={() => navigate('/orders')}
          className="mb-4 inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Orders
        </button>
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error || 'Order not found.'}</span>
        </div>
      </div>
    );
  }

  const statusBadge = STATUS_STYLES[order.status] ?? {
    label: order.status,
    className: 'border-neutral-200 bg-neutral-100 text-neutral-700',
  };

  return (
    <div className="mx-auto max-w-6xl">
      <button
        type="button"
        onClick={() => navigate('/orders')}
        className="mb-4 inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Orders
      </button>

      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">
              {order.orderNumber}
            </h1>
            <span
              className={`rounded-full border px-3 py-0.5 text-xs font-medium ${statusBadge.className}`}
            >
              {statusBadge.label}
            </span>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-neutral-500">
            <Calendar className="h-4 w-4" />
            Placed on {formatDateTime(order.createdAt)}
          </p>
        </div>

        {order.status === 'PendingPayment' && (
          <button
            type="button"
            disabled={isCancelling || isPaying}
            onClick={handleCancelOrder}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isCancelling ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Cancelling...
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4" />
                Cancel Order
              </>
            )}
          </button>
        )}
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {order.status === 'PendingPayment' && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <Clock className="h-4 w-4 shrink-0" />
          <span>
            Stock is reserved for this order until{' '}
            <strong>{formatDateTime(order.expiresAt)}</strong>. Complete payment
            before expiration to avoid automatic cancellation.
          </span>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Column: Items + Shipping Info */}
        <div className="space-y-6 lg:col-span-7">
          {/* Items List */}
          <section className="rounded-xl border border-neutral-200 bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <Package className="h-5 w-5 text-neutral-700" />
              <h2 className="text-lg font-medium">
                Items ({order.items.reduce((acc, i) => acc + i.quantity, 0)})
              </h2>
            </div>

            <ul className="divide-y divide-neutral-200">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.variantName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-neutral-400">
                          <ShoppingBag className="h-5 w-5" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-medium text-neutral-900">
                        {item.variantName}
                      </p>
                      <p className="text-xs text-neutral-400">SKU: {item.sku}</p>
                      <div className="mt-1 flex items-center gap-2 text-xs text-neutral-600">
                        <span>
                          Qty: {item.quantity} × $
                          {item.finalUnitPriceArs.toLocaleString('es-AR')}
                        </span>
                        {item.discountPercentageArs > 0 && (
                          <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-medium text-emerald-700">
                            -{item.discountPercentageArs}%
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="font-medium text-neutral-900">
                      ${item.lineTotalArs.toLocaleString('es-AR')}
                    </p>
                    {item.discountPercentageArs > 0 && (
                      <p className="text-xs text-neutral-400 line-through">
                        $
                        {(item.unitPriceArs * item.quantity).toLocaleString(
                          'es-AR'
                        )}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Shipping Information */}
          <section className="rounded-xl border border-neutral-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-medium">Shipping Details</h2>

            <div className="space-y-3 text-sm text-neutral-700">
              <div className="flex items-start gap-3">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                <div>
                  <p className="font-medium text-neutral-900">
                    {order.recipientName}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                <p>{order.recipientPhone}</p>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                <div>
                  <p>{order.shippingAddress}</p>
                  <p className="text-neutral-500">
                    {order.shippingCity}, {order.shippingProvince} (CP{' '}
                    {order.shippingPostalCode})
                  </p>
                </div>
              </div>

              {order.notes && (
                <div className="mt-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-xs text-neutral-600">
                  <span className="font-medium text-neutral-800">Notes: </span>
                  {order.notes}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Payment Summary */}
        <aside className="h-fit rounded-xl border border-neutral-200 bg-neutral-50 p-6 lg:col-span-5">
          <h2 className="mb-4 text-lg font-medium">Payment Summary</h2>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal</span>
              <span>${order.subtotalArs.toLocaleString('es-AR')}</span>
            </div>

            {order.totalDiscountArs > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Discount</span>
                <span>-${order.totalDiscountArs.toLocaleString('es-AR')}</span>
              </div>
            )}

            <div className="flex justify-between text-neutral-600">
              <span>Shipping</span>
              <span>
                {order.shippingCostArs === 0
                  ? 'Free'
                  : `$${order.shippingCostArs.toLocaleString('es-AR')}`}
              </span>
            </div>

            <div className="flex justify-between border-t border-neutral-200 pt-3 text-base font-semibold text-neutral-900">
              <span>Total</span>
              <span>${order.totalAmountArs.toLocaleString('es-AR')} ARS</span>
            </div>
          </div>

          {order.status === 'PendingPayment' && (
            <button
              type="button"
              disabled={isPaying || isCancelling}
              onClick={handlePayWithMercadoPago}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPaying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Redirecting to Mercado Pago...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  Pay with Mercado Pago
                </>
              )}
            </button>
          )}

          {order.paidAt && (
            <p className="mt-4 border-t border-neutral-200 pt-3 text-xs text-emerald-700">
              Paid on {formatDateTime(order.paidAt)}
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}