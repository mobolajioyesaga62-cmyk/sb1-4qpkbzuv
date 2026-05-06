import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  stock_count: number;
  category: string;
  created_at: string;
  updated_at: string;
}

export interface ShippingZone {
  id: string;
  area_name: string;
  price: number;
  created_at: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  items: CartItem[];
  subtotal: number;
  shipping_fee: number;
  total: number;
  shipping_area: string;
  delivery_method: 'prepaid' | 'pay_on_delivery';
  payment_status: 'pending' | 'completed' | 'failed';
  payment_reference: string;
  order_status: 'pending' | 'processing' | 'shipped' | 'delivered';
  created_at: string;
}

export interface GlobalSourcingRequest {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  item_description: string;
  image_url: string;
  status: 'pending' | 'in_progress' | 'quoted' | 'completed';
  created_at: string;
}
