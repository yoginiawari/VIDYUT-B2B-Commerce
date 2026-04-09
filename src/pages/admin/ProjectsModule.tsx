/**
 * ProjectsModule — Project management with timeline, milestones, and completion tracking.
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
  Plus, Search, Trash2, Pencil, Briefcase, MapPin, Phone,
  Calendar, IndianRupee, CheckCircle2, Clock, AlertCircle, User
} from 'lucide-react';

/* Types */
interface Milestone {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
}

interface Project {
  id: string;
  title: string;
  description: string;
  customerName: string;
  customerPhone: string;
  location: string;
  status: 'planning' | 'active' | 'on-hold' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  startDate: string;
  endDate: string;
  estimatedCost: number;
  actualCost: number;
  assignedTo: string;
  milestones: Milestone[];
  progress: number;
  createdAt: string;
}

const STATUS_STYLES: Record<string, string> = {
  planning: 'bg-muted text-muted-foreground',
  active: 'bg-primary/15 text-primary',
  'on-hold': 'bg-warning/15 text-foreground',
  completed: 'bg-green-500/15 text-green-700 dark:text-green-300',
  cancelled: 'bg-destructive/10 text-destructive',
};

const PRIORITY_STYLES: Record<string, string> = {
  low: 'bg-muted text-muted-foreground',
  medium: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
  high: 'bg-destructive/10 text-destructive',
};

/* Storage */
function loadProjects(): Project[] {
  try { const s = localStorage.getItem('vidyut_projects'); return s ? JSON.parse(s) : []; } catch { return []; }
}
function saveProjects(p: Project[]) { localStorage.setItem('vidyut_projects', JSON.stringify(p)); }

/* Sample data */
const SAMPLE_PROJECTS: Project[] = [
  {
    id: 'PRJ-1', title: 'Residential Wiring — 3BHK Flat', description: 'Complete electrical wiring for new 3BHK flat including MCB panel, switches, lights, and earthing.',
    customerName: 'Rajesh Sharma', customerPhone: '9876543210', location: 'Sector 12, Gondia',
    status: 'active', priority: 'high', startDate: '2026-03-15', endDate: '2026-04-30',
    estimatedCost: 85000, actualCost: 42000, assignedTo: 'Ravi Kumar',
    milestones: [
      { id: 'm1', title: 'Conduit laying complete', dueDate: '2026-03-25', completed: true },
      { id: 'm2', title: 'Wiring pulled', dueDate: '2026-04-05', completed: true },
      { id: 'm3', title: 'MCB panel installed', dueDate: '2026-04-15', completed: false },
      { id: 'm4', title: 'Switches and lights fitted', dueDate: '2026-04-25', completed: false },
      { id: 'm5', title: 'Testing and handover', dueDate: '2026-04-30', completed: false },
    ],
    progress: 40, createdAt: '2026-03-10T00:00:00Z',
  },
  {
    id: 'PRJ-2', title: 'Solar Panel Installation — 5KW', description: 'Rooftop solar panel installation with hybrid inverter and net metering setup.',
    customerName: 'Priya Deshmukh', customerPhone: '9988776655', location: 'Civil Lines, Nagpur',
    status: 'planning', priority: 'medium', startDate: '2026-04-20', endDate: '2026-05-15',
    estimatedCost: 320000, actualCost: 0, assignedTo: 'Sunil Patil',
    milestones: [
      { id: 'm1', title: 'Site survey complete', dueDate: '2026-04-22', completed: false },
      { id: 'm2', title: 'Material procurement', dueDate: '2026-04-28', completed: false },
      { id: 'm3', title: 'Structure mounting', dueDate: '2026-05-05', completed: false },
      { id: 'm4', title: 'Panel and inverter installation', dueDate: '2026-05-10', completed: false },
      { id: 'm5', title: 'Net metering and handover', dueDate: '2026-05-15', completed: false },
    ],
    progress: 0, createdAt: '2026-04-01T00:00:00Z',
  },
];

