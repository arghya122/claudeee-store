export type Department = 'Men' | 'Kids';

export type Category = 'Hoodie' | 'Jacket';

export interface ColorVariant {
  name: string;
  hex: string;
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  sizeBought: string;
  comment: string;
  verified: boolean;
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  title: string;
  subtitle: string;
  department: Department;
  category: Category;
  price: number;
  originalPrice: number;
  image: string;
  imageWidth: number;
  imageHeight: number;
  detailImage: string;
  alt: string;
  colors: ColorVariant[];
  sizes: string[];
  outOfStockSizes?: string[];
  fabric: string;
  fit: string;
  care: string[];
  description: string;
  rating: number;
  reviewCount: number;
  isNewArrival: boolean;
  isTopSelling: boolean;
  isWinterwear: boolean;
  freeDelivery: boolean;
  stockCount: number;
  reviews: ProductReview[];
}

export interface CartItem {
  productId: string;
  size: string;
  color: string;
  quantity: number;
}

export interface TrackedOrder {
  orderId: string;
  placedAt: string;
  customerName: string;
  city: string;
  address: string;
  paymentMethod: 'COD';
  courier: string;
  total: number;
  statusStep: 0 | 1 | 2 | 3; // 0: Confirmed, 1: Packed, 2: In Transit, 3: Delivered
  eta: string;
  items: { title: string; size: string; color: string; quantity: number; price: number; image: string }[];
}

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'discount';

export interface FilterState {
  query: string;
  departments: Department[];
  categories: Category[];
  sizes: string[];
  maxPrice: number;
  onlyNew: boolean;
  onlyWinter: boolean;
  onlyTopSelling: boolean;
  onlyFreeDelivery: boolean;
  sort: SortOption;
}

export interface DemoUser {
  id?: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  role?: 'customer' | 'admin';
}

export type PageView = 'home' | 'shop';
