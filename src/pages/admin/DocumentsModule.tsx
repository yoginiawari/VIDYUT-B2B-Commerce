/**
 * DocumentsModule — Contracts, agreements, certificates, and document templates.
 * VIDYUT B2B Commerce Platform.
 * localStorage persistence. No emojis.
 */
import { useState, useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  Plus, Search, Trash2, Pencil, FolderOpen, FileText, Shield,
  Copy, Download, Eye, CheckCircle2, Clock, AlertCircle
} from 'lucide-react';

/* Types */
interface Contract {
  id: string;
  title: string;
  type: 'service-agreement' | 'maintenance-contract' | 'project-contract' | 'warranty';
  customerName: string;
  customerPhone: string;
  status: 'draft' | 'sent' | 'signed' | 'active' | 'expired';
  startDate: string;
  endDate: string;
  value: number;
  clauses: string[];
  notes: string;
  createdAt: string;
}

interface Certificate {
  id: string;
  title: string;
  type: 'completion' | 'safety' | 'warranty' | 'compliance';
  projectName: string;
  customerName: string;
  issueDate: string;
  validUntil: string;
  description: string;
  createdAt: string;
}

interface DocTemplate {
  id: string;
  name: string;
  category: 'contract' | 'certificate' | 'letter' | 'report';
  content: string;
  createdAt: string;
}

const CONTRACT_STATUS_STYLES: Record<string, string> = {
  draft: 'bg-muted text-muted-foreground',
  sent: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
  signed: 'bg-primary/15 text-primary',
  active: 'bg-green-500/15 text-green-700 dark:text-green-300',
  expired: 'bg-destructive/10 text-destructive',
};

const CERT_TYPE_STYLES: Record<string, string> = {
  completion: 'bg-green-500/15 text-green-700 dark:text-green-300',
  safety: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
  warranty: 'bg-primary/15 text-primary',
  compliance: 'bg-warning/15 text-foreground',
};

/* Storage */
function load<T>(key: string, fallback: T): T {
  try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : fallback; } catch { return fallback; }
}
function save(key: string, data: unknown) { localStorage.setItem(key, JSON.stringify(data)); }

/* Default electrical clauses */
const ELECTRICAL_CLAUSES: Record<string, string[]> = {
  'service-agreement': [
    'All electrical work shall comply with IS 732 and local electrical safety regulations.',
    'The contractor shall use ISI-marked materials only.',
    'Work warranty: 1 year from date of completion for workmanship defects.',
    'The contractor shall obtain necessary permits and approvals.',
    'Payment terms: 50% advance, 50% on completion.',
  ],
  'maintenance-contract': [
    'Quarterly preventive maintenance visits included.',
    'Emergency response within 4 hours of complaint registration.',
    'Replacement of faulty components at actual cost.',
    'Annual thermographic scanning of distribution panels.',
    'Contract auto-renews unless terminated with 30 days notice.',
  ],
  'project-contract': [
    'Project timeline and milestones as per attached schedule.',
    'Variation orders require written approval before execution.',
    'Liquidated damages: 0.5% per week of delay, max 10%.',
    'All materials to be approved by client before procurement.',
    'Final payment after successful testing and commissioning.',
  ],
  'warranty': [
    'Warranty covers defects in material and workmanship.',
    'Warranty period: 12 months from date of commissioning.',
    'Excludes damage due to misuse, negligence, or force majeure.',
    'Free repair or replacement of defective components.',
    'Response time for warranty claims: 48 hours.',
  ],
};

