import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Trash2, Plus, Minus, Heart, Gift, Truck, Shield, Star } from 'lucide-react';
import { Button, Card, Badge } from '../components/ui';
import { useCartStore } from '../store';
import { formatCurrency, calculateDeliveryFee, calculateTax } from '../utils/helpers';
import toast from 'react-hot-toast';

export function CartPage() {
  const { cartItems, restaurant, getSubtotal, clearCart, updateQuantity, removeItem, closeCart } = useCartStore();
  const subtotal = getSubtotal();
  const deliveryFee = calculateDeliveryFee(subtotal);
  const tax = calculateTax(subtotal);
  const total = subtotal + deliveryFee + tax;
  const freeDeliveryRemaining = Math.max(0, 299 - subtotal);

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-20">
        <div className="text-center p-8 max-w-md">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-6"
          >
            <Truck className="w-10 h-10 text-gray-400" />
          </motion.div>
          <h2 className="text-2xl font-display font-bold text-gray-900 mb-3">Your Cart is Empty</h2>
          <p className="text-gray-600 mb-8">Looks like you haven't added anything yet. Let's fix that!</p>
          <Link to="/restaurants">
            <Button size="lg" className="w-full sm:w-auto">
              Browse Restaurants
            </Button>
          </Link>
        </div>
      </div>
    );
  }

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
            to="/restaurants"
            className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Restaurants
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="heading-2 text-gray-900">Your Cart</h1>
              <p className="text-gray-600 mt-1">{cartItems.length} item{cartItems.length !== 1 ? 's' : ''} in your cart</p>
            </div>
            {cartItems.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => {
                if (window.confirm('Are you sure you want to clear your cart?')) {
                  clearCart();
                  toast.success('Cart cleared');
                }
              }}>
                <Trash2 className="w-4 h-4" />
                Clear Cart
              </Button>
            )}
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              {restaurant && (
                <Card className="p-4 bg-primary-50 border-primary-100">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold text-lg">
                      {restaurant.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{restaurant.name}</h3>
                      <p className="text-sm text-gray-500">{restaurant.cuisineType}</p>
                    </div>
                    <span className="ml-auto badge badge-success flex items-center gap-1">
                      <Heart className="w-3 h-3" />
                      {restaurant.isActive ? 'Open' : 'Closed'}
                    </span>
                  </div>
                </Card>
              )}

              <AnimatePresence mode="popLayout">
                {cartItems.map((item) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="card p-4 flex gap-4"
                  >
                    <div className="relative w-24 h-24 rounded-xl bg-gray-100 flex-shrink-0 overflow-hidden">
                      {item.menuItem.imageUrl ? (
                        <img src={item.menuItem.imageUrl} alt={item.menuItem.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <Gift className="w-8 h-8" />
                        </div>
                      )}
                      {item.menuItem.isVegetarian && (
                        <span className="absolute top-2 left-2 badge badge-success">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1" />
                          Veg
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-900 truncate">{item.menuItem.name}</h4>
                          <p className="text-sm text-gray-500 mt-1">{formatCurrency(item.price)} each</p>
                          {item.menuItem.discountPercentage && item.menuItem.discountPercentage > 0 && (
                            <Badge variant="danger" className="mt-2 inline-block text-xs">
                              {item.menuItem.discountPercentage}% OFF
                            </Badge>
                          )}
                        </div>
                        <button
                          onClick={() => removeItem(item.menuItemId)}
                          className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors flex-shrink-0"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-1.5">
                          <button
                            onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-600 hover:bg-gray-200 disabled:opacity-50 transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="font-semibold text-gray-900 w-10 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-600 hover:bg-gray-200 transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <span className="font-bold text-gray-900 text-lg">{formatCurrency(item.totalPrice)}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Promo Code */}
              <Card className="p-4">
                <div className="flex items-center gap-4">
                  <Gift className="w-10 h-10 rounded-xl bg-yellow-100 text-yellow-600 flex items-center justify-center flex-shrink-0" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">Apply Promo Code</h4>
                    <p className="text-sm text-gray-500">Have a coupon? Enter it here</p>
                  </div>
                  <Button variant="outline" size="sm">Apply</Button>
                </div>
              </Card>
            </motion.div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="sticky top-24"
            >
              <Card className="p-6">
                <h3 className="font-display font-semibold text-gray-900 mb-6">Order Summary</h3>
                
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal ({cartItems.length} items)</span>
                    <span className="font-medium text-gray-900">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 flex items-center gap-2">
                      Delivery Fee
                      {deliveryFee > 0 && (
                        <Badge variant="info" className="text-xs">+₹{deliveryFee}</Badge>
                      )}
                      {deliveryFee === 0 && (
                        <Badge variant="success" className="text-xs">FREE</Badge>
                      )}
                    </span>
                    <span className="font-medium text-gray-900">{formatCurrency(deliveryFee)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tax (5%)</span>
                    <span className="font-medium text-gray-900">{formatCurrency(tax)}</span>
                  </div>
                  
                  {freeDeliveryRemaining > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="text-sm text-primary-500 bg-primary-50 rounded-xl p-3"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Gift className="w-4 h-4" />
                        <span className="font-medium">Add {formatCurrency(freeDeliveryRemaining)} more for FREE delivery!</span>
                      </div>
                      <div className="w-full bg-primary-100 rounded-full h-2">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${((subtotal / 299) * 100)}%` }}
                          className="bg-primary-500 h-2 rounded-full transition-all duration-500"
                        />
                      </div>
                    </motion.div>
                  )}

                  <div className="border-t border-gray-100 pt-3 flex justify-between text-lg">
                    <span className="font-semibold text-gray-900">Total</span>
                    <span className="font-display font-bold text-primary-500">{formatCurrency(total)}</span>
                  </div>
                </div>

                <Link to="/checkout" className="block">
                  <Button className="w-full py-4 text-lg" size="lg">
                    Proceed to Checkout
                  </Button>
                </Link>

                <div className="mt-6 pt-6 border-t border-gray-100 space-y-3">
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Shield className="w-5 h-5 text-primary-500 flex-shrink-0" />
                    <span>Secure payment</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Truck className="w-5 h-5 text-primary-500 flex-shrink-0" />
                    <span>Delivery in 30-40 min</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Star className="w-5 h-5 text-primary-500 flex-shrink-0" />
                    <span>Easy returns & refunds</span>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}