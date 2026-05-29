import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import { WishlistProvider } from '@/lib/WishlistContext';
import { CartProvider } from '@/lib/CartContext';

// Layouts
import AdminLayout from '@/components/layout/AdminLayout';
import VendorLayout from '@/components/layout/VendorLayout';
import CustomerLayout from '@/components/layout/CustomerLayout';

// Role Router
import RoleRouter from '@/pages/RoleRouter';


// Customer Pages
import HomeLanding from '@/pages/customer/HomeLanding';
import Home from '@/pages/customer/Home';

import Shop from '@/pages/customer/Shop';
import BrowseAllDesigns from '@/pages/customer/BrowseAllDesigns';
import ProductDetail from '@/pages/customer/ProductDetail';
import Account from '@/pages/customer/Account';
import Wishlist from '@/pages/customer/Wishlist';
import Cart from '@/pages/customer/Cart';
import DesignStudio from '@/pages/customer/DesignStudio';
import Checkout from '@/pages/customer/Checkout';

// Vendor Pages
import VendorDashboard from '@/pages/vendor/VendorDashboard';
import VendorScan from '@/pages/vendor/VendorScan';
import VendorInventory from '@/pages/vendor/VendorInventory';
import VendorCashUp from '@/pages/vendor/VendorCashUp';
import VendorHistory from '@/pages/vendor/VendorHistory';
import VendorOnboardingRequest from '@/pages/vendor/VendorOnboardingRequest';

// Admin Pages

import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminProducts from '@/pages/admin/AdminProducts';
import AdminVendors from '@/pages/admin/AdminVendors';
import AdminInventory from '@/pages/admin/AdminInventory';
import AdminOrders from '@/pages/admin/AdminOrders';
import AdminCustomers from '@/pages/admin/AdminCustomers';
import AdminAIInsights from '@/pages/admin/AdminAIInsights';
import AdminSettings from '@/pages/admin/AdminSettings';
import AdminCategories from '@/pages/admin/AdminCategories';


const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-muted border-t-primary rounded-full animate-spin mx-auto mb-4" />
          <p className="font-heading text-lg font-bold tracking-tight">GALFERING</p>
        </div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      <Route path="/" element={<HomeLanding />} />


      {/* Customer routes */}
      <Route element={<CustomerLayout />}>
        <Route path="/shop" element={<Shop />} />
        <Route path="/new-drops" element={<Shop />} />
        <Route path="/categories" element={<Shop />} />
        <Route path="/browse-designs" element={<BrowseAllDesigns />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/account" element={<Account />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/studio" element={<DesignStudio />} />
        <Route path="/checkout" element={<Checkout />} />
      </Route>

      {/* Vendor routes */}
      <Route element={<VendorLayout />}>
        <Route path="/vendor" element={<VendorDashboard />} />
        <Route path="/vendor/apply" element={<VendorOnboardingRequest />} />
        <Route path="/vendor/scan" element={<VendorScan />} />
        <Route path="/vendor/inventory" element={<VendorInventory />} />
        <Route path="/vendor/cashup" element={<VendorCashUp />} />
        <Route path="/vendor/history" element={<VendorHistory />} />
      </Route>


      {/* Admin routes */}
      <Route element={<AdminLayout />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/products" element={<AdminProducts />} />
        <Route path="/admin/vendors" element={<AdminVendors />} />
        <Route path="/admin/inventory" element={<AdminInventory />} />
        <Route path="/admin/orders" element={<AdminOrders />} />
        <Route path="/admin/customers" element={<AdminCustomers />} />
        <Route path="/admin/ai-insights" element={<AdminAIInsights />} />
        <Route path="/admin/settings" element={<AdminSettings />} />
        <Route path="/admin/categories" element={<AdminCategories />} />


      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <WishlistProvider>
          <CartProvider>
            <Router>
              <AuthenticatedApp />
            </Router>
            <Toaster />
          </CartProvider>
        </WishlistProvider>
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App