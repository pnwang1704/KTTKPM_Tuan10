import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingCart, LogOut, User, ClipboardList, Utensils } from 'lucide-react';

export default function Navbar() {
  const { user, logoutUser } = useAuth();
  const { getCartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  return (
    <nav className="glass sticky top-0 z-50 w-full px-6 py-4 shadow-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        {/* Brand */}
        <Link to="/" className="flex items-center space-x-2 text-rose-500 hover:text-rose-400 transition-colors">
          <Utensils className="h-7 w-7 animate-pulse" />
          <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-rose-500 to-amber-500 bg-clip-text text-transparent">
            BiteDash
          </span>
        </Link>

        {/* Action Items */}
        <div className="flex items-center space-x-6">
          {user ? (
            <>
              {/* Menu Links */}
              <Link
                to="/"
                className="flex items-center space-x-1 text-slate-300 hover:text-rose-500 transition-colors text-sm font-medium"
              >
                <span>Browse Menu</span>
              </Link>
              
              <Link
                to="/orders"
                className="flex items-center space-x-1 text-slate-300 hover:text-rose-500 transition-colors text-sm font-medium"
              >
                <ClipboardList className="h-4 w-4" />
                <span>My Orders</span>
              </Link>

              {/* Cart */}
              <Link to="/cart" className="relative group p-2 text-slate-300 hover:text-rose-500 transition-colors">
                <ShoppingCart className="h-6 w-6" />
                {getCartCount() > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-between justify-center rounded-full bg-rose-500 text-[10px] font-extrabold text-white ring-2 ring-slate-950">
                    <span className="w-full text-center">{getCartCount()}</span>
                  </span>
                )}
              </Link>

              {/* User details */}
              <div className="flex items-center space-x-3 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-500/20 text-rose-400 font-bold text-xs uppercase">
                  {user.username.substring(0, 2)}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-semibold text-slate-200">{user.username}</p>
                  <p className="text-[10px] text-slate-400 capitalize">{user.role}</p>
                </div>
              </div>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="flex items-center space-x-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 hover:text-rose-500 hover:bg-rose-500/5 transition-all"
                title="Logout"
              >
                <LogOut className="h-5 w-5" />
                <span className="hidden md:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-rose-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-rose-600 transition-all hover:scale-105 active:scale-95"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