const ProjectsModule = () => {
  const [projects, setProjects] = useState<Project[]>(() => {
    const loaded = loadProjects();
    return loaded.length > 0 ? loaded : SAMPLE_PROJECTS;
  });
  const [showDialog, setShowDialog] = useState(false);
  const [editProject, setEditProject] = useState<Project | null>(null);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [form, setForm] = useState<Partial<Project>>({
    status: 'planning', priority: 'medium', milestones: [], progress: 0, estimatedCost: 0, actualCost: 0
  });
  const [newMilestone, setNewMilestone] = useState({ title: '', dueDate: '' });

  const persist = (updated: Project[]) => { setProjects(updated); saveProjects(updated); };

  const handleSave = () => {
    if (!form.title || !form.customerName) { toast.error('Title and customer name required'); return; }
    if (editProject) {
      persist(projects.map(p => p.id === editProject.id ? { ...p, ...form } as Project : p));
      toast.success('Project updated');
    } else {
      const proj: Project = {
        ...form, id: `PRJ-${Date.now()}`, createdAt: new Date().toISOString(), milestones: form.milestones || [], progress: 0
      } as Project;
      persist([proj, ...projects]);
      toast.success('Project created');
    }
    setShowDialog(false); setEditProject(null);
    setForm({ status: 'planning', priority: 'medium', milestones: [], progress: 0, estimatedCost: 0, actualCost: 0 });
  };

  const toggleMilestone = (projectId: string, milestoneId: string) => {
    persist(projects.map(p => {
      if (p.id !== projectId) return p;
      const ms = p.milestones.map(m => m.id === milestoneId ? { ...m, completed: !m.completed } : m);
      const done = ms.filter(m => m.completed).length;
      return { ...p, milestones: ms, progress: Math.round((done / ms.length) * 100) };
    }));
  };

  const deleteProject = (id: string) => { persist(projects.filter(p => p.id !== id)); toast.success('Deleted'); };

  const addMilestoneToForm = () => {
    if (!newMilestone.title) return;
    setForm(prev => ({
      ...prev,
      milestones: [...(prev.milestones || []), { id: `ms-${Date.now()}`, ...newMilestone, completed: false }]
    }));
    setNewMilestone({ title: '', dueDate: '' });
  };

  const filtered = useMemo(() => {
    return projects.filter(p => {
      if (filterStatus !== 'all' && p.status !== filterStatus) return false;
      if (search) {
        const q = search.toLowerCase();
        return p.title.toLowerCase().includes(q) || p.customerName.toLowerCase().includes(q) || p.location.toLowerCase().includes(q);
      }
      return true;
    });
  }, [projects, search, filterStatus]);

  const stats = useMemo(() => ({
    total: projects.length,
    active: projects.filter(p => p.status === 'active').length,
    completed: projects.filter(p => p.status === 'completed').length,
    totalValue: projects.reduce((s, p) => s + p.estimatedCost, 0),
  }), [projects]);

  const openEdit = (p: Project) => { setForm({ ...p }); setEditProject(p); setShowDialog(true); };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-heading text-xl font-bold text-foreground flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" /> Projects
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">Active projects, timelines & milestones</p>
        </div>
        <Button className="gap-2 text-xs" onClick={() => {
          setEditProject(null);
          setForm({ status: 'planning', priority: 'medium', milestones: [], progress: 0, estimatedCost: 0, actualCost: 0 });
          setShowDialog(true);
        }}>
          <Plus className="h-3.5 w-3.5" /> New Project
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Total Projects', value: stats.total, icon: Briefcase },
          { label: 'Active', value: stats.active, icon: Clock },
          { label: 'Completed', value: stats.completed, icon: CheckCircle2 },
          { label: 'Total Value', value: `Rs.${stats.totalValue.toLocaleString('en-IN')}`, icon: IndianRupee },
        ].map((s, i) => (
          <div key={i} className="bg-card border border-border rounded-lg p-3">
            <s.icon className="h-3.5 w-3.5 text-primary mb-1" />
            <p className="text-[10px] text-muted-foreground">{s.label}</p>
            <p className="font-heading text-lg font-bold text-foreground">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects..." className="pl-9 h-8 text-xs" />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            {['all', 'planning', 'active', 'on-hold', 'completed', 'cancelled'].map(s => (
              <SelectItem key={s} value={s} className="text-xs capitalize">{s === 'all' ? 'All Status' : s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Project List */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <Briefcase className="h-10 w-10 mx-auto mb-3 text-muted-foreground/20" />
          <p className="text-xs text-muted-foreground">{projects.length === 0 ? 'No projects yet' : 'No matches'}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(project => (
            <div key={project.id} className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-medium text-sm text-foreground">{project.title}</h3>
                    <Badge className={`text-[10px] ${STATUS_STYLES[project.status]}`}>{project.status}</Badge>
                    <Badge className={`text-[10px] ${PRIORITY_STYLES[project.priority]}`}>{project.priority}</Badge>
                  </div>
                  {project.description && <p className="text-xs text-muted-foreground line-clamp-1">{project.description}</p>}
                  <div className="flex items-center gap-3 mt-1.5 text-[11px] text-muted-foreground flex-wrap">
                    <span className="flex items-center gap-1"><User className="h-3 w-3" />{project.customerName}</span>
                    <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{project.customerPhone}</span>
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{project.location}</span>
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{project.startDate} to {project.endDate}</span>
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => openEdit(project)} className="p-1.5 rounded hover:bg-secondary"><Pencil className="h-3.5 w-3.5 text-muted-foreground" /></button>
                  <button onClick={() => deleteProject(project.id)} className="p-1.5 rounded hover:bg-destructive/10"><Trash2 className="h-3.5 w-3.5 text-destructive" /></button>
                </div>
              </div>

              {/* Progress bar */}
              <div className="flex items-center gap-3 mb-2">
                <div className="flex-1 bg-secondary rounded-full h-1.5">
                  <div className="bg-primary h-1.5 rounded-full transition-all" style={{ width: `${project.progress}%` }} />
                </div>
                <span className="text-[10px] font-medium text-foreground">{project.progress}%</span>
              </div>

              {/* Milestones */}
              {project.milestones.length > 0 && (
                <div className="flex gap-1.5 flex-wrap">
                  {project.milestones.map(ms => (
                    <button key={ms.id} onClick={() => toggleMilestone(project.id, ms.id)}
                      className={`text-[10px] px-2 py-1 rounded-md border transition-colors ${
                        ms.completed
                          ? 'bg-green-500/10 border-green-500/30 text-green-700 dark:text-green-300 line-through'
                          : 'bg-secondary border-border text-muted-foreground hover:border-primary'
                      }`}>
                      {ms.completed && <CheckCircle2 className="h-2.5 w-2.5 inline mr-0.5" />}
                      {ms.title}
                    </button>
                  ))}
                </div>
              )}

              {/* Cost */}
              <div className="flex items-center gap-4 mt-2 text-[11px]">
                <span className="text-muted-foreground">Est: <span className="font-medium text-foreground">Rs.{project.estimatedCost.toLocaleString('en-IN')}</span></span>
                <span className="text-muted-foreground">Actual: <span className="font-medium text-foreground">Rs.{project.actualCost.toLocaleString('en-IN')}</span></span>
                <span className="text-muted-foreground">Assigned: <span className="font-medium text-foreground">{project.assignedTo}</span></span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="text-sm">{editProject ? 'Edit Project' : 'New Project'}</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <div><Label className="text-xs">Title *</Label><Input value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} className="h-8 text-xs mt-0.5" /></div>
            <div><Label className="text-xs">Description</Label><Textarea value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} className="text-xs mt-0.5" rows={2} /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-xs">Customer Name *</Label><Input value={form.customerName || ''} onChange={e => setForm({ ...form, customerName: e.target.value })} className="h-8 text-xs mt-0.5" /></div>
              <div><Label className="text-xs">Phone</Label><Input value={form.customerPhone || ''} onChange={e => setForm({ ...form, customerPhone: e.target.value })} className="h-8 text-xs mt-0.5" /></div>
            </div>
            <div><Label className="text-xs">Location</Label><Input value={form.location || ''} onChange={e => setForm({ ...form, location: e.target.value })} className="h-8 text-xs mt-0.5" /></div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <Label className="text-xs">Status</Label>
                <Select value={form.status || 'planning'} onValueChange={v => setForm({ ...form, status: v as Project['status'] })}>
                  <SelectTrigger className="h-8 text-xs mt-0.5"><SelectValue /></SelectTrigger>
                  <SelectContent>{['planning', 'active', 'on-hold', 'completed', 'cancelled'].map(s => <SelectItem key={s} value={s} className="text-xs capitalize">{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Priority</Label>
                <Select value={form.priority || 'medium'} onValueChange={v => setForm({ ...form, priority: v as Project['priority'] })}>
                  <SelectTrigger className="h-8 text-xs mt-0.5"><SelectValue /></SelectTrigger>
                  <SelectContent>{['low', 'medium', 'high'].map(s => <SelectItem key={s} value={s} className="text-xs capitalize">{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label className="text-xs">Assigned To</Label><Input value={form.assignedTo || ''} onChange={e => setForm({ ...form, assignedTo: e.target.value })} className="h-8 text-xs mt-0.5" /></div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-xs">Start Date</Label><Input type="date" value={form.startDate || ''} onChange={e => setForm({ ...form, startDate: e.target.value })} className="h-8 text-xs mt-0.5" /></div>
              <div><Label className="text-xs">End Date</Label><Input type="date" value={form.endDate || ''} onChange={e => setForm({ ...form, endDate: e.target.value })} className="h-8 text-xs mt-0.5" /></div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-xs">Estimated Cost</Label><Input type="number" value={form.estimatedCost || ''} onChange={e => setForm({ ...form, estimatedCost: Number(e.target.value) })} className="h-8 text-xs mt-0.5" /></div>
              <div><Label className="text-xs">Actual Cost</Label><Input type="number" value={form.actualCost || ''} onChange={e => setForm({ ...form, actualCost: Number(e.target.value) })} className="h-8 text-xs mt-0.5" /></div>
            </div>

            {/* Milestones */}
            <div className="bg-secondary rounded-lg p-3">
              <h4 className="text-xs font-medium text-foreground mb-2">Milestones</h4>
              {form.milestones && form.milestones.length > 0 && (
                <div className="space-y-1 mb-2">
                  {form.milestones.map((ms, i) => (
                    <div key={ms.id} className="flex items-center justify-between bg-card rounded p-1.5 text-[11px]">
                      <span>{ms.title}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">{ms.dueDate}</span>
                        <button onClick={() => setForm(prev => ({ ...prev, milestones: prev.milestones?.filter((_, j) => j !== i) }))} className="text-destructive"><Trash2 className="h-3 w-3" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <Input placeholder="Milestone title" value={newMilestone.title} onChange={e => setNewMilestone({ ...newMilestone, title: e.target.value })} className="h-7 text-[11px] flex-1" />
                <Input type="date" value={newMilestone.dueDate} onChange={e => setNewMilestone({ ...newMilestone, dueDate: e.target.value })} className="h-7 text-[11px] w-32" />
                <Button size="sm" variant="outline" onClick={addMilestoneToForm} className="h-7 text-[10px]">Add</Button>
              </div>
            </div>

            <Button onClick={handleSave} className="text-xs">{editProject ? 'Save Changes' : 'Create Project'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProjectsModule;
