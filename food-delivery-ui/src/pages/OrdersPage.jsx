import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Truck, Clock, X, CheckCircle, Package, Loader2, Star, Utensils, MapPin, Check } from 'lucide-react';
import { api } from '../services/api';
// import { Order, OrderStatus } from '../types';
import { Card, Badge, Button, Skeleton } from '../components/ui';
import { formatCurrency, formatDateTime, getOrderStatusColor, getOrderStatusIcon } from '../utils/helpers';
import toast from 'react-hot-toast';

const statusOrder = {
  PENDING: 0,
  CONFIRMED: 1,
  PREPARING: 2,
  READY_FOR_PICKUP: 3,
  OUT_FOR_DELIVERY: 4,
  DELIVERED: 5,
  CANCELLED: 6,
};

const statusLabels = {
  PENDING: 'Order Placed',
  CONFIRMED: 'Confirmed',
  PREPARING: 'Preparing',
  READY_FOR_PICKUP: 'Ready for Pickup',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

// Icon component mapping
const StatusIcon = ({ status, isCompleted, isActive }) => {
  if (isCompleted) {
    return <Check className="w-5 h-5" />;
  }
  
  switch (status) {
    case 'PENDING':
      return <Clock className="w-5 h-5" />;
    case 'CONFIRMED':
      return <CheckCircle className="w-5 h-5" />;
    case 'PREPARING':
      return <Utensils className="w-5 h-5" />;
    case 'READY_FOR_PICKUP':
      return <Package className="w-5 h-5" />;
    case 'OUT_FOR_DELIVERY':
      return <Truck className="w-5 h-5" />;
    case 'DELIVERED':
      return <CheckCircle className="w-5 h-5 fill-current text-green-500" />;
    case 'CANCELLED':
      return <X className="w-5 h-5" />;
    default:
      return <Package className="w-5 h-5" />;
  }
};

export function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    const fetchOrders = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await api.getUserOrders();
        // Sort by created date, newest first
        data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setOrders(data);
      } catch (err) {
        setError('Failed to load orders. Please try again.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const filteredOrders = orders.filter((order) => {
    if (activeTab === 'active') {
      return !['DELIVERED', 'CANCELLED'].includes(order.status);
    }
    if (activeTab === 'past') {
      return ['DELIVERED', 'CANCELLED'].includes(order.status);
    }
    return true;
  });

  const getStatusProgress = (status) => {
    const currentIndex = statusOrder[status];
    return Object.entries(statusOrder).map(([key, index]) => ({
      status: key,
      label: statusLabels[key],
      isActive: index <= currentIndex,
      isCurrent: index === currentIndex,
      isCompleted: index < currentIndex,
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container-custom py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="heading-2 text-gray-900">Your Orders</h1>
          <p className="text-gray-600 mt-1">Track and manage your food orders</p>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <div className="flex gap-2 bg-gray-100 rounded-xl p-1">
            {[
              { id: 'all', label: 'All Orders', count: orders.length },
              { id: 'active', label: 'Active', count: orders.filter(o => !['DELIVERED', 'CANCELLED'].includes(o.status)).length },
              { id: 'past', label: 'Past Orders', count: orders.filter(o => ['DELIVERED', 'CANCELLED'].includes(o.status)).length },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-white text-primary-500 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
                <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-gray-200 text-gray-600">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Orders List */}
        <AnimatePresence mode="popLayout">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <OrderCardSkeleton key={i} />
                ))}
              </div>
            ) : error ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                  <X className="w-8 h-8 text-red-500" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Failed to load orders</h3>
                <p className="text-gray-600 mb-6">{error}</p>
                <Button onClick={() => window.location.reload()}>Try Again</Button>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                  <Utensils className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {activeTab === 'active' ? 'No active orders' : activeTab === 'past' ? 'No past orders' : 'No orders yet'}
                </h3>
                <p className="text-gray-600 mb-6">
                  {activeTab === 'active' 
                    ? 'Your active orders will appear here' 
                    : activeTab === 'past' 
                    ? 'Your completed orders will appear here' 
                    : 'Start ordering delicious food!'}
                </p>
                {activeTab !== 'active' && (
                  <Link to="/restaurants">
                    <Button className="mt-4">Browse Restaurants</Button>
                  </Link>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order, index) => (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <OrderCard order={order} getStatusProgress={getStatusProgress} />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function OrderCard({ order, getStatusProgress }) {
  const progress = getStatusProgress(order.status);
  const isActive = !['DELIVERED', 'CANCELLED'].includes(order.status);

  return (
    <Link to={`/orders/${order.id}`} className="block">
      <Card variant="hover" className="overflow-hidden">
        <div className="p-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold">
                {order.restaurantName.charAt(0)}
              </div>
              <div>
                <h3 className="font-display font-semibold text-gray-900">{order.restaurantName}</h3>
                <p className="text-sm text-gray-500">{order.items.length} item{order.items.length !== 1 ? 's' : ''} • {formatCurrency(order.totalAmount)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={getOrderStatusColor(order.status)}>{statusLabels[order.status]}</Badge>
            </div>
          </div>

          {/* Progress Tracker for active orders */}
          {isActive && (
            <div className="mb-4">
              <div className="flex items-center justify-between relative">
                <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-100 z-0" />
                {progress.map((step, index) => (
                  <div key={step.status} className="relative z-10 flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                      step.isActive
                        ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                        : 'bg-gray-100 text-gray-400'
                    }`}>
                      <StatusIcon status={step.status} isCompleted={step.isCompleted} isActive={step.isActive} />
                    </div>
                    <span className={`text-xs font-medium mt-1.5 text-center w-20 ${step.isActive ? 'text-primary-500' : 'text-gray-500'}`}>
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Order Details */}
          <div className="border-t border-gray-100 pt-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600">#{order.orderNumber}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600">{formatDateTime(order.createdAt)}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Star className="w-4 h-4 text-gray-400 fill-current text-yellow-400" />
                <span className="text-gray-600">{order.items.length} items</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Truck className="w-4 h-4 text-gray-400" />
                <span className="font-medium text-primary-500">{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>

            {/* Items Preview */}
            <div className="space-y-2">
              {order.items.slice(0, 2).map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-sm">
                  <span className="text-gray-500">{item.quantity}x</span>
                  <span className="font-medium text-gray-900 truncate flex-1">{item.menuItemName}</span>
                  <span className="text-gray-600">{formatCurrency(item.totalPrice)}</span>
                </div>
              ))}
              {order.items.length > 2 && (
                <p className="text-sm text-gray-500 text-center py-2">
                  +{order.items.length - 2} more item{order.items.length - 2 !== 1 ? 's' : ''}
                </p>
              )}
            </div>

            {/* Action Buttons for active orders */}
            {isActive && (
              <div className="mt-4 flex gap-3">
                <Link
                  to={`/tracking/${order.orderNumber}`}
                  className="flex-1 btn btn-primary text-center"
                >
                  <Truck className="w-4 h-4 mr-2" />
                  Track Order
                </Link>
                <Button variant="outline" className="flex-1" onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
                  Need Help?
                </Button>
              </div>
            )}

            {/* Delivered/Cancelled Actions */}
            {order.status === 'DELIVERED' && (
              <div className="mt-4 flex gap-3">
                <Button variant="outline" className="flex-1">Rate Order</Button>
                <Button variant="outline" className="flex-1">Reorder</Button>
              </div>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}

function OrderCardSkeleton() {
  return (
    <Card className="p-5 animate-in">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-4">
          <Skeleton variant="circular" width="48" height="48" />
          <div className="space-y-2">
            <Skeleton variant="text" width="150" />
            <Skeleton variant="text" width="100" />
          </div>
        </div>
        <Skeleton variant="text" width="100" height="28" className="rounded-full" />
      </div>
      <div className="space-y-3 mb-4">
        <div className="flex items-center justify-between">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex flex-col items-center">
              <Skeleton variant="circular" width="40" height="40" />
              <Skeleton variant="text" width="60" className="mt-2" />
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-gray-100 pt-4 space-y-3">
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} variant="text" width="80" />
          ))}
        </div>
        <div className="space-y-2">
          {[1, 2].map((i) => (
            <Skeleton key={i} variant="text" width="200" />
          ))}
        </div>
      </div>
    </Card>
  );
}