import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { foodService } from '../services/api';
import { useCart } from '../context/CartContext';
import { ArrowLeft, Plus, Minus, ShoppingBag, Star, Clock, Flame, ShieldCheck } from 'lucide-react';

export default function FoodDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [food, setFood] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchFood = async () => {
      try {
        const data = await foodService.getById(id);
        setFood(data);
      } catch (err) {
        console.error(err);
        setError('Dish details unavailable. It may have been taken off the menu.');
      } finally {
        setLoading(false);
      }
    };
    fetchFood();
  }, [id]);

  const handleQtyChange = (val) => {
    if (val < 1) return;
    setQuantity(val);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-20 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-rose-500"></div>
      </div>
    );
  }

  if (error || !food) {
    return (
      <div className="mx-auto max-w-lg px-6 py-20 text-center">
        <p className="text-rose-400 font-semibold mb-4">{error || 'Dish not found.'}</p>
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center space-x-2 rounded-xl bg-slate-900 border border-slate-800 px-6 py-3 text-slate-300 hover:text-white transition-all"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Browse Menu</span>
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Back Button */}
      <button
        onClick={() => navigate('/')}
        className="mb-8 inline-flex items-center space-x-2 text-slate-400 hover:text-rose-500 transition-colors text-sm font-semibold"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Browse Menu</span>
      </button>

      {/* Split Details Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left: Product Image */}
        <div className="relative rounded-3xl overflow-hidden glass border border-slate-800/80 aspect-video lg:aspect-auto lg:h-[480px]">
          <img
            src={food.imageUrl}
            alt={food.name}
            className="w-full h-full object-cover"
          />
          <span className="absolute top-4 left-4 rounded-xl bg-slate-950/80 backdrop-blur-md px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-rose-400 border border-rose-500/20">
            {food.category}
          </span>
          {!food.available && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm">
              <span className="rounded-xl border border-slate-800 bg-slate-900 px-6 py-3 text-lg font-bold text-slate-400 shadow-xl">
                Currently Unavailable
              </span>
            </div>
          )}
        </div>

        {/* Right: Info and Actions */}
        <div className="flex flex-col justify-between py-2">
          <div>
            <div className="flex items-center space-x-2 text-amber-400 mb-3">
              <div className="flex items-center">
                <Star className="h-4.5 w-4.5 fill-current" />
                <Star className="h-4.5 w-4.5 fill-current" />
                <Star className="h-4.5 w-4.5 fill-current" />
                <Star className="h-4.5 w-4.5 fill-current" />
                <Star className="h-4.5 w-4.5 fill-current" />
              </div>
              <span className="text-xs font-bold text-slate-400">(4.9 out of 5 reviews)</span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl mb-4">
              {food.name}
            </h1>
            
            <p className="text-lg leading-relaxed text-slate-300 mb-6">
              {food.description}
            </p>

            {/* Spec Cards */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-3.5 text-center">
                <Clock className="h-5 w-5 text-rose-400 mx-auto mb-1.5" />
                <span className="block text-[10px] uppercase font-bold text-slate-500">Delivery</span>
                <span className="text-sm font-extrabold text-slate-200">15-20 mins</span>
              </div>
              <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-3.5 text-center">
                <Flame className="h-5 w-5 text-amber-400 mx-auto mb-1.5" />
                <span className="block text-[10px] uppercase font-bold text-slate-500">Calories</span>
                <span className="text-sm font-extrabold text-slate-200">~380 kcal</span>
              </div>
              <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-3.5 text-center">
                <ShieldCheck className="h-5 w-5 text-emerald-400 mx-auto mb-1.5" />
                <span className="block text-[10px] uppercase font-bold text-slate-500">Quality</span>
                <span className="text-sm font-extrabold text-slate-200">Organic</span>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between border-t border-slate-800/80 pt-6 mb-6">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">Price per portion</span>
                <span className="text-3xl font-extrabold text-white">${food.price.toFixed(2)}</span>
              </div>
              
              {food.available && (
                <div className="flex items-center space-x-3.5 bg-slate-900 border border-slate-800 p-1.5 rounded-xl">
                  <button
                    onClick={() => handleQtyChange(quantity - 1)}
                    className="p-2 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-800 transition-all"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="text-base font-extrabold text-white w-6 text-center">{quantity}</span>
                  <button
                    onClick={() => handleQtyChange(quantity + 1)}
                    className="p-2 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-800 transition-all"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {food.available ? (
              <button
                onClick={() => {
                  addToCart(food, quantity);
                  navigate('/cart');
                }}
                className="w-full flex items-center justify-between justify-center space-x-2 rounded-xl bg-rose-500 py-4 text-sm font-extrabold text-white hover:bg-rose-600 transition-all hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-rose-500/20"
              >
                <ShoppingBag className="h-5 w-5" />
                <span>Add {quantity} to Cart - ${(food.price * quantity).toFixed(2)}</span>
              </button>
            ) : (
              <button
                disabled
                className="w-full rounded-xl bg-slate-900 border border-slate-800 py-4 text-sm font-bold text-slate-500 cursor-not-allowed"
              >
                Gourmet Dish Sold Out
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
