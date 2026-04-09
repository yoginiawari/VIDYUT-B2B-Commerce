/**
 * CartContext — Shopping cart and bill generation for VIDYUT B2B Commerce.
 * Bills are persisted to localStorage.
 */
import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { CartItem, Product, Customer, Bill, CustomBillItem, BillServiceItem } from '@/data/types';

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, selectedSize?: string, selectedColor?: string) => void;
  removeFromCart: (productId: string, selectedSize?: string, selectedColor?: string) => void;
  updateQuantity: (productId: string, quantity: number, selectedSize?: string, selectedColor?: string) => void;
  clearCart: () => void;
  getTotal: () => number;
  getItemCount: () => number;
  bills: Bill[];
  generateBill: (
    customer: Customer,
    customNote: string,
    showPrices: boolean,
    customItems: CustomBillItem[],
    serviceItems: BillServiceItem[],
    gstRate: number,
    type: 'invoice' | 'quotation'
  ) => Bill;
  updateBillStatus: (billId: string, status: Bill['paymentStatus']) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

/** Match cart items by product ID + variant selection */
const matchItem = (item: CartItem, productId: string, size?: string, color?: string) =>
  item.product.id === productId && item.selectedSize === size && item.selectedColor === color;

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [bills, setBills] = useState<Bill[]>(() => {
    try {
      const stored = localStorage.getItem('vidyut_bills');
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });

  /* Persist bills to localStorage */
  useEffect(() => {
    try { localStorage.setItem('vidyut_bills', JSON.stringify(bills)); }
    catch { /* quota exceeded */ }
  }, [bills]);

  const addToCart = useCallback((product: Product, selectedSize?: string, selectedColor?: string) => {
    const variant = product.variants?.find(v => v.size === selectedSize && v.color === selectedColor);
    const effectiveProduct = variant
      ? { ...product, price: variant.price, stock: variant.stock, sku: variant.sku }
      : product;
    setItems(prev => {
      const existing = prev.find(item => matchItem(item, product.id, selectedSize, selectedColor));
      if (existing) {
        return prev.map(item =>
          matchItem(item, product.id, selectedSize, selectedColor)
            ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product: effectiveProduct, quantity: 1, selectedSize, selectedColor }];
    });
  }, []);

  const removeFromCart = useCallback((productId: string, selectedSize?: string, selectedColor?: string) => {
    setItems(prev => prev.filter(item => !matchItem(item, productId, selectedSize, selectedColor)));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number, selectedSize?: string, selectedColor?: string) => {
    if (quantity <= 0) { removeFromCart(productId, selectedSize, selectedColor); return; }
    setItems(prev => prev.map(item =>
      matchItem(item, productId, selectedSize, selectedColor) ? { ...item, quantity } : item
    ));
  }, [removeFromCart]);

  const clearCart = useCallback(() => setItems([]), []);
  const getTotal = useCallback(() => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0), [items]);
  const getItemCount = useCallback(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);

  /** Generate a bill/quotation with GST and all line items */
  const generateBill = useCallback((
    customer: Customer, customNote: string, showPrices: boolean,
    customItems: CustomBillItem[], serviceItems: BillServiceItem[],
    gstRate: number, type: 'invoice' | 'quotation'
  ): Bill => {
    const productTotal = getTotal();
    const customTotal = customItems.reduce((sum, ci) => sum + ci.price * ci.quantity, 0);
    const serviceTotal = serviceItems.reduce((sum, si) => sum + si.amount * si.quantity, 0);
    const subtotal = productTotal + customTotal + serviceTotal;
    const gstAmount = subtotal * (gstRate / 100);
    const prefix = type === 'quotation' ? 'VQ' : 'VB';

    const bill: Bill = {
      id: `${prefix}-${Date.now()}`,
      billNumber: `${prefix}-${String(bills.length + 1).padStart(5, '0')}`,
      customer,
      items: [...items],
      customItems: [...customItems],
      serviceItems: [...serviceItems],
      subtotal,
      gstRate,
      gstAmount,
      total: subtotal + gstAmount,
      showPrices,
      customNote,
      createdAt: new Date().toISOString(),
      paymentStatus: type === 'quotation' ? 'Pending' : 'Pending',
      type,
    };

    setBills(prev => [bill, ...prev]);
    clearCart();
    return bill;
  }, [items, bills.length, getTotal, clearCart]);

  /** Update payment status of a bill */
  const updateBillStatus = useCallback((billId: string, status: Bill['paymentStatus']) => {
    setBills(prev => prev.map(b => b.id === billId ? { ...b, paymentStatus: status } : b));
  }, []);

  return (
    <CartContext.Provider value={{
      items, addToCart, removeFromCart, updateQuantity, clearCart,
      getTotal, getItemCount, bills, generateBill, updateBillStatus,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
