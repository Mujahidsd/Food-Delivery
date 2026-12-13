import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Star, Clock, Truck, MapPin, Heart, Share2, Minus, Plus, CheckCircle, X, Tag } from 'lucide-react';
import { api } from '../services/api';
import { Restaurant, MenuItem, Category } from '../types';
import { Button, Badge, Card, Skeleton } from '../components/ui';
import { useCartStore } from '../store';
import { formatCurrency } from '../utils/helpers';
import toast from 'react-hot-toast';

export function RestaurantDetailPage() {
  const { id } = useParams<{ id: string }>();
  const restaurantId = parseInt(id || '0', 10);
  const { addItem, cartItems, restaurant: cartRestaurant, setRestaurant, openCart } = useCartStore();
  const [restaurant, setRestaurantData] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [itemQuantities, setItemQuantities] = useState<Record<number, number>>({});

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [restaurantData, menuData, categoryData] = await Promise.all([
          api.getRestaurant(restaurantId),
          api.getMenu(restaurantId),
          api.getCategories(restaurantId),
        ]);
        setRestaurantData(restaurantData);
        setMenuItems(menuData);
        setCategories(['All', ...categoryData]);
        setSelectedCategory('All');
      } catch (err) {
        setError('Failed to load restaurant. Please try again.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    if (restaurantId) {
      fetchData();
    }
  }, [restaurantId]);

  const filteredItems = selectedCategory === 'All'
    ? menuItems
    : menuItems.filter(item => item.category === selectedCategory);

  const getItemQuantity = (itemId: number) => itemQuantities[itemId] || 0;

  const handleAddToCart = (item: MenuItem) => {
    if (cartRestaurant && cartRestaurant.id !== restaurantId) {
      if (window.confirm('Adding items from a different restaurant will clear your current cart. Continue?')) {
        setRestaurant(restaurant!);
        setItemQuantities({ [item.id]: 1 });
        addItem(item, 1);
        openCart();
        toast.success(`${item.name} added to cart`);
      }
      return;
    }
    
    const quantity = getItemQuantity(item.id) + 1;
    setItemQuantities(prev => ({ ...prev, [item.id]: quantity }));
    setRestaurant(restaurant!);
    addItem(item, quantity);
    openCart();
    toast.success(`${item.name} added to cart`);
  };

  const handleQuantityChange = (item: MenuItem, change: number) => {
    const currentQty = getItemQuantity(item.id);
    const newQty = Math.max(0, currentQty + change);
    setItemQuantities(prev => ({ ...prev, [item.id]: newQty }));
    
    if (newQty > currentQty) {
      addItem(item, newQty);
    } else if (newQty < currentQty && newQty > 0) {
      addItem(item, newQty);
    } else if (newQty === 0) {
      // Remove from cart would be handled by cart store
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container-custom py-8">
          <Skeleton variant="rectangular" height="300" className="rounded-2xl mb-8" />
          <div className="flex gap-4 mb-8">
            <Skeleton variant="text" width="300" height="40" />
            <Skeleton variant="text" width="200" height="32" className="rounded-full" />
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {[1, 2, 3, 4, 5].map(i => (
              <Skeleton key={i} variant="text" width="120" height="36" className="rounded-full whitespace-nowrap" />
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <MenuItemSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-8">
          <X className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Restaurant Not Found</h2>
          <p className="text-gray-600 mb-6">{error || 'The restaurant you\'re looking for doesn\'t exist.'}</p>
          <Link to="/restaurants"><Button>Browse Restaurants</Button></Link>
        </div>
      </div>
    );
  }

  const isPureVeg = restaurant.menuItems?.every(item => item.isVegetarian) ?? false;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Image */}
      <div className="relative h-64 md:h-80 lg:h-96">
        <img
          src={restaurant.imageUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=600&fit=crop'}
          alt={restaurant.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        
        {/* Back Button */}
        <Link
          to="/restaurants"
          className="absolute top-4 left-4 z-10 p-2 rounded-xl bg-white/90 backdrop-blur text-gray-700 hover:bg-white transition-colors shadow-lg"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>

        {/* Restaurant Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6 pb-8 text-white">
          <div className="container-custom">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 flex-wrap mb-2">
                  {isPureVeg && (
                    <Badge variant="success" className="text-sm">
                      <span className="w-2 h-2 rounded-full bg-green-500 mr-1" />
                      Pure Veg
                    </Badge>
                  )}
                  {restaurant.isActive && (
                    <Badge variant="success" className="text-sm flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      Open Now
                    </Badge>
                  )}
                  <Badge variant="primary" className="text-sm flex items-center gap-1">
                    <Star className="w-3 h-3 fill-current" />
                    {restaurant.averageRating}
                  </Badge>
                </div>
                <h1 className="heading-1 text-white font-display mb-2">{restaurant.name}</h1>
                <p className="text-white/90 text-lg">{restaurant.cuisineType}</p>
              </div>
              <div className="flex items-center gap-6 text-white/90">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 fill-yellow-300" />
                  <span className="font-semibold text-xl">{restaurant.averageRating}</span>
                  <span className="text-sm">({restaurant.totalReviews.toLocaleString()})</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  <span>30-40 min</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="w-5 h-5" />
                  <span>{restaurant.deliveryFee ? `₹${restaurant.deliveryFee}` : 'Free'} delivery</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Menu Sidebar */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Restaurant Info Card */}
              <Card className="p-5">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary-500" />
                  Address
                </h3>
                <address className="text-gray-600 not-italic space-y-1">
                  <p>{restaurant.addressLine1}</p>
                  {restaurant.addressLine2 && <p>{restaurant.addressLine2}</p>}
                  <p>{restaurant.city}, {restaurant.state} {restaurant.postalCode}</p>
                </address>
                <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
                  <p className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4 text-primary-500" />
                    <span>{restaurant.openingTime} - {restaurant.closingTime}</span>
                  </p>
                  <p className="flex items-center gap-2 text-sm text-gray-600">
                    <Truck className="w-4 h-4 text-primary-500" />
                    <span>Delivery radius: {restaurant.deliveryRadiusKm} km</span>
                  </p>
                  <p className="flex items-center gap-2 text-sm text-gray-600">
                    <Tag className="w-4 h-4 text-primary-500" />
                    <span>Min order: {formatCurrency(restaurant.minimumOrderAmount || 0)}</span>
                  </p>
                </div>
              </Card>

              {/* Categories */}
              <Card className="p-2">
                <h3 className="font-semibold text-gray-900 mb-3 px-2">Categories</h3>
                <div className="space-y-1">
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                        selectedCategory === category
                          ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </Card>
            </div>
          </aside>

          {/* Menu Items */}
          <main className="lg:col-span-3">
            <div className="mb-6">
              <h2 className="heading-3 text-gray-900 mb-2">
                {selectedCategory === 'All' ? 'Menu' : selectedCategory}
              </h2>
              <p className="text-gray-600">
                {filteredItems.length} item{filteredItems.length !== 1 ? 's' : ''} available
              </p>
            </div>

            {filteredItems.length === 0 ? (
              <div className="text-center py-16">
                <Tag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No items in this category</h3>
                <p className="text-gray-600">Try selecting a different category</p>
              </div>
            ) : (
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={selectedCategory}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  {filteredItems.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                    >
                      <MenuItemCard
                        item={item}
                        quantity={getItemQuantity(item.id)}
                        onQuantityChange={handleQuantityChange}
                        onAddToCart={() => handleAddToCart(item)}
                      />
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

function MenuItemCard({
  item,
  quantity,
  onQuantityChange,
  onAddToCart,
}: {
  item: MenuItem;
  quantity: number;
  onQuantityChange: (item: MenuItem, change: number) => void;
  onAddToCart: () => void;
}) {
  const hasDiscount = item.discountPercentage && item.discountPercentage > 0;
  const originalPrice = hasDiscount && item.originalPrice ? item.originalPrice : null;

  return (
    <Card className="p-4 flex gap-4 hover:border-primary-200 transition-colors">
      <div className="relative w-24 h-24 rounded-xl bg-gray-100 flex-shrink-0 overflow-hidden">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <Tag className="w-8 h-8" />
          </div>
        )}
        {item.isVegetarian && (
          <span className="absolute top-2 left-2 badge badge-success">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1" />
            Veg
          </span>
        )}
        {!item.isAvailable && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="badge badge-danger">Unavailable</span>
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-gray-900 truncate">{item.name}</h4>
            <p className="text-sm text-gray-500 mt-1 line-clamp-2">{item.description}</p>
            <div className="flex items-center gap-3 mt-2">
              {hasDiscount && originalPrice && (
                <span className="text-sm text-gray-400 line-through">{formatCurrency(originalPrice)}</span>
              )}
              <span className="font-bold text-gray-900 text-lg">{formatCurrency(item.price)}</span>
              {hasDiscount && (
                <Badge variant="danger" className="text-xs">
                  {item.discountPercentage}% OFF
                </Badge>
              )}
              {item.isSpicy && (
                <Badge variant="warning" className="text-xs flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                  Spicy
                </Badge>
              )}
              {item.isVegan && (
                <Badge variant="info" className="text-xs">Vegan</Badge>
              )}
            </div>
          </div>

          {quantity > 0 ? (
            <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-1.5 flex-shrink-0">
              <button
                onClick={() => onQuantityChange(item, -1)}
                disabled={!item.isAvailable}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-600 hover:bg-gray-200 disabled:opacity-50 transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-semibold text-gray-900 w-8 text-center">{quantity}</span>
              <button
                onClick={() => onQuantityChange(item, 1)}
                disabled={!item.isAvailable}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-600 hover:bg-gray-200 disabled:opacity-50 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onAddToCart}
              disabled={!item.isAvailable}
              className="btn btn-primary px-4 py-2 text-sm flex-shrink-0 disabled:opacity-50"
            >
              Add
            </button>
          )}
        </div>

        {item.preparationTimeMinutes && (
          <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {item.preparationTimeMinutes} min prep time
          </p>
        )}
      </div>
    </Card>
  );
}

function MenuItemSkeleton() {
  return (
    <Card className="p-4 flex gap-4 animate-in">
      <Skeleton variant="rectangular" width="96" height="96" className="rounded-xl flex-shrink-0" />
      <div className="flex-1 space-y-3 min-w-0">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <Skeleton variant="text" width="60%" />
            <Skeleton variant="text" width="80%" />
          </div>
          <Skeleton variant="text" width="80" height="36" className="rounded-xl flex-shrink-0" />
        </div>
        <Skeleton variant="text" width="40%" />
      </div>
    </Card>
  );
}