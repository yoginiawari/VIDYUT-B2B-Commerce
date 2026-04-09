/**
 * AdminWork — Work management with Kanban board. VIDYUT B2B Commerce.
 */
import { useState, useMemo } from 'react';
import {
  Briefcase, Plus, Search, Clock, CheckCircle2, AlertCircle,
  Trash2, MessageSquare, X, LayoutGrid, List, MapPin, IndianRupee
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';

interface WorkOrder {
  id: string; title: string; description: string; customerName: string; customerPhone: string;
  location: string; status: 'pending' | 'in-progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent'; assignedTo: string; createdAt: string;
  dueDate: string; estimatedCost: number; actualCost: number; comments: { text: string; date: string }[];
}

const KANBAN_COLUMNS = [
  { key: 'pending' as const, label: 'Pending', icon: Clock, color: 'border-warning' },
  { key: 'in-progress' as const, label: 'In Progress', icon: AlertCircle, color: 'border-primary' },
  { key: 'completed' as const, label: 'Completed', icon: CheckCircle2, color: 'border-success' },
];
const STATUS_STYLES: Record<string, string> = { pending: 'bg-warning/15 text-foreground', 'in-progress': 'bg-primary/15 text-primary', completed: 'bg-success/15 text-foreground', cancelled: 'bg-destructive/15 text-destructive' };
const PRIORITY_STYLES: Record<string, string> = { low: 'bg-muted text-muted-foreground', medium: 'bg-warning/20 text-foreground', high: 'bg-destructive/15 text-destructive', urgent: 'bg-destructive text-destructive-foreground' };

const AdminWork = () => {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(() => {
    try { const s = localStorage.getItem('vidyut_work'); return s ? JSON.parse(s) : []; } catch { return []; }
  });
  const save = (orders: WorkOrder[]) => { setWorkOrders(orders); localStorage.setItem('vidyut_work', JSON.stringify(orders)); };
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [commentDialogId, setCommentDialogId] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');
  const [form, setForm] = useState<Partial<WorkOrder>>({ status: 'pending', priority: 'medium', estimatedCost: 0, actualCost: 0, comments: [] });

  const handleAdd = () => {
    if (!form.title || !form.customerName) { toast.error('Title and customer required'); return; }
    save([...workOrders, { ...form, id: `WO-${Date.now()}`, createdAt: new Date().toISOString(), comments: [] } as WorkOrder]);
    setShowAdd(false); setForm({ status: 'pending', priority: 'medium', estimatedCost: 0, actualCost: 0, comments: [] });
    toast.success('Work order created');
  };
  const updateStatus = (id: string, status: WorkOrder['status']) => { save(workOrders.map(w => w.id === id ? { ...w, status } : w)); };
  const addComment = (id: string) => {
    if (!newComment.trim()) return;
    save(workOrders.map(w => w.id === id ? { ...w, comments: [...(w.comments || []), { text: newComment, date: new Date().toISOString() }] } : w));
    setNewComment('');
  };
  const deleteWork = (id: string) => { save(workOrders.filter(w => w.id !== id)); toast.success('Deleted'); };

  const filtered = useMemo(() => workOrders.filter(w => {
    if (filterStatus !== 'all' && w.status !== filterStatus) return false;
    if (search) { const q = search.toLowerCase(); return w.title.toLowerCase().includes(q) || w.customerName.toLowerCase().includes(q); }
    return true;
  }), [workOrders, search, filterStatus]);

  const stats = { total: workOrders.length, pending: workOrders.filter(w => w.status === 'pending').length, inProgress: workOrders.filter(w => w.status === 'in-progress').length, completed: workOrders.filter(w => w.status === 'completed').length };

  const WorkCard = ({ wo }: { wo: WorkOrder }) => (
    <div className="bg-card border border-border rounded-lg p-3 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <h3 className="font-medium text-foreground text-xs">{wo.title}</h3>
        <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${PRIORITY_STYLES[wo.priority]}`}>{wo.priority}</span>
      </div>
      <p className="text-[10px] text-muted-foreground mb-1">{wo.customerName}</p>
      {wo.location && <p className="text-[10px] text-muted-foreground flex items-center gap-1 mb-1"><MapPin className="h-2.5 w-2.5" /> {wo.location}</p>}
      {wo.estimatedCost > 0 && <p className="text-[10px] text-muted-foreground flex items-center gap-1 mb-1.5"><IndianRupee className="h-2.5 w-2.5" /> Est: {'\u20B9'}{wo.estimatedCost.toLocaleString('en-IN')}</p>}
      <div className="flex items-center gap-1 mt-2">
        <Select value={wo.status} onValueChange={v => updateStatus(wo.id, v as WorkOrder['status'])}>
          <SelectTrigger className="h-6 text-[9px] flex-1"><SelectValue /></SelectTrigger>
          <SelectContent>{['pending', 'in-progress', 'completed', 'cancelled'].map(s => <SelectItem key={s} value={s} className="text-xs capitalize">{s.replace('-', ' ')}</SelectItem>)}</SelectContent>
        </Select>
        <button onClick={() => setCommentDialogId(wo.id)} className="p-1 rounded hover:bg-secondary"><MessageSquare className="h-3 w-3 text-muted-foreground" /></button>
        <button onClick={() => deleteWork(wo.id)} className="p-1 rounded hover:bg-destructive/10"><Trash2 className="h-3 w-3 text-destructive" /></button>
      </div>
      {wo.comments && wo.comments.length > 0 && <p className="text-[9px] text-muted-foreground mt-1.5">{wo.comments.length} comment{wo.comments.length > 1 ? 's' : ''}</p>}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-heading text-xl font-bold text-foreground flex items-center gap-2"><Briefcase className="h-5 w-5 text-primary" /> Work Management</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Projects & work orders</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-secondary rounded-md p-0.5">
            <button onClick={() => setViewMode('kanban')} className={`p-1.5 rounded ${viewMode === 'kanban' ? 'bg-card shadow-sm' : ''}`}><LayoutGrid className="h-3.5 w-3.5" /></button>
            <button onClick={() => setViewMode('list')} className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-card shadow-sm' : ''}`}><List className="h-3.5 w-3.5" /></button>
          </div>
          <Dialog open={showAdd} onOpenChange={setShowAdd}>
            <DialogTrigger asChild><Button className="gap-2 text-xs"><Plus className="h-3.5 w-3.5" /> New Order</Button></DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle className="text-sm">Create Work Order</DialogTitle></DialogHeader>
              <div className="grid gap-3">
                <div><Label className="text-xs">Title *</Label><Input value={form.title || ''} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} className="text-xs h-8 mt-0.5" /></div>
                <div className="grid grid-cols-2 gap-2">
                  <div><Label className="text-xs">Customer *</Label><Input value={form.customerName || ''} onChange={e => setForm(p => ({ ...p, customerName: e.target.value }))} className="text-xs h-8 mt-0.5" /></div>
                  <div><Label className="text-xs">Phone</Label><Input value={form.customerPhone || ''} onChange={e => setForm(p => ({ ...p, customerPhone: e.target.value }))} className="text-xs h-8 mt-0.5" /></div>
                </div>
                <div><Label className="text-xs">Location</Label><Input value={form.location || ''} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} className="text-xs h-8 mt-0.5" /></div>
                <div className="grid grid-cols-2 gap-2">
                  <div><Label className="text-xs">Priority</Label><Select value={form.priority} onValueChange={v => setForm(p => ({ ...p, priority: v as WorkOrder['priority'] }))}><SelectTrigger className="h-8 text-xs mt-0.5"><SelectValue /></SelectTrigger><SelectContent>{['low', 'medium', 'high', 'urgent'].map(p => <SelectItem key={p} value={p} className="capitalize text-xs">{p}</SelectItem>)}</SelectContent></Select></div>
                  <div><Label className="text-xs">Due Date</Label><Input type="date" value={form.dueDate || ''} onChange={e => setForm(p => ({ ...p, dueDate: e.target.value }))} className="text-xs h-8 mt-0.5" /></div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div><Label className="text-xs">Est. Cost</Label><Input type="number" value={form.estimatedCost || ''} onChange={e => setForm(p => ({ ...p, estimatedCost: Number(e.target.value) }))} className="text-xs h-8 mt-0.5" /></div>
                  <div><Label className="text-xs">Assigned To</Label><Input value={form.assignedTo || ''} onChange={e => setForm(p => ({ ...p, assignedTo: e.target.value }))} className="text-xs h-8 mt-0.5" /></div>
                </div>
                <div><Label className="text-xs">Description</Label><Textarea value={form.description || ''} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className="text-xs mt-0.5" /></div>
                <Button onClick={handleAdd} className="text-xs">Create</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[{ label: 'Total', value: stats.total, icon: Briefcase }, { label: 'Pending', value: stats.pending, icon: Clock }, { label: 'In Progress', value: stats.inProgress, icon: AlertCircle }, { label: 'Completed', value: stats.completed, icon: CheckCircle2 }].map((s, i) => (
          <div key={i} className="bg-card border border-border rounded-lg p-3"><s.icon className="h-3.5 w-3.5 text-muted-foreground mb-1" /><p className="text-[10px] text-muted-foreground">{s.label}</p><p className="font-heading text-lg font-bold text-foreground">{s.value}</p></div>
        ))}
      </div>

      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" /><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="pl-9 h-8 text-xs" /></div>
        {viewMode === 'list' && <Select value={filterStatus} onValueChange={setFilterStatus}><SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all" className="text-xs">All</SelectItem>{['pending', 'in-progress', 'completed'].map(s => <SelectItem key={s} value={s} className="capitalize text-xs">{s.replace('-', ' ')}</SelectItem>)}</SelectContent></Select>}
      </div>

      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {KANBAN_COLUMNS.map(col => {
            const colItems = workOrders.filter(w => w.status === col.key);
            return (
              <div key={col.key} className={`bg-secondary/50 rounded-lg p-3 border-t-2 ${col.color}`}>
                <div className="flex items-center gap-2 mb-3"><col.icon className="h-3.5 w-3.5 text-muted-foreground" /><h3 className="text-xs font-medium text-foreground">{col.label}</h3><span className="text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground">{colItems.length}</span></div>
                <div className="space-y-2 min-h-[80px]">{colItems.map(wo => <WorkCard key={wo.id} wo={wo} />)}{colItems.length === 0 && <p className="text-[10px] text-muted-foreground text-center py-8">No items</p>}</div>
              </div>
            );
          })}
        </div>
      )}

      {viewMode === 'list' && (filtered.length === 0 ? (
        <div className="text-center py-16"><Briefcase className="h-10 w-10 mx-auto mb-3 text-muted-foreground/20" /><p className="text-xs text-muted-foreground">{workOrders.length === 0 ? 'No work orders' : 'No matches'}</p></div>
      ) : (
        <div className="space-y-2">{filtered.map(wo => <WorkCard key={wo.id} wo={wo} />)}</div>
      ))}

      <Dialog open={!!commentDialogId} onOpenChange={() => setCommentDialogId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle className="text-sm">Comments</DialogTitle></DialogHeader>
          {commentDialogId && (() => {
            const wo = workOrders.find(w => w.id === commentDialogId);
            if (!wo) return null;
            return (
              <div className="space-y-3">
                <div className="max-h-48 overflow-y-auto space-y-2">
                  {(!wo.comments || wo.comments.length === 0) && <p className="text-xs text-muted-foreground text-center py-4">No comments</p>}
                  {wo.comments?.map((c, i) => (
                    <div key={i} className="bg-secondary rounded-md p-2.5"><p className="text-xs text-foreground">{c.text}</p><p className="text-[10px] text-muted-foreground mt-1">{new Date(c.date).toLocaleDateString('en-IN')}</p></div>
                  ))}
                </div>
                <div className="flex gap-2"><Input value={newComment} onChange={e => setNewComment(e.target.value)} placeholder="Add comment..." className="text-xs h-8" onKeyDown={e => e.key === 'Enter' && addComment(wo.id)} /><Button onClick={() => addComment(wo.id)} size="sm" className="text-xs h-8">Add</Button></div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminWork;
