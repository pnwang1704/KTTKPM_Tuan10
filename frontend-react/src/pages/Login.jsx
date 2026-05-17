import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import { Lock, User as UserIcon, RefreshCw, Key, ShieldAlert } from 'lucide-react';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('USER');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let data;
      if (isLogin) {
        data = await authService.login(username, password);
      } else {
        data = await authService.register(username, password, role);
      }
      loginUser(data);
      navigate('/');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (userType) => {
    setUsername(userType);
    setPassword(userType);
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-between justify-center px-4 py-12">
      <div className="glass w-full max-w-md rounded-2xl p-8 shadow-2xl transition-all border border-slate-800">
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-rose-500 to-amber-500 bg-clip-text text-transparent">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            {isLogin ? 'Sign in to discover premium culinary delights' : 'Sign up to start your gourmet journey'}
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-center space-x-2 rounded-lg bg-rose-500/10 border border-rose-500/20 p-4 text-xs font-semibold text-rose-400">
            <ShieldAlert className="h-5 w-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Username */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Username</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <UserIcon className="h-5 w-5" />
              </span>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-slate-800 pl-10 pr-4 py-3 text-slate-100 placeholder-slate-500 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 focus:outline-none transition-all"
                placeholder="Enter username"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <Lock className="h-5 w-5" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-slate-800 pl-10 pr-4 py-3 text-slate-100 placeholder-slate-500 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 focus:outline-none transition-all"
                placeholder="Enter password"
              />
            </div>
          </div>

          {/* Role (for register state) */}
          {!isLogin && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Account Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-slate-100 focus:border-rose-500 focus:outline-none transition-all"
              >
                <option value="USER">Customer (USER)</option>
                <option value="ADMIN">Store Owner (ADMIN)</option>
              </select>
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-between justify-center rounded-xl bg-rose-500 py-3.5 text-sm font-bold text-white hover:bg-rose-600 focus:outline-none disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            {loading ? (
              <RefreshCw className="h-5 w-5 animate-spin" />
            ) : isLogin ? (
              'Sign In'
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        {/* Quick Credentials Seeding */}
        {isLogin && (
          <div className="mt-8 border-t border-slate-800/80 pt-6">
            <span className="block text-center text-xs font-bold uppercase tracking-widest text-slate-500 mb-3 flex items-center justify-between justify-center space-x-1">
              <Key className="h-3 w-3" /> <span>Quick Credentials</span>
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleQuickLogin('user')}
                className="rounded-lg bg-slate-900 border border-slate-800 hover:border-rose-500/40 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-rose-400 transition-all text-center"
              >
                Customer (user/user)
              </button>
              <button
                onClick={() => handleQuickLogin('admin')}
                className="rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-500/40 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-amber-400 transition-all text-center"
              >
                Admin (admin/admin)
              </button>
            </div>
          </div>
        )}

        {/* Toggle */}
        <div className="mt-6 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-xs font-semibold text-rose-500 hover:text-rose-400 transition-all"
          >
            {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
}
