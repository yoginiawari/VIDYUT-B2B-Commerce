/**
 * AdminInventory — Product & stock management module.
 * Full CRUD for products, categories, stock tracking, low stock alerts.
 * Reuses existing AdminPage logic but in the new admin layout.
 */
import { useState, useRef } from 'react';
import { useAdmin } from '@/context/AdminContext';
import {
  Package, Plus, Search, Pencil, Trash2, ImagePlus, X,
  FolderPlus, AlertTriangle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Product } from '@/data/types';
import { toast } from 'sonner';

const AdminInventory = () => {
  const {
    products, addProduct, updateProduct, deleteProduct,
    categories, addCategory, addSubcategory, deleteCategory, deleteSubcategory,
  } = useAdmin();

  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('Package');
  const [newSubName, setNewSubName] = useState('');
  const [newSubCatId, setNewSubCatId] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const editFileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<Partial<Product>>({
    category: categories[0]?.id || '', subcategory: categories[0]?.subcategories[0]?.id || '',
    unit: 'piece', stock: 0, price: 0, image: '📦',
  });

  const selectedCat = categories.find(c => c.id === (editProduct?.category || form.category));
  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase()) ||
    p.brand?.toLowerCase().includes(search.toLowerCase())
  );

  const isImageUrl = (img: string) => img.startsWith('data:') || img.startsWith('http') || img.startsWith('/');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'new' | 'edit') => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error('Max 2MB'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result as string;
      if (target === 'new') setForm(p => ({ ...p, image: url }));
      else if (editProduct) setEditProduct(p => p ? { ...p, image: url } : null);
    };
    reader.readAsDataURL(file);
  };

  const handleAdd = () => {
    if (!form.name || !form.sku) { toast.error('Name & SKU required'); return; }
    addProduct({ ...form, id: `prod-${Date.now()}` } as Product);
    setShowAdd(false);
    setForm({ category: categories[0]?.id || '', subcategory: categories[0]?.subcategories[0]?.id || '', unit: 'piece', stock: 0, price: 0, image: '📦' });
    toast.success('Product added!');
  };

  const handleSaveEdit = () => {
    if (editProduct) { updateProduct(editProduct.id, editProduct); setEditProduct(null); toast.success('Updated!'); }
  };

  const lowStock = products.filter(p => p.stock < 10);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2">
            <Package className="h-6 w-6 text-primary" /> Inventory Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Products, categories & stock tracking</p>
        </div>
        <Dialog open={showAdd} onOpenChange={setShowAdd}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground gap-2"><Plus className="h-4 w-4" /> Add Product</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Add Product</DialogTitle></DialogHeader>
            <div className="grid gap-3">
              <div>
                <Label>Image</Label>
                <div className="flex items-center gap-3 mt-1">
                  <div className="h-14 w-14 rounded-lg bg-secondary flex items-center justify-center border border-border overflow-hidden">
                    {isImageUrl(form.image || '') ? <img src={form.image} alt="" className="h-full w-full object-contain" /> : <span className="text-xl">{form.image}</span>}
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}><ImagePlus className="mr-1 h-4 w-4" /> Upload</Button>
                  {isImageUrl(form.image || '') && <Button type="button" variant="ghost" size="sm" onClick={() => setForm(p => ({ ...p, image: '📦' }))}><X className="h-4 w-4" /></Button>}
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => handleImageUpload(e, 'new')} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Name *</Label><Input value={form.name || ''} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></div>
                <div><Label>SKU *</Label><Input value={form.sku || ''} onChange={e => setForm(p => ({ ...p, sku: e.target.value }))} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Category</Label>
                  <Select value={form.category} onValueChange={v => setForm(p => ({ ...p, category: v, subcategory: categories.find(c => c.id === v)?.subcategories[0]?.id || '' }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Subcategory</Label>
                  <Select value={form.subcategory} onValueChange={v => setForm(p => ({ ...p, subcategory: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{selectedCat?.subcategories.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><Label>Price (₹)</Label><Input type="number" value={form.price || ''} onChange={e => setForm(p => ({ ...p, price: Number(e.target.value) }))} /></div>
                <div><Label>Stock</Label><Input type="number" value={form.stock || ''} onChange={e => setForm(p => ({ ...p, stock: Number(e.target.value) }))} /></div>
                <div><Label>Unit</Label><Input value={form.unit || ''} onChange={e => setForm(p => ({ ...p, unit: e.target.value }))} /></div>
              </div>
              <div><Label>Brand</Label><Input value={form.brand || ''} onChange={e => setForm(p => ({ ...p, brand: e.target.value }))} /></div>
              <div><Label>Description</Label><Textarea value={form.description || ''} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} /></div>
              <Button onClick={handleAdd} className="bg-primary text-primary-foreground">Add Product</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-xs text-muted-foreground">Total Products</p>
          <p className="font-heading text-xl font-bold text-foreground">{products.length}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-xs text-muted-foreground">Categories</p>
          <p className="font-heading text-xl font-bold text-foreground">{categories.length}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-xs text-muted-foreground">Total Stock Value</p>
          <p className="font-heading text-xl font-bold text-primary">₹{products.reduce((s, p) => s + p.price * p.stock, 0).toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-xs text-muted-foreground">Low Stock</p>
          <p className="font-heading text-xl font-bold text-destructive">{lowStock.length}</p>
        </div>
      </div>

      <Tabs defaultValue="products">
        <TabsList>
          <TabsTrigger value="products">Products ({products.length})</TabsTrigger>
          <TabsTrigger value="categories">Categories ({categories.length})</TabsTrigger>
          {lowStock.length > 0 && <TabsTrigger value="lowstock">⚠️ Low Stock ({lowStock.length})</TabsTrigger>}
        </TabsList>

        <TabsContent value="products" className="mt-4">
          <div className="relative max-w-md mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." className="pl-10" />
          </div>
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-secondary">
                  <tr>
                    <th className="text-left p-3 font-medium text-muted-foreground">Product</th>
                    <th className="text-left p-3 font-medium text-muted-foreground hidden sm:table-cell">SKU</th>
                    <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">Category</th>
                    <th className="text-right p-3 font-medium text-muted-foreground">Price</th>
                    <th className="text-right p-3 font-medium text-muted-foreground">Stock</th>
                    <th className="text-right p-3 font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(product => (
                    <tr key={product.id} className="border-t border-border hover:bg-secondary/50">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          {isImageUrl(product.image) ? <img src={product.image} alt="" className="h-8 w-8 rounded object-contain bg-secondary" /> : <span className="text-lg">{product.image}</span>}
                          <div>
                            <span className="font-medium text-foreground text-sm">{product.name}</span>
                            {product.brand && <span className="text-xs text-muted-foreground block">{product.brand}</span>}
                          </div>
                        </div>
                      </td>
                      <td className="p-3 text-muted-foreground hidden sm:table-cell">{product.sku}</td>
                      <td className="p-3 text-muted-foreground capitalize hidden md:table-cell">{product.category}</td>
                      <td className="p-3 text-right text-foreground">₹{product.price}</td>
                      <td className="p-3 text-right">
                        <span className={product.stock < 10 ? 'text-destructive font-bold' : 'text-foreground'}>{product.stock}</span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex justify-end gap-1">
                          <Dialog>
                            <DialogTrigger asChild>
                              <button onClick={() => setEditProduct({ ...product })} className="p-1.5 rounded-lg hover:bg-secondary"><Pencil className="h-4 w-4 text-muted-foreground" /></button>
                            </DialogTrigger>
                            {editProduct?.id === product.id && (
                              <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                                <DialogHeader><DialogTitle>Edit Product</DialogTitle></DialogHeader>
                                <div className="grid gap-3">
                                  <div className="grid grid-cols-2 gap-3">
                                    <div><Label>Name</Label><Input value={editProduct.name} onChange={e => setEditProduct(p => p ? { ...p, name: e.target.value } : null)} /></div>
                                    <div><Label>SKU</Label><Input value={editProduct.sku} onChange={e => setEditProduct(p => p ? { ...p, sku: e.target.value } : null)} /></div>
                                  </div>
                                  <div className="grid grid-cols-3 gap-3">
                                    <div><Label>Price</Label><Input type="number" value={editProduct.price} onChange={e => setEditProduct(p => p ? { ...p, price: Number(e.target.value) } : null)} /></div>
                                    <div><Label>Stock</Label><Input type="number" value={editProduct.stock} onChange={e => setEditProduct(p => p ? { ...p, stock: Number(e.target.value) } : null)} /></div>
                                    <div><Label>Unit</Label><Input value={editProduct.unit} onChange={e => setEditProduct(p => p ? { ...p, unit: e.target.value } : null)} /></div>
                                  </div>
                                  <div><Label>Brand</Label><Input value={editProduct.brand || ''} onChange={e => setEditProduct(p => p ? { ...p, brand: e.target.value } : null)} /></div>
                                  <div><Label>Description</Label><Textarea value={editProduct.description} onChange={e => setEditProduct(p => p ? { ...p, description: e.target.value } : null)} /></div>
                                  <Button onClick={handleSaveEdit} className="bg-primary text-primary-foreground">Save Changes</Button>
                                </div>
                              </DialogContent>
                            )}
                          </Dialog>
                          <button onClick={() => { deleteProduct(product.id); toast.success('Deleted'); }} className="p-1.5 rounded-lg hover:bg-destructive/10">
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="categories" className="mt-4 space-y-4">
          {/* Add Category */}
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="font-heading font-bold text-foreground mb-3">Add Category</h3>
            <div className="flex gap-2">
              <Input value={newCatName} onChange={e => setNewCatName(e.target.value)} placeholder="Category name" className="max-w-xs" />
              <Button onClick={() => {
                if (!newCatName.trim()) { toast.error('Name required'); return; }
                addCategory({ id: newCatName.toLowerCase().replace(/\s+/g, '-'), name: newCatName.trim(), icon: newCatIcon, subcategories: [] });
                setNewCatName('');
                toast.success('Category added!');
              }} className="bg-primary text-primary-foreground"><FolderPlus className="mr-1 h-4 w-4" /> Add</Button>
            </div>
          </div>

          {/* Add Subcategory */}
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="font-heading font-bold text-foreground mb-3">Add Subcategory</h3>
            <div className="flex gap-2 flex-wrap">
              <Select value={newSubCatId} onValueChange={setNewSubCatId}>
                <SelectTrigger className="w-40"><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>{categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
              <Input value={newSubName} onChange={e => setNewSubName(e.target.value)} placeholder="Subcategory name" className="max-w-xs" />
              <Button onClick={() => {
                if (!newSubName.trim() || !newSubCatId) { toast.error('Select category & enter name'); return; }
                addSubcategory(newSubCatId, { id: newSubName.toLowerCase().replace(/\s+/g, '-'), name: newSubName.trim(), categoryId: newSubCatId });
                setNewSubName('');
                toast.success('Subcategory added!');
              }} variant="outline"><Plus className="mr-1 h-4 w-4" /> Add</Button>
            </div>
          </div>

          {/* Category List */}
          <div className="space-y-3">
            {categories.map(cat => (
              <div key={cat.id} className="bg-card border border-border rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-foreground capitalize">{cat.name}</h3>
                  <button onClick={() => { deleteCategory(cat.id); toast.success('Deleted'); }} className="p-1 rounded hover:bg-destructive/10">
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {cat.subcategories.map(sub => (
                    <span key={sub.id} className="text-xs bg-secondary text-muted-foreground px-3 py-1 rounded-full flex items-center gap-1.5">
                      {sub.name}
                      <button onClick={() => { deleteSubcategory(cat.id, sub.id); toast.success('Deleted'); }} className="hover:text-destructive">
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {lowStock.length > 0 && (
          <TabsContent value="lowstock" className="mt-4">
            <div className="space-y-2">
              {lowStock.map(p => (
                <div key={p.id} className="bg-card border border-destructive/20 rounded-xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{isImageUrl(p.image) ? '📦' : p.image}</span>
                    <div>
                      <p className="font-medium text-foreground">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.sku} · {p.brand || 'No brand'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-destructive">{p.stock} left</p>
                    <p className="text-xs text-muted-foreground">₹{p.price}/{p.unit}</p>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
};

export default AdminInventory;
