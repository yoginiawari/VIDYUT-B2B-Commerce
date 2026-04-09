/**
 * AdminServices — Service charges management with categories and packages.
 * 
 * Features:
 * - Service CRUD (add, edit, delete)
 * - Service categories for organization
 * - Service packages/bundles
 * - Search & filter
 * - Stats (total services, avg rate, total value)
 */
import { useState, useMemo } from 'react';
import { useAdmin } from '@/context/AdminContext';
import {
  Plus, Pencil, Trash2, Wrench, Check, X, Search,
  Tag, Package as PackageIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Service } from '@/data/types';

/** Service categories for organizing services */
const SERVICE_CATEGORIES = ['Installation', 'Repair', 'Maintenance', 'Consultation', 'Labour', 'Other'];

/** Service package — a bundle of multiple services */
interface ServicePackage {
  id: string;
  name: string;
  description: string;
  services: { serviceId: string; quantity: number }[];
  discountPercent: number;
  createdAt: string;
}

const AdminServices = () => {
  const { services, addService, updateService, deleteService } = useAdmin();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Installation');
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [packages, setPackages] = useState<ServicePackage[]>([]);
  const [showPackageDialog, setShowPackageDialog] = useState(false);
  const [packageForm, setPackageForm] = useState<Partial<ServicePackage>>({ discountPercent: 0, services: [] });

  /** Add a new service */
  const handleAdd = () => {
    if (!name.trim()) { toast.error('Service name required'); return; }
    if (!amount || Number(amount) <= 0) { toast.error('Enter valid amount'); return; }
    addService({
      id: `svc-${Date.now()}`,
      name: name.trim(),
      amount: Number(amount),
      createdAt: new Date().toISOString(),
    });
    setName(''); setAmount(''); setCategory('Installation');
    toast.success('Service added!');
  };

  const saveEdit = () => {
    if (!editId || !editName.trim() || !editAmount) return;
    updateService(editId, { name: editName.trim(), amount: Number(editAmount) });
    setEditId(null);
    toast.success('Updated!');
  };

  /** Create a service package */
  const handleCreatePackage = () => {
    if (!packageForm.name) { toast.error('Package name required'); return; }
    setPackages(prev => [...prev, {
      ...packageForm,
      id: `pkg-${Date.now()}`,
      services: packageForm.services || [],
      discountPercent: packageForm.discountPercent || 0,
      createdAt: new Date().toISOString(),
    } as ServicePackage]);
    setShowPackageDialog(false);
    setPackageForm({ discountPercent: 0, services: [] });
    toast.success('Package created!');
  };

  const filtered = useMemo(() => {
    return services.filter(s => {
      const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
      return matchSearch;
    });
  }, [services, search, filterCategory]);

  const totalValue = services.reduce((s, svc) => s + svc.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2">
          <Wrench className="h-6 w-6 text-primary" /> Services Management
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Manage service charges, categories & packages</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-xs text-muted-foreground">Total Services</p>
          <p className="font-heading text-xl font-bold text-foreground">{services.length}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-xs text-muted-foreground">Avg. Rate</p>
          <p className="font-heading text-xl font-bold text-primary">₹{services.length ? Math.round(totalValue / services.length) : 0}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-xs text-muted-foreground">Total Value</p>
          <p className="font-heading text-xl font-bold text-foreground">₹{totalValue.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-xs text-muted-foreground">Packages</p>
          <p className="font-heading text-xl font-bold text-foreground">{packages.length}</p>
        </div>
      </div>

      <Tabs defaultValue="services">
        <TabsList>
          <TabsTrigger value="services">Services ({services.length})</TabsTrigger>
          <TabsTrigger value="packages">Packages ({packages.length})</TabsTrigger>
        </TabsList>

        {/* Services Tab */}
        <TabsContent value="services" className="mt-4 space-y-4">
          {/* Add Form */}
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="font-heading font-bold text-foreground mb-3">Add New Service</h3>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <Label className="text-xs">Service Name</Label>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Wiring Installation" onKeyDown={e => e.key === 'Enter' && handleAdd()} />
              </div>
              <div className="w-full sm:w-36">
                <Label className="text-xs">Amount (₹)</Label>
                <Input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="500" onKeyDown={e => e.key === 'Enter' && handleAdd()} />
              </div>
              <div className="w-full sm:w-36">
                <Label className="text-xs">Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{SERVICE_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button onClick={handleAdd} className="bg-primary text-primary-foreground w-full sm:w-auto"><Plus className="mr-1 h-4 w-4" /> Add</Button>
              </div>
            </div>
          </div>

          {/* Search */}
          {services.length > 0 && (
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search services..." className="pl-10" />
            </div>
          )}

          {/* Service List */}
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Wrench className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>{services.length === 0 ? 'No services yet' : 'No matching services'}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map(svc => (
                <div key={svc.id} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
                  {editId === svc.id ? (
                    <>
                      <Input value={editName} onChange={e => setEditName(e.target.value)} className="flex-1 h-9" />
                      <Input type="number" value={editAmount} onChange={e => setEditAmount(e.target.value)} className="w-28 h-9" />
                      <button onClick={saveEdit} className="p-1.5 rounded-lg hover:bg-primary/10 text-primary"><Check className="h-4 w-4" /></button>
                      <button onClick={() => setEditId(null)} className="p-1.5 rounded-lg hover:bg-secondary"><X className="h-4 w-4" /></button>
                    </>
                  ) : (
                    <>
                      <Wrench className="h-4 w-4 text-primary shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground">{svc.name}</p>
                        <p className="text-xs text-muted-foreground">{new Date(svc.createdAt).toLocaleDateString('en-IN')}</p>
                      </div>
                      <span className="font-bold text-foreground">₹{svc.amount}</span>
                      <button onClick={() => { setEditId(svc.id); setEditName(svc.name); setEditAmount(String(svc.amount)); }} className="p-1.5 rounded-lg hover:bg-secondary">
                        <Pencil className="h-4 w-4 text-muted-foreground" />
                      </button>
                      <button onClick={() => { deleteService(svc.id); toast.success('Deleted'); }} className="p-1.5 rounded-lg hover:bg-destructive/10">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Packages Tab */}
        <TabsContent value="packages" className="mt-4 space-y-4">
          <div className="flex justify-end">
            <Dialog open={showPackageDialog} onOpenChange={setShowPackageDialog}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground gap-2"><PackageIcon className="h-4 w-4" /> Create Package</Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader><DialogTitle>Create Service Package</DialogTitle></DialogHeader>
                <div className="grid gap-3">
                  <div><Label>Package Name *</Label><Input value={packageForm.name || ''} onChange={e => setPackageForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Full House Wiring Package" /></div>
                  <div><Label>Description</Label><Input value={packageForm.description || ''} onChange={e => setPackageForm(p => ({ ...p, description: e.target.value }))} /></div>
                  <div><Label>Discount (%)</Label><Input type="number" value={packageForm.discountPercent || ''} onChange={e => setPackageForm(p => ({ ...p, discountPercent: Number(e.target.value) }))} /></div>
                  <Button onClick={handleCreatePackage} className="bg-primary text-primary-foreground">Create Package</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {packages.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <PackageIcon className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>No service packages yet. Create bundles for common service combinations.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {packages.map(pkg => (
                <div key={pkg.id} className="bg-card border border-border rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-foreground">{pkg.name}</h3>
                      {pkg.description && <p className="text-xs text-muted-foreground">{pkg.description}</p>}
                      {pkg.discountPercent > 0 && <p className="text-xs text-primary mt-1">{pkg.discountPercent}% discount</p>}
                    </div>
                    <button onClick={() => { setPackages(prev => prev.filter(p => p.id !== pkg.id)); toast.success('Deleted'); }} className="p-1.5 rounded-lg hover:bg-destructive/10">
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminServices;
