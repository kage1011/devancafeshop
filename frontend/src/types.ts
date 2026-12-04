export type ThemeKey = 'default' | 'tet' | 'noel' | 'quockhanh';

export interface User {
  id: number;
  username: string;
  fullName: string;
  role: 'Admin' | 'Staff';
  storeId: number | null;
  storeName: string | null;
  storeAddress: string | null;
  storePhone: string | null;
  isActive: boolean;
}

export interface Category {
  id: number;
  name: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface Product {
  id: number;
  categoryId: number;
  categoryName: string;
  name: string;
  description: string | null;
  basePrice: number;
  imageUrl: string | null;
  discountPercent: number;
  discountStart: string | null;
  discountEnd: string | null;
  isAvailable: boolean;
  activeDiscountPercent: number;
  effectivePrice: number;
}

export interface Topping {
  id: number;
  name: string;
  price: number;
  isAvailable: boolean;
}

export interface Banner {
  id: number;
  title: string;
  subtitle: string | null;
  badgeText: string | null;
  bgColor: string | null;
  startDate: string;
  endDate: string;
  isActive: boolean;
  sortOrder: number;
}

export interface Store {
  id: number;
  name: string;
  address: string | null;
  phone: string | null;
  isActive: boolean;
}

export interface Member {
  id: number;
  phone: string;
  fullName: string;
  tierName: string;
  discountPercent: number;
  points: number;
}

export interface CartItem {
  cartKey: string;
  product: Product;
  quantity: number;
  toppings: Topping[];
  isGift: boolean;
}

export interface OrderItemReceipt {
  id: number;
  productId: number;
  productName: string;
  originalPrice: number;
  discountPercent: number;
  effectiveUnitPrice: number;
  isGift: boolean;
  quantity: number;
  toppingsJson: string | null;
  toppingsTotalPerCup: number;
  lineTotal: number;
}

export interface OrderReceipt {
  id: number;
  orderCode: string;
  storeId: number;
  storeName: string;
  storeAddress: string | null;
  storePhone: string | null;
  userId: number;
  staffName: string;
  memberPhone: string | null;
  memberName: string | null;
  memberDiscountPercent: number;
  subTotal: number;
  memberDiscountAmount: number;
  finalTotal: number;
  paymentMethod: 'Cash' | 'Transfer';
  cashReceived: number;
  changeAmount: number;
  note: string | null;
  createdAt: string;
  items: OrderItemReceipt[];
}

export interface StaffSalesRow {
  storeId: number;
  storeName: string;
  userId: number;
  username: string;
  staffName: string;
  role: string;
  orderCount: number;
  totalCups: number;
  giftCups: number;
  totalRevenue: number;
}

export interface StoreSalesRow {
  storeId: number;
  storeName: string;
  orderCount: number;
  totalCups: number;
  totalRevenue: number;
}

export interface TopProductRow {
  productName: string;
  totalCups: number;
  totalRevenue: number;
}
