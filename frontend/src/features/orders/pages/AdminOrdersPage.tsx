// src/features/orders/pages/AdminOrdersPage.tsx
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpDown,
  ClipboardList,
  Eye,
  Loader2,
  Search,
} from 'lucide-react';
import { orderService } from '../services/orderService';
import { OrderStatus, OrderSummaryResponse } from '../types/orderTypes';

type SortField = 'createdAt' | 'totalAmountArs';
type SortDirection = 'asc' | 'desc';

const ALL_STATUSES: Array<'ALL' | OrderStatus> = [
  'ALL',
  'PendingPayment',
  'Paid',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Expired',
];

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

export function AdminOrdersPage() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState<OrderSummaryResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  useEffect(() => {
    orderService
      .getAllOrders()
      .then(setOrders)
      .catch((err: unknown) => {
        const message =
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message || 'Could not load store orders.';
        setError(message);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const filteredAndSortedOrders = useMemo(() => {
    return orders
      .filter((order) => {
        const matchesStatus =
          statusFilter === 'ALL' || order.status === statusFilter;
        const matchesSearch =
          !searchQuery.trim() ||
          order.orderNumber
            .toLowerCase()
            .includes(searchQuery.trim().toLowerCase()) ||
          String(order.id).includes(searchQuery.trim());
        return matchesStatus && matchesSearch;
      })
      .sort((a, b) => {
        const comparison =
          sortField === 'createdAt'
            ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            : a.totalAmountArs - b.totalAmountArs;

        return sortDirection === 'asc' ? comparison : -comparison;
      });
  }, [orders, statusFilter, searchQuery, sortField, sortDirection]);

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-indigo-600 dark:text-emerald-400" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-indigo-600 dark:text-emerald-400" />
    );
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-500" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <button
        type="button"
        onClick={() => navigate('/dashboard')}
        className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </button>

      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <ClipboardList className="h-6 w-6 text-indigo-600 dark:text-emerald-400" />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              All Store Orders
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Showing {filteredAndSortedOrders.length} of {orders.length} orders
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

      {/* Filter Bar */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        {/* Search by Order Number */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search order #..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {ALL_STATUSES.map((status) => {
            const isActive = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  isActive
                    ? 'bg-indigo-600 text-white dark:bg-emerald-600'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {status === 'ALL'
                  ? 'All'
                  : (STATUS_BADGES[status]?.label ?? status)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                <th className="px-4 py-3.5">Order #</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Items</th>
                <th className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => handleSort('createdAt')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100"
                  >
                    Created Date
                    {renderSortIcon('createdAt')}
                  </button>
                </th>
                <th className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => handleSort('totalAmountArs')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100"
                  >
                    Total (ARS)
                    {renderSortIcon('totalAmountArs')}
                  </button>
                </th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredAndSortedOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    No orders match the current filters.
                  </td>
                </tr>
              ) : (
                filteredAndSortedOrders.map((order) => {
                  const badge = STATUS_BADGES[order.status] ?? {
                    label: order.status,
                    className:
                      'border-neutral-200 bg-neutral-100 text-neutral-700',
                  };

                  return (
                    <tr
                      key={order.id}
                      className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3.5 font-mono font-medium text-slate-900 dark:text-slate-100">
                        {order.orderNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                        {order.totalItems}{' '}
                        {order.totalItems === 1 ? 'item' : 'items'}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                        {formatDateTime(order.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-slate-100">
                        ${order.totalAmountArs.toLocaleString('es-AR')}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => navigate(`/orders/${order.id}`)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}