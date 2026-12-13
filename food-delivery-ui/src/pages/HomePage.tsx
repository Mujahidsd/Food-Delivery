import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, MapPin, Truck, Clock, Shield, Star, Heart, Utensils, Coffee, Pizza, Salad, IceCream } from 'lucide-react';
import { Button, Card, Skeleton } from '../components/ui';
import { useUIStore } from '../store';
import { Category } from '../types';

const categories: Category[] = [
  { id: 'all', name: 'All', imageUrl: '', restaurantCount: 0 },
  { id: 'north-indian', name: 'North Indian', imageUrl: '🍛', restaurantCount: 42 },
  { id: 'south-indian', name: 'South Indian', imageUrl: '🍚', restaurantCount: 38 },
  { id: 'chinese', name: 'Chinese', imageUrl: '🥢', restaurantCount: 25 },
  { id: 'italian', name: 'Italian', imageUrl: '🍝', restaurantCount: 18 },
  { id: 'fast-food', name: 'Fast Food', imageUrl: '🍔', restaurantCount: 35 },
  { id: 'desserts', name: 'Desserts', imageUrl: '🍰', restaurantCount: 22 },
  { id: 'healthy', name: 'Healthy', imageUrl: '🥗', restaurantCount: 15 },
  { id: 'beverages', name: 'Beverages', imageUrl: '🧋', restaurantCount: 30 },
];

const popularRestaurants = [
  {
    id: 1,
    name: 'Spice Garden',
    cuisineType: 'North Indian, Mughlai',
    averageRating: 4.5,
    totalReviews: 1240,
    deliveryTime: '25 min',
    deliveryFee: 29,
    imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop',
    isOpenNow: true,
    isPureVeg: false,
  },
  {
    id: 2,
    name: 'Dosa Plaza',
    cuisineType: 'South Indian',
    averageRating: 4.3,
    totalReviews: 890,
    deliveryTime: '30 min',
    deliveryFee: 19,
    imageUrl: 'https://images.unsplash.com/photo-1589302168068-964664d83934?w=400&h=300&fit=crop',
    isOpenNow: true,
    isPureVeg: true,
  },
  {
    id: 3,
    name: 'Pizza Hut',
    cuisineType: 'Italian, Pizza',
    averageRating: 4.2,
    totalReviews: 2100,
    deliveryTime: '35 min',
    deliveryFee: 39,
    imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop',
    isOpenNow: true,
    isPureVeg: false,
  },
  {
    id: 4,
    name: 'Burger King',
    cuisineType: 'Burgers, Fast Food',
    averageRating: 4.1,
    totalReviews: 1560,
    deliveryTime: '20 min',
    deliveryFee: 25,
    imageUrl: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400&h=300&fit=crop',
    isOpenNow: true,
    isPureVeg: false,
  },
  {
    id: 5,
    name: 'Green Bowl',
    cuisineType: 'Healthy, Salads',
    averageRating: 4.6,
    totalReviews: 670,
    deliveryTime: '28 min',
    deliveryFee: 29,
    imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop',
    isOpenNow: true,
    isPureVeg: true,
  },
  {
    id: 6,
    name: 'Sweet Treats',
    cuisineType: 'Desserts, Ice Cream',
    averageRating: 4.4,
    totalReviews: 980,
    deliveryTime: '30 min',
    deliveryFee: 15,
    imageUrl: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&h=300&fit=crop',
    isOpenNow: true,
    isPureVeg: true,
  },
];

const features = [
  { icon: Truck, title: 'Lightning Fast Delivery', desc: 'Average 30 min delivery to your doorstep' },
  { icon: Clock, title: 'Real-time Tracking', desc: 'Track your order from kitchen to door' },
  { icon: Shield, title: 'Secure Payments', desc: 'Multiple payment options with 100% security' },
  { icon: Star, title: 'Top Rated Restaurants', desc: 'Curated selection of the best eateries' },
];

