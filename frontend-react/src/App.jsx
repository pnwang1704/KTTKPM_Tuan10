import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import FoodList from './pages/FoodList';
import FoodDetail from './pages/FoodDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderHistory from './pages/OrderHistory';

// Simple Protected Route wrapper
const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="min-h-screen bg-slate-950 flex flex-col justify-between">
            <div>
              <Navbar />
              <main className="pb-16">
                <Routes>
                  {/* Authentication Mappings */}
                  <Route path="/login" element={<Login />} />

                  {/* Customer Portal Mappings */}
                  <Route
                    path="/"
                    element={
                      <ProtectedRoute>
                        <FoodList />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/foods/:id"
                    element={
                      <ProtectedRoute>
                        <FoodDetail />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/cart"
                    element={
                      <ProtectedRoute>
                        <Cart />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/checkout"
                    element={
                      <ProtectedRoute>
                        <Checkout />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/orders"
                    element={
                      <ProtectedRoute>
                        <OrderHistory />
                      </ProtectedRoute>
                    }
                  />

                  {/* Fallback routing */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
            </div>
            
            {/* Footer */}
            <footer className="py-6 border-t border-slate-900 bg-slate-950 text-center text-xs text-slate-500 font-medium">
              <div className="mx-auto max-w-7xl px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p>&copy; {new Date().getFullYear()} BiteDash Inc. All rights reserved.</p>
                <p className="flex items-center gap-1">
                  <span>Hybrid Architecture: REST + Event-Driven (Kafka)</span>
                </p>
              </div>
            </footer>
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}
