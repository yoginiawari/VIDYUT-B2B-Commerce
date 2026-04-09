/**
 * DashboardPage — Central hub for CRM, billing history, and customer management.
 * Features: contact management with enhanced fields, bulk WhatsApp messaging,
 * bill history search, sorting/filtering, and work status tracking.
 */
import { useState, useRef, useMemo } from 'react';
import { useCart } from '@/context/CartContext';
import { useAdmin } from '@/context/AdminContext';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import {
  Users, FileText, Phone, Trash2, Pencil,
  MessageCircle, Search, UserPlus, MapPin, Send, Filter,
  ArrowUpDown, Camera, IndianRupee, CheckCircle2, Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Contact } from '@/data/types';
import { toast } from 'sonner';

/* ── Work status badge color mapping ── */
const STATUS_COLORS: Record<string, string> = {
  'Pending': 'bg-accent/20 text-accent-foreground',
  'In Progress': 'bg-voltcare-blue/15 text-voltcare-blue',
  'Completed': 'bg-primary/15 text-primary',
  'Follow Up': 'bg-voltcare-red/15 text-voltcare-red',
};

const PAYMENT_COLORS: Record<string, string> = {
  'Paid': 'bg-primary/15 text-primary',
  'Partial': 'bg-accent/20 text-accent-foreground',
  'Pending': 'bg-voltcare-gold/20 text-voltcare-gold',
  'Overdue': 'bg-destructive/15 text-destructive',
};

