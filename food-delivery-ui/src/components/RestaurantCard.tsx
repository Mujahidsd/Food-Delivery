import { Link } from 'react-router-dom';
import { Star, Clock, Truck, MapPin, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { Restaurant } from '../types';
import { Card, Badge, Skeleton } from './ui';
import { formatCurrency } from '../utils/helpers';

interface RestaurantCardProps {
  restaurant: Restaurant;
  variant?: 'grid' | 'list';
}

export function RestaurantCard({ restaurant, variant = 'grid' }: RestaurantCardProps) {
  const isVeg = restaurant.isActive && restaurant.menuItems?.some(item => item.isVegetarian);

  if (variant === 'list') {
    return (
      <Link to={`/restaurants/${restaurant.id}`} className="block">
        <Card variant="hover" padding="none" className="overflow-hidden flex">
          <div className="relative w-48 h-48 flex-shrink-0 overflow-hidden">
            <img
              src={restaurant.imageUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop'}
              alt={restaurant.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 left-3 right-3 flex flex-wrap gap-2">
              {restaurant.isActive && (
                <Badge variant="success" className="flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  Open
                </Badge>
              )}
              {isVeg && (
                <Badge variant="success" className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  Pure Veg
                </Badge>
              )}
              <Badge variant="primary" className="flex items-center gap-1">
                <Star className="w-3 h-3 fill-current" />
                {restaurant.averageRating}
              </Badge>
            </div>
          </div>
          <div className="flex-1 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-bold text-gray-900 group-hover:text-primary-500 transition-colors">
                    {restaurant.name}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">{restaurant.cuisineType}</p>
                  <p className="text-sm text-gray-400 mt-1 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {restaurant.addressLine1}, {restaurant.city}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 mt-4 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-4 text-sm">
                <span className="flex items-center gap-1 text-gray-600">
                  <Star className="w-4 h-4 fill-current text-yellow-400" />
                  {restaurant.averageRating} ({restaurant.totalReviews.toLocaleString()})
                </span>
                <span className="flex items-center gap-1 text-gray-600">
                  <Clock className="w-4 h-4" />
                  {restaurant.deliveryFee ? `₹${restaurant.deliveryFee} delivery` : 'Free delivery'}
                </span>
                <span className="flex items-center gap-1 text-gray-600">
                  <Truck className="w-4 h-4" />
                  30-40 min
                </span>
              </div>
              <span className="text-sm font-medium text-primary-500">View Menu →</span>
            </div>
          </div>
        </Card>
      </Link>
    );
  }

  return (
    <Link to={`/restaurants/${restaurant.id}`} className="block">
      <Card variant="hover" padding="none" className="overflow-hidden group">
        <div className="relative h-48 overflow-hidden">
          <motion.img
            src={restaurant.imageUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop'}
            alt={restaurant.name}
            className="w-full h-full object-cover transition-transform duration-500"
            whileHover={{ scale: 1.05 }}
          />
          <div className="absolute top-3 left-3 right-3 flex flex-wrap gap-2">
            {restaurant.isActive && (
              <motion.span
                whileHover={{ scale: 1.1 }}
                className="badge badge-success flex items-center gap-1"
              >
                <CheckCircle className="w-3 h-3" />
                Open
              </motion.span>
            )}
            {isVeg && (
              <motion.span
                whileHover={{ scale: 1.1 }}
                className="badge badge-success flex items-center gap-1"
              >
                <span className="w-2 h-2 rounded-full bg-green-500" />
                Pure Veg
              </motion.span>
            )}
            <motion.span
              whileHover={{ scale: 1.1 }}
              className="badge bg-white/90 backdrop-blur text-gray-800 flex items-center gap-1"
            >
              <Star className="w-3 h-3 fill-current text-yellow-400" />
              {restaurant.averageRating}
            </motion.span>
          </div>
          <div className="absolute bottom-3 left-3 right-3 flex justify-between">
            <motion.span
              whileHover={{ scale: 1.1 }}
              className="badge bg-white/90 backdrop-blur text-gray-800 flex items-center gap-1"
            >
              <Clock className="w-3 h-3" />
              30-40 min
            </motion.span>
            <motion.span
              whileHover={{ scale: 1.1 }}
              className="badge bg-white/90 backdrop-blur text-gray-800"
            >
              {restaurant.deliveryFee ? `₹${restaurant.deliveryFee}` : 'Free'} delivery
            </motion.span>
          </div>
        </div>
        <div className="p-5">
          <h3 className="font-display font-bold text-gray-900 group-hover:text-primary-500 transition-colors">
            {restaurant.name}
          </h3>
          <p className="text-sm text-gray-500 mt-1 truncate">{restaurant.cuisineType}</p>
          <p className="text-sm text-gray-400 mt-1 flex items-center gap-1 truncate">
            <MapPin className="w-3 h-3 flex-shrink-0" />
            {restaurant.addressLine1}, {restaurant.city}
          </p>
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
            <span className="text-sm font-medium text-gray-900">
              {restaurant.totalReviews.toLocaleString()}+ reviews
            </span>
            <span className={`flex items-center gap-1 text-sm ${
              restaurant.isActive ? 'text-green-600' : 'text-red-600'
            }`}>
              <span className={`w-2 h-2 rounded-full ${restaurant.isActive ? 'bg-green-500' : 'bg-red-500'}`} />
              {restaurant.isActive ? 'Open Now' : 'Closed'}
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}

export function RestaurantCardSkeleton() {
  return (
    <Card padding="none" className="overflow-hidden animate-in">
      <Skeleton variant="rectangular" height="200" className="w-full" />
      <div className="p-6 space-y-4">
        <div className="flex items-center gap-3">
          <Skeleton variant="circular" width="48" height="48" />
          <div className="flex-1 space-y-2">
            <Skeleton variant="text" width="60%" />
            <Skeleton variant="text" width="40%" />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Skeleton variant="text" width="80" height="20" />
          <Skeleton variant="text" width="80" height="20" />
          <Skeleton variant="text" width="80" height="20" />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Skeleton variant="circular" width="16" height="16" />
            <Skeleton variant="text" width="50" />
          </div>
          <Skeleton variant="text" width="80" height="36" className="rounded-xl" />
        </div>
      </div>
    </Card>
  );
}