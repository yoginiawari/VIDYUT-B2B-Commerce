/**
 * AdminContext — Central state management for VIDYUT B2B Commerce.
 * Uses localStorage for persistence. No backend dependency.
 */
import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Product, Category, Subcategory, Contact, Service } from '@/data/types';
import { products as initialProducts, categories as initialCategories } from '@/data/products';

/* ── localStorage helpers ── */
function loadState<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

function saveState(key: string, data: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch { /* quota exceeded — silently fail */ }
}

/* ── Context type ── */
interface AdminContextType {
  products: Product[];
  addProduct: (product: Product) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  categories: Category[];
  addCategory: (cat: Category) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  addSubcategory: (categoryId: string, sub: Subcategory) => void;
  deleteSubcategory: (categoryId: string, subId: string) => void;
  contacts: Contact[];
  addContact: (contact: Contact) => void;
  updateContact: (id: string, updates: Partial<Contact>) => void;
  deleteContact: (id: string) => void;
  services: Service[];
  addService: (service: Service) => void;
  updateService: (id: string, updates: Partial<Service>) => void;
  deleteService: (id: string) => void;
  isAdmin: boolean;
  loading: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

/* ── Default admin credentials (local-only auth) ── */
// Updated per user request
const ADMIN_EMAIL = 'yoginiawari@gmail.com';
const ADMIN_PASS = 'Yogini@2002';

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => loadState('vidyut_products', initialProducts));
  const [categories, setCategories] = useState<Category[]>(() => loadState('vidyut_categories', initialCategories));
  const [contacts, setContacts] = useState<Contact[]>(() => loadState('vidyut_contacts', []));
  const [services, setServices] = useState<Service[]>(() => loadState('vidyut_services', []));
  const [isAdmin, setIsAdmin] = useState(() => loadState('vidyut_auth', false));
  const [loading] = useState(false);

  /* Persist state to localStorage on every change */
  useEffect(() => { saveState('vidyut_products', products); }, [products]);
  useEffect(() => { saveState('vidyut_categories', categories); }, [categories]);
  useEffect(() => { saveState('vidyut_contacts', contacts); }, [contacts]);
  useEffect(() => { saveState('vidyut_services', services); }, [services]);

  /* ── Product CRUD ── */
  const addProduct = useCallback((product: Product) => setProducts(prev => [...prev, product]), []);
  const updateProduct = useCallback((id: string, updates: Partial<Product>) =>
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p)), []);
  const deleteProduct = useCallback((id: string) => setProducts(prev => prev.filter(p => p.id !== id)), []);

  /* ── Category CRUD ── */
  const addCategory = useCallback((cat: Category) => setCategories(prev => [...prev, cat]), []);
  const updateCategory = useCallback((id: string, updates: Partial<Category>) =>
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c)), []);
  const deleteCategory = useCallback((id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
    setProducts(prev => prev.filter(p => p.category !== id));
  }, []);
  const addSubcategory = useCallback((categoryId: string, sub: Subcategory) => {
    setCategories(prev => prev.map(c =>
      c.id === categoryId ? { ...c, subcategories: [...c.subcategories, sub] } : c
    ));
  }, []);
  const deleteSubcategory = useCallback((categoryId: string, subId: string) => {
    setCategories(prev => prev.map(c =>
      c.id === categoryId ? { ...c, subcategories: c.subcategories.filter(s => s.id !== subId) } : c
    ));
  }, []);

  /* ── Contact CRUD ── */
  const addContact = useCallback((contact: Contact) => setContacts(prev => [...prev, contact]), []);
  const updateContact = useCallback((id: string, updates: Partial<Contact>) =>
    setContacts(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c)), []);
  const deleteContact = useCallback((id: string) => setContacts(prev => prev.filter(c => c.id !== id)), []);

  /* ── Service CRUD ── */
  const addService = useCallback((service: Service) => setServices(prev => [...prev, service]), []);
  const updateService = useCallback((id: string, updates: Partial<Service>) =>
    setServices(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s)), []);
  const deleteService = useCallback((id: string) => setServices(prev => prev.filter(s => s.id !== id)), []);

  /* ── Auth (local credentials check) ── */
  const login = useCallback((email: string, password: string): boolean => {
    if (email === ADMIN_EMAIL && password === ADMIN_PASS) {
      setIsAdmin(true);
      saveState('vidyut_auth', true);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setIsAdmin(false);
    saveState('vidyut_auth', false);
  }, []);

  return (
    <AdminContext.Provider value={{
      products, addProduct, updateProduct, deleteProduct,
      categories, addCategory, updateCategory, deleteCategory, addSubcategory, deleteSubcategory,
      contacts, addContact, updateContact, deleteContact,
      services, addService, updateService, deleteService,
      isAdmin, loading, login, logout,
    }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
};
