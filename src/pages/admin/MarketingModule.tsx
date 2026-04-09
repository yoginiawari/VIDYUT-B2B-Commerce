/**
 * MarketingModule — Campaigns, Content/Forms, Templates.
 * VIDYUT B2B Commerce Platform.
 */
import { useState, useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  Plus, Search, Trash2, Edit2, Copy, Download,
  Megaphone, FileText, LayoutTemplate, BarChart3, Eye
} from 'lucide-react';

/* ── Types ── */
interface Campaign {
  id: string;
  name: string;
  platform: string;
  status: 'draft' | 'active' | 'paused' | 'completed';
  budget: number;
  spent: number;
  leads: number;
  responses: number;
  startDate: string;
  endDate: string;
  notes: string;
  createdAt: string;
}

interface FormTemplate {
  id: string;
  name: string;
  description: string;
  fields: string[];
  submissions: number;
  status: 'active' | 'inactive';
  createdAt: string;
}

interface QuotationTemplate {
  id: string;
  name: string;
  description: string;
  items: { description: string; unit: string; quantity: number; rate: number }[];
  terms: string[];
  validity: number;
  createdAt: string;
}

const PLATFORMS = ['WhatsApp', 'Instagram', 'Google Ads', 'Google Search', 'Facebook', 'Email', 'SMS', 'Other'];
const STATUS_STYLES: Record<string, string> = {
  draft: 'bg-muted text-muted-foreground', active: 'bg-green-500/15 text-green-700 dark:text-green-300',
  paused: 'bg-warning/15 text-foreground', completed: 'bg-primary/15 text-primary',
  inactive: 'bg-muted text-muted-foreground'
};

/* ── Storage helpers ── */
function load<T>(key: string, fallback: T): T {
  try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : fallback; } catch { return fallback; }
}
function save(key: string, data: unknown) { localStorage.setItem(key, JSON.stringify(data)); }

/* ── Default electrical quotation templates ── */
const DEFAULT_TEMPLATES: QuotationTemplate[] = [
  {
    id: 'qt-1', name: 'Residential Wiring', description: 'Complete house wiring for 2BHK/3BHK',
    items: [
      { description: 'Copper wiring (1.5 sq mm)', unit: 'meter', quantity: 200, rate: 18 },
      { description: 'Copper wiring (2.5 sq mm)', unit: 'meter', quantity: 100, rate: 28 },
      { description: 'Copper wiring (4 sq mm)', unit: 'meter', quantity: 50, rate: 45 },
      { description: 'MCB Distribution Board (8-way)', unit: 'nos', quantity: 1, rate: 1800 },
      { description: 'MCB 16A', unit: 'nos', quantity: 6, rate: 180 },
      { description: 'MCB 32A', unit: 'nos', quantity: 2, rate: 220 },
      { description: 'Modular switches and sockets', unit: 'point', quantity: 30, rate: 350 },
      { description: 'PVC conduit (25mm)', unit: 'meter', quantity: 150, rate: 22 },
      { description: 'Junction boxes', unit: 'nos', quantity: 12, rate: 45 },
      { description: 'Earthing (GI pipe)', unit: 'nos', quantity: 2, rate: 3500 },
      { description: 'Labour charges', unit: 'lump sum', quantity: 1, rate: 15000 },
    ],
    terms: ['50% advance, 50% on completion', 'Material warranty as per manufacturer', 'Labour warranty: 1 year', 'Rates inclusive of GST'],
    validity: 15, createdAt: new Date().toISOString()
  },
  {
    id: 'qt-2', name: 'Commercial Electrical Installation', description: 'Office/shop electrical setup',
    items: [
      { description: 'LT Panel Board', unit: 'nos', quantity: 1, rate: 25000 },
      { description: 'Copper wiring (4 sq mm)', unit: 'meter', quantity: 300, rate: 45 },
      { description: 'Copper wiring (6 sq mm)', unit: 'meter', quantity: 100, rate: 65 },
      { description: 'Cable tray', unit: 'meter', quantity: 50, rate: 180 },
      { description: 'LED panel lights 40W', unit: 'nos', quantity: 20, rate: 850 },
      { description: 'Industrial sockets 16A', unit: 'nos', quantity: 10, rate: 280 },
      { description: 'MCCB 100A', unit: 'nos', quantity: 1, rate: 4500 },
      { description: 'Earthing (copper plate)', unit: 'nos', quantity: 2, rate: 5500 },
      { description: 'Installation and labour', unit: 'lump sum', quantity: 1, rate: 35000 },
    ],
    terms: ['40% advance, 40% on material delivery, 20% on completion', 'All materials ISI marked', 'Work completion: 15 working days', 'Rates exclusive of GST (18%)'],
    validity: 30, createdAt: new Date().toISOString()
  },
  {
    id: 'qt-3', name: 'Solar Panel Installation', description: '3KW-10KW rooftop solar',
    items: [
      { description: 'Solar panels 540W (mono PERC)', unit: 'nos', quantity: 6, rate: 14000 },
      { description: 'Solar inverter 3KW (hybrid)', unit: 'nos', quantity: 1, rate: 32000 },
      { description: 'Module mounting structure', unit: 'set', quantity: 1, rate: 12000 },
      { description: 'DC cable (4 sq mm)', unit: 'meter', quantity: 30, rate: 35 },
      { description: 'AC cable (6 sq mm)', unit: 'meter', quantity: 20, rate: 65 },
      { description: 'MC4 connectors', unit: 'pair', quantity: 6, rate: 120 },
      { description: 'AC/DC distribution board', unit: 'nos', quantity: 1, rate: 3500 },
      { description: 'Earthing kit', unit: 'set', quantity: 1, rate: 4000 },
      { description: 'Installation and commissioning', unit: 'lump sum', quantity: 1, rate: 18000 },
    ],
    terms: ['50% advance, 50% before commissioning', 'Panel warranty: 25 years', 'Inverter warranty: 5 years', 'Installation warranty: 2 years', 'Net metering application assistance included'],
    validity: 15, createdAt: new Date().toISOString()
  },
];

