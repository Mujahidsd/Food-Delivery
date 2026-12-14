import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, MapPin, Star, Truck, Clock, X, ChevronDown, Grid, List } from 'lucide-react';
import { api } from '../services/api';
// import { Restaurant, Category } from '../types';
import { RestaurantCard, RestaurantCardSkeleton } from '../components/RestaurantCard';
import { Button, Badge, Skeleton } from '../components/ui';
import { useUIStore } from '../store';
import { formatCurrency } from '../utils/helpers';

const cuisines = [
  'All',
  'North Indian',
  'South Indian',
  'Chinese',
  'Italian',
  'Mexican',
  'Thai',
  'Japanese',
  'Mediterranean',
  'Fast Food',
  'Desserts',
  'Beverages',
  'Healthy',
];

const sortOptions = [
  { value: 'rating', label: 'Highest Rated' },
  { value: 'deliveryTime', label: 'Lowest Delivery Fee' },
  { value: 'costLow', label: 'Cost: Low to High' },
  { value: 'costHigh', label: 'Cost: High to Low' },
  { value: 'popularity', label: 'Most Popular' },
];

export function RestaurantListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { selectedCategory, setSelectedCategory, searchQuery, setSearchQuery, setLoading } = useUIStore();
  const [restaurants, setRestaurants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [sortBy, setSortBy] = useState('rating');
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [minimumRating, setMinimumRating] = useState('');
  const [openNowOnly, setOpenNowOnly] = useState(false);

  const city = searchParams.get('city') || 'Bangalore';

  useEffect(() => {
    const query = searchParams.get('q');
    if (query !== null) setSearchQuery(query);
  }, [searchParams, setSearchQuery]);

  useEffect(() => {
    const fetchRestaurants = async () => {
      setIsLoading(true);
      setError(null);
      try {
        let data;
        if (searchQuery.trim()) {
          data = await api.searchRestaurants(searchQuery);
        } else if (selectedCategory) {
          data = await api.getRestaurantsByCuisine(selectedCategory);
        } else {
          data = await api.getRestaurants(city);
        }
        
        data = Array.isArray(data) ? data : [];

        if (selectedCuisine !== 'All') {
          data = data.filter((restaurant) => (restaurant.cuisineType || '')
            .toLowerCase().includes(selectedCuisine.toLowerCase()));
        }
        if (minimumRating) {
          data = data.filter((restaurant) => Number(restaurant.averageRating || 0) >= Number(minimumRating));
        }
        if (openNowOnly) {
          data = data.filter((restaurant) => restaurant.isOpenNow ?? restaurant.isOpen ?? restaurant.isActive);
        }
        
        // Sort
        data = [...data].sort((a, b) => {
          switch (sortBy) {
            case 'rating':
              return Number(b.averageRating || 0) - Number(a.averageRating || 0);
            case 'deliveryTime':
              return Number(a.deliveryFee || 0) - Number(b.deliveryFee || 0);
            case 'costLow':
              return (a.minimumOrderAmount || 0) - (b.minimumOrderAmount || 0);
            case 'costHigh':
              return (b.minimumOrderAmount || 0) - (a.minimumOrderAmount || 0);
            case 'popularity':
              return Number(b.totalReviews || 0) - Number(a.totalReviews || 0);
            default:
              return 0;
          }
        });
        
        setRestaurants(data);
      } catch (err) {
        setError(err.message || 'Failed to load restaurants. Please try again.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRestaurants();
  }, [city, searchQuery, selectedCategory, selectedCuisine, sortBy, minimumRating, openNowOnly]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchParams({ city, q: searchQuery });
    }
  };

  const clearFilters = () => {
    setSelectedCuisine('All');
    setSortBy('rating');
    setSelectedCategory(null);
    setSearchQuery('');
    setMinimumRating('');
    setOpenNowOnly(false);
    setSearchParams({ city });
  };

  const hasActiveFilters = selectedCuisine !== 'All'
    || sortBy !== 'rating'
    || selectedCategory
    || searchQuery
    || minimumRating
    || openNowOnly;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with Search */}
      <header className="bg-white sticky top-16 z-40 border-b border-gray-100 shadow-sm">
        <div className="container-custom py-4">
          <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto">
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search restaurant names..."
              className="input w-full pl-12 pr-16 py-3 text-base bg-gray-50 border-gray-200 focus:border-primary-500 focus:bg-white"
            />
            <Button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2" size="md">
              Search
            </Button>
          </form>
        </div>

        {/* Cuisine Filter Bar */}
        <div className="border-t border-gray-100 px-4 py-3 overflow-x-auto scrollbar-hide">
          <div className="flex gap-2 min-w-max">
            {cuisines.map((cuisine) => (
              <button
                key={cuisine}
                onClick={() => setSelectedCuisine(cuisine)}
                className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  selectedCuisine === cuisine
                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                {cuisine}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Mobile Filters Toggle */}
      <div className="lg:hidden bg-white border-b border-gray-100 sticky top-16 z-30">
        <div className="container-custom px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)} className="gap-2">
              <Filter className="w-4 h-4" />
              Filters
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}>
              {viewMode === 'grid' ? <List className="w-5 h-5" /> : <Grid className="w-5 h-5" />}
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input input-sm py-2 px-3 text-sm bg-gray-50 border-gray-200"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop Filters Sidebar */}
          <aside className="lg:w-64 flex-shrink-0 hidden lg:block">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display font-semibold text-gray-900">Filters</h3>
                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    <X className="w-4 h-4" />
                    Clear All
                  </Button>
                )}
              </div>

              <div className="space-y-6">
                {/* Cuisine Filter */}
                <div>
                  <label className="label">Cuisine</label>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {cuisines.filter(c => c !== 'All').map((cuisine) => (
                      <label key={cuisine} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedCuisine === cuisine}
                          onChange={() => setSelectedCuisine(selectedCuisine === cuisine ? 'All' : cuisine)}
                          className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                        />
                        <span className="text-sm text-gray-700">{cuisine}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Sort By */}
                <div>
                  <label className="label">Sort By</label>
                  <div className="space-y-2">
                    {sortOptions.map((option) => (
                      <label key={option.value} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="sort"
                          value={option.value}
                          checked={sortBy === option.value}
                          onChange={() => setSortBy(option.value)}
                          className="w-4 h-4 text-primary-500 focus:ring-primary-500"
                        />
                        <span className="text-sm text-gray-700">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Open Now */}
                <div>
                  <label className="label">Availability</label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={openNowOnly}
                      onChange={(event) => setOpenNowOnly(event.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700">Open Now</span>
                  </label>
                </div>

                {/* Rating */}
                <div>
                  <label className="label">Minimum Rating</label>
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-400 fill-current" />
                    <select
                      value={minimumRating}
                      onChange={(event) => setMinimumRating(event.target.value)}
                      className="input input-sm py-2 text-sm bg-gray-50 border-gray-200 flex-1"
                    >
                      <option value="">Any</option>
                      <option value="4.5">4.5+</option>
                      <option value="4.0">4.0+</option>
                      <option value="3.5">3.5+</option>
                      <option value="3.0">3.0+</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Restaurant List */}
          <main className="flex-1">
            <div className="hidden lg:flex items-center justify-between mb-6">
              <div>
                <p className="text-gray-600">
                  {restaurants.length} restaurant{restaurants.length !== 1 ? 's' : ''} found
                  {selectedCategory && <span className="ml-2 text-primary-500">for "{selectedCategory}"</span>}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="input input-sm py-2 px-3 text-sm bg-gray-50 border-gray-200 w-auto"
                >
                  {sortOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-lg transition-colors ${
                      viewMode === 'grid' ? 'bg-white text-primary-500 shadow' : 'text-gray-500 hover:text-gray-700'
                    }`}
                    aria-label="Grid view"
                  >
                    <Grid className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg transition-colors ${
                      viewMode === 'list' ? 'bg-white text-primary-500 shadow' : 'text-gray-500 hover:text-gray-700'
                    }`}
                    aria-label="List view"
                  >
                    <List className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <RestaurantCardSkeleton key={i} />
                ))}
              </div>
            ) : error ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                  <X className="w-8 h-8 text-red-500" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Something went wrong</h3>
                <p className="text-gray-600 mb-6">{error}</p>
                <Button onClick={() => window.location.reload()}>Try Again</Button>
              </div>
            ) : restaurants.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                  <Truck className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No restaurants found</h3>
                <p className="text-gray-600 mb-6">Try adjusting your filters or search terms</p>
                <Button variant="outline" onClick={clearFilters}>Clear Filters</Button>
              </div>
            ) : (
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={viewMode}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className={viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
                    : 'space-y-4'}
                >
                  {restaurants.map((restaurant, index) => (
                    <motion.div
                      key={restaurant.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <RestaurantCard restaurant={restaurant} variant={viewMode} />
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}