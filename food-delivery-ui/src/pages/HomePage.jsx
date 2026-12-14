import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Clock3,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Utensils,
} from 'lucide-react';
import { Button, Card, Skeleton } from '../components/ui';
import { RestaurantCard, RestaurantCardSkeleton } from '../components/RestaurantCard';
import { api } from '../services/api';
import { useUIStore } from '../store';

export function HomePage() {
  const navigate = useNavigate();
  const { searchQuery, setSearchQuery, setSelectedCategory } = useUIStore();
  const [restaurants, setRestaurants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api.getRestaurants('Bangalore')
      .then((data) => {
        if (active) setRestaurants(Array.isArray(data) ? data : []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Could not load restaurants.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => { active = false; };
  }, []);

  const cuisines = useMemo(() => {
    const seen = new Set();
    return restaurants.flatMap((restaurant) => (restaurant.cuisineType || '')
      .split(',')
      .map((cuisine) => cuisine.trim())
      .filter((cuisine) => {
        const key = cuisine.toLowerCase();
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map((name) => ({ name, restaurant })));
  }, [restaurants]);

  const handleSearch = (event) => {
    event.preventDefault();
    setSelectedCategory(null);
    navigate('/restaurants');
  };

  const featuredRestaurant = restaurants[0];

  return (
    <div className="min-h-screen bg-[#fffdfa] text-slate-950">
      <section className="relative isolate overflow-hidden border-b border-orange-100/70 bg-[radial-gradient(ellipse_at_75%_35%,#fff0dd_0%,#fff8f1_35%,#fffdfa_72%)]">
        <div className="pointer-events-none absolute -right-36 -top-32 h-[34rem] w-[34rem] rounded-full border-[1px] border-orange-200/50" />
        <div className="pointer-events-none absolute -right-20 -top-16 h-[27rem] w-[27rem] rounded-full border-[1px] border-orange-200/50" />
        <div className="container-custom relative grid min-h-[620px] items-center gap-8 py-12 md:py-16 lg:grid-cols-[1.05fr_.95fr] lg:gap-4 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="relative z-10 max-w-2xl"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/80 px-3.5 py-2 text-sm font-medium text-orange-800 shadow-sm shadow-orange-900/5">
              <Sparkles className="h-4 w-4 text-orange-600" />
              Made for your next craving
            </div>
            <h1 className="font-display text-[clamp(3.2rem,7vw,5.6rem)] font-bold leading-[.98] tracking-[-.065em] text-slate-950">
              Good food.
              <span className="block bg-gradient-to-r from-orange-600 via-rose-500 to-orange-500 bg-clip-text text-transparent">
                Good mood.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600 sm:text-xl">
              Find the places locals love. Your next great meal is just a few taps away.
            </p>

            <form
              onSubmit={handleSearch}
              className="mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_18px_50px_-24px_rgba(80,40,15,.3)] transition focus-within:border-orange-300 focus-within:ring-4 focus-within:ring-orange-100"
            >
              <Search className="ml-3 h-5 w-5 shrink-0 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search restaurant names..."
                className="h-12 min-w-0 flex-1 border-0 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-0 sm:text-base"
                aria-label="Search restaurant names"
              />
              <Button type="submit" className="!rounded-xl !bg-slate-950 !px-5 !py-3 !shadow-none hover:!bg-orange-700">
                Find food
              </Button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-600">
              <span className="inline-flex items-center gap-2 font-medium text-slate-800">
                <MapPin className="h-4 w-4 text-orange-600" />
                Bangalore
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock3 className="h-4 w-4 text-slate-400" />
                Quick delivery
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-slate-400" />
                Secure checkout
              </span>
            </div>
          </motion.div>

          <div className="relative mx-auto w-full max-w-[610px] lg:ml-auto">
            {isLoading ? (
              <div className="grid h-[420px] grid-cols-2 gap-3 sm:h-[500px]">
                <Skeleton variant="rectangular" className="h-full rounded-[2rem]" />
                <div className="grid gap-3">
                  <Skeleton variant="rectangular" className="h-full rounded-[2rem]" />
                  <Skeleton variant="rectangular" className="h-full rounded-[2rem]" />
                </div>
              </div>
            ) : featuredRestaurant ? (
              <div className="relative grid h-[420px] grid-cols-[1.1fr_.9fr] gap-3 sm:h-[500px]">
                <Link
                  to={`/restaurants/${featuredRestaurant.id}`}
                  className="group relative overflow-hidden rounded-[2rem] bg-orange-100 shadow-2xl shadow-orange-950/15"
                >
                  <img
                    src={featuredRestaurant.imageUrl}
                    alt={featuredRestaurant.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/5 to-transparent" />
                  <div className="absolute bottom-0 p-5 text-white sm:p-7">
                    <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 text-xs font-medium backdrop-blur-md">
                      <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                      {Number(featuredRestaurant.averageRating || 0).toFixed(1)} local favorite
                    </span>
                    <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{featuredRestaurant.name}</h2>
                    <p className="mt-1 text-sm text-white/80">{featuredRestaurant.cuisineType}</p>
                  </div>
                </Link>
                <div className="grid min-h-0 gap-3">
                  {restaurants.slice(1, 3).map((restaurant, index) => (
                    <Link
                      key={restaurant.id}
                      to={`/restaurants/${restaurant.id}`}
                      className="group relative min-h-0 overflow-hidden rounded-[2rem] bg-orange-100 shadow-xl shadow-orange-950/10"
                    >
                      <img
                        src={restaurant.imageUrl}
                        alt={restaurant.name}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                      <div className="absolute bottom-0 p-4 text-white sm:p-5">
                        <span className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-white/85">
                          <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
                          {Number(restaurant.averageRating || 0).toFixed(1)}
                        </span>
                        <h3 className="font-display text-lg font-bold leading-tight sm:text-xl">{restaurant.name}</h3>
                        <p className="mt-1 line-clamp-1 text-xs text-white/75">{restaurant.cuisineType}</p>
                      </div>
                      {index === 0 && (
                        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-orange-800 backdrop-blur">
                          Local pick
                        </span>
                      )}
                    </Link>
                  ))}
                  {restaurants.length === 1 && (
                    <div className="flex items-center justify-center rounded-[2rem] border border-dashed border-orange-200 bg-white/70 p-6 text-center text-sm text-slate-500">
                      More neighborhood favorites are on the way.
                    </div>
                  )}
                </div>
                <div className="absolute -bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-white/80 bg-white/95 px-4 py-3 shadow-xl shadow-slate-900/10 backdrop-blur sm:left-auto sm:right-6 sm:translate-x-0">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <Check className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-900">Fresh from the kitchen</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">Order from trusted local spots</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-[420px] items-center justify-center rounded-[2rem] border border-orange-100 bg-white/70 p-8 text-center shadow-inner">
                {error ? (
                  <div>
                    <p className="font-semibold text-slate-900">Restaurants aren’t available right now</p>
                    <p className="mt-2 text-sm text-slate-600">{error}</p>
                    <Button className="mt-5" onClick={() => window.location.reload()}>Try again</Button>
                  </div>
                ) : (
                  <p className="text-slate-600">No restaurants are currently listed in Bangalore.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="container-custom py-12 sm:py-16">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-orange-700">A little inspiration</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">What are you craving?</h2>
            <p className="mt-2 text-sm text-slate-600">Explore cuisines available from restaurants in your city.</p>
          </div>
          <Link to="/restaurants" className="hidden items-center gap-2 text-sm font-semibold text-orange-700 transition hover:text-orange-900 sm:inline-flex">
            Browse all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {[1, 2, 3, 4, 5].map((item) => <Skeleton key={item} variant="rectangular" className="h-36 rounded-2xl" />)}
          </div>
        ) : cuisines.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {cuisines.slice(0, 10).map(({ name, restaurant }, index) => (
              <button
                key={`${name}-${restaurant.id}`}
                type="button"
                onClick={() => {
                  setSelectedCategory(name);
                  navigate('/restaurants');
                }}
                className="group relative h-36 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <img
                  src={restaurant.imageUrl}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-white">{name}</span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur">
                      <Utensils className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
                <span className="sr-only">Explore {name} cuisine</span>
                {index === 0 && <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-700">Popular</span>}
              </button>
            ))}
          </div>
        ) : (
          <Card className="p-8 text-center text-sm text-slate-600">
            {error || 'Cuisine categories will appear when restaurants are available.'}
          </Card>
        )}
      </section>

      <section className="border-y border-slate-100 bg-white py-12 sm:py-16">
        <div className="container-custom">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.2em] text-orange-700">Picked for you</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Neighborhood favorites</h2>
              <p className="mt-2 text-sm text-slate-600">Real restaurants, menus, and ratings from our Bangalore listings.</p>
            </div>
            <Link to="/restaurants" className="hidden items-center gap-2 text-sm font-semibold text-orange-700 transition hover:text-orange-900 sm:inline-flex">
              See all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => <RestaurantCardSkeleton key={item} />)}
            </div>
          ) : restaurants.length ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {restaurants.slice(0, 6).map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center text-sm text-slate-600">
              {error || 'No restaurants are available yet.'}
            </Card>
          )}
        </div>
      </section>

      <section className="container-custom py-12 sm:py-16">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: Clock3, title: 'Made for your schedule', text: 'Browse menus and choose a meal that fits your day.' },
            { icon: ShieldCheck, title: 'A smoother checkout', text: 'Your order details stay clear from cart to confirmation.' },
            { icon: Utensils, title: 'Local flavor, always', text: 'Discover restaurants and dishes available in your neighborhood.' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-700">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-slate-950">{title}</h3>
              <p className="mt-1.5 text-sm leading-6 text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
