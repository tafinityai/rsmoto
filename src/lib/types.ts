export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string;
  icon_name: string;
  sort_order: number;
  product_count?: number;
}

export interface Product {
  id: number;
  sku: string;
  slug: string;
  name: string;
  category_id: number;
  category_slug?: string;
  category_name?: string;
  description: string;
  specs_json: Record<string, string> | string | null;
  price: number;
  compare_price: number | null;
  stock: number;
  moq: number;
  image_url: string;
  catalogue_image_url: string | null;
  pdf_page: number | null;
  is_featured: number | boolean;
  is_active: number | boolean;
  price_verified: number | boolean;
  created_at?: string;
  updated_at?: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
  phone: string;
  role: 'USER' | 'ADMIN';
  is_active: number | boolean;
  address_line1?: string | null;
  address_line2?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  last_login_at?: string | null;
  created_at?: string;
  order_count?: number;
  total_spent?: number;
  wishlist_count?: number;
}

export interface Coupon {
  id: number;
  code: string;
  description: string;
  discount_type: 'PERCENT' | 'FLAT';
  discount_value: number;
  min_order_amount: number;
  max_discount: number | null;
  usage_limit: number | null;
  used_count: number;
  is_active: number | boolean;
  expires_at: string | null;
  created_at?: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number | null;
  sku: string;
  product_name: string;
  image_url: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface OrderHistoryEntry {
  id: number;
  order_id: number;
  status: string;
  note: string;
  location: string | null;
  updated_by: string;
  created_at: string;
}

export interface Order {
  id: number;
  order_number: string;
  user_id: number;
  status: string;
  payment_status: string;
  payment_method: string;
  subtotal: number;
  discount_amount: number;
  shipping_amount: number;
  total_amount: number;
  coupon_code: string | null;
  shipping_name: string;
  shipping_phone: string;
  shipping_email: string;
  shipping_address: string;
  shipping_city: string;
  shipping_state: string;
  shipping_pincode: string;
  tracking_number: string | null;
  courier_name: string | null;
  estimated_delivery: string | null;
  notes: string | null;
  created_at: string;
  updated_at?: string;
  items?: OrderItem[];
  history?: OrderHistoryEntry[];
}

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover_image: string;
  author: string;
  category: string;
  read_time: string;
  is_published: number | boolean;
  published_at: string;
}

export interface Testimonial {
  id: number;
  author_name: string;
  author_role: string;
  location: string;
  rating: number;
  quote: string;
  is_featured: number | boolean;
  is_active: number | boolean;
  sort_order: number;
}

export interface SupportQuery {
  id: number;
  ticket_number: string;
  user_id: number | null;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  admin_reply: string | null;
  replied_at: string | null;
  created_at: string;
}
