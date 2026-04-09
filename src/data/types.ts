/**
 * VIDYUT B2B Commerce — Core type definitions.
 * Single source of truth for all data structures.
 */

/** Product variant with specific size/color combination */
export interface ProductVariant {
  size?: string;
  color?: string;
  label: string;
  price: number;
  stock: number;
  sku: string;
}

/** Product in the catalog */
export interface Product {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  price: number;
  unit: string;
  stock: number;
  image: string;
  description: string;
  brand?: string;
  sku: string;
  variants?: ProductVariant[];
  availableSizes?: string[];
  availableColors?: string[];
}

/** Cart line item */
export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
}

/** Product category with subcategories */
export interface Category {
  id: string;
  name: string;
  icon: string;
  subcategories: Subcategory[];
}

/** Subcategory under a category */
export interface Subcategory {
  id: string;
  name: string;
  categoryId: string;
}

/** Customer record */
export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  notes?: string;
  whatsapp?: string;
  createdAt?: string;
}

/** Generated bill/invoice */
export interface Bill {
  id: string;
  billNumber: string;
  customer: Customer;
  items: CartItem[];
  customItems: CustomBillItem[];
  serviceItems: BillServiceItem[];
  subtotal: number;
  gstRate: number;
  gstAmount: number;
  total: number;
  showPrices: boolean;
  customNote: string;
  createdAt: string;
  paymentStatus: 'Paid' | 'Pending' | 'Partial' | 'Overdue';
  type: 'invoice' | 'quotation';
}

/** Custom line item in a bill */
export interface CustomBillItem {
  id: string;
  description: string;
  quantity: number;
  price: number;
}

/** Reusable service charge (labour, installation, etc.) */
export interface Service {
  id: string;
  name: string;
  amount: number;
  createdAt: string;
}

/** Service line-item on a bill */
export interface BillServiceItem {
  serviceId: string;
  name: string;
  amount: number;
  quantity: number;
}

/** CRM contact with lead tracking */
export interface Contact {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  source: string;
  notes?: string;
  whatsapp?: string;
  createdAt: string;
  workStatus?: string;
  productInfo?: string;
  paymentStatus?: string;
  contractAmount?: number;
  photoUrl?: string;
}

/** Quotation template for electrical work */
export interface QuotationTemplate {
  id: string;
  name: string;
  description: string;
  items: QuotationItem[];
  terms: string[];
  validity: number; // days
  createdAt: string;
}

/** Line item in a quotation template */
export interface QuotationItem {
  id: string;
  description: string;
  unit: string;
  quantity: number;
  rate: number;
}
