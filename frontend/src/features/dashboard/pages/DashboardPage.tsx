// src/features/dashboard/pages/DashboardPage.tsx
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@features/auth/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/components/ui/card';
import { LayoutDashboard, User, Shield, ShoppingBag, ClipboardList } from 'lucide-react';

/**
 * Protected User Dashboard accessible to any authenticated user.
 */
export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const isAdmin = user?.roles?.some(
    (role) => role.toLowerCase() === 'admin'
  );

  return (
    <div className="space-y-6">
      {/* Page Header + Order Quick Actions */}
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
        <div className="flex items-center gap-3">
          <LayoutDashboard className="h-6 w-6 text-indigo-600 dark:text-emerald-400" />
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            User Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/orders')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ShoppingBag className="h-4 w-4 text-indigo-600 dark:text-emerald-400" />
            My Orders
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate('/admin/orders')}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <ClipboardList className="h-4 w-4" />
              All Store Orders
            </button>
          )}
        </div>
      </header>

      {/* Profile & Roles Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* User Profile Card */}
        <Card className="border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center gap-3 border-b border-slate-100 pb-3 dark:border-slate-800/60">
            <User className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <CardTitle className="text-base text-slate-900 dark:text-slate-100">
              User Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 pt-4 text-sm text-slate-600 dark:text-slate-300">
            <p>
              <strong className="font-medium text-slate-900 dark:text-slate-100">
                Name:
              </strong>{' '}
              {user?.firstName} {user?.lastName}
            </p>
            <p>
              <strong className="font-medium text-slate-900 dark:text-slate-100">
                Email:
              </strong>{' '}
              {user?.email}
            </p>
            <p>
              <strong className="font-medium text-slate-900 dark:text-slate-100">
                Cellphone:
              </strong>{' '}
              {user?.cellphone}
            </p>
            <p>
              <strong className="font-medium text-slate-900 dark:text-slate-100">
                DNI:
              </strong>{' '}
              {user?.dni}
            </p>
          </CardContent>
        </Card>

        {/* Roles Card */}
        <Card className="border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center gap-3 border-b border-slate-100 pb-3 dark:border-slate-800/60">
            <Shield className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            <CardTitle className="text-base text-slate-900 dark:text-slate-100">
              Assigned Roles
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2 pt-4">
            {user?.roles?.map((role) => (
              <span
                key={role}
                className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 font-mono text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {role}
              </span>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}