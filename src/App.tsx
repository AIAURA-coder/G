/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  MessageCircle,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import type {
  BakeryConfig,
  BakeryProduct,
  CartItem,
  CartState,
  CategoryName,
  ProductVariant,
} from './types';
import {
  buildWhatsAppUrl,
  formatCurrency,
  getBrandCssVariables,
  getStoreOpenStatus,
  isConfiguredWhatsappNumber,
} from './utils/bakery';
import { ProductCard } from './components/ProductCard';
import { VariantSheet } from './components/VariantSheet';
import { CartDrawer } from './components/CartDrawer';
import { CustomCakeModal } from './components/CustomCakeModal';
import { Footer } from './components/Footer';

// ============================================================================
// SINGLE TOP-LEVEL BUSINESS & MENU CONFIGURATION
// Edit values below without touching the rest of the application.
// ============================================================================
export const BAKERY_CONFIG: BakeryConfig = {
  businessName: 'Glorious Bakes & Chops',
  tagline: 'Fluffy cakes, small chops and pastries, delivered fresh and on time',
  logoUrl: '', // Leave empty to show round monogram "G" in brandColor
  heroImageUrl: '/src/assets/images/hero_celebration_cake_1796619505582.jpg',
  whatsappNumber: '2349033002101',
  instagramHandle: '', // TODO: hide the Instagram link when empty
  address: '4 Balogun Akarutu St, Isheri Osun, Lagos 102214, Nigeria',
  openingHours: [
    { key: 'mon', label: 'Monday', shortLabel: 'Mon', hours: { open: '08:00', close: '18:00' } },
    { key: 'tue', label: 'Tuesday', shortLabel: 'Tue', hours: { open: '08:00', close: '18:00' } },
    { key: 'wed', label: 'Wednesday', shortLabel: 'Wed', hours: { open: '08:00', close: '18:00' } },
    { key: 'thu', label: 'Thursday', shortLabel: 'Thu', hours: { open: '08:00', close: '18:00' } },
    { key: 'fri', label: 'Friday', shortLabel: 'Fri', hours: { open: '08:00', close: '18:00' } },
    { key: 'sat', label: 'Saturday', shortLabel: 'Sat', hours: { open: '09:00', close: '16:00' } },
    { key: 'sun', label: 'Sunday', shortLabel: 'Sun', hours: null },
  ],
  timezone: 'Africa/Lagos',
  googleRating: '4.8',
  googleReviewCount: 68,
  deliveryInfo:
    'Delivery, pickup and drive-through available. Delivery fee depends on your location and is confirmed on WhatsApp.',
  paymentInfo:
    'Debit cards accepted. Payment details are confirmed on WhatsApp.',
  cakeLeadTimeDays: 2, // TODO: confirm with the owner how many days notice custom cakes need
  currencySymbol: '₦',
  brandColor: '#B8512E',
  categories: [
    'Celebration Cakes',
    'Small Chops & Snacks',
    'Pastries & Bakes',
  ],
  products: [
    // Celebration Cakes
    {
      id: 'red-velvet-cake',
      name: 'Red Velvet Cake',
      description:
        'Velvety cocoa-kissed sponge layered with silky cream cheese frosting and red velvet crumbs.',
      category: 'Celebration Cakes',
      imageUrl: '/src/assets/images/cake_red_velvet_1796619505867.jpg',
      inStock: true,
      isCake: true,
      variants: [
        { label: '6 inch', price: 28000 }, // SAMPLE PRICE - confirm with owner
        { label: '8 inch', price: 38000 }, // SAMPLE PRICE - confirm with owner
        { label: '10 inch', price: 52000 }, // SAMPLE PRICE - confirm with owner
      ],
    },
    {
      id: 'chocolate-cake',
      name: 'Chocolate Cake',
      description:
        'Moist dark chocolate sponge filled with whipped cocoa buttercream and rich ganache drip.',
      category: 'Celebration Cakes',
      imageUrl: '/src/assets/images/cake_chocolate_1796619505910.jpg',
      inStock: true,
      isCake: true,
      variants: [
        { label: '6 inch', price: 26000 }, // SAMPLE PRICE - confirm with owner
        { label: '8 inch', price: 36000 }, // SAMPLE PRICE - confirm with owner
        { label: '10 inch', price: 50000 }, // SAMPLE PRICE - confirm with owner
      ],
    },
    {
      id: 'oreo-cookies-cake',
      name: 'Oreo & Cookies Cake',
      description:
        'Soft chocolate-vanilla layers finished in crushed cookie buttercream and whole Oreos.',
      category: 'Celebration Cakes',
      imageUrl: '/src/assets/images/cake_oreo_cookies_1796619506244.jpg',
      inStock: true,
      isCake: true,
      variants: [
        { label: '6 inch', price: 30000 }, // SAMPLE PRICE - confirm with owner
        { label: '8 inch', price: 42000 }, // SAMPLE PRICE - confirm with owner
        { label: '10 inch', price: 58000 }, // SAMPLE PRICE - confirm with owner
      ],
    },
    {
      id: 'custom-event-cake',
      name: 'Custom Event Cake',
      description:
        'Weddings, milestone birthdays and anniversaries tailored to your colors, tiers and theme.',
      category: 'Celebration Cakes',
      imageUrl: '',
      artworkFallback: 'custom-cake',
      inStock: true,
      isCake: true,
      isCustomCake: true,
      price: null,
    },

    // Small Chops & Snacks
    {
      id: 'small-chops-pack',
      name: 'Small Chops Pack',
      description:
        'Warm puff-puff, crispy samosas, spring rolls and peppered grilled chicken bites.',
      category: 'Small Chops & Snacks',
      imageUrl: '/src/assets/images/nigerian_small_chops_1796619506194.jpg',
      inStock: true,
      price: 4500, // SAMPLE PRICE - confirm with owner
    },
    {
      id: 'jumbo-platter-chops',
      name: 'Jumbo Platter Chops',
      description:
        'Party-sized small chops trays prepared fresh for birthdays, showers and owambes.',
      category: 'Small Chops & Snacks',
      imageUrl: '',
      artworkFallback: 'jumbo-chops',
      inStock: true,
      price: null,
      priceNote: 'Price depends on number of guests',
    },
    {
      id: 'scotch-eggs',
      name: 'Scotch Eggs',
      description:
        'Whole boiled eggs wrapped in seasoned sausage meat and crisp golden breadcrumbs.',
      category: 'Small Chops & Snacks',
      imageUrl: '',
      artworkFallback: 'scotch-eggs',
      inStock: true,
      price: 1200, // SAMPLE PRICE - confirm with owner
    },

    // Pastries & Bakes
    {
      id: 'meat-pie',
      name: 'Meat Pie',
      description:
        'Flaky, buttery pastry filled with savory spiced minced beef, potatoes and carrots.',
      category: 'Pastries & Bakes',
      imageUrl: '/src/assets/images/nigerian_meat_pie_1796619506752.jpg',
      inStock: true,
      price: 1000, // SAMPLE PRICE - confirm with owner
    },
    {
      id: 'egg-roll',
      name: 'Egg Roll',
      description:
        'Fluffy lightly sweetened golden dough wrapped around a tender boiled egg.',
      category: 'Pastries & Bakes',
      imageUrl: '',
      artworkFallback: 'egg-roll',
      inStock: true,
      price: 800, // SAMPLE PRICE - confirm with owner
    },
    {
      id: 'doughnuts',
      name: 'Doughnuts',
      description:
        'Pillow-soft ring and sugar-dusted doughnuts fried fresh every morning.',
      category: 'Pastries & Bakes',
      imageUrl: '',
      artworkFallback: 'doughnuts',
      inStock: true,
      price: 900, // SAMPLE PRICE - confirm with owner
    },
  ],
};

