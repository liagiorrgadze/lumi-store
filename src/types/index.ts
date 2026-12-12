export type CategoryName =
  | "Women's Clothing"
  | "Men's Clothing"
  | 'Shoes'
  | 'Bags'
  | 'Accessories';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  originalPrice: number | null;
  images: string[];
  category: CategoryName;
  sizes: string[];
  colors: ProductColor[];
  stockQuantity: number;
  sku: string;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  createdAt: string;
  avgRating: number;
  reviewCount: number;
}

export interface Review {
  id: number;
  productId: number;
  userId: number | null;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
}

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: 'customer' | 'admin';
  phone: string;
  country: string;
  city: string;
  address: string;
  createdAt: string;
}

export interface CartItem {
  id: string | number;
  productId: number;
  size: string;
  color: string;
  quantity: number;
  product: Product;
}

export interface OrderItem {
  id: number;
  productId: number | null;
  productName: string;
  productImage: string;
  sku: string;
  size: string;
  color: string;
  unitPrice: number;
  quantity: number;
}

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface Order {
  id: number;
  orderNumber: string;
  userId: number | null;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  deliveryAddress: string;
  deliveryInstructions: string;
  subtotal: number;
  deliveryCost: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
}

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  totalProducts: number;
  lowStockCount: number;
  totalCustomers: number;
}
