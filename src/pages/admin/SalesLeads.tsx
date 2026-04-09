/**
 * SalesLeads — Lead pipeline management with drag-and-drop stages.
 * VIDYUT B2B Commerce Platform.
 */
import { useState, useMemo, useCallback } from 'react';
import {
  Search, Plus, Phone, Clock, Filter, ChevronDown, ChevronRight,
  Trash2, Edit2, X, GripVertical, ArrowRight, User, MapPin,
  PhoneCall, PhoneOff, PhoneMissed, Calendar, Bell
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

/* ── Types ── */
interface CallRecord {
  id: string;
  date: string;
  duration: number; // seconds
  outcome: 'connected' | 'no-answer' | 'busy' | 'voicemail' | 'callback';
  notes: string;
}

interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  location: string;
  source: string;
  stage: string;
  temperature: 'hot' | 'warm' | 'cold';
  assignedTo: string;
  notes: string;
  productInterest: string;
  estimatedValue: number;
  followUpDate: string;
  calls: CallRecord[];
  createdAt: string;
  updatedAt: string;
}

/* ── Pipeline stages ── */
const STAGES = [
  { key: 'raw', label: 'Raw', color: 'bg-muted' },
  { key: 'pre-qualified', label: 'Pre-qualified', color: 'bg-blue-500/15' },
  { key: 'qualified', label: 'Qualified', color: 'bg-primary/15' },
  { key: 'negotiation', label: 'Negotiation', color: 'bg-warning/15' },
  { key: 'connect-future', label: 'Connect in Future', color: 'bg-accent' },
  { key: 'closed', label: 'Closed', color: 'bg-green-500/15' },
  { key: 'never-connected', label: 'Never Connected', color: 'bg-muted' },
  { key: 'junk', label: 'Junk', color: 'bg-destructive/10' },
  { key: 'not-interested', label: 'Not Interested', color: 'bg-destructive/10' },
  { key: 'not-related', label: 'Not Related', color: 'bg-muted' },
];

const SOURCES = [
  'Internet', 'WhatsApp', 'Instagram Ads', 'Google Ads',
  'Google Search', 'Google Maps', 'Referral', 'Walk-in', 'Phone Call', 'Other'
];

const TEMP_STYLES: Record<string, string> = {
  hot: 'bg-destructive/15 text-destructive',
  warm: 'bg-warning/15 text-foreground',
  cold: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
};

/* ── Storage ── */
function loadLeads(): Lead[] {
  try { const s = localStorage.getItem('vidyut_leads'); return s ? JSON.parse(s) : []; }
  catch { return []; }
}
function saveLeads(leads: Lead[]) {
  localStorage.setItem('vidyut_leads', JSON.stringify(leads));
}

