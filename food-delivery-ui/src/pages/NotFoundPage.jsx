import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Truck, Home, Search, ArrowLeft, Utensils, Heart } from 'lucide-react';
import { Button } from '../components/ui';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-20">
      <div className="text-center p-8 max-w-md">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-24 h-24 rounded-full bg-primary-100 flex items-center justify-center mx-auto mb-6"
        >
          <Truck className="w-10 h-10 text-primary-500" />
        </motion.div>
        
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-6xl font-display font-bold text-gray-900 mb-3"
        >
          404
        </motion.h1>
        
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-2xl font-semibold text-gray-900 mb-4"
        >
          Page Not Found
        </motion.h2>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-gray-600 mb-8 max-w-md mx-auto"
        >
          Oops! The page you're looking for doesn't exist or has been moved. 
          Don't worry, we'll help you find your way back.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col sm:flex_row items-center justify-center gap-4"
        >
          <Link to="/">
            <Button size="lg" className="w-full sm:w-auto">
              <Home className="w-4 h-4 mr-2" />
              Go Home
            </Button>
          </Link>
          <Link to="/restaurants">
            <Button variant="outline" size="lg" className="w-full sm:w-auto">
              <Search className="w-4 h-4 mr-2" />
              Browse Restaurants
            </Button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-12 flex items-center justify-center gap-8 text-gray-400"
        >
          <div className="flex items_center gap-2">
            <Utensils className="w-5 h-5" />
            <span className="text-sm">500+ Restaurants</span>
          </div>
          <div className="flex items_center gap-2">
            <Heart className="w-5 h-5 fill-current text-red-400" />
            <span className="text-sm">100K+ Happy Customers</span>
          </div>
          <div className="flex items_center gap-2">
            <Truck className="w-5 h-5" />
            <span className="text-sm">30 min Avg Delivery</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}