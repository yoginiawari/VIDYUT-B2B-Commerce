/**
 * AdminCRM — CRM module for VIDYUT B2B Commerce.
 * Contact management, pipeline, lead scoring.
 */
import { useState, useMemo } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { Users, Search, UserPlus, Trash2, Pencil, MessageCircle, ArrowUpDown, Phone, LayoutGrid, List, Star, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Contact } from '@/data/types';
import { toast } from 'sonner';

const STATUS_COLORS: Record<string, string> = { 'Pending': 'bg-warning/15 text-foreground', 'In Progress': 'bg-primary/15 text-primary', 'Completed': 'bg-success/15 text-foreground', 'Follow Up': 'bg-destructive/15 text-destructive' };
const PAYMENT_COLORS: Record<string, string> = { 'Paid': 'bg-primary/15 text-primary', 'Partial': 'bg-warning/15 text-foreground', 'Pending': 'bg-muted text-muted-foreground', 'Overdue': 'bg-destructive/15 text-destructive' };
const PIPELINE_STAGES = [
  { key: 'Pending', label: 'New Leads', color: 'border-warning' },
  { key: 'In Progress', label: 'In Progress', color: 'border-primary' },
  { key: 'Completed', label: 'Won', color: 'border-success' },
  { key: 'Follow Up', label: 'Follow Up', color: 'border-destructive' },
];

const getLeadScore = (c: Contact): number => {
  let s = 0;
  if (c.contractAmount && c.contractAmount > 0) s += 30;
  if (c.contractAmount && c.contractAmount > 50000) s += 20;
  if (c.email) s += 10; if (c.whatsapp) s += 10; if (c.address) s += 5;
  if (c.productInfo) s += 10; if (c.paymentStatus === 'Paid') s += 15;
  return Math.min(s, 100);
};

