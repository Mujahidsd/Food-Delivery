import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, CheckCircle, Package, Truck, Utensils, MapPin, Phone, User, Star, X, CreditCard, Tag, Shield } from 'lucide-react';
import { api } from '../services/api';
// import { Order, OrderStatus, Delivery, Payment } from '../types';
import { Card, Badge, Button, Modal, Label, Skeleton } from '../components/ui';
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

const statusIcons = {
  PENDING: <Clock className="w-5 h-5" />,
  CONFIRMED: <CheckCircle className="w-5 h-5" />,
  PREPARING: <Utensils className="w-5 h-5" />,
  READY_FOR_PICKUP: <Package className="w-5 h-5" />,
  OUT_FOR_DELIVERY: <Truck className="w-5 h-5" />,
  DELIVERED: <CheckCircle className="w-5 h-5 fill-current text-green-500" />,
  CANCELLED: <X className="w-5 h-5" />,
};

const statusDescriptions = {
  PENDING: 'We\'ve received your order and are waiting for restaurant confirmation',
  CONFIRMED: 'Restaurant has confirmed your order and will start preparing soon',
  PREPARING: 'Your food is being freshly prepared in the kitchen',
  READY_FOR_PICKUP: 'Order is ready and waiting for delivery partner pickup',
  OUT_FOR_DELIVERY: 'Delivery partner is on the way with your order',
  DELIVERED: 'Your order has been delivered. Enjoy your meal!',
  CANCELLED: 'This order has been cancelled',
};

