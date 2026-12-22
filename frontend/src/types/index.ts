export type UserRole =
  | 'SUPER_ADMIN'
  | 'CAFE_OWNER'
  | 'MANAGER'
  | 'CASHIER'
  | 'KITCHEN_STAFF'
  | 'CUSTOMER';

export interface User {
  id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  phone: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  display_order: number;
  is_active: boolean;
}

export interface ProductVariant {
  id: number;
  product: number;
  name: string;
  price_delta: string;
  is_available: boolean;
}

export interface ProductAddon {
  id: number;
  product: number;
  name: string;
  price: string;
  is_available: boolean;
}

export interface Product {
  id: number;
  category: number;
  category_name: string;
  name: string;
  slug: string;
  description: string;
  base_price: string;
  image_url: string;
  is_veg: boolean;
  is_available: boolean;
  is_featured: boolean;
  prep_time_minutes: number;
  variants: ProductVariant[];
  addons: ProductAddon[];
  avg_rating: number | null;
}

export type OrderType = 'DINE_IN' | 'TAKEAWAY' | 'DELIVERY' | 'POS';
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED';

export interface OrderItem {
  id: number;
  product: number;
  product_name: string;
  variant_name: string;
  quantity: number;
  unit_price: string;
  addons: { id: number; name: string; price: string }[];
  line_total: string;
}

export interface Order {
  id: number;
  order_number: string;
  table: number | null;
  table_number: string | null;
  order_type: OrderType;
  status: OrderStatus;
  subtotal: string;
  tax_amount: string;
  discount_amount: string;
  total_amount: string;
  delivery_address: string;
  special_instructions: string;
  is_paid: boolean;
  items: OrderItem[];
  created_at: string;
}

export interface CafeTable {
  id: number;
  table_number: string;
  capacity: number;
  qr_token: string;
  is_active: boolean;
}