const MarketingModule = () => {
  /* ── State ── */
  const [campaigns, setCampaigns] = useState<Campaign[]>(() => load('vidyut_campaigns', []));
  const [forms, setForms] = useState<FormTemplate[]>(() => load('vidyut_forms', []));
  const [templates, setTemplates] = useState<QuotationTemplate[]>(() => load('vidyut_templates', DEFAULT_TEMPLATES));
  const [showCampaignDialog, setShowCampaignDialog] = useState(false);
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [viewTemplate, setViewTemplate] = useState<QuotationTemplate | null>(null);
  const [editCampaign, setEditCampaign] = useState<Campaign | null>(null);
  const [search, setSearch] = useState('');

  const [campaignForm, setCampaignForm] = useState<Partial<Campaign>>({ platform: 'WhatsApp', status: 'draft', budget: 0, spent: 0, leads: 0, responses: 0 });
  const [formForm, setFormForm] = useState<Partial<FormTemplate>>({ fields: [], status: 'active' });
  const [templateForm, setTemplateForm] = useState<Partial<QuotationTemplate>>({ items: [], terms: [], validity: 15 });
  const [newField, setNewField] = useState('');
  const [newTerm, setNewTerm] = useState('');
  const [newItem, setNewItem] = useState({ description: '', unit: 'nos', quantity: 1, rate: 0 });

  /* ── Campaign CRUD ── */
  const saveCampaign = () => {
    if (!campaignForm.name) { toast.error('Campaign name required'); return; }
    const now = new Date().toISOString();
    if (editCampaign) {
      const updated = campaigns.map(c => c.id === editCampaign.id ? { ...c, ...campaignForm } as Campaign : c);
      setCampaigns(updated); save('vidyut_campaigns', updated);
      toast.success('Campaign updated');
    } else {
      const updated = [{ ...campaignForm, id: `C-${Date.now()}`, createdAt: now } as Campaign, ...campaigns];
      setCampaigns(updated); save('vidyut_campaigns', updated);
      toast.success('Campaign created');
    }
    setShowCampaignDialog(false); setEditCampaign(null);
    setCampaignForm({ platform: 'WhatsApp', status: 'draft', budget: 0, spent: 0, leads: 0, responses: 0 });
  };

  const deleteCampaign = (id: string) => {
    const updated = campaigns.filter(c => c.id !== id);
    setCampaigns(updated); save('vidyut_campaigns', updated);
    toast.success('Campaign deleted');
  };

  /* ── Form CRUD ── */
  const saveForm = () => {
    if (!formForm.name) { toast.error('Form name required'); return; }
    const updated = [{ ...formForm, id: `F-${Date.now()}`, createdAt: new Date().toISOString(), submissions: 0 } as FormTemplate, ...forms];
    setForms(updated); save('vidyut_forms', updated);
    setShowFormDialog(false); setFormForm({ fields: [], status: 'active' }); toast.success('Form created');
  };

  /* ── Template CRUD ── */
  const saveTemplate = () => {
    if (!templateForm.name) { toast.error('Template name required'); return; }
    const updated = [{ ...templateForm, id: `QT-${Date.now()}`, createdAt: new Date().toISOString() } as QuotationTemplate, ...templates];
    setTemplates(updated); save('vidyut_templates', updated);
    setShowTemplateDialog(false); setTemplateForm({ items: [], terms: [], validity: 15 }); toast.success('Template created');
  };

  const deleteTemplate = (id: string) => {
    const updated = templates.filter(t => t.id !== id);
    setTemplates(updated); save('vidyut_templates', updated); toast.success('Template deleted');
  };

  const duplicateTemplate = (t: QuotationTemplate) => {
    const dup = { ...t, id: `QT-${Date.now()}`, name: `${t.name} (Copy)`, createdAt: new Date().toISOString() };
    const updated = [dup, ...templates];
    setTemplates(updated); save('vidyut_templates', updated); toast.success('Template duplicated');
  };

  /* ── Campaign stats ── */
  const totalBudget = campaigns.reduce((s, c) => s + c.budget, 0);
  const totalSpent = campaigns.reduce((s, c) => s + c.spent, 0);
  const totalLeads = campaigns.reduce((s, c) => s + c.leads, 0);
  const activeCampaigns = campaigns.filter(c => c.status === 'active').length;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Marketing</h1>
        <p className="text-sm text-muted-foreground">Campaigns, forms, and quotation templates</p>
      </div>

      <Tabs defaultValue="campaigns">
        <TabsList>
          <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
          <TabsTrigger value="forms">Forms</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        {/* Campaigns */}
        <TabsContent value="campaigns" className="mt-4 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="p-3"><p className="text-xs text-muted-foreground">Active</p><p className="text-lg font-semibold">{activeCampaigns}</p></Card>
            <Card className="p-3"><p className="text-xs text-muted-foreground">Total Budget</p><p className="text-lg font-semibold">Rs. {totalBudget.toLocaleString('en-IN')}</p></Card>
            <Card className="p-3"><p className="text-xs text-muted-foreground">Spent</p><p className="text-lg font-semibold">Rs. {totalSpent.toLocaleString('en-IN')}</p></Card>
            <Card className="p-3"><p className="text-xs text-muted-foreground">Leads Generated</p><p className="text-lg font-semibold">{totalLeads}</p></Card>
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => { setEditCampaign(null); setCampaignForm({ platform: 'WhatsApp', status: 'draft', budget: 0, spent: 0, leads: 0, responses: 0 }); setShowCampaignDialog(true); }}>
              <Plus className="h-4 w-4 mr-1" /> New Campaign
            </Button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {campaigns.map(c => (
              <Card key={c.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-sm">{c.name}</CardTitle>
                    <Badge className={`text-[10px] ${STATUS_STYLES[c.status]}`}>{c.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Megaphone className="h-3 w-3" />{c.platform}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div><span className="text-muted-foreground">Budget:</span> Rs. {c.budget.toLocaleString('en-IN')}</div>
                    <div><span className="text-muted-foreground">Spent:</span> Rs. {c.spent.toLocaleString('en-IN')}</div>
                    <div><span className="text-muted-foreground">Leads:</span> {c.leads}</div>
                    <div><span className="text-muted-foreground">Responses:</span> {c.responses}</div>
                  </div>
                  {c.budget > 0 && (
                    <div className="w-full bg-muted rounded-full h-1.5">
                      <div className="bg-primary h-1.5 rounded-full" style={{ width: `${Math.min((c.spent / c.budget) * 100, 100)}%` }} />
                    </div>
                  )}
                  <div className="flex gap-1 pt-1">
                    <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => { setEditCampaign(c); setCampaignForm({ ...c }); setShowCampaignDialog(true); }}>
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-7 px-2 text-destructive" onClick={() => deleteCampaign(c.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            {campaigns.length === 0 && <p className="text-sm text-muted-foreground col-span-full">No campaigns yet</p>}
          </div>
        </TabsContent>

        {/* Forms */}
        <TabsContent value="forms" className="mt-4 space-y-4">
          <Button size="sm" onClick={() => setShowFormDialog(true)}>
            <Plus className="h-4 w-4 mr-1" /> New Form
          </Button>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {forms.map(f => (
              <Card key={f.id} className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <p className="font-medium text-sm">{f.name}</p>
                  <Badge className={`text-[10px] ${STATUS_STYLES[f.status]}`}>{f.status}</Badge>
                </div>
                {f.description && <p className="text-xs text-muted-foreground mb-2">{f.description}</p>}
                <p className="text-xs text-muted-foreground">{f.fields.length} fields / {f.submissions} submissions</p>
              </Card>
            ))}
            {forms.length === 0 && <p className="text-sm text-muted-foreground col-span-full">No forms yet</p>}
          </div>
        </TabsContent>

        {/* Templates */}
        <TabsContent value="templates" className="mt-4 space-y-4">
          <Button size="sm" onClick={() => setShowTemplateDialog(true)}>
            <Plus className="h-4 w-4 mr-1" /> New Template
          </Button>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {templates.map(t => {
              const total = t.items.reduce((s, i) => s + i.quantity * i.rate, 0);
              return (
                <Card key={t.id}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">{t.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-xs text-muted-foreground">{t.description}</p>
                    <div className="text-xs">
                      <span className="text-muted-foreground">{t.items.length} items</span>
                      <span className="mx-1.5">|</span>
                      <span className="font-medium">Rs. {total.toLocaleString('en-IN')}</span>
                      <span className="mx-1.5">|</span>
                      <span className="text-muted-foreground">Valid: {t.validity} days</span>
                    </div>
                    <div className="flex gap-1 pt-1">
                      <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => setViewTemplate(t)}>
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => duplicateTemplate(t)}>
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-7 px-2 text-destructive" onClick={() => deleteTemplate(t.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* Campaign Dialog */}
      <Dialog open={showCampaignDialog} onOpenChange={setShowCampaignDialog}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editCampaign ? 'Edit Campaign' : 'New Campaign'}</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <div><Label>Name *</Label><Input value={campaignForm.name || ''} onChange={e => setCampaignForm({ ...campaignForm, name: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Platform</Label>
                <Select value={campaignForm.platform || 'WhatsApp'} onValueChange={v => setCampaignForm({ ...campaignForm, platform: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{PLATFORMS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={campaignForm.status || 'draft'} onValueChange={v => setCampaignForm({ ...campaignForm, status: v as Campaign['status'] })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="paused">Paused</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Budget (Rs.)</Label><Input type="number" value={campaignForm.budget || 0} onChange={e => setCampaignForm({ ...campaignForm, budget: Number(e.target.value) })} /></div>
              <div><Label>Spent (Rs.)</Label><Input type="number" value={campaignForm.spent || 0} onChange={e => setCampaignForm({ ...campaignForm, spent: Number(e.target.value) })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Leads</Label><Input type="number" value={campaignForm.leads || 0} onChange={e => setCampaignForm({ ...campaignForm, leads: Number(e.target.value) })} /></div>
              <div><Label>Responses</Label><Input type="number" value={campaignForm.responses || 0} onChange={e => setCampaignForm({ ...campaignForm, responses: Number(e.target.value) })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Start Date</Label><Input type="date" value={campaignForm.startDate || ''} onChange={e => setCampaignForm({ ...campaignForm, startDate: e.target.value })} /></div>
              <div><Label>End Date</Label><Input type="date" value={campaignForm.endDate || ''} onChange={e => setCampaignForm({ ...campaignForm, endDate: e.target.value })} /></div>
            </div>
            <div><Label>Notes</Label><Textarea value={campaignForm.notes || ''} onChange={e => setCampaignForm({ ...campaignForm, notes: e.target.value })} rows={2} /></div>
            <Button onClick={saveCampaign}>{editCampaign ? 'Update' : 'Create Campaign'}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Form Dialog */}
      <Dialog open={showFormDialog} onOpenChange={setShowFormDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>New Form</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <div><Label>Form Name *</Label><Input value={formForm.name || ''} onChange={e => setFormForm({ ...formForm, name: e.target.value })} /></div>
            <div><Label>Description</Label><Textarea value={formForm.description || ''} onChange={e => setFormForm({ ...formForm, description: e.target.value })} rows={2} /></div>
            <div>
              <Label>Fields</Label>
              <div className="flex gap-2 mb-2">
                <Input value={newField} onChange={e => setNewField(e.target.value)} placeholder="Field name" className="h-8" />
                <Button size="sm" variant="outline" onClick={() => { if (newField) { setFormForm({ ...formForm, fields: [...(formForm.fields || []), newField] }); setNewField(''); } }}>Add</Button>
              </div>
              <div className="flex flex-wrap gap-1">
                {(formForm.fields || []).map((f, i) => (
                  <Badge key={i} variant="secondary" className="text-xs cursor-pointer" onClick={() => setFormForm({ ...formForm, fields: formForm.fields?.filter((_, j) => j !== i) })}>
                    {f} x
                  </Badge>
                ))}
              </div>
            </div>
            <Button onClick={saveForm}>Create Form</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Template Dialog */}
      <Dialog open={showTemplateDialog} onOpenChange={setShowTemplateDialog}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>New Quotation Template</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <div><Label>Template Name *</Label><Input value={templateForm.name || ''} onChange={e => setTemplateForm({ ...templateForm, name: e.target.value })} /></div>
            <div><Label>Description</Label><Textarea value={templateForm.description || ''} onChange={e => setTemplateForm({ ...templateForm, description: e.target.value })} rows={2} /></div>
            <div><Label>Validity (days)</Label><Input type="number" value={templateForm.validity || 15} onChange={e => setTemplateForm({ ...templateForm, validity: Number(e.target.value) })} /></div>
            <div>
              <Label>Line Items</Label>
              <div className="grid grid-cols-4 gap-1 mb-2">
                <Input value={newItem.description} onChange={e => setNewItem({ ...newItem, description: e.target.value })} placeholder="Description" className="h-8 col-span-2" />
                <Input type="number" value={newItem.quantity} onChange={e => setNewItem({ ...newItem, quantity: Number(e.target.value) })} placeholder="Qty" className="h-8" />
                <Input type="number" value={newItem.rate} onChange={e => setNewItem({ ...newItem, rate: Number(e.target.value) })} placeholder="Rate" className="h-8" />
              </div>
              <Button size="sm" variant="outline" onClick={() => { if (newItem.description) { setTemplateForm({ ...templateForm, items: [...(templateForm.items || []), { ...newItem }] }); setNewItem({ description: '', unit: 'nos', quantity: 1, rate: 0 }); } }}>Add Item</Button>
              {(templateForm.items || []).length > 0 && (
                <div className="mt-2 space-y-1">
                  {templateForm.items?.map((item, i) => (
                    <div key={i} className="flex items-center justify-between text-xs bg-muted rounded p-1.5">
                      <span>{item.description} ({item.quantity} x Rs.{item.rate})</span>
                      <Button variant="ghost" size="sm" className="h-5 px-1" onClick={() => setTemplateForm({ ...templateForm, items: templateForm.items?.filter((_, j) => j !== i) })}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <Label>Terms</Label>
              <div className="flex gap-2 mb-2">
                <Input value={newTerm} onChange={e => setNewTerm(e.target.value)} placeholder="Add term" className="h-8" />
                <Button size="sm" variant="outline" onClick={() => { if (newTerm) { setTemplateForm({ ...templateForm, terms: [...(templateForm.terms || []), newTerm] }); setNewTerm(''); } }}>Add</Button>
              </div>
              <div className="space-y-1">
                {(templateForm.terms || []).map((t, i) => (
                  <div key={i} className="flex items-center justify-between text-xs bg-muted rounded p-1.5">
                    <span>{t}</span>
                    <Button variant="ghost" size="sm" className="h-5 px-1" onClick={() => setTemplateForm({ ...templateForm, terms: templateForm.terms?.filter((_, j) => j !== i) })}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
            <Button onClick={saveTemplate}>Create Template</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Template Dialog */}
      <Dialog open={!!viewTemplate} onOpenChange={() => setViewTemplate(null)}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{viewTemplate?.name}</DialogTitle></DialogHeader>
          {viewTemplate && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">{viewTemplate.description}</p>
              <div className="border border-border rounded-lg overflow-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b bg-muted/50">
                    <th className="text-left p-2 font-medium">Description</th>
                    <th className="text-right p-2 font-medium">Unit</th>
                    <th className="text-right p-2 font-medium">Qty</th>
                    <th className="text-right p-2 font-medium">Rate</th>
                    <th className="text-right p-2 font-medium">Amount</th>
                  </tr></thead>
                  <tbody>
                    {viewTemplate.items.map((item, i) => (
                      <tr key={i} className="border-b">
                        <td className="p-2">{item.description}</td>
                        <td className="p-2 text-right text-muted-foreground">{item.unit}</td>
                        <td className="p-2 text-right">{item.quantity}</td>
                        <td className="p-2 text-right">Rs. {item.rate.toLocaleString('en-IN')}</td>
                        <td className="p-2 text-right font-medium">Rs. {(item.quantity * item.rate).toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                    <tr className="bg-muted/30">
                      <td colSpan={4} className="p-2 text-right font-semibold">Total</td>
                      <td className="p-2 text-right font-semibold">Rs. {viewTemplate.items.reduce((s, i) => s + i.quantity * i.rate, 0).toLocaleString('en-IN')}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              {viewTemplate.terms.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-1">Terms and Conditions</p>
                  <ul className="text-xs text-muted-foreground space-y-0.5">
                    {viewTemplate.terms.map((t, i) => <li key={i}>- {t}</li>)}
                  </ul>
                </div>
              )}
              <p className="text-xs text-muted-foreground">Valid for {viewTemplate.validity} days from date of issue</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MarketingModule;
