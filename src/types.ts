export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface OpeningHourRange {
  open: string; // "08:00"
  close: string; // "18:00"
}

export interface DaySchedule {
  key: DayKey;
  label: string;
  shortLabel: string;
  hours: OpeningHourRange | null;
}

export type CategoryName =
  | 'Celebration Cakes'
  | 'Small Chops & Snacks'
  | 'Pastries & Bakes';

export interface ProductVariant {
  label: string;
  price: number;
}

export type ArtworkKind =
  | 'custom-cake'
  | 'jumbo-chops'
  | 'scotch-eggs'
  | 'egg-roll'
  | 'doughnuts';

export interface BakeryProduct {
  id: string;
  name: string;
  description: string;
  category: CategoryName;
  imageUrl: string;
  artworkFallback?: ArtworkKind;
  inStock: boolean;
  price?: number | null;
  variants?: ProductVariant[];
  priceNote?: string;
  isCustomCake?: boolean;
  isCake?: boolean;
}

export interface BakeryConfig {
  businessName: string;
  tagline: string;
  logoUrl: string;
  heroImageUrl: string;
  whatsappNumber: string;
  instagramHandle: string;
  address: string;
  openingHours: DaySchedule[];
  timezone: string;
  googleRating: string;
  googleReviewCount: number | null;
  deliveryInfo: string;
  paymentInfo: string;
  cakeLeadTimeDays: number;
  currencySymbol: string;
  brandColor: string;
  categories: CategoryName[];
  products: BakeryProduct[];
}

export interface CartItem {
  cartKey: string;
  productId: string;
  name: string;
  category: CategoryName;
  variantLabel?: string;
  unitPrice: number | null;
  priceNote?: string;
  isCake: boolean;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  notes: string;
}

export type FulfillmentType = 'pickup' | 'delivery';

export interface CheckoutFormState {
  customerName: string;
  customerPhone: string;
  fulfillment: FulfillmentType;
  deliveryAddress: string;
  dateNeeded: string;
}

export interface CustomCakeFormState {
  occasion: string;
  flavor: 'Red Velvet' | 'Chocolate' | 'Oreo & Cookies' | 'Other';
  customFlavorDetail: string;
  size: string;
  guests: string;
  dateNeeded: string;
  cakeMessage: string;
  designNotes: string;
  customerName: string;
  customerPhone: string;
}