const AdminCRM = () => {
  const { contacts, addContact, updateContact, deleteContact } = useAdmin();
  const [search, setSearch] = useState(''); const [showAdd, setShowAdd] = useState(false);
  const [editContact, setEditContact] = useState<Contact | null>(null);
  const [filterSource, setFilterSource] = useState('all'); const [filterStatus, setFilterStatus] = useState('all');
  const [sortField, setSortField] = useState<'name' | 'createdAt' | 'contractAmount'>('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [viewMode, setViewMode] = useState<'pipeline' | 'list'>('list');
  const [form, setForm] = useState<Partial<Contact>>({ source: 'Walk-in', workStatus: 'Pending', paymentStatus: 'Pending', contractAmount: 0 });

  const filtered = useMemo(() => {
    let list = contacts.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search));
    if (filterSource !== 'all') list = list.filter(c => c.source === filterSource);
    if (filterStatus !== 'all') list = list.filter(c => c.workStatus === filterStatus);
    list.sort((a, b) => { let cmp = 0; if (sortField === 'name') cmp = a.name.localeCompare(b.name); else if (sortField === 'createdAt') cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(); else cmp = (a.contractAmount || 0) - (b.contractAmount || 0); return sortDir === 'asc' ? cmp : -cmp; });
    return list;
  }, [contacts, search, filterSource, filterStatus, sortField, sortDir]);

  const handleAdd = () => {
    if (!form.name || !form.phone) { toast.error('Name & phone required'); return; }
    addContact({ ...form, id: `CON-${Date.now()}`, createdAt: new Date().toISOString() } as Contact);
    setShowAdd(false); setForm({ source: 'Walk-in', workStatus: 'Pending', paymentStatus: 'Pending', contractAmount: 0 });
    toast.success('Contact added');
  };
  const handleUpdate = () => { if (!editContact) return; updateContact(editContact.id, editContact); setEditContact(null); toast.success('Updated'); };
  const openWhatsApp = (phone: string, name: string) => { const clean = phone.replace(/\D/g, ''); window.open(`https://wa.me/${clean}?text=${encodeURIComponent(`Hi ${name}, this is from VIDYUT.`)}`, '_blank'); };

  const ContactFormFields = ({ data, onChange }: { data: Partial<Contact>; onChange: (u: Partial<Contact>) => void }) => (
    <div className="grid gap-3">
      <div className="grid grid-cols-2 gap-2">
        <div><Label className="text-xs">Name *</Label><Input value={data.name || ''} onChange={e => onChange({ name: e.target.value })} className="text-xs h-8 mt-0.5" /></div>
        <div><Label className="text-xs">Phone *</Label><Input value={data.phone || ''} onChange={e => onChange({ phone: e.target.value })} className="text-xs h-8 mt-0.5" /></div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div><Label className="text-xs">WhatsApp</Label><Input value={data.whatsapp || ''} onChange={e => onChange({ whatsapp: e.target.value })} className="text-xs h-8 mt-0.5" /></div>
        <div><Label className="text-xs">Email</Label><Input value={data.email || ''} onChange={e => onChange({ email: e.target.value })} className="text-xs h-8 mt-0.5" /></div>
      </div>
      <div><Label className="text-xs">Address</Label><Input value={data.address || ''} onChange={e => onChange({ address: e.target.value })} className="text-xs h-8 mt-0.5" /></div>
      <div className="grid grid-cols-2 gap-2">
        <div><Label className="text-xs">Source</Label><Select value={data.source || 'Walk-in'} onValueChange={v => onChange({ source: v })}><SelectTrigger className="h-8 text-xs mt-0.5"><SelectValue /></SelectTrigger><SelectContent>{['Walk-in', 'Google Maps', 'Referral', 'WhatsApp', 'Phone Call', 'JustDial', 'Website'].map(s => <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>)}</SelectContent></Select></div>
        <div><Label className="text-xs">Status</Label><Select value={data.workStatus || 'Pending'} onValueChange={v => onChange({ workStatus: v })}><SelectTrigger className="h-8 text-xs mt-0.5"><SelectValue /></SelectTrigger><SelectContent>{['Pending', 'In Progress', 'Completed', 'Follow Up'].map(s => <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>)}</SelectContent></Select></div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div><Label className="text-xs">Payment</Label><Select value={data.paymentStatus || 'Pending'} onValueChange={v => onChange({ paymentStatus: v })}><SelectTrigger className="h-8 text-xs mt-0.5"><SelectValue /></SelectTrigger><SelectContent>{['Paid', 'Partial', 'Pending', 'Overdue'].map(s => <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>)}</SelectContent></Select></div>
        <div><Label className="text-xs">Contract Amount</Label><Input type="number" value={data.contractAmount || ''} onChange={e => onChange({ contractAmount: Number(e.target.value) })} className="text-xs h-8 mt-0.5" /></div>
      </div>
      <div><Label className="text-xs">Product Info</Label><Input value={data.productInfo || ''} onChange={e => onChange({ productInfo: e.target.value })} className="text-xs h-8 mt-0.5" /></div>
      <div><Label className="text-xs">Notes</Label><Textarea value={data.notes || ''} onChange={e => onChange({ notes: e.target.value })} className="text-xs mt-0.5" /></div>
    </div>
  );

  const totalContract = contacts.reduce((s, c) => s + (c.contractAmount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-heading text-xl font-bold text-foreground flex items-center gap-2"><Users className="h-5 w-5 text-primary" /> CRM</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Customer relationships & pipeline</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-secondary rounded-md p-0.5">
            <button onClick={() => setViewMode('pipeline')} className={`p-1.5 rounded ${viewMode === 'pipeline' ? 'bg-card shadow-sm' : ''}`}><LayoutGrid className="h-3.5 w-3.5" /></button>
            <button onClick={() => setViewMode('list')} className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-card shadow-sm' : ''}`}><List className="h-3.5 w-3.5" /></button>
          </div>
          <Dialog open={showAdd} onOpenChange={setShowAdd}>
            <DialogTrigger asChild><Button className="gap-2 text-xs"><UserPlus className="h-3.5 w-3.5" /> Add</Button></DialogTrigger>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle className="text-sm">Add Contact</DialogTitle></DialogHeader>
              <ContactFormFields data={form} onChange={u => setForm(p => ({ ...p, ...u }))} />
              <Button onClick={handleAdd} className="text-xs mt-2">Add Contact</Button>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-card border border-border rounded-lg p-3"><p className="text-[10px] text-muted-foreground">Contacts</p><p className="font-heading text-xl font-bold text-foreground">{contacts.length}</p></div>
        <div className="bg-card border border-border rounded-lg p-3"><p className="text-[10px] text-muted-foreground">Contract Value</p><p className="font-heading text-xl font-bold text-primary">{'\u20B9'}{totalContract.toLocaleString('en-IN')}</p></div>
        <div className="bg-card border border-border rounded-lg p-3"><p className="text-[10px] text-muted-foreground">Completed</p><p className="font-heading text-xl font-bold text-foreground">{contacts.filter(c => c.workStatus === 'Completed').length}</p></div>
        <div className="bg-card border border-border rounded-lg p-3"><p className="text-[10px] text-muted-foreground">Follow Up</p><p className="font-heading text-xl font-bold text-destructive">{contacts.filter(c => c.workStatus === 'Follow Up').length}</p></div>
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" /><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="pl-9 h-8 text-xs" /></div>
        <Select value={filterSource} onValueChange={setFilterSource}><SelectTrigger className="w-28 h-8 text-xs"><SelectValue placeholder="Source" /></SelectTrigger><SelectContent><SelectItem value="all" className="text-xs">All Sources</SelectItem>{['Walk-in', 'Google Maps', 'Referral', 'WhatsApp', 'JustDial'].map(s => <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>)}</SelectContent></Select>
      </div>

      {viewMode === 'pipeline' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {PIPELINE_STAGES.map(stage => {
            const sc = contacts.filter(c => c.workStatus === stage.key);
            return (
              <div key={stage.key} className={`bg-secondary/50 rounded-lg p-3 border-t-2 ${stage.color}`}>
                <div className="flex items-center gap-2 mb-3"><h3 className="text-xs font-medium text-foreground">{stage.label}</h3><span className="text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground">{sc.length}</span></div>
                <div className="space-y-2 min-h-[80px]">
                  {sc.map(contact => (
                    <div key={contact.id} className="bg-card border border-border rounded-lg p-3">
                      <div className="flex items-center justify-between mb-1"><h4 className="font-medium text-foreground text-xs">{contact.name}</h4>
                        <div className="flex gap-0.5">{[...Array(5)].map((_, i) => <Star key={i} className={`h-2 w-2 ${i < Math.ceil(getLeadScore(contact) / 20) ? 'text-warning fill-warning' : 'text-muted'}`} />)}</div>
                      </div>
                      <p className="text-[10px] text-muted-foreground">{contact.phone}</p>
                      {contact.contractAmount ? <p className="text-[10px] font-medium text-primary mt-1">{'\u20B9'}{contact.contractAmount.toLocaleString('en-IN')}</p> : null}
                      <div className="flex items-center gap-1 mt-2">
                        <button onClick={() => openWhatsApp(contact.whatsapp || contact.phone, contact.name)} className="p-1 rounded hover:bg-primary/10"><MessageCircle className="h-3 w-3 text-primary" /></button>
                        <button onClick={() => window.open(`tel:${contact.phone}`)} className="p-1 rounded hover:bg-secondary"><Phone className="h-3 w-3 text-muted-foreground" /></button>
                        <button onClick={() => setEditContact({ ...contact })} className="p-1 rounded hover:bg-secondary"><Pencil className="h-3 w-3 text-muted-foreground" /></button>
                      </div>
                    </div>
                  ))}
                  {sc.length === 0 && <p className="text-[10px] text-muted-foreground text-center py-8">No contacts</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {viewMode === 'list' && (filtered.length === 0 ? (
        <div className="text-center py-16"><Users className="h-10 w-10 mx-auto mb-3 text-muted-foreground/20" /><p className="text-xs text-muted-foreground">{contacts.length === 0 ? 'No contacts' : 'No matches'}</p></div>
      ) : (
        <div className="space-y-2">
          {filtered.map(contact => (
            <div key={contact.id} className="bg-card border border-border rounded-lg p-3 flex items-start gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h3 className="font-medium text-foreground text-xs">{contact.name}</h3>
                  <div className="flex gap-0.5">{[...Array(5)].map((_, i) => <Star key={i} className={`h-2 w-2 ${i < Math.ceil(getLeadScore(contact) / 20) ? 'text-warning fill-warning' : 'text-muted'}`} />)}</div>
                  {contact.workStatus && <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${STATUS_COLORS[contact.workStatus] || ''}`}>{contact.workStatus}</span>}
                  {contact.paymentStatus && <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${PAYMENT_COLORS[contact.paymentStatus] || ''}`}>{contact.paymentStatus}</span>}
                </div>
                <p className="text-[10px] text-muted-foreground">{contact.phone}{contact.address ? ` · ${contact.address}` : ''}</p>
                {contact.contractAmount ? <p className="text-[10px] font-medium text-primary mt-0.5">{'\u20B9'}{contact.contractAmount.toLocaleString('en-IN')}</p> : null}
              </div>
              <div className="flex gap-1">
                <button onClick={() => openWhatsApp(contact.whatsapp || contact.phone, contact.name)} className="p-1.5 rounded hover:bg-primary/10"><MessageCircle className="h-3.5 w-3.5 text-primary" /></button>
                <button onClick={() => setEditContact({ ...contact })} className="p-1.5 rounded hover:bg-secondary"><Pencil className="h-3.5 w-3.5 text-muted-foreground" /></button>
                <button onClick={() => { deleteContact(contact.id); toast.success('Deleted'); }} className="p-1.5 rounded hover:bg-destructive/10"><Trash2 className="h-3.5 w-3.5 text-destructive" /></button>
              </div>
            </div>
          ))}
        </div>
      ))}

      <Dialog open={!!editContact} onOpenChange={() => setEditContact(null)}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="text-sm">Edit Contact</DialogTitle></DialogHeader>
          {editContact && <><ContactFormFields data={editContact} onChange={u => setEditContact(p => p ? { ...p, ...u } : null)} /><Button onClick={handleUpdate} className="text-xs mt-2">Save</Button></>}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminCRM;
