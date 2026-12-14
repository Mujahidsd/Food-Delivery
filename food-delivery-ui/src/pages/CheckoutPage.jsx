import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check, CreditCard, Smartphone, Wallet, Truck, MapPin, User, Phone, Mail, Clock, Shield, Star, Gift, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
// import { CartItem, DeliveryAddress, PaymentMethod, CreateOrderRequest } from '../types';
import { Button, Card, Badge, Input, Textarea, Label, Modal } from '../components/ui';
import { useCartStore, useUserStore } from '../store';
import { formatCurrency } from '../utils/helpers';
import toast from 'react-hot-toast';

const paymentMethods = [
  { value: 'UPI', label: 'UPI', icon: <Smartphone className="w-5 h-5" />, description: 'Pay with Google Pay, PhonePe, Paytm' },
  { value: 'CREDIT_CARD', label: 'Credit Card', icon: <CreditCard className="w-5 h-5" />, description: 'Visa, Mastercard, RuPay, Amex' },
  { value: 'DEBIT_CARD', label: 'Debit Card', icon: <CreditCard className="w-5 h-5" />, description: 'All major debit cards accepted' },
  { value: 'WALLET', label: 'Wallet', icon: <Wallet className="w-5 h-5" />, description: 'Pay with your app wallet balance' },
  { value: 'NET_BANKING', label: 'Net Banking', icon: <CreditCard className="w-5 h-5" />, description: '50+ banks supported' },
  { value: 'CASH_ON_DELIVERY', label: 'Cash on Delivery', icon: <Truck className="w-5 h-5" />, description: 'Pay when you receive your order' },
];

