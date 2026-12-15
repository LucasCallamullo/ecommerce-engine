// src/routes/AppRoutes.tsx
import { Routes, Route } from 'react-router-dom';
import { MainLayout } from '@shared/layouts/MainLayout';
import { ProtectedRoute } from '@features/auth/components/ProtectedRoute';

import { HomePage } from '@features/home/pages/HomePage';
import { AdminPage } from '@features/home/pages/AdminPage';
import { DashboardPage } from '@features/dashboard/pages/DashboardPage';
import { AuthPage } from '@features/auth/pages/AuthPage';
import { ProductsPage } from '@features/products/pages/ProductPages';
import { ProductDetailPage } from '@features/products/pages/ProductDetailPage';
import { CheckoutPage } from '@features/orders/pages/CheckoutPage';
import { OrdersPage } from '@features/orders/pages/OrdersPage'
import { OrderDetailPage } from '@features/orders/pages/OrderDetailPage';
import { AdminOrdersPage } from '@features/orders/pages/AdminOrdersPage';
import { CartPage } from '@features/carts/pages/CartPage';

export function AppRoutes() {
  return (
    <Routes>
      {/* Routes with integrated Navbar & CartDrawer */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<AuthPage />} />

        {/* Catalog */}
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/product/:productSlug" element={<ProductDetailPage />} />
        <Route path="/products/:categorySlug" element={<ProductsPage />} />
        <Route path="/products/:categorySlug/:subcategorySlug" element={<ProductsPage />} />

        {/* Authenticated User */}
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
        <Route path="/orders/:orderId" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />

        {/* Admin Only */}
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['Admin']}><AdminPage /></ProtectedRoute>} />
        <Route path="/admin/orders" element={<ProtectedRoute allowedRoles={['Admin']}><AdminOrdersPage /></ProtectedRoute>} />

        <Route path="*" element={<HomePage/>} />
      </Route>
    </Routes>
  );
}