export function HomePage() {
  const { searchQuery, setSearchQuery, selectedCategory, setSelectedCategory } = useUIStore();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Navigate to restaurants with search
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary-50 via-white to-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 fill-rule=%22evenodd%22%3E%3Cg fill=%22%23e84545%22 fill-opacity=%220.03%22%3E%3Cpath d=%22M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-50" />
        
        <div className="container-custom relative py-20 lg:py-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="max-w-3xl"
          >
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-50 text-primary-700 text-sm font-medium mb-6"
            >
              <Truck className="w-4 h-4" />
              Delivering happiness to your doorstep
            </motion.span>
            
            <h1 className="heading-1 text-gray-900 mb-6">
              Discover & Order from{' '}
              <span className="text-gradient">Top Restaurants</span> Near You
            </h1>
            
            <p className="text-body-lg text-gray-600 mb-8 max-w-xl">
              From local favorites to popular chains, find your next meal in seconds. 
              Fresh, fast, and delivered with care.
            </p>

            <form onSubmit={handleSearch} className="relative max-w-xl">
              <div className="relative">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for restaurants, cuisines, or dishes..."
                  className="input w-full pl-12 pr-16 py-4 text-lg bg-white shadow-xl border-gray-200 focus:border-primary-500"
                />
                <Button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2" size="lg">
                  Search
                </Button>
              </div>
            </form>

            <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary-500" />
                <span className="font-medium text-gray-900">Bangalore</span>
                <span className="text-gray-400">|</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>Avg 30 min delivery</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>Secure payment</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Floating food illustrations */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent pointer-events-none" />
      </section>

      {/* Categories Section */}
      <section className="section bg-white">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h2 className="heading-2 text-gray-900 mb-3">Explore by Cuisine</h2>
            <p className="text-body text-gray-600 max-w-2xl mx-auto">
              Craving something specific? Browse our curated cuisine categories
            </p>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {categories.map((category, index) => (
              <motion.button
                key={category.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedCategory(category.id === 'all' ? null : category.id)}
                className={`relative group p-6 rounded-2xl border-2 transition-all duration-300 ${
                  selectedCategory === category.id || (!selectedCategory && category.id === 'all')
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-100 hover:border-primary-200 hover:bg-gray-50'
                }`}
              >
                <div className="text-4xl mb-3">{category.imageUrl}</div>
                <h3 className="font-semibold text-gray-900">{category.name}</h3>
                {category.restaurantCount > 0 && (
                  <p className="text-sm text-gray-500 mt-1">{category.restaurantCount} restaurants</p>
                )}
                {selectedCategory === category.id || (!selectedCategory && category.id === 'all') && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-primary-500 rounded-full"
                  />
                )}
              </motion.button>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link to="/restaurants" className="inline-flex items-center gap-2 text-primary-500 font-semibold hover:text-primary-600 transition-colors">
              View All Cuisines
              <Utensils className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Popular Restaurants Section */}
      <section className="section bg-gray-50">
        <div className="container-custom">
          <div className="flex items-center justify-between mb-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex-1"
            >
              <h2 className="heading-2 text-gray-900 mb-2">Popular Restaurants</h2>
              <p className="text-body text-gray-600">Top rated places loved by customers in your area</p>
            </motion.div>
            <Link
              to="/restaurants"
              className="btn btn-outline hidden sm:inline-flex"
            >
              View All
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {popularRestaurants.map((restaurant, index) => (
              <motion.article
                key={restaurant.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -4 }}
                className="group"
              >
                <Link to={`/restaurants/${restaurant.id}`} className="block">
                  <Card variant="hover" padding="none" className="overflow-hidden">
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={restaurant.imageUrl}
                        alt={restaurant.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3 flex gap-2">
                        {restaurant.isPureVeg && (
                          <span className="badge badge-success flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-green-500" />
                            Pure Veg
                          </span>
                        )}
                        <span className="badge bg-white/90 backdrop-blur text-gray-800">
                          {restaurant.averageRating} <Star className="w-3 h-3 inline fill-current" />
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 flex justify-between">
                        <span className="badge bg-white/90 backdrop-blur text-gray-800 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {restaurant.deliveryTime}
                        </span>
                        <span className="badge bg-white/90 backdrop-blur text-gray-800">
                          ₹{restaurant.deliveryFee} delivery
                        </span>
                      </div>
                    </div>
                    <div className="p-5">
                      <h3 className="font-display font-bold text-gray-900 group-hover:text-primary-500 transition-colors">
                        {restaurant.name}
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">{restaurant.cuisineType}</p>
                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                        <span className="text-sm font-medium text-gray-900">
                          {restaurant.totalReviews.toLocaleString()}+ reviews
                        </span>
                        <span className={`flex items-center gap-1 text-sm ${
                          restaurant.isOpenNow ? 'text-green-600' : 'text-red-600'
                        }`}>
                          <span className={`w-2 h-2 rounded-full ${restaurant.isOpenNow ? 'bg-green-500' : 'bg-red-500'}`} />
                          {restaurant.isOpenNow ? 'Open Now' : 'Closed'}
                        </span>
                      </div>
                    </div>
                  </Card>
                </Link>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="section bg-white">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="heading-2 text-gray-900 mb-3">Why Choose Food Delivery?</h2>
            <p className="text-body text-gray-600 max-w-2xl mx-auto">
              We make food ordering simple, fast, and delightful
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center p-6 rounded-2xl bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <div className="w-16 h-16 rounded-2xl bg-primary-100 flex items-center justify-center mx-auto mb-4 text-primary-500">
                  <feature.icon className="w-8 h-8" />
                </div>
                <h3 className="font-display font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-body text-gray-600">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section bg-gray-900">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-3xl bg-gradient-to-r from-primary-500 to-secondary-500 p-12 md:p-16 lg:p-24 text-center overflow-hidden"
          >
            <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 fill-rule=%22evenodd%22%3E%3Cg fill=%22%23ffffff%22 fill-opacity=%220.03%22%3E%3Cpath d=%22M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')]" />
            <div className="relative max-w-3xl mx-auto">
              <h2 className="heading-2 text-white mb-4">Ready to Order?</h2>
              <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
                Join thousands of happy customers. Discover your next favorite meal today!
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  to="/restaurants"
                  className="btn bg-white text-primary-500 hover:bg-gray-100 px-8 py-4 text-lg"
                >
                  Explore Restaurants
                </Link>
                <Link
                  to="/restaurants"
                  className="btn btn-outline border-white text-white hover:bg-white/10 px-8 py-4 text-lg"
                >
                  How It Works
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}