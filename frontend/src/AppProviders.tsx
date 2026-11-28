import { ReactNode } from 'react';
import { ThemeProvider } from '@shared/context/ThemeContext';
import { AuthProvider } from '@features/auth/context/AuthContext';
import { CartProvider } from '@features/carts/context/CartContext';

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          {children}
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}