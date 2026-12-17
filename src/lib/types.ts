export type Role = "admin" | "manager" | "customer";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: Role | string;
  status?: string;
  storeId?: string;
  phone?: string;
  address?: string;
}

export interface Product {
  _id: string;
  name: string;
  slug?: string;
  description: string;
  category: string;
  storeId: string;
  storeName: string;
  image: string;
  unit: string;
  price: number;
  discountedPrice?: number | null;
  stock: number;
  isFeatured?: boolean;
  ratingAvg?: number;
  ratingCount?: number;
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  image?: string;
  description?: string;
}

export interface Store {
  _id: string;
  name: string;
  description?: string;
  address?: string;
  phone?: string;
  image?: string;
  managerId?: string;
  managerName?: string;
  status?: string;
  createdAt?: string;
  products?: Product[];
}

export interface Review {
  _id: string;
  productId: string;
  userId: string;
  userName: string;
  userImage?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ProductDetails extends Product {
  reviews: Review[];
  related: Product[];
}

export interface CartItem {
  productId: string;
  name: string;
  image: string;
  unit: string;
  category: string;
  storeId: string;
  storeName: string;
  price: number;
  regularPrice: number;
  stock: number;
  qty: number;
  lineTotal: number;
}

export interface Cart {
  customerId: string;
  storeId: string;
  storeName: string;
  items: CartItem[];
  totalQuantity: number;
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  total: number;
}

export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Processing"
  | "Ready for Delivery"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  unit: string;
  price: number;
  qty: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  phone: string;
  address: string;
  storeId: string;
  storeName: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  total: number;
  couponCode?: string;
  paymentMethod: "COD" | "Stripe";
  paymentStatus: "Paid" | "Unpaid";
  status: OrderStatus;
  transactionId?: string;
  createdAt: string;
  statusHistory?: { status: string; at: string }[];
}

export interface Transaction {
  _id: string;
  transactionId: string;
  orderId?: string;
  orderNumber: string;
  customerId?: string;
  customerName?: string;
  customerEmail?: string;
  amount: number;
  status: "Paid" | "Unpaid" | string;
  method: string;
  createdAt: string;
}

export interface Coupon {
  _id: string;
  code: string;
  discountType: "percent" | "flat";
  discountValue: number;
  minOrder?: number;
  maxDiscount?: number;
  expiresAt?: string;
  usageLimit?: number;
  usedCount?: number;
  isActive?: boolean;
  createdAt?: string;
}

export interface WishlistItem {
  productId: string;
  product?: Product;
  name?: string;
  image?: string;
  price?: number;
  discountedPrice?: number | null;
  unit?: string;
  storeName?: string;
  category?: string;
  stock?: number;
}

export interface ManagerUser {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  image?: string;
  role: string;
  status: string;
  storeId?: string;
  phone?: string;
  createdAt?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export const ORDER_STATUSES: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "Ready for Delivery",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

export function dashboardPath(role?: string | null): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "manager") return "/dashboard/manager";
  return "/dashboard/customer";
}

export function effectivePrice(p: Pick<Product, "price" | "discountedPrice">): number {
  return p.discountedPrice && p.discountedPrice < p.price ? p.discountedPrice : p.price;
}
