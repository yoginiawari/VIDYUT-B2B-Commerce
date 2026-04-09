/**
 * CartPage — Bill generation with product, service, and custom items.
 * Updated for VIDYUT B2B Commerce. No emojis.
 */
import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { useAdmin } from '@/context/AdminContext';
import { Minus, Plus, Trash2, Receipt, PlusCircle, X, Wrench, ArrowLeft, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Link, useNavigate } from 'react-router-dom';
import { Customer, CustomBillItem, BillServiceItem } from '@/data/types';
import { toast } from 'sonner';
import { Textarea } from '@/components/ui/textarea';

const CartPage = () => {
  const { items, updateQuantity, removeFromCart, getTotal, generateBill } = useCart();
  const { services } = useAdmin();
  const navigate = useNavigate();
  const [showCheckout, setShowCheckout] = useState(false);
  const [showPrices, setShowPrices] = useState(true);
  const [customNote, setCustomNote] = useState('');
  const [gstRate, setGstRate] = useState(18);
  const [billType, setBillType] = useState<'invoice' | 'quotation'>('invoice');
  const [customItems, setCustomItems] = useState<CustomBillItem[]>([]);
  const [serviceItems, setServiceItems] = useState<BillServiceItem[]>([]);
  const [customer, setCustomer] = useState<Customer>({ id: '', name: '', phone: '', email: '', address: '' });

  const addCustomItem = () => setCustomItems(prev => [...prev, { id: `ci-${Date.now()}`, description: '', quantity: 1, price: 0 }]);
  const updateCustomItem = (id: string, updates: Partial<CustomBillItem>) => setCustomItems(prev => prev.map(ci => ci.id === id ? { ...ci, ...updates } : ci));
  const removeCustomItem = (id: string) => setCustomItems(prev => prev.filter(ci => ci.id !== id));

  const addServiceItem = (svcId: string) => {
    const svc = services.find(s => s.id === svcId);
    if (!svc) return;
    const existing = serviceItems.find(si => si.serviceId === svcId);
    if (existing) {
      setServiceItems(prev => prev.map(si => si.serviceId === svcId ? { ...si, quantity: si.quantity + 1 } : si));
    } else {
      setServiceItems(prev => [...prev, { serviceId: svc.id, name: svc.name, amount: svc.amount, quantity: 1 }]);
    }
  };
  const updateServiceQty = (svcId: string, qty: number) => {
    if (qty <= 0) { setServiceItems(prev => prev.filter(si => si.serviceId !== svcId)); return; }
    setServiceItems(prev => prev.map(si => si.serviceId === svcId ? { ...si, quantity: qty } : si));
  };
  const removeServiceItem = (svcId: string) => setServiceItems(prev => prev.filter(si => si.serviceId !== svcId));

  const customTotal = customItems.reduce((sum, ci) => sum + ci.price * ci.quantity, 0);
  const serviceTotal = serviceItems.reduce((sum, si) => sum + si.amount * si.quantity, 0);

  const handleGenerateBill = () => {
    if (!customer.name || !customer.phone) { toast.error('Customer name and phone required'); return; }
    const bill = generateBill(
      { ...customer, id: `CUST-${Date.now()}` },
      customNote, showPrices,
      customItems.filter(ci => ci.description.trim()),
      serviceItems, gstRate, billType
    );
    toast.success(`${billType === 'quotation' ? 'Quotation' : 'Bill'} ${bill.billNumber} generated`);
    navigate(`/bill/${bill.id}`);
  };

  const hasContent = items.length > 0 || customItems.length > 0 || serviceItems.length > 0;

  if (!hasContent) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center">
          <Receipt className="h-12 w-12 mx-auto mb-3 text-muted-foreground/30" />
          <h2 className="font-heading text-lg font-bold text-foreground mb-2">No Items Added</h2>
          <p className="text-sm text-muted-foreground mb-4">Add products or services to generate a bill</p>
          <Link to="/products"><Button>Browse Products</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-4">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/products" className="p-2 rounded-lg hover:bg-secondary"><ArrowLeft className="h-4 w-4" /></Link>
          <h1 className="font-heading text-lg font-bold text-foreground">Bill Items</h1>
        </div>

        {/* Product Items */}
        {items.length > 0 && (
          <div className="space-y-2 mb-6">
            <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Products ({items.length})</h3>
            {items.map((item, idx) => (
              <div key={`${item.product.id}-${idx}`} className="bg-card rounded-lg border border-border p-3 flex items-center gap-3">
                <div className="h-10 w-10 rounded bg-secondary overflow-hidden shrink-0">
                  {(item.product.image.startsWith('http') || item.product.image.startsWith('data:')) ? (
                    <img src={item.product.image} alt="" className="h-full w-full object-cover" />
                  ) : <div className="h-full w-full bg-muted" />}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-xs text-foreground truncate">{item.product.name}</h3>
                  {(item.selectedSize || item.selectedColor) && (
                    <p className="text-[10px] text-primary">{item.selectedSize}{item.selectedColor ? ` / ${item.selectedColor}` : ''}</p>
                  )}
                  <p className="text-xs font-bold text-foreground">{'\u20B9'}{(item.product.price * item.quantity).toLocaleString('en-IN')}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => updateQuantity(item.product.id, item.quantity - 1, item.selectedSize, item.selectedColor)} className="p-1 rounded bg-secondary hover:bg-muted"><Minus className="h-3 w-3" /></button>
                  <span className="w-6 text-center font-bold text-xs">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.product.id, item.quantity + 1, item.selectedSize, item.selectedColor)} className="p-1 rounded bg-secondary hover:bg-muted"><Plus className="h-3 w-3" /></button>
                  <button onClick={() => removeFromCart(item.product.id, item.selectedSize, item.selectedColor)} className="p-1 ml-1 rounded hover:bg-destructive/10 text-destructive"><Trash2 className="h-3 w-3" /></button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Service Items */}
        {serviceItems.length > 0 && (
          <div className="mb-6">
            <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Services</h3>
            {serviceItems.map(si => (
              <div key={si.serviceId} className="bg-card rounded-lg border border-border p-3 flex items-center gap-3 mb-2">
                <Wrench className="h-4 w-4 text-primary shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground">{si.name}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => updateServiceQty(si.serviceId, si.quantity - 1)} className="p-1 rounded bg-secondary"><Minus className="h-3 w-3" /></button>
                  <span className="w-6 text-center text-xs font-bold">{si.quantity}</span>
                  <button onClick={() => updateServiceQty(si.serviceId, si.quantity + 1)} className="p-1 rounded bg-secondary"><Plus className="h-3 w-3" /></button>
                  <button onClick={() => removeServiceItem(si.serviceId)} className="p-1 ml-1 rounded hover:bg-destructive/10 text-destructive"><Trash2 className="h-3 w-3" /></button>
                </div>
                <span className="text-xs font-bold text-foreground">{'\u20B9'}{(si.amount * si.quantity).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        )}

        {/* Add services */}
        {services.length > 0 && (
          <div className="mb-6">
            <p className="text-[10px] text-muted-foreground mb-2 uppercase tracking-wider">Add service</p>
            <div className="flex flex-wrap gap-1.5">
              {services.map(svc => (
                <button key={svc.id} onClick={() => addServiceItem(svc.id)}
                  className="text-[11px] px-2.5 py-1 rounded border border-border text-foreground hover:bg-secondary">
                  {svc.name} — {'\u20B9'}{svc.amount}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Custom Items */}
        {customItems.length > 0 && (
          <div className="mb-4">
            <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Custom Items</h3>
            {customItems.map(ci => (
              <div key={ci.id} className="flex items-center gap-2 mb-2">
                <Input value={ci.description} onChange={e => updateCustomItem(ci.id, { description: e.target.value })} placeholder="Description" className="flex-1 text-xs h-8" />
                <Input type="number" value={ci.quantity || ''} onChange={e => updateCustomItem(ci.id, { quantity: Number(e.target.value) })} placeholder="Qty" className="w-14 text-xs h-8" />
                <Input type="number" value={ci.price || ''} onChange={e => updateCustomItem(ci.id, { price: Number(e.target.value) })} placeholder="Rate" className="w-20 text-xs h-8" />
                <button onClick={() => removeCustomItem(ci.id)} className="p-1 text-destructive"><X className="h-3.5 w-3.5" /></button>
              </div>
            ))}
          </div>
        )}

        <Button variant="outline" onClick={addCustomItem} className="w-full mb-6 text-xs h-9">
          <PlusCircle className="mr-2 h-3.5 w-3.5" /> Add Custom Item
        </Button>

        {/* Summary */}
        <div className="bg-card rounded-lg border border-border p-4 mb-4">
          <div className="space-y-1.5 text-sm">
            {items.length > 0 && <div className="flex justify-between"><span className="text-muted-foreground text-xs">Products</span><span className="text-xs">{'\u20B9'}{getTotal().toLocaleString('en-IN')}</span></div>}
            {serviceTotal > 0 && <div className="flex justify-between"><span className="text-muted-foreground text-xs">Services</span><span className="text-xs">{'\u20B9'}{serviceTotal.toLocaleString('en-IN')}</span></div>}
            {customTotal > 0 && <div className="flex justify-between"><span className="text-muted-foreground text-xs">Custom</span><span className="text-xs">{'\u20B9'}{customTotal.toLocaleString('en-IN')}</span></div>}
            <div className="border-t border-border pt-2 flex justify-between font-bold">
              <span className="text-sm">Total</span><span className="text-sm">{'\u20B9'}{(getTotal() + customTotal + serviceTotal).toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {!showCheckout ? (
          <Button onClick={() => setShowCheckout(true)} className="w-full h-10 font-medium">
            <Receipt className="mr-2 h-4 w-4" /> Generate Bill
          </Button>
        ) : (
          <div className="bg-card rounded-lg border border-border p-4 space-y-4">
            <h3 className="text-sm font-medium text-foreground">Customer Details</h3>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs">Name *</Label><Input value={customer.name} onChange={e => setCustomer(p => ({ ...p, name: e.target.value }))} className="text-sm mt-1" /></div>
              <div><Label className="text-xs">Phone *</Label><Input value={customer.phone} onChange={e => setCustomer(p => ({ ...p, phone: e.target.value }))} className="text-sm mt-1" /></div>
              <div className="col-span-2"><Label className="text-xs">Address</Label><Input value={customer.address || ''} onChange={e => setCustomer(p => ({ ...p, address: e.target.value }))} className="text-sm mt-1" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">GST Rate (%)</Label>
                <select value={gstRate} onChange={e => setGstRate(Number(e.target.value))} className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm mt-1">
                  {[0, 5, 12, 18, 28].map(r => <option key={r} value={r}>{r}%</option>)}
                </select>
              </div>
              <div>
                <Label className="text-xs">Document Type</Label>
                <select value={billType} onChange={e => setBillType(e.target.value as 'invoice' | 'quotation')} className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm mt-1">
                  <option value="invoice">Invoice</option>
                  <option value="quotation">Quotation</option>
                </select>
              </div>
            </div>
            <div>
              <Label className="text-xs">Notes</Label>
              <Textarea value={customNote} onChange={e => setCustomNote(e.target.value)} className="text-sm mt-1 min-h-[60px]" />
            </div>
            <div className="flex items-center justify-between bg-secondary rounded-lg px-3 py-2">
              <Label className="text-xs">Show prices</Label>
              <Switch checked={showPrices} onCheckedChange={setShowPrices} />
            </div>
            <Button onClick={handleGenerateBill} className="w-full h-10 font-medium">
              Generate {billType === 'quotation' ? 'Quotation' : 'Invoice'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