export function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, cartItems, restaurant, getSubtotal, clearCart, isCartLoading } = useCartStore();
  const { deliveryAddresses, userId, userName, addAddress } = useUserStore();
  const subtotal = getSubtotal();
  const deliveryFee = Number(cart?.deliveryFee || 0);
  const tax = Number(cart?.taxAmount || 0);
  const total = Number(cart?.totalAmount ?? subtotal + deliveryFee + tax);

  const [selectedAddressIndex, setSelectedAddressIndex] = useState(0);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('UPI');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const orderPlacedRef = useRef(false);

  // Form state for new address
  const [newAddress, setNewAddress] = useState({
    addressLine1: '',
    addressLine2: '',
    city: 'Bangalore',
    state: 'Karnataka',
    postalCode: '',
    country: 'India',
    contactName: userName,
    contactPhone: '',
  });

  useEffect(() => {
    if (!isCartLoading && cartItems.length === 0 && !orderPlacedRef.current) {
      navigate('/cart');
    }
  }, [cartItems.length, isCartLoading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!deliveryAddresses[selectedAddressIndex]) {
      toast.error('Please select a delivery address');
      return;
    }

    setIsLoading(true);
    try {
      const request = {
        deliveryAddress: deliveryAddresses[selectedAddressIndex],
        specialInstructions: specialInstructions || undefined,
        paymentMethod: selectedPaymentMethod,
      };

      const order = await api.createOrder(request);
      orderPlacedRef.current = true;
      setOrderNumber(order.orderNumber);
      await clearCart({ sync: false });
      setShowSuccessModal(true);
      toast.success('Order placed successfully!');
    } catch (error) {
      toast.error('Failed to place order. Please try again.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddAddress = () => {
    if (!newAddress.addressLine1 || !newAddress.postalCode || !newAddress.contactPhone) {
      toast.error('Please fill in all required fields');
      return;
    }
    addAddress(newAddress);
    setSelectedAddressIndex(deliveryAddresses.length);
    toast.success('Address added successfully');
    setShowAddressModal(false);
    // Reset form
    setNewAddress({
      addressLine1: '',
      addressLine2: '',
      city: 'Bangalore',
      state: 'Karnataka',
      postalCode: '',
      country: 'India',
      contactName: userName,
      contactPhone: '',
    });
  };

  if (isCartLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p role="status" className="text-gray-600">Loading your cart...</p>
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
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Cart
          </button>
          <div>
            <h1 className="heading-2 text-gray-900">Checkout</h1>
            <p className="text-gray-600 mt-1">Review your order and complete the purchase</p>
          </div>
        </motion.div>

        {/* Progress Steps */}
        <div className="hidden md:flex items-center justify-center mb-8">
          {[
            { label: 'Cart', completed: true },
            { label: 'Delivery', completed: true, current: true },
            { label: 'Payment', completed: false },
            { label: 'Confirm', completed: false },
          ].map((step, index) => (
            <div key={index} className="flex items-center">
              <div className="flex items-center gap-2">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                  step.completed ? 'bg-primary-500 text-white' : step.current ? 'bg-primary-100 text-primary-500' : 'bg-gray-100 text-gray-400'
                }`}>
                  {step.completed ? <Check className="w-5 h-5" /> : index + 1}
                </div>
                <span className={`font-medium ${step.current ? 'text-primary-500' : 'text-gray-600'}`}>{step.label}</span>
              </div>
              {index < 3 && (
                <div className={`w-20 h-0.5 mx-4 ${step.completed ? 'bg-primary-500' : 'bg-gray-100'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Order Details & Forms */}
          <div className="lg:col-span-2 space-y-6">
            {/* Delivery Address */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <MapPin className="w-10 h-10 rounded-xl bg-primary-100 text-primary-500 flex items-center justify-center" />
                    <div>
                      <h3 className="font-display font-semibold text-gray-900">Delivery Address</h3>
                      <p className="text-sm text-gray-500">Where should we deliver your order?</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setShowAddressModal(true)}>
                    + Add New
                  </Button>
                </div>

                <div className="space-y-3">
                  {deliveryAddresses.map((address, index) => (
                    <label
                      key={index}
                      className={`relative cursor-pointer p-4 rounded-xl border-2 transition-all ${
                        selectedAddressIndex === index
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-100 hover:border-gray-200'
                      }`}
                    >
                      <input
                        type="radio"
                        name="address"
                        checked={selectedAddressIndex === index}
                        onChange={() => setSelectedAddressIndex(index)}
                        className="sr-only"
                      />
                      <div className="flex items-start gap-4">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 flex-shrink-0 ${
                          selectedAddressIndex === index
                            ? 'border-primary-500 text-primary-500 bg-primary-500'
                            : 'border-gray-300'
                        }`}>
                          {selectedAddressIndex === index && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900">{address.contactName}</p>
                          <p className="text-sm text-gray-600">{address.contactPhone}</p>
                          <p className="text-sm text-gray-500 mt-1">
                            {address.addressLine1}
                            {address.addressLine2 && `, ${address.addressLine2}`}
                            <br />
                            {address.city}, {address.state} {address.postalCode}
                          </p>
                        </div>
                        {index === 0 && (
                          <Badge variant="primary" className="self-start">Default</Badge>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              </Card>
            </motion.section>

            {/* Payment Method */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="p-6">
                <div className="flex items-center gap-3 mb-6">
                  <CreditCard className="w-10 h-10 rounded-xl bg-primary-100 text-primary-500 flex items-center justify-center" />
                  <div>
                    <h3 className="font-display font-semibold text-gray-900">Payment Method</h3>
                    <p className="text-sm text-gray-500">Choose how you'd like to pay</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {paymentMethods.map((method) => (
                    <label
                      key={method.value}
                      className={`relative cursor-pointer p-4 rounded-xl border-2 transition-all flex flex-col items-center text-center gap-3 ${
                        selectedPaymentMethod === method.value
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-100 hover:border-gray-200'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={method.value}
                        checked={selectedPaymentMethod === method.value}
                        onChange={() => setSelectedPaymentMethod(method.value)}
                        className="sr-only"
                      />
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        selectedPaymentMethod === method.value
                          ? 'bg-primary-500 text-white'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {method.icon}
                      </div>
                      <span className="font-medium text-sm text-gray-900">{method.label}</span>
                      <p className="text-xs text-gray-500">{method.description}</p>
                      {selectedPaymentMethod === method.value && (
                        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary-500 text-white flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </div>
                      )}
                    </label>
                  ))}
                </div>
              </Card>
            </motion.section>

            {/* Special Instructions */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Gift className="w-10 h-10 rounded-xl bg-primary-100 text-primary-500 flex items-center justify-center" />
                  <div>
                    <h3 className="font-display font-semibold text-gray-900">Special Instructions</h3>
                    <p className="text-sm text-gray-500">Any notes for the restaurant or delivery partner?</p>
                  </div>
                </div>
                <div className="relative">
                  <Textarea
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="e.g., No onions, extra spicy, call when arrived, leave at door..."
                    rows={3}
                    className="min-h-[100px]"
                  />
                </div>
              </Card>
            </motion.section>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <motion.aside
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="sticky top-24"
            >
              <Card className="p-6">
                <h3 className="font-display font-semibold text-gray-900 mb-6">Order Summary</h3>

                {/* Restaurant Info */}
                {restaurant && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl mb-6">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold">
                      {restaurant.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{restaurant.name}</p>
                      <p className="text-sm text-gray-500">{cartItems.length} items</p>
                    </div>
                  </div>
                )}

                {/* Items */}
                <div className="space-y-3 mb-6 max-h-60 overflow-y-auto">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden">
                        {item.menuItem.imageUrl ? (
                          <img src={item.menuItem.imageUrl} alt={item.menuItem.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <Gift className="w-5 h-5" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{item.menuItem.name}</p>
                        <p className="text-sm text-gray-500">{item.quantity} × {formatCurrency(item.price)}</p>
                      </div>
                      <span className="font-semibold text-gray-900">{formatCurrency(item.totalPrice)}</span>
                    </div>
                  ))}
                </div>

                {/* Price Breakdown */}
                <div className="border-t border-gray-100 pt-4 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium text-gray-900">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 flex items-center gap-2">
                      Delivery Fee
                      {deliveryFee === 0 && <Badge variant="success" className="text-xs">FREE</Badge>}
                    </span>
                    <span className="font-medium text-gray-900">{formatCurrency(deliveryFee)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tax (5%)</span>
                    <span className="font-medium text-gray-900">{formatCurrency(tax)}</span>
                  </div>
                  <div className="border-t border-gray-100 pt-3 flex justify-between text-lg">
                    <span className="font-semibold text-gray-900">Total</span>
                    <span className="font-display font-bold text-primary-500">{formatCurrency(total)}</span>
                  </div>
                </div>

                {/* Place Order Button */}
                <Button
                  className="w-full py-4 text-lg mt-6"
                  size="lg"
                  onClick={handleSubmit}
                  disabled={isLoading}
                >
                  {isLoading ? 'Placing Order...' : `Place Order • ${formatCurrency(total)}`}
                </Button>

                <div className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-500">
                  <Shield className="w-4 h-4" />
                  <span>Secure payment</span>
                </div>
              </Card>
            </motion.aside>
          </div>
        </div>
      </div>

      {/* Add Address Modal */}
      <Modal
        isOpen={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        title="Add New Address"
        size="lg"
      >
        <form onSubmit={(e) => { e.preventDefault(); handleAddAddress(); }} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Full Name *"
              value={newAddress.contactName}
              onChange={(e) => setNewAddress({ ...newAddress, contactName: e.target.value })}
              placeholder="John Doe"
              required
            />
            <Input
              label="Phone Number *"
              type="tel"
              value={newAddress.contactPhone}
              onChange={(e) => setNewAddress({ ...newAddress, contactPhone: e.target.value })}
              placeholder="9876543210"
              required
            />
          </div>
          <Input
            label="Address Line 1 *"
            value={newAddress.addressLine1}
            onChange={(e) => setNewAddress({ ...newAddress, addressLine1: e.target.value })}
            placeholder="House/Flat No, Building, Street"
            required
          />
          <Input
            label="Address Line 2"
            value={newAddress.addressLine2}
            onChange={(e) => setNewAddress({ ...newAddress, addressLine2: e.target.value })}
            placeholder="Landmark, Area, Sector (Optional)"
          />
          <div className="grid grid-cols-3 gap-4">
            <Input
              label="City"
              value={newAddress.city}
              onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
            />
            <Input
              label="State"
              value={newAddress.state}
              onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
            />
            <Input
              label="Pincode *"
              value={newAddress.postalCode}
              onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
              placeholder="560001"
              required
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" type="button" onClick={() => setShowAddressModal(false)}>Cancel</Button>
            <Button type="submit">Save Address</Button>
          </div>
        </form>
      </Modal>

      {/* Success Modal */}
      <Modal
        isOpen={showSuccessModal}
        onClose={() => {
          setShowSuccessModal(false);
          navigate('/orders');
        }}
        title="Order Placed Successfully!"
        size="md"
      >
        <div className="text-center py-4">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <Check className="w-10 h-10 text-green-500" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Your order has been confirmed</h3>
          <p className="text-gray-600 mb-4">Order number: <span className="font-mono font-semibold text-primary-500">{orderNumber}</span></p>
          <p className="text-gray-500 text-sm">We'll notify you when the restaurant confirms your order.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => { setShowSuccessModal(false); navigate('/orders'); }}>
            View Orders
          </Button>
          <Button className="flex-1" onClick={() => { setShowSuccessModal(false); navigate('/'); }}>
            Continue Shopping
          </Button>
        </div>
      </Modal>
    </div>
  );
}