/* Default templates */
const DEFAULT_TEMPLATES: DocTemplate[] = [
  {
    id: 'dt-1', name: 'Service Agreement', category: 'contract',
    content: 'SERVICE AGREEMENT\n\nThis agreement is entered between [Company Name] and [Client Name] on [Date].\n\nScope of Work:\n[Describe the electrical services to be provided]\n\nTerms:\n- Duration: [Start Date] to [End Date]\n- Payment: [Payment terms]\n- Warranty: [Warranty period]\n\nSignatures:\n\n_____________________     _____________________\nContractor                         Client',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'dt-2', name: 'Completion Certificate', category: 'certificate',
    content: 'CERTIFICATE OF COMPLETION\n\nThis is to certify that the following electrical work has been completed satisfactorily:\n\nProject: [Project Name]\nLocation: [Site Address]\nClient: [Client Name]\n\nWork Description:\n[Details of work completed]\n\nCompletion Date: [Date]\nTested and Commissioned: Yes\n\nCertified by:\n_____________________\n[Contractor Name]\n[License Number]',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'dt-3', name: 'Safety Compliance Report', category: 'report',
    content: 'ELECTRICAL SAFETY COMPLIANCE REPORT\n\nSite: [Location]\nDate: [Inspection Date]\nInspector: [Name]\n\nChecklist:\n[ ] Earthing resistance < 1 ohm\n[ ] MCB ratings correct\n[ ] Wire gauge adequate for load\n[ ] No loose connections\n[ ] Insulation resistance satisfactory\n[ ] RCD/ELCB functioning\n[ ] Fire safety measures in place\n\nObservations:\n[Details]\n\nResult: PASS / FAIL',
    createdAt: new Date().toISOString(),
  },
];

