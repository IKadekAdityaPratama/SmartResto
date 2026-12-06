import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AdminSidebar from './components/AdminSidebar';
import { useAuth } from './context/AuthContext';

// Public Pages
import Home from './pages/public/Home';
import Catalog from './pages/public/Catalog';
import MenuDetail from './pages/public/MenuDetail';
import Login from './pages/public/Login';

// Customer Pages
import CustomerLogin from './pages/customer/CustomerLogin';
import CustomerRegister from './pages/customer/CustomerRegister';
import CustomerDashboard from './pages/customer/CustomerDashboard';
import CustomerProfile from './pages/customer/CustomerProfile';
import CustomerOrders from './pages/customer/CustomerOrders';
import CustomerTransactionDetail from './pages/customer/CustomerTransactionDetail';
import CustomerCheckout from './pages/customer/CustomerCheckout';

// POS Page
import PosCashier from './pages/pos/PosCashier';

// Admin Pages
import Dashboard from './pages/admin/Dashboard';
import MenuManage from './pages/admin/MenuManage';
import TableManage from './pages/admin/TableManage';
import Transactions from './pages/admin/Transactions';
import UserManage from './pages/admin/UserManage';
import LoyaltyManage from './pages/admin/LoyaltyManage';

// Protected Route Guard with strict role separation
function ProtectedRoute({ children, requiredRole }) {
  const { user, token } = useAuth();
  const location = useLocation();

  if (!token || !user) {
    const loginPath = requiredRole === 'customer' ? '/customer/login' : '/login';
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  if (requiredRole === 'customer' && user.role !== 'customer') {
    return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/pos'} replace />;
  }

  if (requiredRole === 'admin' && user.role !== 'admin') {
    return <Navigate to={user.role === 'customer' ? '/customer/dashboard' : '/pos'} replace />;
  }

  if (requiredRole === 'staff' && !['admin', 'kasir'].includes(user.role)) {
    return <Navigate to="/customer/dashboard" replace />;
  }

  return children;
}

// Public Layout
function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-amber-50/30">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

// Admin Layout
function AdminLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-stone-100 overflow-x-hidden">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto max-h-screen">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route
        path="/"
        element={
          <PublicLayout>
            <Home />
          </PublicLayout>
        }
      />
      <Route
        path="/catalog"
        element={
          <PublicLayout>
            <Catalog />
          </PublicLayout>
        }
      />
      <Route
        path="/menu/:slug"
        element={
          <PublicLayout>
            <MenuDetail />
          </PublicLayout>
        }
      />
      <Route
        path="/login"
        element={
          <PublicLayout>
            <Login />
          </PublicLayout>
        }
      />

      {/* Customer Auth Pages */}
      <Route
        path="/customer/login"
        element={
          <PublicLayout>
            <CustomerLogin />
          </PublicLayout>
        }
      />
      <Route
        path="/customer/register"
        element={
          <PublicLayout>
            <CustomerRegister />
          </PublicLayout>
        }
      />

      {/* Protected Customer Pages */}
      <Route
        path="/customer/dashboard"
        element={
          <ProtectedRoute requiredRole="customer">
            <PublicLayout>
              <CustomerDashboard />
            </PublicLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer/profile"
        element={
          <ProtectedRoute requiredRole="customer">
            <PublicLayout>
              <CustomerProfile />
            </PublicLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer/transactions"
        element={
          <ProtectedRoute requiredRole="customer">
            <PublicLayout>
              <CustomerOrders />
            </PublicLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer/transactions/:idOrInvoice"
        element={
          <ProtectedRoute requiredRole="customer">
            <PublicLayout>
              <CustomerTransactionDetail />
            </PublicLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer/order"
        element={
          <ProtectedRoute requiredRole="customer">
            <PublicLayout>
              <CustomerCheckout />
            </PublicLayout>
          </ProtectedRoute>
        }
      />

      {/* POS Cashier Page (Staff: Kasir or Admin) */}
      <Route
        path="/pos"
        element={
          <ProtectedRoute requiredRole="staff">
            <div className="min-h-screen flex flex-col">
              <Navbar />
              <main className="flex-1">
                <PosCashier />
              </main>
            </div>
          </ProtectedRoute>
        }
      />

      {/* Admin Pages (Owner & Admin) */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminLayout>
              <Dashboard />
            </AdminLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/menus"
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminLayout>
              <MenuManage />
            </AdminLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/tables"
        element={
          <ProtectedRoute requiredRole="staff">
            <AdminLayout>
              <TableManage />
            </AdminLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/transactions"
        element={
          <ProtectedRoute requiredRole="staff">
            <AdminLayout>
              <Transactions />
            </AdminLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/loyalty"
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminLayout>
              <LoyaltyManage />
            </AdminLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminLayout>
              <UserManage />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