const DashboardPage = () => {
  const { bills } = useCart();
  const { contacts, addContact, updateContact, deleteContact } = useAdmin();

  const [contactSearch, setContactSearch] = useState('');
  const [billSearch, setBillSearch] = useState('');
  const [showAddContact, setShowAddContact] = useState(false);
  const [editContact, setEditContact] = useState<Contact | null>(null);
  const [sortField, setSortField] = useState<'name' | 'createdAt' | 'contractAmount'>('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [filterSource, setFilterSource] = useState<string>('all');
  const [filterWorkStatus, setFilterWorkStatus] = useState<string>('all');
  const [bulkMessage, setBulkMessage] = useState('');
  const [showBulkDialog, setShowBulkDialog] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const editPhotoRef = useRef<HTMLInputElement>(null);

  const [newContact, setNewContact] = useState<Partial<Contact>>({
    name: '', phone: '', email: '', address: '', source: 'Walk-in', notes: '', whatsapp: '',
    workStatus: 'Pending', productInfo: '', paymentStatus: 'Pending', contractAmount: 0,
  });

  /* ── Filtered & sorted contacts ── */
  const filteredContacts = useMemo(() => {
    let list = contacts.filter(c =>
      c.name.toLowerCase().includes(contactSearch.toLowerCase()) ||
      c.phone.includes(contactSearch)
    );
    if (filterSource !== 'all') list = list.filter(c => c.source === filterSource);
    if (filterWorkStatus !== 'all') list = list.filter(c => c.workStatus === filterWorkStatus);

    list.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'name') cmp = a.name.localeCompare(b.name);
      else if (sortField === 'createdAt') cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      else if (sortField === 'contractAmount') cmp = (a.contractAmount || 0) - (b.contractAmount || 0);
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return list;
  }, [contacts, contactSearch, filterSource, filterWorkStatus, sortField, sortDir]);

  const filteredBills = bills.filter(b =>
    b.billNumber.toLowerCase().includes(billSearch.toLowerCase()) ||
    b.customer.name.toLowerCase().includes(billSearch.toLowerCase()) ||
    b.customer.phone.includes(billSearch)
  );

  /* ── Photo upload handler ── */
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'new' | 'edit') => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error('Image must be under 2MB'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result as string;
      if (target === 'new') setNewContact(p => ({ ...p, photoUrl: url }));
      else if (editContact) setEditContact(p => p ? { ...p, photoUrl: url } : null);
    };
    reader.readAsDataURL(file);
  };

  /* ── Add contact ── */
  const handleAddContact = () => {
    if (!newContact.name || !newContact.phone) {
      toast.error('Name and phone are required');
      return;
    }
    addContact({
      ...newContact,
      id: `CON-${Date.now()}`,
      createdAt: new Date().toISOString(),
    } as Contact);
    setShowAddContact(false);
    setNewContact({
      name: '', phone: '', email: '', address: '', source: 'Walk-in', notes: '', whatsapp: '',
      workStatus: 'Pending', productInfo: '', paymentStatus: 'Pending', contractAmount: 0,
    });
    toast.success('Contact added!');
  };

  /* ── Edit contact ── */
  const handleSaveEditContact = () => {
    if (editContact) {
      updateContact(editContact.id, editContact);
      setEditContact(null);
      toast.success('Contact updated!');
    }
  };

  /* ── WhatsApp helpers ── */
  const openWhatsApp = (phone: string, name: string, message?: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const msg = encodeURIComponent(message || `Hi ${name}, this is from VoltCare.`);
    window.open(`https://wa.me/${cleanPhone}?text=${msg}`, '_blank');
  };

  /** Send bulk WhatsApp — opens each contact in a new tab */
  const handleBulkWhatsApp = () => {
    if (!bulkMessage.trim()) { toast.error('Enter a message first'); return; }
    const targets = filteredContacts.filter(c => c.whatsapp || c.phone);
    if (targets.length === 0) { toast.error('No contacts with phone/WhatsApp'); return; }
    targets.forEach((c, i) => {
      setTimeout(() => {
        openWhatsApp(c.whatsapp || c.phone, c.name, bulkMessage);
      }, i * 500); // stagger to avoid popup blocking
    });
    setShowBulkDialog(false);
    setBulkMessage('');
    toast.success(`Opening WhatsApp for ${targets.length} contacts`);
  };

  const totalRevenue = bills.reduce((sum, b) => sum + b.total, 0);

  /* ── Toggle sort ── */
  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('desc'); }
  };

  /* ── Contact form fields (shared between add/edit) ── */
  const ContactFormFields = ({ data, onChange }: { data: Partial<Contact>; onChange: (updates: Partial<Contact>) => void }) => (
    <div className="grid gap-3">
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Name *</Label><Input value={data.name || ''} onChange={e => onChange({ name: e.target.value })} /></div>
        <div><Label>Phone *</Label><Input value={data.phone || ''} onChange={e => onChange({ phone: e.target.value })} /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>WhatsApp</Label><Input value={data.whatsapp || ''} onChange={e => onChange({ whatsapp: e.target.value })} placeholder="+91..." /></div>
        <div><Label>Email</Label><Input value={data.email || ''} onChange={e => onChange({ email: e.target.value })} /></div>
      </div>
      <div><Label>Address</Label><Input value={data.address || ''} onChange={e => onChange({ address: e.target.value })} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>Source</Label>
          <Select value={data.source || 'Walk-in'} onValueChange={v => onChange({ source: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {['Walk-in', 'Google Maps', 'Referral', 'WhatsApp', 'Phone Call', 'JustDial', 'Website', 'Other'].map(s => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Work Status</Label>
          <Select value={data.workStatus || 'Pending'} onValueChange={v => onChange({ workStatus: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {['Pending', 'In Progress', 'Completed', 'Follow Up'].map(s => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>Payment Status</Label>
          <Select value={data.paymentStatus || 'Pending'} onValueChange={v => onChange({ paymentStatus: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {['Paid', 'Partial', 'Pending', 'Overdue'].map(s => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Contract Amount (₹)</Label>
          <Input type="number" value={data.contractAmount || ''} onChange={e => onChange({ contractAmount: Number(e.target.value) })} placeholder="0" />
        </div>
      </div>
      <div><Label>Product / Service Info</Label><Input value={data.productInfo || ''} onChange={e => onChange({ productInfo: e.target.value })} placeholder="e.g. Full house wiring, fan installation" /></div>
      <div><Label>Notes</Label><Textarea value={data.notes || ''} onChange={e => onChange({ notes: e.target.value })} placeholder="Any notes..." /></div>
      {/* Photo */}
      <div>
        <Label>Photo</Label>
        <div className="flex items-center gap-3 mt-1">
          {data.photoUrl ? (
            <img src={data.photoUrl} alt="" className="h-16 w-16 rounded-lg object-cover border border-border" />
          ) : (
            <div className="h-16 w-16 rounded-lg bg-secondary flex items-center justify-center border border-border">
              <Camera className="h-5 w-5 text-muted-foreground" />
            </div>
          )}
          <Button type="button" variant="outline" size="sm" onClick={() => {
            // Determine which ref to use based on context
            if (data === newContact) photoInputRef.current?.click();
            else editPhotoRef.current?.click();
          }}>
            <Camera className="mr-1 h-4 w-4" /> Upload
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-3 sm:py-4">
      <div className="flex items-center gap-3 mb-4 sm:mb-6">
        <h1 className="font-heading text-xl sm:text-2xl font-bold text-foreground">Dashboard</h1>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 mb-4 sm:mb-6">
        {[
          { icon: <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />, label: 'Total Bills', value: bills.length },
          { icon: <IndianRupee className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />, label: 'Revenue', value: `₹${totalRevenue.toFixed(0)}` },
          { icon: <Users className="h-4 w-4 sm:h-5 sm:w-5 text-voltcare-blue" />, label: 'Contacts', value: contacts.length },
          { icon: <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-voltcare-gold" />, label: 'Completed', value: contacts.filter(c => c.workStatus === 'Completed').length },
        ].map((stat, i) => (
          <div key={i} className="bg-card rounded-xl border border-border p-3 sm:p-4">
            <div className="flex items-center gap-1.5 sm:gap-2 mb-1">{stat.icon}<span className="text-[10px] sm:text-xs text-muted-foreground">{stat.label}</span></div>
            <p className="font-heading text-lg sm:text-2xl font-bold text-foreground">{stat.value}</p>
          </div>
        ))}
      </div>

      <Tabs defaultValue="contacts" className="space-y-4">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="contacts" className="text-xs sm:text-sm">Contacts & CRM</TabsTrigger>
          <TabsTrigger value="bills" className="text-xs sm:text-sm">Bills History</TabsTrigger>
        </TabsList>

        {/* ═══ Contacts Tab ═══ */}
        <TabsContent value="contacts">
          {/* Toolbar: Search + Filters + Actions */}
          <div className="flex flex-col gap-2 sm:gap-3 mb-3 sm:mb-4">
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={contactSearch} onChange={e => setContactSearch(e.target.value)} placeholder="Search contacts..." className="pl-10 text-sm" />
              </div>
              <div className="flex gap-2">
                {/* Add Contact */}
                <Dialog open={showAddContact} onOpenChange={setShowAddContact}>
                  <DialogTrigger asChild>
                    <Button className="bg-primary text-primary-foreground text-xs sm:text-sm h-9 sm:h-10">
                      <UserPlus className="mr-1 h-4 w-4" /> Add
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-h-[90vh] overflow-y-auto max-w-md">
                    <DialogHeader><DialogTitle>Add Contact</DialogTitle></DialogHeader>
                    <ContactFormFields data={newContact} onChange={updates => setNewContact(p => ({ ...p, ...updates }))} />
                    <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={e => handlePhotoUpload(e, 'new')} />
                    <Button onClick={handleAddContact} className="bg-primary text-primary-foreground mt-2">Add Contact</Button>
                  </DialogContent>
                </Dialog>
                {/* Bulk WhatsApp */}
                <Dialog open={showBulkDialog} onOpenChange={setShowBulkDialog}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="text-xs sm:text-sm h-9 sm:h-10">
                      <Send className="mr-1 h-4 w-4" /> Broadcast
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader><DialogTitle>Broadcast WhatsApp Message</DialogTitle></DialogHeader>
                    <p className="text-xs text-muted-foreground">Send a message to {filteredContacts.filter(c => c.whatsapp || c.phone).length} contacts (opens WhatsApp for each).</p>
                    <Textarea value={bulkMessage} onChange={e => setBulkMessage(e.target.value)} placeholder="e.g. Happy Diwali from VoltCare! 🎆 Wishing you a safe and bright festival." className="min-h-[100px]" />
                    <Button onClick={handleBulkWhatsApp} className="bg-primary text-primary-foreground">
                      <Send className="mr-2 h-4 w-4" /> Send to All
                    </Button>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
            {/* Filters row */}
            <div className="flex flex-wrap gap-2 items-center">
              <Filter className="h-3.5 w-3.5 text-muted-foreground" />
              <Select value={filterSource} onValueChange={setFilterSource}>
                <SelectTrigger className="w-28 sm:w-32 h-8 text-xs"><SelectValue placeholder="Source" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sources</SelectItem>
                  {['Walk-in', 'Google Maps', 'Referral', 'WhatsApp', 'Phone Call', 'JustDial', 'Website', 'Other'].map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filterWorkStatus} onValueChange={setFilterWorkStatus}>
                <SelectTrigger className="w-28 sm:w-32 h-8 text-xs"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {['Pending', 'In Progress', 'Completed', 'Follow Up'].map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <button onClick={() => toggleSort('name')} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded bg-secondary">
                <ArrowUpDown className="h-3 w-3" /> Name
              </button>
              <button onClick={() => toggleSort('createdAt')} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded bg-secondary">
                <ArrowUpDown className="h-3 w-3" /> Date
              </button>
              <button onClick={() => toggleSort('contractAmount')} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded bg-secondary">
                <ArrowUpDown className="h-3 w-3" /> Amount
              </button>
            </div>
          </div>

          {/* Contact Cards */}
          {filteredContacts.length === 0 ? (
            <p className="text-center text-muted-foreground py-10 text-sm">No contacts found. Add your first contact!</p>
          ) : (
            <div className="space-y-2 sm:space-y-3">
              {filteredContacts.map(contact => (
                <div key={contact.id} className="bg-card rounded-xl border border-border p-3 sm:p-4">
                  <div className="flex gap-3">
                    {/* Photo thumbnail */}
                    {contact.photoUrl && (
                      <img src={contact.photoUrl} alt="" className="h-12 w-12 sm:h-14 sm:w-14 rounded-lg object-cover border border-border shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-foreground text-sm sm:text-base">{contact.name}</p>
                          <p className="text-xs sm:text-sm text-muted-foreground">{contact.phone}</p>
                        </div>
                        {/* Action buttons */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button onClick={() => openWhatsApp(contact.whatsapp || contact.phone, contact.name)} className="p-1.5 sm:p-2 rounded-lg hover:bg-primary/10 text-primary" title="WhatsApp">
                            <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" />
                          </button>
                          <Dialog>
                            <DialogTrigger asChild>
                              <button onClick={() => setEditContact({ ...contact })} className="p-1.5 sm:p-2 rounded-lg hover:bg-secondary">
                                <Pencil className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground" />
                              </button>
                            </DialogTrigger>
                            {editContact?.id === contact.id && (
                              <DialogContent className="max-h-[90vh] overflow-y-auto max-w-md">
                                <DialogHeader><DialogTitle>Edit Contact</DialogTitle></DialogHeader>
                                <ContactFormFields data={editContact} onChange={updates => setEditContact(p => p ? { ...p, ...updates } : null)} />
                                <input ref={editPhotoRef} type="file" accept="image/*" className="hidden" onChange={e => handlePhotoUpload(e, 'edit')} />
                                <Button onClick={handleSaveEditContact} className="bg-primary text-primary-foreground mt-2">Save</Button>
                              </DialogContent>
                            )}
                          </Dialog>
                          <button onClick={() => { deleteContact(contact.id); toast.success('Deleted'); }} className="p-1.5 sm:p-2 rounded-lg hover:bg-destructive/10">
                            <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-destructive" />
                          </button>
                        </div>
                      </div>
                      {/* Detail badges */}
                      <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                        {contact.workStatus && (
                          <span className={`text-[10px] sm:text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[contact.workStatus] || 'bg-secondary text-muted-foreground'}`}>
                            {contact.workStatus}
                          </span>
                        )}
                        {contact.paymentStatus && (
                          <span className={`text-[10px] sm:text-xs font-medium px-2 py-0.5 rounded-full ${PAYMENT_COLORS[contact.paymentStatus] || 'bg-secondary text-muted-foreground'}`}>
                            {contact.paymentStatus}
                          </span>
                        )}
                        <span className="text-[10px] sm:text-xs bg-secondary text-muted-foreground px-2 py-0.5 rounded-full">{contact.source}</span>
                        {contact.contractAmount ? (
                          <span className="text-[10px] sm:text-xs font-medium text-foreground">₹{contact.contractAmount}</span>
                        ) : null}
                      </div>
                      {contact.productInfo && <p className="text-[10px] sm:text-xs text-muted-foreground mt-1">🔧 {contact.productInfo}</p>}
                      {contact.address && (
                        <p className="text-[10px] sm:text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3" /> {contact.address}
                        </p>
                      )}
                      {contact.notes && <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 italic">"{contact.notes}"</p>}
                      <p className="text-[9px] sm:text-[10px] text-muted-foreground mt-1">
                        <Clock className="h-2.5 w-2.5 inline mr-0.5" />
                        {new Date(contact.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ═══ Bills Tab ═══ */}
        <TabsContent value="bills">
          <div className="mb-3 sm:mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input value={billSearch} onChange={e => setBillSearch(e.target.value)} placeholder="Search bills..." className="pl-10 text-sm" />
            </div>
          </div>
          {filteredBills.length === 0 ? (
            <p className="text-center text-muted-foreground py-10 text-sm">No bills found</p>
          ) : (
            <div className="space-y-2 sm:space-y-3">
              {filteredBills.map(bill => (
                <Link key={bill.id} to={`/bill/${bill.id}`} className="block bg-card rounded-xl border border-border p-3 sm:p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between">
                    <div>
                      <p className="font-bold text-foreground text-sm sm:text-base">{bill.billNumber}</p>
                      <p className="text-xs sm:text-sm text-muted-foreground">{bill.customer.name} • {bill.items.length + bill.customItems.length} items</p>
                    </div>
                    <div className="text-right">
                      {bill.showPrices && <p className="font-bold text-foreground text-sm sm:text-base">₹{bill.total.toFixed(2)}</p>}
                      <p className="text-[10px] sm:text-xs text-muted-foreground">{new Date(bill.createdAt).toLocaleDateString('en-IN')}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
    </div>
  );
};

export default DashboardPage;