const DocumentsModule = () => {
  const [contracts, setContracts] = useState<Contract[]>(() => load('vidyut_contracts', []));
  const [certificates, setCertificates] = useState<Certificate[]>(() => load('vidyut_certificates', []));
  const [templates, setTemplates] = useState<DocTemplate[]>(() => load('vidyut_doc_templates', DEFAULT_TEMPLATES));

  const [showContractDialog, setShowContractDialog] = useState(false);
  const [showCertDialog, setShowCertDialog] = useState(false);
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [viewTemplate, setViewTemplate] = useState<DocTemplate | null>(null);
  const [search, setSearch] = useState('');

  const [contractForm, setContractForm] = useState<Partial<Contract>>({ type: 'service-agreement', status: 'draft', clauses: [], value: 0 });
  const [certForm, setCertForm] = useState<Partial<Certificate>>({ type: 'completion' });
  const [templateForm, setTemplateForm] = useState<Partial<DocTemplate>>({ category: 'contract' });

  /* Contract CRUD */
  const saveContract = () => {
    if (!contractForm.title || !contractForm.customerName) { toast.error('Title and customer required'); return; }
    const clauses = contractForm.clauses?.length ? contractForm.clauses : ELECTRICAL_CLAUSES[contractForm.type || 'service-agreement'] || [];
    const contract: Contract = { ...contractForm, clauses, id: `CON-${Date.now()}`, createdAt: new Date().toISOString() } as Contract;
    const updated = [contract, ...contracts];
    setContracts(updated); save('vidyut_contracts', updated);
    setShowContractDialog(false); setContractForm({ type: 'service-agreement', status: 'draft', clauses: [], value: 0 });
    toast.success('Contract created');
  };

  const deleteContract = (id: string) => {
    const updated = contracts.filter(c => c.id !== id);
    setContracts(updated); save('vidyut_contracts', updated); toast.success('Deleted');
  };

  /* Certificate CRUD */
  const saveCertificate = () => {
    if (!certForm.title || !certForm.customerName) { toast.error('Title and customer required'); return; }
    const cert: Certificate = { ...certForm, id: `CERT-${Date.now()}`, createdAt: new Date().toISOString() } as Certificate;
    const updated = [cert, ...certificates];
    setCertificates(updated); save('vidyut_certificates', updated);
    setShowCertDialog(false); setCertForm({ type: 'completion' });
    toast.success('Certificate created');
  };

  /* Template CRUD */
  const saveTemplate = () => {
    if (!templateForm.name) { toast.error('Template name required'); return; }
    const tmpl: DocTemplate = { ...templateForm, id: `DT-${Date.now()}`, createdAt: new Date().toISOString() } as DocTemplate;
    const updated = [tmpl, ...templates];
    setTemplates(updated); save('vidyut_doc_templates', updated);
    setShowTemplateDialog(false); setTemplateForm({ category: 'contract' });
    toast.success('Template saved');
  };

  const duplicateTemplate = (t: DocTemplate) => {
    const dup = { ...t, id: `DT-${Date.now()}`, name: `${t.name} (Copy)`, createdAt: new Date().toISOString() };
    const updated = [dup, ...templates];
    setTemplates(updated); save('vidyut_doc_templates', updated);
    toast.success('Duplicated');
  };

  const contractStats = useMemo(() => ({
    total: contracts.length,
    active: contracts.filter(c => c.status === 'active' || c.status === 'signed').length,
    totalValue: contracts.reduce((s, c) => s + c.value, 0),
    expiring: contracts.filter(c => {
      if (!c.endDate) return false;
      const diff = new Date(c.endDate).getTime() - Date.now();
      return diff > 0 && diff < 30 * 24 * 60 * 60 * 1000;
    }).length,
  }), [contracts]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-xl font-bold text-foreground flex items-center gap-2">
          <FolderOpen className="h-5 w-5 text-primary" /> Documents
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">Contracts, certificates, and templates</p>
      </div>

      <Tabs defaultValue="contracts">
        <TabsList>
          <TabsTrigger value="contracts" className="text-xs">Contracts ({contracts.length})</TabsTrigger>
          <TabsTrigger value="certificates" className="text-xs">Certificates ({certificates.length})</TabsTrigger>
          <TabsTrigger value="templates" className="text-xs">Templates ({templates.length})</TabsTrigger>
        </TabsList>

        {/* Contracts */}
        <TabsContent value="contracts" className="mt-4 space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Total', value: contractStats.total, icon: FileText },
              { label: 'Active', value: contractStats.active, icon: CheckCircle2 },
              { label: 'Value', value: `Rs.${contractStats.totalValue.toLocaleString('en-IN')}`, icon: Shield },
              { label: 'Expiring Soon', value: contractStats.expiring, icon: AlertCircle },
            ].map((s, i) => (
              <div key={i} className="bg-card border border-border rounded-lg p-3">
                <s.icon className="h-3.5 w-3.5 text-primary mb-1" />
                <p className="text-[10px] text-muted-foreground">{s.label}</p>
                <p className="font-heading text-lg font-bold text-foreground">{s.value}</p>
              </div>
            ))}
          </div>

          <Button size="sm" className="text-xs" onClick={() => setShowContractDialog(true)}>
            <Plus className="h-3.5 w-3.5 mr-1" /> New Contract
          </Button>

          <div className="space-y-2">
            {contracts.map(c => (
              <div key={c.id} className="bg-card border border-border rounded-lg p-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-xs font-medium text-foreground">{c.title}</h3>
                      <Badge className={`text-[10px] ${CONTRACT_STATUS_STYLES[c.status]}`}>{c.status}</Badge>
                      <span className="text-[10px] text-muted-foreground capitalize">{c.type.replace(/-/g, ' ')}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">{c.customerName} | {c.startDate} to {c.endDate} | Rs.{c.value.toLocaleString('en-IN')}</p>
                    {c.clauses.length > 0 && (
                      <p className="text-[10px] text-muted-foreground mt-1">{c.clauses.length} clauses</p>
                    )}
                  </div>
                  <button onClick={() => deleteContract(c.id)} className="p-1.5 rounded hover:bg-destructive/10">
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </button>
                </div>
              </div>
            ))}
            {contracts.length === 0 && <p className="text-xs text-muted-foreground text-center py-12">No contracts yet</p>}
          </div>
        </TabsContent>

        {/* Certificates */}
        <TabsContent value="certificates" className="mt-4 space-y-4">
          <Button size="sm" className="text-xs" onClick={() => setShowCertDialog(true)}>
            <Plus className="h-3.5 w-3.5 mr-1" /> New Certificate
          </Button>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {certificates.map(cert => (
              <div key={cert.id} className="bg-card border border-border rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-xs font-medium text-foreground">{cert.title}</h3>
                  <Badge className={`text-[10px] ${CERT_TYPE_STYLES[cert.type]}`}>{cert.type}</Badge>
                </div>
                <p className="text-[11px] text-muted-foreground">{cert.customerName} | {cert.projectName}</p>
                <p className="text-[10px] text-muted-foreground mt-1">Issued: {cert.issueDate} | Valid until: {cert.validUntil}</p>
              </div>
            ))}
            {certificates.length === 0 && <p className="text-xs text-muted-foreground text-center py-12 col-span-full">No certificates yet</p>}
          </div>
        </TabsContent>

        {/* Templates */}
        <TabsContent value="templates" className="mt-4 space-y-4">
          <Button size="sm" className="text-xs" onClick={() => setShowTemplateDialog(true)}>
            <Plus className="h-3.5 w-3.5 mr-1" /> New Template
          </Button>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {templates.map(t => (
              <div key={t.id} className="bg-card border border-border rounded-lg p-3">
                <h3 className="text-xs font-medium text-foreground mb-1">{t.name}</h3>
                <p className="text-[10px] text-muted-foreground capitalize mb-2">{t.category}</p>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" className="h-6 px-2 text-[10px]" onClick={() => setViewTemplate(t)}><Eye className="h-3 w-3" /></Button>
                  <Button variant="ghost" size="sm" className="h-6 px-2 text-[10px]" onClick={() => duplicateTemplate(t)}><Copy className="h-3 w-3" /></Button>
                  <Button variant="ghost" size="sm" className="h-6 px-2 text-[10px] text-destructive"
                    onClick={() => { const u = templates.filter(x => x.id !== t.id); setTemplates(u); save('vidyut_doc_templates', u); toast.success('Deleted'); }}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Contract Dialog */}
      <Dialog open={showContractDialog} onOpenChange={setShowContractDialog}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="text-sm">New Contract</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <div><Label className="text-xs">Title *</Label><Input value={contractForm.title || ''} onChange={e => setContractForm({ ...contractForm, title: e.target.value })} className="h-8 text-xs mt-0.5" /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-xs">Customer *</Label><Input value={contractForm.customerName || ''} onChange={e => setContractForm({ ...contractForm, customerName: e.target.value })} className="h-8 text-xs mt-0.5" /></div>
              <div><Label className="text-xs">Phone</Label><Input value={contractForm.customerPhone || ''} onChange={e => setContractForm({ ...contractForm, customerPhone: e.target.value })} className="h-8 text-xs mt-0.5" /></div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">Type</Label>
                <Select value={contractForm.type || 'service-agreement'} onValueChange={v => setContractForm({ ...contractForm, type: v as Contract['type'] })}>
                  <SelectTrigger className="h-8 text-xs mt-0.5"><SelectValue /></SelectTrigger>
                  <SelectContent>{['service-agreement', 'maintenance-contract', 'project-contract', 'warranty'].map(t => <SelectItem key={t} value={t} className="text-xs capitalize">{t.replace(/-/g, ' ')}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label className="text-xs">Value (Rs.)</Label><Input type="number" value={contractForm.value || ''} onChange={e => setContractForm({ ...contractForm, value: Number(e.target.value) })} className="h-8 text-xs mt-0.5" /></div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-xs">Start Date</Label><Input type="date" value={contractForm.startDate || ''} onChange={e => setContractForm({ ...contractForm, startDate: e.target.value })} className="h-8 text-xs mt-0.5" /></div>
              <div><Label className="text-xs">End Date</Label><Input type="date" value={contractForm.endDate || ''} onChange={e => setContractForm({ ...contractForm, endDate: e.target.value })} className="h-8 text-xs mt-0.5" /></div>
            </div>
            <div><Label className="text-xs">Notes</Label><Textarea value={contractForm.notes || ''} onChange={e => setContractForm({ ...contractForm, notes: e.target.value })} className="text-xs mt-0.5" rows={2} /></div>
            <p className="text-[10px] text-muted-foreground">Standard electrical clauses will be auto-added based on contract type.</p>
            <Button onClick={saveContract} className="text-xs">Create Contract</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Certificate Dialog */}
      <Dialog open={showCertDialog} onOpenChange={setShowCertDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle className="text-sm">New Certificate</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <div><Label className="text-xs">Title *</Label><Input value={certForm.title || ''} onChange={e => setCertForm({ ...certForm, title: e.target.value })} className="h-8 text-xs mt-0.5" /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-xs">Customer *</Label><Input value={certForm.customerName || ''} onChange={e => setCertForm({ ...certForm, customerName: e.target.value })} className="h-8 text-xs mt-0.5" /></div>
              <div><Label className="text-xs">Project</Label><Input value={certForm.projectName || ''} onChange={e => setCertForm({ ...certForm, projectName: e.target.value })} className="h-8 text-xs mt-0.5" /></div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <Label className="text-xs">Type</Label>
                <Select value={certForm.type || 'completion'} onValueChange={v => setCertForm({ ...certForm, type: v as Certificate['type'] })}>
                  <SelectTrigger className="h-8 text-xs mt-0.5"><SelectValue /></SelectTrigger>
                  <SelectContent>{['completion', 'safety', 'warranty', 'compliance'].map(t => <SelectItem key={t} value={t} className="text-xs capitalize">{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label className="text-xs">Issue Date</Label><Input type="date" value={certForm.issueDate || ''} onChange={e => setCertForm({ ...certForm, issueDate: e.target.value })} className="h-8 text-xs mt-0.5" /></div>
              <div><Label className="text-xs">Valid Until</Label><Input type="date" value={certForm.validUntil || ''} onChange={e => setCertForm({ ...certForm, validUntil: e.target.value })} className="h-8 text-xs mt-0.5" /></div>
            </div>
            <div><Label className="text-xs">Description</Label><Textarea value={certForm.description || ''} onChange={e => setCertForm({ ...certForm, description: e.target.value })} className="text-xs mt-0.5" rows={2} /></div>
            <Button onClick={saveCertificate} className="text-xs">Create Certificate</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Template Dialog */}
      <Dialog open={showTemplateDialog} onOpenChange={setShowTemplateDialog}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="text-sm">New Template</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <div><Label className="text-xs">Name *</Label><Input value={templateForm.name || ''} onChange={e => setTemplateForm({ ...templateForm, name: e.target.value })} className="h-8 text-xs mt-0.5" /></div>
            <div>
              <Label className="text-xs">Category</Label>
              <Select value={templateForm.category || 'contract'} onValueChange={v => setTemplateForm({ ...templateForm, category: v as DocTemplate['category'] })}>
                <SelectTrigger className="h-8 text-xs mt-0.5"><SelectValue /></SelectTrigger>
                <SelectContent>{['contract', 'certificate', 'letter', 'report'].map(c => <SelectItem key={c} value={c} className="text-xs capitalize">{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label className="text-xs">Content</Label><Textarea value={templateForm.content || ''} onChange={e => setTemplateForm({ ...templateForm, content: e.target.value })} className="text-xs mt-0.5 font-mono" rows={10} /></div>
            <Button onClick={saveTemplate} className="text-xs">Save Template</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Template Viewer */}
      <Dialog open={!!viewTemplate} onOpenChange={() => setViewTemplate(null)}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="text-sm">{viewTemplate?.name}</DialogTitle></DialogHeader>
          {viewTemplate && (
            <pre className="whitespace-pre-wrap text-xs bg-secondary rounded-lg p-4 font-mono text-foreground">{viewTemplate.content}</pre>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DocumentsModule;
