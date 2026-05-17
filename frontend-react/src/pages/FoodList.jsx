import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { foodService } from '../services/api';
import { useCart } from '../context/CartContext';
import { Plus, Search, Sparkles, AlertCircle } from 'lucide-react';

export default function FoodList() {
  const [foods, setFoods] = useState([]);
  const [filteredFoods, setFilteredFoods] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFoods = async () => {
      try {
        const data = await foodService.getAll();
        setFoods(data);
        setFilteredFoods(data);
        
        // Extract unique categories
        const uniqCats = ['All', ...new Set(data.map((f) => f.category))];
        setCategories(uniqCats);
      } catch (err) {
        console.error(err);
        setError('Unable to load gourmet menu. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchFoods();
  }, []);

  useEffect(() => {
    let result = foods;
    if (selectedCategory !== 'All') {
      result = result.filter((f) => f.category === selectedCategory);
    }
    if (searchTerm.trim() !== '') {
      result = result.filter((f) =>
        f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    setFilteredFoods(result);
  }, [selectedCategory, searchTerm, foods]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Banner */}
      <div className="relative mb-12 overflow-hidden rounded-3xl bg-gradient-to-r from-rose-500/20 via-pink-500/10 to-amber-500/20 p-8 sm:p-12 border border-rose-500/10">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center space-x-1.5 rounded-full bg-rose-500/20 px-3 py-1 text-xs font-semibold text-rose-400 mb-4 ring-1 ring-rose-500/30">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Curated For You</span>
          </span>
          <h1 className="text-4xl font-extrabold sm:text-5xl tracking-tight text-white mb-4">
            Savor the Ultimate <span className="bg-gradient-to-r from-rose-400 to-amber-400 bg-clip-text text-transparent">Dining Experience</span>
          </h1>
          <p className="text-lg text-slate-300">
            Order premium chef-crafted meals from local gourmet venues, delivered straight to your door with blazing speed.
          </p>
        </div>
        <div className="absolute right-0 top-0 bottom-0 hidden lg:block w-1/3 bg-[url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80')] bg-cover bg-center opacity-30 transform skew-x-12 translate-x-10 scale-110"></div>
      </div>

      {/* Search and Filters */}
      <div className="mb-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        {/* Search */}
        <div className="relative max-w-md w-full">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
            <Search className="h-5 w-5" />
          </span>
          <input
            type="text"
            placeholder="Search for pizza, burger, pasta..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl bg-slate-900 border border-slate-800 pl-11 pr-4 py-3 text-slate-200 placeholder-slate-500 focus:border-rose-500 focus:outline-none transition-all"
          />
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-2.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-300 ${
                selectedCategory === cat
                  ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="flex items-center space-x-2 rounded-xl bg-rose-500/10 border border-rose-500/20 p-6 text-rose-400 justify-center my-12">
          <AlertCircle className="h-6 w-6" />
          <span className="font-semibold">{error}</span>
        </div>
      )}

      {/* Grid Content */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="glass rounded-2xl overflow-hidden shimmer h-[380px]">
              <div className="bg-slate-900 h-48 w-full"></div>
              <div className="p-5 space-y-3.5">
                <div className="h-4 bg-slate-800 rounded w-1/3"></div>
                <div className="h-6 bg-slate-800 rounded w-3/4"></div>
                <div className="h-4 bg-slate-800 rounded w-5/6"></div>
                <div className="flex items-center justify-between pt-4">
                  <div className="h-5 bg-slate-800 rounded w-1/4"></div>
                  <div className="h-9 bg-slate-800 rounded-lg w-10"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredFoods.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-lg text-slate-400">No dishes match your current filter or search criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredFoods.map((food) => (
            <div
              key={food.id}
              className="glass glass-hover rounded-2xl overflow-hidden flex flex-col justify-between h-[410px] cursor-pointer group"
              onClick={() => navigate(`/foods/${food.id}`)}
            >
              {/* Image & Category Badge */}
              <div className="relative h-48 overflow-hidden bg-slate-900">
                <img
                  src={food.imageUrl}
                  alt={food.name}
                  className="h-full w-full object-cover transition-all duration-500 group-hover:scale-110"
                />
                <span className="absolute top-3 left-3 rounded-lg bg-slate-950/80 backdrop-blur-md px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-rose-400 border border-rose-500/20">
                  {food.category}
                </span>
                {!food.available && (
                  <span className="absolute inset-0 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm text-sm font-bold text-slate-400">
                    Sold Out
                  </span>
                )}
              </div>

              {/* Body */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-100 group-hover:text-rose-400 transition-colors line-clamp-1">
                    {food.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {food.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xl font-extrabold text-white">${food.price.toFixed(2)}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (food.available) {
                        addToCart(food);
                      }
                    }}
                    disabled={!food.available}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500 text-white hover:bg-rose-600 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
