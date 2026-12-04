// src/features/orders/pages/CheckoutPage.tsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2, Lock, ShoppingBag } from 'lucide-react';
import { cartService } from '@features/carts/services/cartService';
import { Cart } from '@features/carts/types/cartTypes';
import { orderService } from '../services/orderService';
import { OrderRequest } from '../types/orderTypes';

const DEV_TEST = true;

const FAKE_TEST_DATA: OrderRequest = {
  recipientName: 'Lucas Callamullo',
  recipientPhone: '+54 9 351 123-4567',
  shippingAddress: 'Av. Hipólito Yrigoyen 325, Piso 4 Depto B',
  shippingCity: 'Córdoba',
  shippingProvince: 'Córdoba',
  shippingPostalCode: '5000',
  notes: 'Timbre 4B, entregar por la tarde',
};

const INITIAL_FORM: OrderRequest = {
  recipientName: '',
  recipientPhone: '',
  shippingAddress: '',
  shippingCity: '',
  shippingProvince: '',
  shippingPostalCode: '',
  notes: '',
};

export function CheckoutPage() {
  const navigate = useNavigate();
  const [cart, setCart] = useState<Cart | null>(null);
  const [form, setForm] = useState<OrderRequest>(INITIAL_FORM);
  const [isLoadingCart, setIsLoadingCart] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    cartService
      .getMyCart()
      .then((data) => {
        if (!data || data.items.length === 0) {
          navigate('/cart', { replace: true });
          return;
        }
        setCart(data);
      })
      .catch(() => setError('Could not load your cart. Please try again.'))
      .finally(() => setIsLoadingCart(false));
  }, [navigate]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart || cart.hasStockIssues) return;

    setError(null);
    setIsSubmitting(true);

    try {
      const order = await orderService.checkout({
        ...form,
        notes: form.notes?.trim() || undefined,
      });
      navigate(`/orders/${order.id}`, { replace: true });
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to place order. Please check your details.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingCart) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-neutral-500" />
      </div>
    );
  }

  if (!cart) return null;

  return (
    <div className="mx-auto max-w-6xl">
      <button
        type="button"
        onClick={() => navigate('/cart')}
        className="mb-4 inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Cart
      </button>

      <h1 className="mb-6 text-2xl font-semibold tracking-tight">Checkout</h1>

      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {cart.hasStockIssues && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>
            Some items in your cart have stock issues. Please return to your cart
            to adjust quantities before checking out.
          </span>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Shipping Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-neutral-200 bg-white p-6 lg:col-span-7"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium">Shipping Information</h2>
            {DEV_TEST && (
              <button
                type="button"
                onClick={() => setForm(FAKE_TEST_DATA)}
                className="rounded-md border border-dashed border-neutral-300 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100"
              >
                Fill Test Data
              </button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">
                Recipient Name *
              </label>
              <input
                name="recipientName"
                required
                maxLength={120}
                value={form.recipientName}
                onChange={handleChange}
                placeholder="Lucas Callamullo"
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Phone Number *
              </label>
              <input
                name="recipientPhone"
                required
                maxLength={30}
                value={form.recipientPhone}
                onChange={handleChange}
                placeholder="+54 9 351 123-4567"
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Shipping Address *
            </label>
            <input
              name="shippingAddress"
              required
              maxLength={250}
              value={form.shippingAddress}
              onChange={handleChange}
              placeholder="Av. Hipólito Yrigoyen 325, Piso 4 Depto B"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium">City *</label>
              <input
                name="shippingCity"
                required
                maxLength={100}
                value={form.shippingCity}
                onChange={handleChange}
                placeholder="Córdoba"
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Province *
              </label>
              <input
                name="shippingProvince"
                required
                maxLength={100}
                value={form.shippingProvince}
                onChange={handleChange}
                placeholder="Córdoba"
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Postal Code *
              </label>
              <input
                name="shippingPostalCode"
                required
                maxLength={20}
                value={form.shippingPostalCode}
                onChange={handleChange}
                placeholder="5000"
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Delivery Notes (optional)
            </label>
            <textarea
              name="notes"
              rows={3}
              maxLength={500}
              value={form.notes}
              onChange={handleChange}
              placeholder="Apartment buzzer, preferred delivery hours..."
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || cart.hasStockIssues}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-neutral-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating Order...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                Confirm & Place Order
              </>
            )}
          </button>
        </form>

        {/* Order Summary */}
        <aside className="h-fit rounded-xl border border-neutral-200 bg-neutral-50 p-6 lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-neutral-700" />
            <h2 className="text-lg font-medium">
              Order Summary ({cart.totalItems})
            </h2>
          </div>

          <ul className="divide-y divide-neutral-200">
            {cart.items.map((item) => (
              <li
                key={item.variantId}
                className="flex items-center justify-between gap-3 py-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-neutral-900">
                    {item.variantName}
                  </p>
                  <p className="text-xs text-neutral-500">
                    Qty: {item.quantity} × ${item.finalUnitPriceArs.toLocaleString('es-AR')}
                  </p>
                </div>
                <span className="shrink-0 font-medium">
                  ${item.subtotalArs.toLocaleString('es-AR')}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-2 border-t border-neutral-200 pt-4 text-sm">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal</span>
              <span>${cart.totalOriginalArs.toLocaleString('es-AR')}</span>
            </div>
            {cart.totalDiscountArs > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Discount</span>
                <span>-${cart.totalDiscountArs.toLocaleString('es-AR')}</span>
              </div>
            )}
            <div className="flex justify-between text-neutral-600">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div className="flex justify-between border-t border-neutral-200 pt-3 text-base font-semibold">
              <span>Total</span>
              <span>${cart.totalFinalArs.toLocaleString('es-AR')} ARS</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}