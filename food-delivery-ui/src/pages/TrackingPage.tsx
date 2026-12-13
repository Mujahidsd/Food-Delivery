import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Truck, MapPin, Clock, User, Phone, CheckCircle, Package, Utensils, Navigation, Loader2, Heart, Star, MessageSquare } from 'lucide-react';
import { api } from '../services/api';
import { Order, OrderStatus, Delivery } from '../types';
import { Card, Badge, Button, Skeleton } from '../components/ui';
import { formatCurrency, formatDateTime, getOrderStatusColor } from '../utils/helpers';
import toast from 'react-hot-toast';

const statusOrder: Record<OrderStatus, number> = {
  PENDING: 0,
  CONFIRMED: 1,
  PREPARING: 2,
  READY_FOR_PICKUP: 3,
  OUT_FOR_DELIVERY: 4,
  DELIVERED: 5,
  CANCELLED: 6,
};

const statusLabels: Record<OrderStatus, string> = {
  PENDING: 'Order Placed',
  CONFIRMED: 'Confirmed',
  PREPARING: 'Preparing',
  READY_FOR_PICKUP: 'Ready for Pickup',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

const statusIcons: Record<OrderStatus, React.ReactNode> = {
  PENDING: <Clock className="w-5 h-5" />,
  CONFIRMED: <CheckCircle className="w-5 h-5" />,
  PREPARING: <Utensils className="w-5 h-5" />,
  READY_FOR_PICKUP: <Package className="w-5 h-5" />,
  OUT_FOR_DELIVERY: <Truck className="w-5 h-5" />,
  DELIVERED: <CheckCircle className="w-5 h-5 fill-current text-green-500" />,
  CANCELLED: <Package className="w-5 h-5" />,
};

const statusDescriptions: Record<OrderStatus, string> = {
  PENDING: 'We\'ve received your order and are waiting for restaurant confirmation',
  CONFIRMED: 'Restaurant has confirmed your order and will start preparing soon',
  PREPARING: 'Your food is being freshly prepared in the kitchen',
  READY_FOR_PICKUP: 'Order is ready and waiting for delivery partner pickup',
  OUT_FOR_DELIVERY: 'Delivery partner is on the way with your order',
  DELIVERED: 'Your order has been delivered. Enjoy your meal!',
  CANCELLED: 'This order has been cancelled',
};

export function TrackingPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  useEffect(() => {
    const fetchOrder = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await api.getOrderByNumber(orderNumber || '');
        setOrder(data);
      } catch (err) {
        setError('Failed to load order. Please try again.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    if (orderNumber) {
      fetchOrder();
    }
  }, [orderNumber]);

  // Simulate real-time updates for demo
  useEffect(() => {
    if (!order || order.status === 'DELIVERED' || order.status === 'CANCELLED') return;
    
    const interval = setInterval(() => {
      setLastUpdate(new Date());
    }, 30000);

    return () => clearInterval(interval);
  }, [order]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container-custom py-8">
          <Skeleton variant="rectangular" height="200" className="rounded-2xl mb-8" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton variant="rectangular" height="400" className="rounded-2xl" />
            </div>
            <div className="space-y-6">
              <Skeleton variant="rectangular" height="300" className="rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-8">
          <Package className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Not Found</h2>
          <p className="text-gray-600 mb-6">{error || 'The order you\'re looking for doesn\'t exist.'}</p>
          <Link to="/orders"><Button>Back to Orders</Button></Link>
        </div>
      </div>
    );
  }

  const progress = Object.entries(statusOrder).map(([key, index]) => ({
    status: key as OrderStatus,
    label: statusLabels[key as OrderStatus],
    icon: statusIcons[key as OrderStatus],
    description: statusDescriptions[key as OrderStatus],
    isActive: index <= statusOrder[order.status],
    isCurrent: index === statusOrder[order.status],
    isCompleted: index < statusOrder[order.status],
  }));

  const isDelivered = order.status === 'DELIVERED';
  const isOutForDelivery = order.status === 'OUT_FOR_DELIVERY';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white sticky top-0 z-40 border-b border-gray-100 shadow-sm">
        <div className="container-custom">
          <div className="flex items-center justify-between h-16">
            <Link
              to="/orders"
              className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </Link>
            <div className="flex-1 text-center">
              <h1 className="font-display font-semibold text-gray-900">Live Tracking</h1>
              <p className="text-sm text-gray-500">Order #{order.orderNumber}</p>
            </div>
            <div className="w-20" />
          </div>
        </div>
      </header>

      <div className="container-custom py-8">
        {/* Status Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Card className="p-6 bg-gradient-to-r from-primary-500 to-secondary-500 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center">
                  {statusIcons[order.status]}
                </div>
                <div>
                  <h2 className="text-2xl font-display font-bold">{statusLabels[order.status]}</h2>
                  <p className="text-white/80">{statusDescriptions[order.status]}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-white/70">Last updated</p>
                <p className="font-semibold">{lastUpdate.toLocaleTimeString()}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Tracking */}
          <div className="lg:col-span-2 space-y-6">
            {/* Progress Timeline */}
            <Card className="p-6">
              <h3 className="font-display font-semibold text-gray-900 mb-6">Order Progress</h3>
              <div className="relative">
                <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-100" />
                <div className="space-y-8">
                  {progress.map((step, index) => (
                    <motion.div
                      key={step.status}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="relative flex gap-4"
                    >
                      <div className={`relative z-10 flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                        step.isActive
                          ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25 ring-4 ring-primary-500/20'
                          : step.isCompleted
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-100 text-gray-400'
                      }`}>
                        {step.isCompleted ? <CheckCircle className="w-5 h-5" /> : step.icon}
                      </div>
                      <div className="flex-1 pt-1">
                        <div className="flex items-center gap-2">
                          <h4 className={`font-semibold ${step.isActive ? 'text-gray-900' : step.isCompleted ? 'text-green-700' : 'text-gray-600'}`}>
                            {step.label}
                          </h4>
                          {step.isCurrent && (
                            <Badge variant="primary" className="text-xs animate-pulse">Current</Badge>
                          )}
                          {step.isCompleted && (
                            <Badge variant="success" className="text-xs">Completed</Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 mt-1">{step.description}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Map Section (Placeholder) */}
            {isOutForDelivery && order.delivery && (
              <Card className="p-0 overflow-hidden">
                <div className="aspect-video bg-gray-100 relative overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary-100 to-secondary-100">
                    <Navigation className="w-16 h-16 text-primary-300" />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent text-white">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">Delivery Partner Location</p>
                        <p className="text-sm text-white/70">Live tracking available</p>
                      </div>
                      <Badge variant="primary" className="animate-pulse">LIVE</Badge>
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* Delivery Partner Info */}
            {(isOutForDelivery || isDelivered) && order.delivery && (
              <Card className="p-6">
                <h3 className="font-display font-semibold text-gray-900 mb-6 flex items-center gap-2">
                  <Truck className="w-5 h-5 text-primary-500" />
                  Delivery Partner
                </h3>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold text-xl">
                    {order.delivery.deliveryPartnerName?.charAt(0) || 'D'}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{order.delivery.deliveryPartnerName || 'Partner assigned'}</h4>
                    <p className="text-sm text-gray-500">Your delivery partner</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Phone className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <MessageSquare className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                {order.delivery.deliveryPartnerPhone && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-xl">
                    <p className="text-sm text-gray-500">Contact: <span className="font-medium text-gray-900">{order.delivery.deliveryPartnerPhone}</span></p>
                  </div>
                )}
              </Card>
            )}

            {/* Order Items */}
            <Card className="p-6">
              <h3 className="font-display font-semibold text-gray-900 mb-6">Order Items</h3>
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-12 h-12 rounded-xl bg-gray-100 flex-shrink-0 overflow-hidden">
                      {item.menuItemImageUrl ? (
                        <img src={item.menuItemImageUrl} alt={item.menuItemName} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <Utensils className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900">{item.menuItemName}</h4>
                      <p className="text-sm text-gray-500">{item.quantity} × {formatCurrency(item.price)}</p>
                    </div>
                    <span className="font-semibold text-gray-900">{formatCurrency(item.totalPrice)}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Restaurant Info */}
            <Card className="p-6">
              <h3 className="font-display font-semibold text-gray-900 mb-4">Restaurant</h3>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold">
                  {order.restaurantName.charAt(0)}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{order.restaurantName}</h4>
                  <p className="text-sm text-gray-500">{order.items.length} items • {formatCurrency(order.totalAmount)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Clock className="w-4 h-4" />
                <span>30-40 min estimated</span>
              </div>
            </Card>

            {/* Delivery Address */}
            <Card className="p-6">
              <h3 className="font-display font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary-500" />
                Delivering To
              </h3>
              <address className="not-italic text-gray-600 space-y-1">
                <p className="font-medium text-gray-900">{order.deliveryAddress.contactName}</p>
                <p>{order.deliveryAddress.contactPhone}</p>
                <p>{order.deliveryAddress.addressLine1}</p>
                {order.deliveryAddress.addressLine2 && <p>{order.deliveryAddress.addressLine2}</p>}
                <p>{order.deliveryAddress.city}, {order.deliveryAddress.state} {order.deliveryAddress.postalCode}</p>
              </address>
            </Card>

            {/* Order Summary */}
            <Card className="p-6">
              <h3 className="font-display font-semibold text-gray-900 mb-4">Order Summary</h3>
              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium text-gray-900">{formatCurrency(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Delivery Fee</span>
                  <span className="font-medium text-gray-900">{formatCurrency(order.deliveryFee)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax</span>
                  <span className="font-medium text-gray-900">{formatCurrency(order.taxAmount)}</span>
                </div>
              </div>
              <div className="border-t border-gray-100 pt-3 flex justify-between text-lg">
                <span className="font-semibold text-gray-900">Total</span>
                <span className="font-display font-bold text-primary-500">{formatCurrency(order.totalAmount)}</span>
              </div>
            </Card>

            {/* Actions */}
            <Card className="p-6">
              <Link to={`/orders/${order.id}`} className="block">
                <Button className="w-full" size="lg">
                  <Package className="w-4 h-4 mr-2" />
                  View Order Details
                </Button>
              </Link>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" className="flex items-center justify-center gap-2">
                  <Phone className="w-4 h-4" />
                  Call
                </Button>
                <Button variant="outline" size="sm" className="flex items-center justify-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Chat
                </Button>
              </div>
            </Card>

            {/* Help */}
            <Card className="p-6 bg-primary-50 border-primary-100">
              <h3 className="font-display font-semibold text-gray-900 mb-2">Need Help?</h3>
              <p className="text-sm text-gray-600 mb-4">Our support team is available 24/7</p>
              <Button variant="outline" className="w-full" size="sm">
                <Phone className="w-4 h-4 mr-2" />
                Call Support
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}