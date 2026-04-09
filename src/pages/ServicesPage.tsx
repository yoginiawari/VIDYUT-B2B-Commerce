/**
 * ServicesPage — Manage custom service charges (labour, installation, etc.)
 * Admin can add, edit, and delete services that can be included in bills.
 */
import { useState } from 'react';
import { useAdmin } from '@/context/AdminContext';
import Navbar from '@/components/Navbar';
import { Plus, Pencil, Trash2, Wrench, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Service } from '@/data/types';

const ServicesPage = () => {
  const { services, addService, updateService, deleteService } = useAdmin();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [search, setSearch] = useState('');

  const handleAdd = () => {
    if (!name.trim()) { toast.error('Service name is required'); return; }
    if (!amount || Number(amount) <= 0) { toast.error('Enter a valid amount'); return; }
    const service: Service = {
      id: `svc-${Date.now()}`,
      name: name.trim(),
      amount: Number(amount),
      createdAt: new Date().toISOString(),
    };
    addService(service);
    setName('');
    setAmount('');
    toast.success('Service added!');
  };

  const startEdit = (svc: Service) => {
    setEditId(svc.id);
    setEditName(svc.name);
    setEditAmount(String(svc.amount));
  };

  const saveEdit = () => {
    if (!editId || !editName.trim() || !editAmount) return;
    updateService(editId, { name: editName.trim(), amount: Number(editAmount) });
    setEditId(null);
    toast.success('Service updated!');
  };

  const filtered = services.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-3 sm:py-4 max-w-2xl">
      <div className="flex items-center gap-3 mb-4 sm:mb-6">
        <h1 className="font-heading text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
          <Wrench className="h-5 w-5 sm:h-6 sm:w-6 text-primary" /> Manage Services
        </h1>
      </div>

      {/* Add Service Form */}
      <div className="bg-card rounded-xl border border-border p-3 sm:p-4 mb-4 sm:mb-6">
        <h3 className="font-heading font-bold text-foreground mb-3 text-sm sm:text-base">Add New Service</h3>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          <div className="flex-1">
            <Label className="text-xs text-muted-foreground">Service Name</Label>
            <Input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Wiring Installation"
              className="text-sm"
              onKeyDown={e => e.key === 'Enter' && handleAdd()}
            />
          </div>
          <div className="w-full sm:w-32">
            <Label className="text-xs text-muted-foreground">Amount (₹)</Label>
            <Input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="500"
              className="text-sm"
              onKeyDown={e => e.key === 'Enter' && handleAdd()}
            />
          </div>
          <div className="flex items-end">
            <Button onClick={handleAdd} className="bg-primary text-primary-foreground text-sm w-full sm:w-auto">
              <Plus className="mr-1 h-4 w-4" /> Add
            </Button>
          </div>
        </div>
      </div>

      {/* Search */}
      {services.length > 0 && (
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search services..."
          className="mb-3 text-sm"
        />
      )}

      {/* Service List */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Wrench className="h-10 w-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm">{services.length === 0 ? 'No services added yet' : 'No matching services'}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(svc => (
            <div key={svc.id} className="bg-card rounded-xl border border-border p-3 sm:p-4 flex items-center gap-3">
              {editId === svc.id ? (
                <>
                  <Input value={editName} onChange={e => setEditName(e.target.value)} className="flex-1 text-sm h-8" />
                  <Input type="number" value={editAmount} onChange={e => setEditAmount(e.target.value)} className="w-24 text-sm h-8" />
                  <button onClick={saveEdit} className="p-1.5 rounded-lg hover:bg-primary/10 text-primary"><Check className="h-4 w-4" /></button>
                  <button onClick={() => setEditId(null)} className="p-1.5 rounded-lg hover:bg-secondary"><X className="h-4 w-4" /></button>
                </>
              ) : (
                <>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground text-sm truncate">{svc.name}</p>
                    <p className="text-[10px] text-muted-foreground">{new Date(svc.createdAt).toLocaleDateString('en-IN')}</p>
                  </div>
                  <span className="font-bold text-foreground text-sm">₹{svc.amount}</span>
                  <button onClick={() => startEdit(svc)} className="p-1.5 rounded-lg hover:bg-secondary">
                    <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                  <button
                    onClick={() => { deleteService(svc.id); toast.success('Service deleted'); }}
                    className="p-1.5 rounded-lg hover:bg-destructive/10"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
    </div>
  );
};

export default ServicesPage;