const CART_STORAGE_KEY = 'glorious_bakes_cart_v1';

function loadInitialCart(): CartState {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return { items: [], notes: '' };
    const parsed = JSON.parse(raw) as Partial<CartState>;
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      notes: typeof parsed.notes === 'string' ? parsed.notes : '',
    };
  } catch {
    return { items: [], notes: '' };
  }
}

export default function App() {
  const config = BAKERY_CONFIG;
  const themeVars = useMemo(
    () => getBrandCssVariables(config.brandColor),
    [config.brandColor],
  );

  const [activeCategory, setActiveCategory] = useState<'All' | CategoryName>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartState>(loadInitialCart);
  const [variantProduct, setVariantProduct] = useState<BakeryProduct | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCustomCakeOpen, setIsCustomCakeOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [waEnquiryWarning, setWaEnquiryWarning] = useState(false);
  const [heroLoaded, setHeroLoaded] = useState(false);
  const [heroError, setHeroError] = useState(false);

  const [openStatus, setOpenStatus] = useState(() => getStoreOpenStatus(config));

  // Refresh Africa/Lagos Open/Closed status every minute
  useEffect(() => {
    setOpenStatus(getStoreOpenStatus(config));
    const timer = window.setInterval(() => {
      setOpenStatus(getStoreOpenStatus(config));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [config]);

  // Persist cart in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  // Sync document SEO, Open Graph, Twitter Card & JSON-LD from config
  useEffect(() => {
    const fullTitle = `${config.businessName} — Cakes, Small Chops & Pastries in Isheri Osun, Lagos`;
    document.title = fullTitle;

    const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const ogImage = config.heroImageUrl.startsWith('http')
      ? config.heroImageUrl
      : `${window.location.origin}${config.heroImageUrl}`;

    setMeta('meta[name="description"]', 'name', 'description', config.tagline);
    setMeta('meta[name="theme-color"]', 'name', 'theme-color', config.brandColor);
    setMeta('meta[property="og:title"]', 'property', 'og:title', config.businessName);
    setMeta('meta[property="og:description"]', 'property', 'og:description', config.tagline);
    setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', config.businessName);
    setMeta('meta[property="og:image"]', 'property', 'og:image', ogImage);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', config.businessName);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', config.tagline);
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);

    const jsonLdEl = document.getElementById('bakery-jsonld');
    if (jsonLdEl) {
      jsonLdEl.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Bakery',
        name: config.businessName,
        description: config.tagline,
        image: ogImage,
        address: {
          '@type': 'PostalAddress',
          streetAddress: config.address,
          addressCountry: 'NG',
        },
        aggregateRating: config.googleRating
          ? {
              '@type': 'AggregateRating',
              ratingValue: config.googleRating,
              reviewCount: config.googleReviewCount ?? undefined,
            }
          : undefined,
      });
    }
  }, [config]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 2200);
  };

  const addItemToCart = (
    product: BakeryProduct,
    variant?: ProductVariant,
    quantity = 1,
  ) => {
    const cartKey = variant ? `${product.id}__${variant.label}` : product.id;
    const unitPrice = variant ? variant.price : product.price ?? null;
    const isCake =
      Boolean(product.isCake) || product.category === 'Celebration Cakes';

    setCart((prev) => {
      const existing = prev.items.find((item) => item.cartKey === cartKey);
      if (existing) {
        return {
          ...prev,
          items: prev.items.map((item) =>
            item.cartKey === cartKey
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          ),
        };
      }

      const nextItem: CartItem = {
        cartKey,
        productId: product.id,
        name: product.name,
        category: product.category,
        variantLabel: variant?.label,
        unitPrice,
        priceNote: product.priceNote,
        isCake,
        quantity,
      };
      return { ...prev, items: [...prev.items, nextItem] };
    });

    const label = variant ? `${product.name} (${variant.label})` : product.name;
    showToast(`Added ${label}`);
  };

  const handleSelectProduct = (product: BakeryProduct) => {
    if (!product.inStock) return;
    if (product.isCustomCake) {
      setIsCustomCakeOpen(true);
      return;
    }
    if (product.variants && product.variants.length > 0) {
      setVariantProduct(product);
      return;
    }
    addItemToCart(product, undefined, 1);
  };

  const handleUpdateQuantity = (cartKey: string, delta: number) => {
    setCart((prev) => ({
      ...prev,
      items: prev.items
        .map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    }));
  };

  const handleRemoveItem = (cartKey: string) => {
    setCart((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.cartKey !== cartKey),
    }));
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    return config.products.filter((product) => {
      const matchesCategory =
        activeCategory === 'All' || product.category === activeCategory;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;
      return (
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.description.toLowerCase().includes(normalizedQuery) ||
        product.category.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [config.products, activeCategory, normalizedQuery]);

  const totalCartCount = useMemo(
    () => cart.items.reduce((sum, item) => sum + item.quantity, 0),
    [cart.items],
  );

  const pricedSubtotal = useMemo(
    () =>
      cart.items.reduce(
        (sum, item) =>
          item.unitPrice !== null ? sum + item.unitPrice * item.quantity : sum,
        0,
      ),
    [cart.items],
  );

  const quoteCount = useMemo(
    () =>
      cart.items.reduce(
        (sum, item) => (item.unitPrice === null ? sum + item.quantity : sum),
        0,
      ),
    [cart.items],
  );

  const productQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    cart.items.forEach((item) => {
      map.set(item.productId, (map.get(item.productId) ?? 0) + item.quantity);
    });
    return map;
  }, [cart.items]);

  const monogramLetter =
    config.businessName.trim().charAt(0).toUpperCase() || 'G';

  const hasValidWhatsapp = isConfiguredWhatsappNumber(config.whatsappNumber);
  const generalEnquiryUrl = buildWhatsAppUrl(
    config.whatsappNumber,
    `Hello ${config.businessName}! I have an enquiry about your cakes and small chops.`,
  );

  return (
    <div
      style={themeVars}
      className="min-h-screen flex flex-col bg-[var(--canvas)] text-[#1F1714]"
    >
      {/* Header */}
      <header className="bg-white border-b border-[#EAE2D9]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            {config.logoUrl ? (
              <img
                src={config.logoUrl}
                alt={config.businessName}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover border border-[#EAE2D9] shrink-0"
              />
            ) : (
              <div
                aria-hidden="true"
                className="w-12 h-12 rounded-full bg-[var(--brand)] text-white font-display text-2xl font-bold flex items-center justify-center shrink-0"
              >
                {monogramLetter}
              </div>
            )}

            <div className="min-w-0">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#1F1714] leading-tight truncate">
                {config.businessName}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs sm:text-[13px]">
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    openStatus.isOpen ? 'text-emerald-700' : 'text-[#8B3D22]'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{openStatus.label}</span>
                </span>

                {config.googleRating && (
                  <>
                    <span className="text-[#C8B9AE]" aria-hidden="true">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#4F4039] font-medium tabular-nums">
                      <Star
                        className="w-3.5 h-3.5 fill-amber-500 text-amber-500 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{config.googleRating}★ on Google</span>
                      {typeof config.googleReviewCount === 'number' && (
                        <span className="text-[#7A685F]">
                          ({config.googleReviewCount})
                        </span>
                      )}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Open cart with ${totalCartCount} items`}
            className="min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl bg-[var(--brand-soft)] hover:bg-[var(--brand)] text-[var(--brand)] hover:text-white border border-[var(--brand-border)] font-semibold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Cart</span>
            <span className="tabular-nums font-bold">{totalCartCount}</span>
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto w-full px-4 sm:px-6 pt-5 pb-3">
        <div className="bg-white rounded-3xl border border-[#EAE2D9] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-5 sm:p-8 flex flex-col justify-center gap-4">
            <p className="text-xs font-semibold text-[var(--brand)] tracking-wide">
              Isheri Osun, Lagos · Fresh Daily Bakes
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#1F1714] leading-[1.15]">
              {config.tagline}
            </h2>
            <p className="text-sm sm:text-base text-[#6E5D55] leading-relaxed max-w-xl">
              Order celebration cakes, party small chops, and warm pastries directly to WhatsApp for pickup, drive-through, or Lagos delivery.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setIsCustomCakeOpen(true)}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer active:scale-[0.98]"
              >
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Request Custom Cake</span>
              </button>

              <a
                href="#menu"
                className="min-h-[46px] px-5 py-2.5 rounded-xl border border-[#EAE2D9] bg-[#FBF8F4] hover:bg-[#F3ECE4] text-[#1F1714] text-sm font-semibold inline-flex items-center transition-colors"
              >
                Browse Menu
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto lg:min-h-[300px] bg-[#F5EFE8]">
            {config.heroImageUrl && !heroError ? (
              <>
                {!heroLoaded && (
                  <div
                    className="absolute inset-0 skeleton-shimmer"
                    aria-hidden="true"
                  />
                )}
                <img
                  src={config.heroImageUrl}
                  alt={`${config.businessName} celebration cake`}
                  referrerPolicy="no-referrer"
                  onLoad={() => setHeroLoaded(true)}
                  onError={() => setHeroError(true)}
                  className={`w-full h-full lg:h-full object-cover transition-opacity duration-200 ${
                    heroLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[var(--brand-soft)] text-[var(--brand)] font-display text-lg font-semibold p-6 text-center">
                {config.businessName}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Search Bar */}
      <div id="menu" className="max-w-6xl mx-auto w-full px-4 sm:px-6 pt-3 pb-2">
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#8B786E] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search cakes, small chops, meat pie..."
            aria-label="Search bakery menu"
            className="w-full min-h-[46px] pl-11 pr-11 py-2.5 rounded-2xl bg-white border border-[#EAE2D9] text-sm text-[#1F1714] placeholder:text-[#9A8980] focus:outline-none focus:border-[var(--brand)]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="min-h-[44px] min-w-[44px] absolute right-1 top-1/2 -translate-y-1/2 flex items-center justify-center text-[#6E5D55] hover:text-[#1F1714] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Sticky Category Tabs */}
      <nav
        aria-label="Product categories"
        className="sticky top-0 z-30 bg-[var(--canvas)]/95 backdrop-blur-md border-b border-[#EAE2D9]/80"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {(['All', ...config.categories] as const).map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--brand)] text-white'
                    : 'bg-white border border-[#EAE2D9] text-[#5A4B44] hover:border-[#CBBDB0] hover:text-[#1F1714]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Product Grid */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 pt-5">
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#EAE2D9] p-10 text-center space-y-3 my-4">
            <p className="font-display text-lg font-semibold text-[#1F1714]">
              No items match &ldquo;{searchQuery.trim()}&rdquo;
            </p>
            <p className="text-sm text-[#6E5D55]">
              Try searching for cake, small chops, meat pie, or clear your filters.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold cursor-pointer"
              >
                Show all items
              </button>
            </div>
          </div>
        ) : activeCategory === 'All' && !normalizedQuery ? (
          <div className="space-y-8">
            {config.categories.map((category) => {
              const sectionItems = filteredProducts.filter(
                (item) => item.category === category,
              );
              if (sectionItems.length === 0) return null;
              return (
                <section key={category} aria-labelledby={`cat-${category}`}>
                  <div className="flex items-baseline justify-between gap-3 mb-3.5">
                    <h2
                      id={`cat-${category}`}
                      className="font-display text-xl sm:text-2xl font-bold text-[#1F1714]"
                    >
                      {category}
                    </h2>
                    <span className="text-xs font-medium text-[#7A685F] tabular-nums">
                      {sectionItems.length} items
                    </span>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
                    {sectionItems.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        currencySymbol={config.currencySymbol}
                        cartQuantity={productQtyMap.get(product.id) ?? 0}
                        onSelectProduct={handleSelectProduct}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <section aria-label="Filtered products">
            <div className="flex items-baseline justify-between gap-3 mb-3.5">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1F1714]">
                {activeCategory === 'All' ? 'Search results' : activeCategory}
              </h2>
              <span className="text-xs font-medium text-[#7A685F] tabular-nums">
                {filteredProducts.length} items
              </span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  currencySymbol={config.currencySymbol}
                  cartQuantity={productQtyMap.get(product.id) ?? 0}
                  onSelectProduct={handleSelectProduct}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <Footer config={config} todayKey={openStatus.todayKey} />

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#1F1714] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl shadow-lg inline-flex items-center gap-2 whitespace-nowrap"
        >
          <Check className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Floating WhatsApp Enquiry Button */}
      <div
        className={`fixed right-4 z-40 flex flex-col items-end gap-2 ${
          totalCartCount > 0 ? 'bottom-20 sm:bottom-6' : 'bottom-5 sm:bottom-6'
        }`}
      >
        {waEnquiryWarning && (
          <div
            role="alert"
            className="max-w-[260px] bg-white border border-[#EAE2D9] shadow-xl rounded-2xl p-3 text-xs text-[#1F1714] space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[#8B3D22]">
                WhatsApp number needed
              </span>
              <button
                type="button"
                aria-label="Dismiss WhatsApp notice"
                onClick={() => setWaEnquiryWarning(false)}
                className="p-1 text-[#6E5D55] hover:text-[#1F1714] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[#6E5D55] leading-relaxed">
              Replace <code className="font-mono">{config.whatsappNumber}</code> in{' '}
              <code className="font-mono">BAKERY_CONFIG</code> with the owner&apos;s real WhatsApp number to enable live chat.
            </p>
          </div>
        )}

        {hasValidWhatsapp ? (
          <a
            href={generalEnquiryUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp for enquiries"
            className="min-h-[48px] px-4 py-2.5 rounded-full bg-[#1B7A43] hover:bg-[#156235] text-white shadow-lg inline-flex items-center gap-2 text-sm font-semibold transition-transform active:scale-95"
          >
            <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">WhatsApp Us</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => setWaEnquiryWarning((v) => !v)}
            aria-label="WhatsApp enquiry"
            className="min-h-[48px] px-4 py-2.5 rounded-full bg-[#1B7A43] hover:bg-[#156235] text-white shadow-lg inline-flex items-center gap-2 text-sm font-semibold transition-transform active:scale-95 cursor-pointer"
          >
            <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">WhatsApp Us</span>
          </button>
        )}
      </div>

      {/* Sticky Mobile Bottom Cart Bar (compact, shown when cart has items) */}
      {totalCartCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-30 p-3 bg-white/95 backdrop-blur-md border-t border-[#EAE2D9] sm:hidden">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white font-semibold text-sm flex items-center justify-between gap-3 shadow-md cursor-pointer active:scale-[0.99]"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>View Order ({totalCartCount})</span>
            </span>
            <span className="tabular-nums font-bold">
              {pricedSubtotal > 0
                ? formatCurrency(pricedSubtotal, config.currencySymbol)
                : 'Quote Request'}
              {pricedSubtotal > 0 && quoteCount > 0 ? ' + quote' : ''}
            </span>
          </button>
        </div>
      )}

      {/* Modals & Drawers */}
      <VariantSheet
        product={variantProduct}
        currencySymbol={config.currencySymbol}
        onClose={() => setVariantProduct(null)}
        onAddToCart={(product, variant, quantity) =>
          addItemToCart(product, variant, quantity)
        }
      />

      <CartDrawer
        isOpen={isCartOpen}
        config={config}
        items={cart.items}
        notes={cart.notes}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onUpdateNotes={(notes) => setCart((prev) => ({ ...prev, notes }))}
        onClearCart={() => setCart({ items: [], notes: '' })}
        onOpenCustomCake={() => setIsCustomCakeOpen(true)}
      />

      <CustomCakeModal
        isOpen={isCustomCakeOpen}
        config={config}
        onClose={() => setIsCustomCakeOpen(false)}
      />
    </div>
  );
}
