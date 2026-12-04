// src/features/carts/components/CartDrawer.tsx
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  X,
  Trash2,
  ArrowRight,
  Loader2,
  AlertCircle,
  ShoppingBag,
} from 'lucide-react';
import { Button } from '@shared/components/ui/button';
import { useAuth } from '@features/auth/context/AuthContext';
import { useCart } from '../hooks/useCart';
import { CartItemRow } from './CartItemRow';

const formatArs = (amount: number) =>
  new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(amount);

export function CartDrawer() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const {
    cart,
    isOpen,
    isLoading,
    isUpdating,
    error,
    closeCart,
    updateItemQuantity,
    removeItem,
    clearCart,
  } = useCart();

  // Close on Escape key and lock background scroll while open
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };

    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const items = cart?.items ?? [];
  const hasItems = items.length > 0;

  const handleCheckout = () => {
    closeCart();
    if (!isAuthenticated) {
      navigate('/login?redirect=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  const handleCartPage = () => {
    closeCart();
    if (!isAuthenticated) {
      navigate('/login?redirect=/checkout');
    } else {
      navigate('/cart');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop Overlay */}
      <div
        onClick={closeCart}
        aria-hidden="true"
        className="fixed inset-0 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200"
      />

      {/* Slide-Over Drawer Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart"
        className="relative z-10 w-full max-w-md bg-surface-raised border-l border-border h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="h-5 w-5 text-primary" />
            <h2 className="font-bold text-base text-content-main">
              Mi Carrito
              {cart && cart.totalItems > 0 && (
                <span className="ml-2 text-xs font-medium text-content-muted">
                  ({cart.totalItems} {cart.totalItems === 1 ? 'producto' : 'productos'})
                </span>
              )}
            </h2>
          </div>

          <div className="flex items-center gap-1">
            {hasItems && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isUpdating}
                onClick={clearCart}
                className="text-xs text-content-muted hover:text-danger gap-1 h-8 px-2 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Vaciar
              </Button>
            )}

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={closeCart}
              aria-label="Close cart"
              className="h-8 w-8 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mx-5 mt-3 p-3 rounded-lg bg-danger/10 border border-danger/30 text-danger text-xs flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Body (Scrollable Item List) */}
        <div className="flex-1 overflow-y-auto px-5">
          {isLoading ? (
            <div className="h-full flex flex-col items-center justify-center gap-2 text-content-muted py-12">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <span className="text-xs">Cargando carrito...</span>
            </div>
          ) : !hasItems ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 gap-3">
              <div className="h-14 w-14 rounded-full bg-surface-muted flex items-center justify-center">
                <ShoppingBag className="h-7 w-7 text-content-muted" />
              </div>
              <div>
                <p className="font-semibold text-sm text-content-main">Tu carrito está vacío</p>
                <p className="text-xs text-content-muted mt-1 max-w-xs">
                  Explorá nuestro catálogo y agregá productos para empezar tu compra.
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  closeCart();
                  navigate('/products');
                }}
                className="mt-2 bg-primary hover:bg-primary-hover text-primary-foreground cursor-pointer"
              >
                Ver productos
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {items.map((item) => (
                <CartItemRow
                  key={item.variantId}
                  item={item}
                  disabled={isUpdating}
                  onUpdateQuantity={updateItemQuantity}
                  onRemove={removeItem}
                  onNavigate={closeCart}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer (Totals & Checkout CTA) */}
        {hasItems && cart && (
          <div className="border-t border-border bg-surface-muted/50 px-5 py-4 space-y-3">
            {cart.hasStockIssues && (
              <p className="text-xs text-warning font-medium">
                Algunos productos tienen stock insuficiente. Ajustá las cantidades antes de continuar.
              </p>
            )}

            <div className="space-y-1.5 text-sm">
              {cart.totalDiscountArs > 0 && (
                <>
                  <div className="flex justify-between text-content-muted text-xs">
                    <span>Subtotal sin descuento</span>
                    <span>{formatArs(cart.totalOriginalArs)}</span>
                  </div>
                  <div className="flex justify-between text-success text-xs font-medium">
                    <span>Descuentos aplicados</span>
                    <span>-{formatArs(cart.totalDiscountArs)}</span>
                  </div>
                </>
              )}

              <div className="flex justify-between items-baseline pt-1">
                <span className="font-semibold text-content-main">Total</span>
                <span className="text-lg font-bold text-content-main">
                  {formatArs(cart.totalFinalArs)}
                </span>
              </div>
            </div>

            <div className='w-full flex gap-2.5 max-w-full'>
              <Button
                type="button"
                disabled={isUpdating}
                onClick={handleCartPage}
                className="w-1/2 h-10 bg-surface-muted hover:bg-primary-hover text-black  hover:text-white
                  font-semibold gap-2 cursor-pointer border border-primary-hover"
              >
                <span>{isAuthenticated ? 'Ver Carrito' : 'Ingresar para comprar'}</span>
                <ShoppingCart className="h-4 w-4" />
              </Button>

              <Button
                type="button"
                disabled={isUpdating || cart.hasStockIssues}
                onClick={handleCheckout}
                className="w-1/2 h-10 bg-primary hover:bg-primary-hover text-primary-foreground font-semibold gap-2 cursor-pointer"
              >
                <span>{isAuthenticated ? 'Iniciar compra' : 'Ingresar para comprar'}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}