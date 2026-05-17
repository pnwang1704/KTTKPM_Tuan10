import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Trash2, ShoppingBag, Plus, Minus, ArrowRight, ArrowLeft } from 'lucide-react';

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, getCartTotal } = useCart();
  const navigate = useNavigate();

  const subtotal = getCartTotal();
  const deliveryFee = subtotal > 0 ? 3.99 : 0;
  const grandTotal = subtotal + deliveryFee;

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-6 py-20 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-900 border border-slate-800 mx-auto mb-6 text-slate-500">
          <ShoppingBag className="h-10 w-10" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Your cart is empty</h2>
        <p className="text-slate-400 text-sm mb-8 leading-relaxed">
          Looks like you haven't added anything to your cart yet. Browse our delicious gourmet dishes to satisfy your cravings.
        </p>
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center space-x-2 rounded-xl bg-rose-500 px-6 py-3 text-sm font-bold text-white hover:bg-rose-600 transition-all hover:scale-105 active:scale-95"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Browse Gourmet Menu</span>
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-white mb-8">
        Your Selection
      </h1>

      {/* Cart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <div
              key={item.foodId}
              className="glass rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 border border-slate-800/80"
            >
              {/* Product Info */}
              <div className="flex items-center space-x-4">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-20 w-20 rounded-xl object-cover border border-slate-800"
                />
                <div>
                  <h3 className="text-base font-extrabold text-slate-100 line-clamp-1">{item.name}</h3>
                  <span className="inline-block rounded bg-rose-500/10 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-rose-400 mt-1">
                    {item.category}
                  </span>
                  <p className="text-sm font-bold text-rose-400 mt-1">${item.price.toFixed(2)}</p>
                </div>
              </div>

              {/* Actions & Quantity */}
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-3 bg-slate-900 border border-slate-800 p-1 rounded-xl">
                  <button
                    onClick={() => updateQuantity(item.foodId, item.quantity - 1)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-800 transition-all"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-sm font-extrabold text-white w-5 text-center">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.foodId, item.quantity + 1)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-800 transition-all"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  onClick={() => removeFromCart(item.foodId)}
                  className="p-2 text-slate-400 hover:text-rose-500 rounded-xl hover:bg-rose-500/5 border border-transparent hover:border-rose-500/10 transition-all"
                  title="Remove item"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Summary */}
        <div className="lg:col-span-1">
          <div className="glass rounded-2xl p-6 border border-slate-800/80 sticky top-28">
            <h2 className="text-lg font-bold text-slate-100 mb-6">Receipt Summary</h2>

            <div className="space-y-4 text-sm">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-200">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Delivery Service</span>
                <span className="font-semibold text-slate-200">${deliveryFee.toFixed(2)}</span>
              </div>
              <div className="border-t border-slate-800 pt-4 flex justify-between text-base font-extrabold text-white">
                <span>Grand Total</span>
                <span>${grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full flex items-center justify-between justify-center space-x-2 rounded-xl bg-rose-500 py-4 text-sm font-extrabold text-white hover:bg-rose-600 transition-all hover:scale-[1.02] active:scale-[0.98] mt-8 shadow-lg shadow-rose-500/20"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4.5 w-4.5" />
            </button>
            
            <Link
              to="/"
              className="block text-center text-xs font-semibold text-slate-500 hover:text-rose-500 transition-all mt-4"
            >
              Continue Browsing Menu
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
