/**
 * AdminBilling — Billing system with GST, payment tracking, quotation support.
 * VIDYUT B2B Commerce Platform.
 */
import { useCart } from '@/context/CartContext';
import { useAdmin } from '@/context/AdminContext';
import { Link } from 'react-router-dom';
import {
  FileText, Search, Plus, Eye, Download, IndianRupee,
  CheckCircle2, Clock, AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { Customer, CustomBillItem, BillServiceItem, Bill } from '@/data/types';

const GST_RATES = [0, 5, 12, 18, 28];
const PAYMENT_STATUSES = ['Paid', 'Pending', 'Partial', 'Overdue'] as const;
const PAYMENT_COLORS: Record<string, string> = {
  'Paid': 'bg-primary/15 text-primary',
  'Pending': 'bg-warning/15 text-foreground',
  'Partial': 'bg-secondary text-foreground',
  'Overdue': 'bg-destructive/15 text-destructive',
};

const AdminBilling = () => {
  const { bills, items, getTotal, generateBill, addToCart, clearCart, updateBillStatus } = useCart();
  const { products, services } = useAdmin();
  const [search, setSearch] = useState('');
  const [filterPayment, setFilterPayment] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [showCreate, setShowCreate] = useState(false);

  const [customer, setCustomer] = useState<Partial<Customer>>({});
  const [gstRate, setGstRate] = useState(18);
  const [customNote, setCustomNote] = useState('');
  const [showPrices, setShowPrices] = useState(true);
  const [billType, setBillType] = useState<'invoice' | 'quotation'>('invoice');
  const [customItems, setCustomItems] = useState<CustomBillItem[]>([]);
  const [serviceItems, setServiceItems] = useState<BillServiceItem[]>([]);

  const addCustomItem = () => setCustomItems(prev => [...prev, { id: `ci-${Date.now()}`, description: '', quantity: 1, price: 0 }]);
  const addServiceItem = (serviceId: string) => {
    const svc = services.find(s => s.id === serviceId);
    if (!svc) return;
    setServiceItems(prev => [...prev, { serviceId: svc.id, name: svc.name, amount: svc.amount, quantity: 1 }]);
  };

  const handleCreateBill = () => {
    if (!customer.name || !customer.phone) { toast.error('Customer name and phone required'); return; }
    const bill = generateBill(
      { ...customer, id: `CUST-${Date.now()}` } as Customer,
      customNote, showPrices,
      customItems.filter(ci => ci.description),
      serviceItems, gstRate, billType
    );
    setShowCreate(false);
    resetForm();
    toast.success(`${billType === 'quotation' ? 'Quotation' : 'Bill'} ${bill.billNumber} created`);
  };

  const resetForm = () => {
    setCustomer({}); setGstRate(18); setCustomNote(''); setShowPrices(true);
    setCustomItems([]); setServiceItems([]); setBillType('invoice');
  };

  const subtotal = getTotal() +
    customItems.reduce((s, ci) => s + ci.price * ci.quantity, 0) +
    serviceItems.reduce((s, si) => s + si.amount * si.quantity, 0);
  const gstAmount = subtotal * (gstRate / 100);
  const grandTotal = subtotal + gstAmount;

  const filtered = useMemo(() => {
    return bills.filter(b => {
      const matchSearch = !search || b.billNumber.toLowerCase().includes(search.toLowerCase()) || b.customer.name.toLowerCase().includes(search.toLowerCase());
      const matchPayment = filterPayment === 'all' || b.paymentStatus === filterPayment;
      const matchType = filterType === 'all' || b.type === filterType;
      return matchSearch && matchPayment && matchType;
    });
  }, [bills, search, filterPayment, filterType]);

  const totalRevenue = bills.filter(b => b.type === 'invoice').reduce((s, b) => s + b.total, 0);
  const paidBills = bills.filter(b => b.paymentStatus === 'Paid').length;
  const pendingBills = bills.filter(b => b.paymentStatus === 'Pending').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-heading text-xl font-bold text-foreground flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" /> Billing
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">Invoices, quotations & payments</p>
        </div>
        <Dialog open={showCreate} onOpenChange={setShowCreate}>
          <DialogTrigger asChild>
            <Button className="gap-2 text-xs"><Plus className="h-3.5 w-3.5" /> New Bill</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle className="text-sm">Create {billType === 'quotation' ? 'Quotation' : 'Invoice'}</DialogTitle></DialogHeader>
            <div className="grid gap-4">
              {/* Type selector */}
              <div className="flex gap-2">
                <button onClick={() => setBillType('invoice')} className={`flex-1 py-2 rounded-md text-xs font-medium transition-colors ${billType === 'invoice' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-foreground'}`}>Invoice</button>
                <button onClick={() => setBillType('quotation')} className={`flex-1 py-2 rounded-md text-xs font-medium transition-colors ${billType === 'quotation' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-foreground'}`}>Quotation</button>
              </div>

              {/* Customer */}
              <div className="bg-secondary rounded-lg p-3">
                <h4 className="text-xs font-medium text-foreground mb-2">Customer</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div><Label className="text-[10px]">Name *</Label><Input value={customer.name || ''} onChange={e => setCustomer(p => ({ ...p, name: e.target.value }))} className="h-8 text-xs mt-0.5" /></div>
                  <div><Label className="text-[10px]">Phone *</Label><Input value={customer.phone || ''} onChange={e => setCustomer(p => ({ ...p, phone: e.target.value }))} className="h-8 text-xs mt-0.5" /></div>
                  <div><Label className="text-[10px]">Email</Label><Input value={customer.email || ''} onChange={e => setCustomer(p => ({ ...p, email: e.target.value }))} className="h-8 text-xs mt-0.5" /></div>
                  <div><Label className="text-[10px]">Address</Label><Input value={customer.address || ''} onChange={e => setCustomer(p => ({ ...p, address: e.target.value }))} className="h-8 text-xs mt-0.5" /></div>
                </div>
              </div>

              {/* Products */}
              <div className="bg-secondary rounded-lg p-3">
                <h4 className="text-xs font-medium text-foreground mb-2">Products</h4>
                <Select onValueChange={v => { const prod = products.find(p => p.id === v); if (prod) addToCart(prod); }}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Add product..." /></SelectTrigger>
                  <SelectContent>{products.map(p => <SelectItem key={p.id} value={p.id} className="text-xs">{p.name} — {'\u20B9'}{p.price}</SelectItem>)}</SelectContent>
                </Select>
                {items.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {items.map((item, i) => (
                      <div key={i} className="flex items-center justify-between bg-card p-2 rounded text-xs">
                        <span className="text-foreground">{item.product.name} x{item.quantity}</span>
                        <span className="font-medium">{'\u20B9'}{(item.product.price * item.quantity).toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Services */}
              <div className="bg-secondary rounded-lg p-3">
                <h4 className="text-xs font-medium text-foreground mb-2">Services</h4>
                <Select onValueChange={addServiceItem}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Add service..." /></SelectTrigger>
                  <SelectContent>{services.map(s => <SelectItem key={s.id} value={s.id} className="text-xs">{s.name} — {'\u20B9'}{s.amount}</SelectItem>)}</SelectContent>
                </Select>
                {serviceItems.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {serviceItems.map((si, i) => (
                      <div key={i} className="flex justify-between bg-card p-2 rounded text-xs">
                        <span>{si.name}</span><span className="font-medium">{'\u20B9'}{si.amount}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Custom Items */}
              <div className="bg-secondary rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-medium text-foreground">Custom Items</h4>
                  <Button variant="outline" size="sm" onClick={addCustomItem} className="h-7 text-[10px]"><Plus className="h-3 w-3 mr-1" /> Add</Button>
                </div>
                {customItems.map((ci, i) => (
                  <div key={ci.id} className="grid grid-cols-3 gap-2 mb-1.5">
                    <Input placeholder="Description" value={ci.description} className="h-7 text-[10px]" onChange={e => { const arr = [...customItems]; arr[i] = { ...arr[i], description: e.target.value }; setCustomItems(arr); }} />
                    <Input type="number" placeholder="Qty" value={ci.quantity || ''} className="h-7 text-[10px]" onChange={e => { const arr = [...customItems]; arr[i] = { ...arr[i], quantity: Number(e.target.value) }; setCustomItems(arr); }} />
                    <Input type="number" placeholder="Rate" value={ci.price || ''} className="h-7 text-[10px]" onChange={e => { const arr = [...customItems]; arr[i] = { ...arr[i], price: Number(e.target.value) }; setCustomItems(arr); }} />
                  </div>
                ))}
              </div>

              {/* GST */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-[10px]">GST Rate</Label>
                  <Select value={String(gstRate)} onValueChange={v => setGstRate(Number(v))}>
                    <SelectTrigger className="h-8 text-xs mt-0.5"><SelectValue /></SelectTrigger>
                    <SelectContent>{GST_RATES.map(r => <SelectItem key={r} value={String(r)} className="text-xs">{r}%</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 text-xs text-foreground">
                    <input type="checkbox" checked={showPrices} onChange={e => setShowPrices(e.target.checked)} className="rounded" />
                    Show prices
                  </label>
                </div>
              </div>

              <div><Label className="text-[10px]">Notes</Label><Textarea value={customNote} onChange={e => setCustomNote(e.target.value)} className="text-xs mt-0.5" /></div>

              {/* Summary */}
              <div className="bg-card border border-border rounded-lg p-3 text-xs">
                <div className="space-y-1">
                  <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{'\u20B9'}{subtotal.toLocaleString('en-IN')}</span></div>
                  {gstRate > 0 && <div className="flex justify-between"><span className="text-muted-foreground">GST ({gstRate}%)</span><span>{'\u20B9'}{gstAmount.toLocaleString('en-IN')}</span></div>}
                  <div className="flex justify-between font-bold text-sm border-t border-border pt-2 mt-1">
                    <span>Total</span><span className="text-primary">{'\u20B9'}{grandTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              <Button onClick={handleCreateBill} className="text-xs">Generate {billType === 'quotation' ? 'Quotation' : 'Invoice'}</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-card border border-border rounded-lg p-3">
          <p className="text-[10px] text-muted-foreground">Total Bills</p>
          <p className="font-heading text-xl font-bold text-foreground">{bills.length}</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-3">
          <p className="text-[10px] text-muted-foreground">Revenue</p>
          <p className="font-heading text-xl font-bold text-primary">{'\u20B9'}{totalRevenue.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-3">
          <div className="flex items-center gap-1 mb-0.5"><CheckCircle2 className="h-3 w-3 text-primary" /><p className="text-[10px] text-muted-foreground">Paid</p></div>
          <p className="font-heading text-xl font-bold text-primary">{paidBills}</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-3">
          <div className="flex items-center gap-1 mb-0.5"><Clock className="h-3 w-3 text-warning" /><p className="text-[10px] text-muted-foreground">Pending</p></div>
          <p className="font-heading text-xl font-bold text-foreground">{pendingBills}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="pl-9 h-8 text-xs" />
        </div>
        <Select value={filterPayment} onValueChange={setFilterPayment}>
          <SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>{['all', ...PAYMENT_STATUSES].map(s => <SelectItem key={s} value={s} className="text-xs">{s === 'all' ? 'All Status' : s}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-xs">All Types</SelectItem>
            <SelectItem value="invoice" className="text-xs">Invoices</SelectItem>
            <SelectItem value="quotation" className="text-xs">Quotations</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Bill List */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <FileText className="h-10 w-10 mx-auto mb-3 opacity-20" />
          <p className="text-xs">{bills.length === 0 ? 'No bills yet' : 'No matching bills'}</p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-secondary">
                <tr>
                  <th className="text-left p-2.5 font-medium text-muted-foreground">Bill #</th>
                  <th className="text-left p-2.5 font-medium text-muted-foreground">Customer</th>
                  <th className="text-left p-2.5 font-medium text-muted-foreground hidden sm:table-cell">Type</th>
                  <th className="text-left p-2.5 font-medium text-muted-foreground hidden md:table-cell">Date</th>
                  <th className="text-center p-2.5 font-medium text-muted-foreground">Status</th>
                  <th className="text-right p-2.5 font-medium text-muted-foreground">Amount</th>
                  <th className="text-right p-2.5 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(bill => (
                  <tr key={bill.id} className="border-t border-border hover:bg-secondary/50">
                    <td className="p-2.5 font-medium text-foreground">{bill.billNumber}</td>
                    <td className="p-2.5 text-foreground">{bill.customer.name}</td>
                    <td className="p-2.5 text-muted-foreground capitalize hidden sm:table-cell">{bill.type}</td>
                    <td className="p-2.5 text-muted-foreground hidden md:table-cell">{new Date(bill.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="p-2.5 text-center">
                      <Select value={bill.paymentStatus} onValueChange={v => updateBillStatus(bill.id, v as Bill['paymentStatus'])}>
                        <SelectTrigger className={`h-6 w-20 text-[10px] rounded-full ${PAYMENT_COLORS[bill.paymentStatus] || ''}`}><SelectValue /></SelectTrigger>
                        <SelectContent>{PAYMENT_STATUSES.map(s => <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>)}</SelectContent>
                      </Select>
                    </td>
                    <td className="p-2.5 text-right font-bold text-foreground">{'\u20B9'}{bill.total.toLocaleString('en-IN')}</td>
                    <td className="p-2.5 text-right">
                      <Link to={`/bill/${bill.id}`}>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0"><Eye className="h-3.5 w-3.5" /></Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBilling;
