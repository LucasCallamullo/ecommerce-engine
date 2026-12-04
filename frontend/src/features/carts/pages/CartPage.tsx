// src/features/carts/pages/CartPage.tsx
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { cartService } from '../services/cartService';
import { Cart } from '../types/cartTypes';

export function CartPage() {
  const navigate = useNavigate();
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [isClearing, setIsClearing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    cartService
      .getMyCart()
      .then(setCart)
      .catch(() => setError('Could not load your cart. Please try again.'))
      .finally(() => setIsLoading(false));
  }, []);

  const handleUpdateQuantity = async (variantId: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    setError(null);
    setUpdatingId(variantId);

    try {
      const updated = await cartService.updateItemQuantity(variantId, {
        quantity: newQuantity,
      });
      setCart(updated);
    } catch {
      setError('Could not update item quantity.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemoveItem = async (variantId: number) => {
    setError(null);
    setUpdatingId(variantId);

    try {
      const updated = await cartService.removeItem(variantId);
      setCart(updated);
    } catch {
      setError('Could not remove item from cart.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleClearCart = async () => {
    setError(null);
    setIsClearing(true);

    try {
      await cartService.clearCart();
      setCart((prev) =>
        prev
          ? {
              ...prev,
              items: [],
              totalItems: 0,
              totalOriginalArs: 0,
              totalDiscountArs: 0,
              totalFinalArs: 0,
              hasStockIssues: false,
            }
          : null
      );
    } catch {
      setError('Could not clear cart.');
    } finally {
      setIsClearing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-neutral-500" />
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <ShoppingBag className="mb-4 h-12 w-12 text-neutral-300" />
        <h1 className="mb-2 text-xl font-semibold text-neutral-900">
          Your cart is empty
        </h1>
        <p className="mb-6 text-sm text-neutral-500">
          Looks like you haven&apos;t added any products yet.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800"
        >
          Browse Products
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">
          Shopping Cart ({cart.totalItems})
        </h1>
        <button
          type="button"
          onClick={handleClearCart}
          disabled={isClearing}
          className="text-sm text-neutral-500 transition hover:text-red-600 disabled:opacity-50"
        >
          {isClearing ? 'Clearing...' : 'Clear Cart'}
        </button>
      </div>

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
            Some items exceed available stock or are no longer available. Adjust
            your cart before proceeding to checkout.
          </span>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Cart Items */}
        <ul className="divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white lg:col-span-8">
          {cart.items.map((item) => {
            const isBusy = updatingId === item.variantId;

            return (
              <li
                key={item.variantId}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6"
              >
                <div className="flex items-center gap-4">
                  <Link
                    to={`/product/${item.productSlug}`}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100"
                  >
                    {item.mainImageUrl ? (
                      <img
                        src={item.mainImageUrl}
                        alt={item.variantName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-neutral-400">
                        <ShoppingBag className="h-6 w-6" />
                      </div>
                    )}
                  </Link>

                  <div className="min-w-0">
                    <Link
                      to={`/product/${item.productSlug}`}
                      className="font-medium text-neutral-900 hover:underline"
                    >
                      {item.variantName}
                    </Link>

                    <div className="mt-1 flex flex-wrap gap-2 text-xs text-neutral-500">
                      {item.size && <span>Size: {item.size}</span>}
                      {item.color && <span>Color: {item.color}</span>}
                    </div>

                    <div className="mt-1.5 flex items-center gap-2 text-sm">
                      <span className="font-medium text-neutral-900">
                        ${item.finalUnitPriceArs.toLocaleString('es-AR')}
                      </span>
                      {item.discountPercentageArs > 0 && (
                        <span className="text-xs text-neutral-400 line-through">
                          ${item.unitPriceArs.toLocaleString('es-AR')}
                        </span>
                      )}
                    </div>

                    {item.stockWarning && (
                      <p className="mt-1 text-xs font-medium text-amber-700">
                        {item.stockWarning}
                      </p>
                    )}
                  </div>
                </div>

                {/* Quantity & Actions */}
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="flex items-center rounded-lg border border-neutral-300">
                    <button
                      type="button"
                      disabled={isBusy || item.quantity <= 1}
                      onClick={() =>
                        handleUpdateQuantity(item.variantId, item.quantity - 1)
                      }
                      className="p-2 text-neutral-600 hover:text-neutral-900 disabled:opacity-40"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-medium">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={isBusy || item.quantity >= item.availableStock}
                      onClick={() =>
                        handleUpdateQuantity(item.variantId, item.quantity + 1)
                      }
                      className="p-2 text-neutral-600 hover:text-neutral-900 disabled:opacity-40"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <span className="w-24 text-right text-sm font-semibold">
                    ${item.subtotalArs.toLocaleString('es-AR')}
                  </span>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleRemoveItem(item.variantId)}
                    className="p-2 text-neutral-400 transition hover:text-red-600 disabled:opacity-40"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Summary */}
        <aside className="h-fit rounded-xl border border-neutral-200 bg-neutral-50 p-6 lg:col-span-4">
          <h2 className="mb-4 text-lg font-medium">Order Summary</h2>

          <div className="space-y-2 text-sm">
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
            <div className="flex justify-between border-t border-neutral-200 pt-3 text-base font-semibold">
              <span>Total</span>
              <span>${cart.totalFinalArs.toLocaleString('es-AR')} ARS</span>
            </div>
          </div>

          <button
            type="button"
            disabled={cart.hasStockIssues || updatingId !== null}
            onClick={() => navigate('/checkout')}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-neutral-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Proceed to Checkout
            <ArrowRight className="h-4 w-4" />
          </button>
        </aside>
      </div>
    </div>
  );
}