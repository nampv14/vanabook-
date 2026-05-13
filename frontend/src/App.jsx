import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { WishlistProvider } from './context/WishlistContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import AdminLayout from './components/Admin/AdminLayout';
import AdminRoute from './components/Admin/AdminRoute';
import ChatWidget from './components/ChatWidget';

const Home = lazy(() => import('./pages/Home'));
const Shop = lazy(() => import('./pages/Shop'));
const Checkout = lazy(() => import('./pages/Checkout'));
const CheckoutResult = lazy(() => import('./pages/CheckoutResult'));
const Auth = lazy(() => import('./pages/Auth'));
const OAuthCallback = lazy(() => import('./pages/OAuthCallback'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const BookDetail = lazy(() => import('./pages/BookDetail'));
const Profile = lazy(() => import('./pages/Profile'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Contact = lazy(() => import('./pages/Contact'));

const FlashSale = lazy(() => import('./pages/FlashSale'));

const AdminDashboard = lazy(() => import('./pages/Admin/AdminDashboard'));
const AdminBooks = lazy(() => import('./pages/Admin/AdminBooks'));
const AdminOrders = lazy(() => import('./pages/Admin/AdminOrders'));
const AdminCategories = lazy(() => import('./pages/Admin/AdminCategories'));
const AdminVouchers = lazy(() => import('./pages/Admin/AdminVouchers'));
const AdminUsers = lazy(() => import('./pages/Admin/AdminUsers'));
const AdminContacts = lazy(() => import('./pages/Admin/AdminContacts'));

// Global Fallback Loader
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
    <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
  </div>
);

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <WishlistProvider>
          <CartProvider>
            <BrowserRouter>
              <AppContent />
            </BrowserRouter>
          </CartProvider>
        </WishlistProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}


// Separated component to use useLocation
function AppContent() {
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith('/admin');

  return (
    <>
      <Suspense fallback={<PageLoader />}>
        <Routes>
        {/* Admin page wrapper */}
        <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ErrorBoundary><AdminDashboard /></ErrorBoundary>} />
          <Route path="books" element={<ErrorBoundary><AdminBooks /></ErrorBoundary>} />
          <Route path="orders" element={<ErrorBoundary><AdminOrders /></ErrorBoundary>} />
          <Route path="categories" element={<ErrorBoundary><AdminCategories /></ErrorBoundary>} />
          <Route path="vouchers" element={<ErrorBoundary><AdminVouchers /></ErrorBoundary>} />
          <Route path="users" element={<ErrorBoundary><AdminUsers /></ErrorBoundary>} />
          <Route path="contacts" element={<ErrorBoundary><AdminContacts /></ErrorBoundary>} />
        </Route>

        {/* Auth pages have their own full-screen layout */}
        <Route path="/auth" element={<ErrorBoundary><Auth /></ErrorBoundary>} />
        <Route path="/oauth-callback" element={<ErrorBoundary><OAuthCallback /></ErrorBoundary>} />
        <Route path="/forgot-password" element={<ErrorBoundary><ForgotPassword /></ErrorBoundary>} />
        <Route path="/reset-password/:token" element={<ErrorBoundary><ForgotPassword /></ErrorBoundary>} />

        {/* All other pages use the main Layout */}
        <Route
          path="/*"
          element={
            <Layout>
              <Routes>
                <Route path="/" element={<ErrorBoundary><Home /></ErrorBoundary>} />
                <Route path="/shop" element={<ErrorBoundary><Shop /></ErrorBoundary>} />
                <Route path="/book/:id" element={<ErrorBoundary><BookDetail /></ErrorBoundary>} />
                <Route path="/checkout" element={<ProtectedRoute><ErrorBoundary><Checkout /></ErrorBoundary></ProtectedRoute>} />
                <Route path="/checkout/result" element={<ProtectedRoute><ErrorBoundary><CheckoutResult /></ErrorBoundary></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><ErrorBoundary><Profile /></ErrorBoundary></ProtectedRoute>} />
                <Route path="/wishlist" element={<ProtectedRoute><ErrorBoundary><Wishlist /></ErrorBoundary></ProtectedRoute>} />
                <Route path="/contact" element={<ErrorBoundary><Contact /></ErrorBoundary>} />

                <Route path="/flash-sale" element={<ErrorBoundary><FlashSale /></ErrorBoundary>} />
                <Route path="*" element={<ErrorBoundary><NotFound /></ErrorBoundary>} />
              </Routes>
            </Layout>
          }
        />
        </Routes>
      </Suspense>

      {/* Chat Widget - Show on all pages except admin */}
      {!isAdminPath && <ChatWidget />}
    </>
  );
}
