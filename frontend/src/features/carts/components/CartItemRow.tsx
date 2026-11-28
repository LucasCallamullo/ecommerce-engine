// src/features/carts/components/CartItemRow.tsx
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, AlertTriangle, Package } from 'lucide-react';
import { Button } from '@shared/components/ui/button';
import { CartItem } from '../types/cartTypes';

interface CartItemRowProps {
  item: CartItem;
  disabled: boolean;
  onUpdateQuantity: (variantId: number, quantity: number) => void;
  onRemove: (variantId: number) => void;
  onNavigate?: () => void;
}

const formatArs = (amount: number) =>
  new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(amount);

export function CartItemRow({
  item,
  disabled,
  onUpdateQuantity,
  onRemove,
  onNavigate,
}: CartItemRowProps) {
  const canIncrement = item.isAvailable && item.quantity < item.availableStock;

  return (
    <div className="flex gap-3 py-3.5 border-b border-border last:border-b-0">
      {/* Product Thumbnail */}
      <Link
        to={item.productSlug ? `/products/${item.productSlug}` : '/products'}
        onClick={onNavigate}
        className="h-18 w-18 shrink-0 rounded-lg border border-border bg-surface-muted overflow-hidden flex items-center justify-center"
      >
        {item.mainImageUrl ? (
          <img
            src={item.mainImageUrl}
            alt={item.variantName}
            className="h-full w-full object-cover"
          />
        ) : (
          <Package className="h-6 w-6 text-content-muted" />
        )}
      </Link>

      {/* Variant Details & Controls */}
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              to={item.productSlug ? `/products/${item.productSlug}` : '/products'}
              onClick={onNavigate}
              className="text-sm font-medium text-content-main hover:text-primary line-clamp-2 leading-snug"
            >
              {item.variantName}
            </Link>

            <button
              type="button"
              onClick={() => onRemove(item.variantId)}
              disabled={disabled}
              title="Remove item"
              className="text-content-muted hover:text-danger transition-colors p-1 cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          {/* Attributes (Size / Color) */}
          {(item.size || item.color) && (
            <p className="text-xs text-content-muted mt-0.5">
              {[item.size && `Talle: ${item.size}`, item.color && `Color: ${item.color}`]
                .filter(Boolean)
                .join(' · ')}
            </p>
          )}

          {/* Stock Warning Badge */}
          {item.stockWarning && (
            <div className="flex items-center gap-1 text-xs text-warning mt-1 font-medium">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>{item.stockWarning}</span>
            </div>
          )}
        </div>

        {/* Quantity Stepper & Subtotal */}
        <div className="flex items-center justify-between mt-2.5">
          <div className="flex items-center border border-border rounded-md bg-surface-muted">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={disabled}
              onClick={() => onUpdateQuantity(item.variantId, item.quantity - 1)}
              className="h-7 w-7 rounded-none rounded-l-md cursor-pointer"
            >
              <Minus className="h-3 w-3" />
            </Button>

            <span className="px-2.5 text-xs font-semibold text-content-main select-none">
              {item.quantity}
            </span>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={disabled || !canIncrement}
              onClick={() => onUpdateQuantity(item.variantId, item.quantity + 1)}
              className="h-7 w-7 rounded-none rounded-r-md cursor-pointer"
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>

          <div className="text-right">
            {item.discountPercentageArs > 0 && (
              <p className="text-[11px] text-content-muted line-through">
                {formatArs(item.unitPriceArs * item.quantity)}
              </p>
            )}
            <p className="text-sm font-bold text-content-main">
              {formatArs(item.subtotalArs)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}