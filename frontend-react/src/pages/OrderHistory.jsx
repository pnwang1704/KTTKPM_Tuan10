import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/api';
import { ClipboardList, ArrowLeft, RefreshCw, CheckCircle2, XCircle, Clock } from 'lucide-react';

export default function OrderHistory() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const data = await orderService.getByUserId(user.id);
      setOrders(data);
    } catch (err) {
      console.error(err);
      setError('Unable to load order history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchOrders();
  }, [user]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PAYMENT_SUCCESS':
        return (
          <span className="inline-flex items-center space-x-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Success</span>
          </span>
        );
      case 'PAYMENT_FAILED':
        return (
          <span className="inline-flex items-center space-x-1 rounded-full bg-rose-500/10 px-2.5 py-1 text-xs font-bold text-rose-400 border border-rose-500/20">
            <XCircle className="h-3.5 w-3.5" />
            <span>Failed</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center space-x-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-400 border border-amber-500/20 animate-pulse">
            <Clock className="h-3.5 w-3.5" />
            <span>Pending</span>
          </span>
        );
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center space-x-2">
          <ClipboardList className="h-8 w-8 text-rose-500" />
          <span>Order History</span>
        </h1>
        <button
          onClick={fetchOrders}
          disabled={loading}
          className="p-2.5 text-slate-400 hover:text-rose-500 bg-slate-900 border border-slate-800 rounded-xl hover:border-slate-700 disabled:opacity-50 transition-all"
          title="Refresh History"
        >
          <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-4 text-xs font-semibold text-rose-400 mb-6 text-center">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-rose-500"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 glass rounded-2xl border border-slate-800/80 max-w-lg mx-auto">
          <ClipboardList className="h-12 w-12 text-slate-500 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-white mb-1">No orders yet</h3>
          <p className="text-slate-400 text-sm mb-6 leading-relaxed">
            You haven't ordered any premium meals. Try checking out our delicious culinary menu.
          </p>
          <button
            onClick={() => navigate('/')}
            className="rounded-xl bg-rose-500 px-6 py-3 text-sm font-bold text-white hover:bg-rose-600 transition-all"
          >
            Order Now
          </button>
        </div>
      ) : (
        <div className="glass rounded-2xl overflow-hidden border border-slate-800/80">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/60 text-xs font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Order ID</th>
                  <th className="px-6 py-4">Dish ID</th>
                  <th className="px-6 py-4">Quantity</th>
                  <th className="px-6 py-4">Total Price</th>
                  <th className="px-6 py-4">Order Time</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-900/20 transition-colors">
                    <td className="px-6 py-4.5 font-mono font-bold text-slate-200">#{order.id}</td>
                    <td className="px-6 py-4.5 text-slate-400">Food #{order.foodId}</td>
                    <td className="px-6 py-4.5 font-semibold text-slate-300">{order.quantity}</td>
                    <td className="px-6 py-4.5 font-extrabold text-white">${order.totalPrice.toFixed(2)}</td>
                    <td className="px-6 py-4.5 text-xs text-slate-400">
                      {new Date(order.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4.5">{getStatusBadge(order.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