export function OrderDetailPage() {
  const { id } = useParams();
  const orderId = parseInt(id || '0', 10);
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await api.getOrder(orderId);
        setOrder(data);
      } catch (err) {
        setError('Failed to load order details. Please try again.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  const handleCancel = async () => {
    if (!cancelReason.trim()) {
      toast.error('Please provide a reason for cancellation');
      return;
    }
    try {
      const updatedOrder = await api.cancelOrder(orderId, cancelReason);
      setOrder(updatedOrder);
      setShowCancelModal(false);
      toast.success('Order cancelled successfully');
    } catch (err) {
      toast.error('Failed to cancel order');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container-custom py-8">
          <Skeleton variant="rectangular" height="200" className="rounded-2xl mb-8" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton variant="rectangular" height="400" className="rounded-2xl" />
              <Skeleton variant="rectangular" height="300" className="rounded-2xl" />
            </div>
            <div className="space-y-6">
              <Skeleton variant="rectangular" height="300" className="rounded-2xl" />
              <Skeleton variant="rectangular" height="200" className="rounded-2xl" />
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
          <X className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Not Found</h2>
          <p className="text-gray-600 mb-6">{error || 'The order you\'re looking for doesn\'t exist.'}</p>
          <Link to="/orders"><Button>Back to Orders</Button></Link>
        </div>
      </div>
    );
  }

  const progress = Object.entries(statusOrder).map(([key, index]) => {
    const isCancelled = order.status === 'CANCELLED';
    const isActive = isCancelled ? key === 'CANCELLED' : index <= statusOrder[order.status];
    return {
      status: key,
      label: statusLabels[key],
      icon: statusIcons[key],
      description: statusDescriptions[key],
      isActive,
      isCurrent: key === order.status,
      isCompleted: !isCancelled && index < statusOrder[order.status],
    };
  });

  const isActive = !['DELIVERED', 'CANCELLED'].includes(order.status);
  const canCancel = ['PENDING', 'CONFIRMED'].includes(order.status);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container-custom py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Link
            to="/orders"
            className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Orders
          </Link>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="heading-2 text-gray-900">Order #{order.orderNumber}</h1>
              <p className="text-gray-600 mt-1">{order.restaurantName} • {formatDateTime(order.createdAt)}</p>
            </div>
            <Badge className={getOrderStatusColor(order.status)}>{statusLabels[order.status]}</Badge>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Status Timeline */}
            <Card className="p-6">
              <h3 className="font-display font-semibold text-gray-900 mb-6">Order Status</h3>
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
                          ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                          : 'bg-gray-100 text-gray-400'
                      }`}>
                        {step.isCompleted ? <CheckCircle className="w-5 h-5" /> : step.icon}
                      </div>
                      <div className="flex-1 pt-1">
                        <div className="flex items-center gap-2">
                          <h4 className={`font-semibold ${step.isActive ? 'text-gray-900' : 'text-gray-600'}`}>
                            {step.label}
                          </h4>
                          {step.isCurrent && (
                            <Badge variant="primary" className="text-xs">Current</Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 mt-1">{step.description}</p>
                        {order.status === step.status && order.updatedAt && (
                          <p className="text-xs text-primary-500 mt-1 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Updated: {formatDateTime(order.updatedAt)}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Order Items */}
            <Card className="p-6">
              <h3 className="font-display font-semibold text-gray-900 mb-6">Order Items</h3>
              <div className="space-y-4">
                {order.items.map((item) => (
                  <div key={item.id} className="flex gap-4 p-4 bg-gray-50 rounded-xl">
                    <div className="w-16 h-16 rounded-xl bg-gray-100 flex-shrink-0 overflow-hidden">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <Utensils className="w-6 h-6" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-gray-900">{item.name}</h4>
                      <p className="text-sm text-gray-500">{item.quantity} × {formatCurrency(item.unitPrice)}</p>
                    </div>
                    <span className="font-bold text-gray-900">{formatCurrency(item.totalPrice)}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Delivery Address */}
            <Card className="p-6">
              <h3 className="font-display font-semibold text-gray-900 mb-6 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary-500" />
                Delivery Address
              </h3>
              <address className="not-italic text-gray-600 space-y-1">
                <p className="font-medium text-gray-900">{order.deliveryAddress.contactName}</p>
                <p>{order.deliveryAddress.contactPhone}</p>
                <p>{order.deliveryAddress.addressLine1}</p>
                {order.deliveryAddress.addressLine2 && <p>{order.deliveryAddress.addressLine2}</p>}
                <p>{order.deliveryAddress.city}, {order.deliveryAddress.state} {order.deliveryAddress.postalCode}</p>
              </address>
              {order.specialInstructions && (
                <div className="mt-4 p-4 bg-primary-50 rounded-xl border border-primary-100">
                  <p className="text-sm text-primary-700 flex items-center gap-2">
                    <Tag className="w-4 h-4" />
                    <span className="font-medium">Special Instructions:</span> {order.specialInstructions}
                  </p>
                </div>
              )}
            </Card>

            {/* Delivery Info */}
            {order.delivery && (
              <Card className="p-6">
                <h3 className="font-display font-semibold text-gray-900 mb-6 flex items-center gap-2">
                  <Truck className="w-5 h-5 text-primary-500" />
                  Delivery Details
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Delivery Partner</p>
                    <p className="font-medium text-gray-900">{order.delivery.deliveryPartnerName || 'Not assigned yet'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Delivery status</p>
                    <p className="font-medium text-gray-900">{order.delivery.status || 'Not available'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <Badge className={getOrderStatusColor(order.delivery.status)}>{order.delivery.status}</Badge>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Estimated Delivery</p>
                    <p className="font-medium text-gray-900">
                      {order.delivery.estimatedDurationMinutes
                        ? `${order.delivery.estimatedDurationMinutes} minutes`
                        : 'Calculating...'}
                    </p>
                  </div>
                </div>
              </Card>
            )}

            {/* Payment Info */}
            {order.payment && (
              <Card className="p-6">
                <h3 className="font-display font-semibold text-gray-900 mb-6 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-primary-500" />
                  Payment Details
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Method</p>
                    <p className="font-medium text-gray-900 capitalize">{order.payment.paymentMethod.replace(/_/g, ' ').toLowerCase()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <Badge variant={['FAILED', 'CANCELLED'].includes(order.payment.status) ? 'danger' : ['COMPLETED', 'REFUNDED'].includes(order.payment.status) ? 'success' : 'warning'}>
                      {order.payment.status}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Transaction ID</p>
                    <p className="font-medium text-gray-900 font-mono text-sm">{order.payment.transactionId || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">{order.payment.status === 'COMPLETED' ? 'Amount Paid' : 'Amount'}</p>
                    <p className="font-bold text-gray-900">{formatCurrency(order.payment.amount)}</p>
                  </div>
                  {Number(order.payment.refundedAmount || 0) > 0 && (
                    <div>
                      <p className="text-sm text-gray-500">Refunded</p>
                      <p className="font-medium text-gray-900">{formatCurrency(order.payment.refundedAmount)}</p>
                    </div>
                  )}
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Order Summary */}
            <Card className="p-6 sticky top-24">
              <h3 className="font-display font-semibold text-gray-900 mb-6">Order Summary</h3>
              
              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal ({order.items.length} items)</span>
                  <span className="font-medium text-gray-900">{formatCurrency(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 flex items-center gap-2">
                    Delivery Fee
                    {order.deliveryFee === 0 && <Badge variant="success" className="text-xs">FREE</Badge>}
                  </span>
                  <span className="font-medium text-gray-900">{formatCurrency(order.deliveryFee)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax (5%)</span>
                  <span className="font-medium text-gray-900">{formatCurrency(order.taxAmount)}</span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Discount</span>
                    <span>-{formatCurrency(order.discountAmount)}</span>
                  </div>
                )}
              </div>

              <div className="border-t border-gray-100 pt-3 flex justify-between text-lg">
                <span className="font-semibold text-gray-900">{order.payment?.status === 'COMPLETED' ? 'Total Paid' : 'Order Total'}</span>
                <span className="font-display font-bold text-primary-500">{formatCurrency(order.totalAmount)}</span>
              </div>

              {canCancel && (
                <Button
                  variant="outline"
                  className="w-full mt-4 text-red-500 border-red-200 hover:bg-red-50"
                  onClick={() => setShowCancelModal(true)}
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel Order
                </Button>
              )}

              <div className="mt-6 pt-6 border-t border-gray-100 space-y-3">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Shield className="w-5 h-5 text-primary-500" />
                  <span>Secure order</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Phone className="w-5 h-5 text-primary-500" />
                  <span>Support: 1800-123-456</span>
                </div>
              </div>
            </Card>

            {/* Help Section */}
            <Card className="p-6 bg-primary-50 border-primary-100">
              <h3 className="font-display font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary-500" />
                Need Help?
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Having issues with your order? Our support team is here to help.
              </p>
              <a
                href="tel:+911800123456"
                className="inline-flex h-9 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-800 shadow-sm transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
              >
                <Phone className="w-4 h-4" />
                Call Support
              </a>
            </Card>
          </div>
        </div>
      </div>

      {/* Cancel Modal */}
      <Modal
        isOpen={showCancelModal}
        onClose={() => { setShowCancelModal(false); setCancelReason(''); }}
        title="Cancel Order"
        description="Are you sure you want to cancel this order? This action cannot be undone."
        size="md"
      >
        <div className="space-y-4">
          <div>
            <Label>Reason for cancellation *</Label>
            <select
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="input"
            >
              <option value="">Select a reason</option>
              <option value="Changed my mind">Changed my mind</option>
              <option value="Ordered by mistake">Ordered by mistake</option>
              <option value="Found better deal elsewhere">Found better deal elsewhere</option>
              <option value="Delivery taking too long">Delivery taking too long</option>
              <option value="Restaurant issues">Restaurant issues</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => { setShowCancelModal(false); setCancelReason(''); }}>
              Keep Order
            </Button>
            <Button variant="danger" className="flex-1" onClick={handleCancel}>
              <X className="w-4 h-4 mr-2" />
              Cancel Order
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}