const SalesLeads = () => {
  const [leads, setLeads] = useState<Lead[]>(loadLeads);
  const [search, setSearch] = useState('');
  const [filterSource, setFilterSource] = useState('all');
  const [filterTemp, setFilterTemp] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [editLead, setEditLead] = useState<Lead | null>(null);
  const [showCallDialog, setShowCallDialog] = useState<Lead | null>(null);
  const [draggedLead, setDraggedLead] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'pipeline' | 'list'>('pipeline');
  const [callForm, setCallForm] = useState({ duration: 0, outcome: 'connected' as string, notes: '' });

  const persist = useCallback((updated: Lead[]) => {
    setLeads(updated);
    saveLeads(updated);
  }, []);

  const [form, setForm] = useState<Partial<Lead>>({
    stage: 'raw', temperature: 'warm', source: 'Internet', estimatedValue: 0, calls: []
  });

  /* ── CRUD ── */
  const handleSave = () => {
    if (!form.name || !form.phone) { toast.error('Name and phone are required'); return; }
    const now = new Date().toISOString();
    if (editLead) {
      persist(leads.map(l => l.id === editLead.id ? { ...l, ...form, updatedAt: now } as Lead : l));
      toast.success('Lead updated');
    } else {
      const newLead: Lead = {
        ...form, id: `L-${Date.now()}`, createdAt: now, updatedAt: now, calls: []
      } as Lead;
      persist([newLead, ...leads]);
      toast.success('Lead created');
    }
    setShowAdd(false); setEditLead(null);
    setForm({ stage: 'raw', temperature: 'warm', source: 'Internet', estimatedValue: 0, calls: [] });
  };

  const deleteLead = (id: string) => {
    persist(leads.filter(l => l.id !== id));
    toast.success('Lead removed');
  };

  const moveLead = (leadId: string, newStage: string) => {
    persist(leads.map(l => l.id === leadId ? { ...l, stage: newStage, updatedAt: new Date().toISOString() } : l));
  };

  const addCall = () => {
    if (!showCallDialog) return;
    const call: CallRecord = {
      id: `C-${Date.now()}`, date: new Date().toISOString(),
      duration: callForm.duration, outcome: callForm.outcome as CallRecord['outcome'], notes: callForm.notes
    };
    persist(leads.map(l => l.id === showCallDialog.id
      ? { ...l, calls: [...l.calls, call], updatedAt: new Date().toISOString() } : l));
    setShowCallDialog(null);
    setCallForm({ duration: 0, outcome: 'connected', notes: '' });
    toast.success('Call recorded');
  };

  /* ── Filtering ── */
  const filtered = useMemo(() => {
    return leads.filter(l => {
      if (search && !l.name.toLowerCase().includes(search.toLowerCase()) &&
          !l.phone.includes(search) && !l.company?.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterSource !== 'all' && l.source !== filterSource) return false;
      if (filterTemp !== 'all' && l.temperature !== filterTemp) return false;
      return true;
    });
  }, [leads, search, filterSource, filterTemp]);

  /* ── Drag & Drop ── */
  const handleDragStart = (leadId: string) => setDraggedLead(leadId);
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = (stage: string) => {
    if (draggedLead) { moveLead(draggedLead, stage); setDraggedLead(null); }
  };

  /* ── Stats ── */
  const totalLeads = leads.length;
  const hotLeads = leads.filter(l => l.temperature === 'hot').length;
  const todayLeads = leads.filter(l => {
    const d = new Date(l.createdAt); const t = new Date();
    return d.toDateString() === t.toDateString();
  }).length;
  const closedLeads = leads.filter(l => l.stage === 'closed').length;
  const conversionRate = totalLeads > 0 ? ((closedLeads / totalLeads) * 100).toFixed(1) : '0';
  const overdue = leads.filter(l => l.followUpDate && new Date(l.followUpDate) < new Date() && l.stage !== 'closed').length;

  const openEdit = (lead: Lead) => {
    setForm({ ...lead });
    setEditLead(lead);
    setShowAdd(true);
  };

  return (
    <div className="space-y-4">
      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total Leads', value: totalLeads },
          { label: 'Hot Leads', value: hotLeads },
          { label: 'Today', value: todayLeads },
          { label: 'Closed', value: closedLeads },
          { label: 'Conversion', value: `${conversionRate}%` },
          { label: 'Overdue', value: overdue },
        ].map(s => (
          <Card key={s.label} className="p-3">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="text-lg font-semibold">{s.value}</p>
          </Card>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search leads..." value={search} onChange={e => setSearch(e.target.value)}
            className="pl-8 h-9" />
        </div>
        <Select value={filterSource} onValueChange={setFilterSource}>
          <SelectTrigger className="w-[140px] h-9"><SelectValue placeholder="Source" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sources</SelectItem>
            {SOURCES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterTemp} onValueChange={setFilterTemp}>
          <SelectTrigger className="w-[120px] h-9"><SelectValue placeholder="Temp" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="hot">Hot</SelectItem>
            <SelectItem value="warm">Warm</SelectItem>
            <SelectItem value="cold">Cold</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex border border-border rounded-md">
          <Button variant={viewMode === 'pipeline' ? 'secondary' : 'ghost'} size="sm"
            onClick={() => setViewMode('pipeline')}>Pipeline</Button>
          <Button variant={viewMode === 'list' ? 'secondary' : 'ghost'} size="sm"
            onClick={() => setViewMode('list')}>List</Button>
        </div>
        <Button size="sm" onClick={() => { setEditLead(null); setForm({ stage: 'raw', temperature: 'warm', source: 'Internet', estimatedValue: 0, calls: [] }); setShowAdd(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Add Lead
        </Button>
      </div>

      {/* Pipeline view */}
      {viewMode === 'pipeline' && (
        <div className="flex gap-3 overflow-x-auto pb-4">
          {STAGES.map(stage => {
            const stageLeads = filtered.filter(l => l.stage === stage.key);
            return (
              <div key={stage.key}
                className={`min-w-[220px] max-w-[260px] flex-shrink-0 rounded-lg border border-border ${stage.color} p-2`}
                onDragOver={handleDragOver} onDrop={() => handleDrop(stage.key)}>
                <div className="flex items-center justify-between mb-2 px-1">
                  <span className="text-xs font-semibold">{stage.label}</span>
                  <Badge variant="secondary" className="text-[10px] h-5">{stageLeads.length}</Badge>
                </div>
                <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                  {stageLeads.map(lead => (
                    <div key={lead.id} draggable onDragStart={() => handleDragStart(lead.id)}
                      className="bg-card border border-border rounded-md p-2.5 cursor-grab active:cursor-grabbing hover:shadow-sm transition-shadow">
                      <div className="flex items-start justify-between gap-1">
                        <p className="text-sm font-medium leading-tight">{lead.name}</p>
                        <Badge className={`text-[10px] h-4 ${TEMP_STYLES[lead.temperature]}`}>{lead.temperature}</Badge>
                      </div>
                      {lead.company && <p className="text-xs text-muted-foreground mt-0.5">{lead.company}</p>}
                      <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                        <Phone className="h-3 w-3" />{lead.phone}
                      </div>
                      {lead.location && (
                        <div className="flex items-center gap-1 mt-0.5 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3" />{lead.location}
                        </div>
                      )}
                      <div className="flex items-center gap-1 mt-1.5 text-xs text-muted-foreground">
                        <span className="bg-muted px-1.5 py-0.5 rounded">{lead.source}</span>
                        {lead.calls.length > 0 && <span>{lead.calls.length} calls</span>}
                      </div>
                      {lead.estimatedValue > 0 && (
                        <p className="text-xs font-medium mt-1">Value: Rs. {lead.estimatedValue.toLocaleString('en-IN')}</p>
                      )}
                      <div className="flex gap-1 mt-2">
                        <Button variant="ghost" size="sm" className="h-6 px-1.5" onClick={() => openEdit(lead)}>
                          <Edit2 className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-6 px-1.5" onClick={() => setShowCallDialog(lead)}>
                          <PhoneCall className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-6 px-1.5 text-destructive" onClick={() => deleteLead(lead.id)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  {stageLeads.length === 0 && (
                    <p className="text-xs text-muted-foreground text-center py-4">No leads</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* List view */}
      {viewMode === 'list' && (
        <div className="border border-border rounded-lg overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left p-2.5 font-medium">Name</th>
                <th className="text-left p-2.5 font-medium hidden sm:table-cell">Phone</th>
                <th className="text-left p-2.5 font-medium hidden md:table-cell">Source</th>
                <th className="text-left p-2.5 font-medium">Stage</th>
                <th className="text-left p-2.5 font-medium hidden lg:table-cell">Temp</th>
                <th className="text-left p-2.5 font-medium hidden lg:table-cell">Value</th>
                <th className="text-left p-2.5 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(lead => (
                <tr key={lead.id} className="border-b border-border hover:bg-muted/30">
                  <td className="p-2.5">
                    <p className="font-medium">{lead.name}</p>
                    {lead.company && <p className="text-xs text-muted-foreground">{lead.company}</p>}
                  </td>
                  <td className="p-2.5 hidden sm:table-cell">{lead.phone}</td>
                  <td className="p-2.5 hidden md:table-cell">{lead.source}</td>
                  <td className="p-2.5">
                    <Badge variant="secondary" className="text-xs">{STAGES.find(s => s.key === lead.stage)?.label}</Badge>
                  </td>
                  <td className="p-2.5 hidden lg:table-cell">
                    <Badge className={`text-xs ${TEMP_STYLES[lead.temperature]}`}>{lead.temperature}</Badge>
                  </td>
                  <td className="p-2.5 hidden lg:table-cell">
                    {lead.estimatedValue > 0 ? `Rs. ${lead.estimatedValue.toLocaleString('en-IN')}` : '-'}
                  </td>
                  <td className="p-2.5">
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => openEdit(lead)}>
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => setShowCallDialog(lead)}>
                        <PhoneCall className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-7 px-2 text-destructive" onClick={() => deleteLead(lead.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="text-center py-8 text-muted-foreground">No leads found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Lead Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editLead ? 'Edit Lead' : 'New Lead'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Name *</Label><Input value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
              <div><Label>Phone *</Label><Input value={form.phone || ''} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Email</Label><Input type="email" value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
              <div><Label>Company</Label><Input value={form.company || ''} onChange={e => setForm({ ...form, company: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Location</Label><Input value={form.location || ''} onChange={e => setForm({ ...form, location: e.target.value })} /></div>
              <div><Label>Product Interest</Label><Input value={form.productInterest || ''} onChange={e => setForm({ ...form, productInterest: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label>Source</Label>
                <Select value={form.source || 'Internet'} onValueChange={v => setForm({ ...form, source: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{SOURCES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Stage</Label>
                <Select value={form.stage || 'raw'} onValueChange={v => setForm({ ...form, stage: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{STAGES.map(s => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Temperature</Label>
                <Select value={form.temperature || 'warm'} onValueChange={v => setForm({ ...form, temperature: v as Lead['temperature'] })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hot">Hot</SelectItem>
                    <SelectItem value="warm">Warm</SelectItem>
                    <SelectItem value="cold">Cold</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Estimated Value (Rs.)</Label><Input type="number" value={form.estimatedValue || 0} onChange={e => setForm({ ...form, estimatedValue: Number(e.target.value) })} /></div>
              <div><Label>Follow-up Date</Label><Input type="date" value={form.followUpDate || ''} onChange={e => setForm({ ...form, followUpDate: e.target.value })} /></div>
            </div>
            <div><Label>Assigned To</Label><Input value={form.assignedTo || ''} onChange={e => setForm({ ...form, assignedTo: e.target.value })} /></div>
            <div><Label>Notes</Label><Textarea value={form.notes || ''} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} /></div>
            <Button onClick={handleSave}>{editLead ? 'Update' : 'Create Lead'}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Call Recording Dialog */}
      <Dialog open={!!showCallDialog} onOpenChange={() => setShowCallDialog(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Record Call — {showCallDialog?.name}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3">
            <div>
              <Label>Duration (seconds)</Label>
              <Input type="number" value={callForm.duration} onChange={e => setCallForm({ ...callForm, duration: Number(e.target.value) })} />
            </div>
            <div>
              <Label>Outcome</Label>
              <Select value={callForm.outcome} onValueChange={v => setCallForm({ ...callForm, outcome: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="connected">Connected</SelectItem>
                  <SelectItem value="no-answer">No Answer</SelectItem>
                  <SelectItem value="busy">Busy</SelectItem>
                  <SelectItem value="voicemail">Voicemail</SelectItem>
                  <SelectItem value="callback">Callback Requested</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Notes</Label><Textarea value={callForm.notes} onChange={e => setCallForm({ ...callForm, notes: e.target.value })} rows={2} /></div>
            <Button onClick={addCall}>Save Call Record</Button>
          </div>
          {/* Call history */}
          {showCallDialog && showCallDialog.calls.length > 0 && (
            <div className="mt-3 border-t border-border pt-3">
              <p className="text-xs font-semibold mb-2">Call History</p>
              <div className="space-y-1.5 max-h-32 overflow-y-auto">
                {showCallDialog.calls.map(c => (
                  <div key={c.id} className="text-xs bg-muted rounded p-1.5">
                    <span className="font-medium">{new Date(c.date).toLocaleDateString()}</span> — {c.outcome} ({c.duration}s)
                    {c.notes && <p className="text-muted-foreground mt-0.5">{c.notes}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SalesLeads;
