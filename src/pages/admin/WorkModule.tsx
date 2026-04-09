/**
 * WorkModule — My Work, Team Work, Performance, Calendar.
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
  Plus, Search, Play, Pause, Clock, CheckCircle2, AlertCircle,
  Trash2, Edit2, User, Calendar as CalendarIcon, ChevronLeft, ChevronRight
} from 'lucide-react';

/* ── Types ── */
interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: string;
  createdBy: string;
  status: 'todo' | 'in-progress' | 'in-review' | 'done' | 'pending';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate: string;
  createdAt: string;
  timeSpent: number; // seconds
  timerRunning: boolean;
  timerStart: number;
  comments: { text: string; date: string; by: string }[];
}

const STATUS_LIST = [
  { key: 'todo', label: 'To Do', color: 'bg-muted text-muted-foreground' },
  { key: 'in-progress', label: 'In Progress', color: 'bg-primary/15 text-primary' },
  { key: 'in-review', label: 'In Review', color: 'bg-warning/15 text-foreground' },
  { key: 'done', label: 'Done', color: 'bg-green-500/15 text-green-700 dark:text-green-300' },
  { key: 'pending', label: 'Pending', color: 'bg-destructive/10 text-destructive' },
];

const PRIORITY_STYLES: Record<string, string> = {
  low: 'bg-muted text-muted-foreground', medium: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
  high: 'bg-warning/15 text-foreground', urgent: 'bg-destructive text-destructive-foreground'
};

/* ── Storage ── */
function loadTasks(): Task[] {
  try { const s = localStorage.getItem('vidyut_tasks'); return s ? JSON.parse(s) : []; } catch { return []; }
}
function saveTasks(tasks: Task[]) { localStorage.setItem('vidyut_tasks', JSON.stringify(tasks)); }

const CURRENT_USER = 'Admin';

const WorkModule = () => {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [showAdd, setShowAdd] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState<Partial<Task>>({ status: 'todo', priority: 'medium', assignedTo: CURRENT_USER, createdBy: CURRENT_USER, timeSpent: 0, timerRunning: false, timerStart: 0, comments: [] });

  const persist = (updated: Task[]) => { setTasks(updated); saveTasks(updated); };

  const handleSave = () => {
    if (!form.title) { toast.error('Title is required'); return; }
    const now = new Date().toISOString();
    if (editTask) {
      persist(tasks.map(t => t.id === editTask.id ? { ...t, ...form } as Task : t));
      toast.success('Task updated');
    } else {
      persist([{ ...form, id: `T-${Date.now()}`, createdAt: now, comments: [] } as Task, ...tasks]);
      toast.success('Task created');
    }
    setShowAdd(false); setEditTask(null);
    setForm({ status: 'todo', priority: 'medium', assignedTo: CURRENT_USER, createdBy: CURRENT_USER, timeSpent: 0, timerRunning: false, timerStart: 0, comments: [] });
  };

  const deleteTask = (id: string) => { persist(tasks.filter(t => t.id !== id)); toast.success('Deleted'); };

  const toggleTimer = (id: string) => {
    persist(tasks.map(t => {
      if (t.id !== id) return t;
      if (t.timerRunning) {
        const elapsed = Math.floor((Date.now() - t.timerStart) / 1000);
        return { ...t, timerRunning: false, timeSpent: t.timeSpent + elapsed, timerStart: 0 };
      }
      return { ...t, timerRunning: true, timerStart: Date.now() };
    }));
  };

  const moveTask = (id: string, status: string) => {
    persist(tasks.map(t => t.id === id ? { ...t, status: status as Task['status'] } : t));
  };

  const myTasks = useMemo(() => tasks.filter(t =>
    (t.assignedTo === CURRENT_USER || t.createdBy === CURRENT_USER) &&
    (!search || t.title.toLowerCase().includes(search.toLowerCase()))
  ), [tasks, search]);

  const teamTasks = useMemo(() => tasks.filter(t =>
    !search || t.title.toLowerCase().includes(search.toLowerCase())
  ), [tasks, search]);

  const openEdit = (t: Task) => { setForm({ ...t }); setEditTask(t); setShowAdd(true); };

  /* ── Formatters ── */
  const formatTime = (s: number) => {
    const h = Math.floor(s / 3600); const m = Math.floor((s % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  /* ── Calendar ── */
  const [calMonth, setCalMonth] = useState(new Date());
  const calDays = useMemo(() => {
    const y = calMonth.getFullYear(); const m = calMonth.getMonth();
    const first = new Date(y, m, 1); const last = new Date(y, m + 1, 0);
    const days: { date: Date; tasks: Task[] }[] = [];
    const startDay = first.getDay();
    for (let i = 0; i < startDay; i++) days.push({ date: new Date(y, m, -startDay + i + 1), tasks: [] });
    for (let d = 1; d <= last.getDate(); d++) {
      const date = new Date(y, m, d);
      const ds = date.toISOString().split('T')[0];
      days.push({ date, tasks: tasks.filter(t => t.dueDate === ds) });
    }
    return days;
  }, [calMonth, tasks]);

  /* ── Performance ── */
  const userStats = useMemo(() => {
    const map: Record<string, { total: number; done: number; overdue: number; time: number }> = {};
    tasks.forEach(t => {
      if (!map[t.assignedTo]) map[t.assignedTo] = { total: 0, done: 0, overdue: 0, time: 0 };
      map[t.assignedTo].total++;
      if (t.status === 'done') map[t.assignedTo].done++;
      if (t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done') map[t.assignedTo].overdue++;
      map[t.assignedTo].time += t.timeSpent;
    });
    return Object.entries(map).map(([user, s]) => ({ user, ...s }));
  }, [tasks]);

  /* ── Task card renderer ── */
  const TaskCard = ({ task }: { task: Task }) => (
    <div className="bg-card border border-border rounded-md p-2.5 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between gap-1">
        <p className="text-sm font-medium leading-tight">{task.title}</p>
        <Badge className={`text-[10px] h-4 ${PRIORITY_STYLES[task.priority]}`}>{task.priority}</Badge>
      </div>
      {task.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{task.description}</p>}
      <div className="flex items-center gap-2 mt-1.5 text-xs text-muted-foreground">
        <span className="flex items-center gap-0.5"><User className="h-3 w-3" />{task.assignedTo}</span>
        {task.dueDate && <span className="flex items-center gap-0.5"><CalendarIcon className="h-3 w-3" />{task.dueDate}</span>}
        {task.timeSpent > 0 && <span className="flex items-center gap-0.5"><Clock className="h-3 w-3" />{formatTime(task.timeSpent)}</span>}
      </div>
      <div className="flex gap-1 mt-2">
        <Button variant="ghost" size="sm" className="h-6 px-1.5" onClick={() => toggleTimer(task.id)}>
          {task.timerRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
        </Button>
        <Button variant="ghost" size="sm" className="h-6 px-1.5" onClick={() => openEdit(task)}>
          <Edit2 className="h-3 w-3" />
        </Button>
        <Select value={task.status} onValueChange={v => moveTask(task.id, v)}>
          <SelectTrigger className="h-6 text-[10px] w-auto border-0 px-1"><SelectValue /></SelectTrigger>
          <SelectContent>{STATUS_LIST.map(s => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}</SelectContent>
        </Select>
        <Button variant="ghost" size="sm" className="h-6 px-1.5 text-destructive ml-auto" onClick={() => deleteTask(task.id)}>
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Work</h1>
          <p className="text-sm text-muted-foreground">Task management and team productivity</p>
        </div>
        <Button size="sm" onClick={() => { setEditTask(null); setForm({ status: 'todo', priority: 'medium', assignedTo: CURRENT_USER, createdBy: CURRENT_USER, timeSpent: 0, timerRunning: false, timerStart: 0, comments: [] }); setShowAdd(true); }}>
          <Plus className="h-4 w-4 mr-1" /> New Task
        </Button>
      </div>

      <Tabs defaultValue="my-work">
        <TabsList>
          <TabsTrigger value="my-work">My Work</TabsTrigger>
          <TabsTrigger value="team">Team Work</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="calendar">Calendar</TabsTrigger>
        </TabsList>

        {/* My Work */}
        <TabsContent value="my-work" className="mt-4 space-y-3">
          <div className="relative max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search tasks..." value={search} onChange={e => setSearch(e.target.value)} className="pl-8 h-9" />
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {STATUS_LIST.map(col => {
              const colTasks = myTasks.filter(t => t.status === col.key);
              return (
                <div key={col.key} className="min-w-[220px] flex-shrink-0">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className={`${col.color} text-xs`}>{col.label}</Badge>
                    <span className="text-xs text-muted-foreground">{colTasks.length}</span>
                  </div>
                  <div className="space-y-2">
                    {colTasks.map(t => <TaskCard key={t.id} task={t} />)}
                  </div>
                </div>
              );
            })}
          </div>
        </TabsContent>

        {/* Team Work */}
        <TabsContent value="team" className="mt-4 space-y-3">
          <div className="relative max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="pl-8 h-9" />
          </div>
          <div className="border border-border rounded-lg overflow-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-muted/50">
                <th className="text-left p-2.5 font-medium">Task</th>
                <th className="text-left p-2.5 font-medium hidden sm:table-cell">Assigned</th>
                <th className="text-left p-2.5 font-medium">Status</th>
                <th className="text-left p-2.5 font-medium hidden md:table-cell">Priority</th>
                <th className="text-left p-2.5 font-medium hidden lg:table-cell">Due</th>
                <th className="text-left p-2.5 font-medium">Actions</th>
              </tr></thead>
              <tbody>
                {teamTasks.map(t => (
                  <tr key={t.id} className="border-b hover:bg-muted/30">
                    <td className="p-2.5 font-medium">{t.title}</td>
                    <td className="p-2.5 hidden sm:table-cell">{t.assignedTo}</td>
                    <td className="p-2.5">
                      <Badge className={`text-xs ${STATUS_LIST.find(s => s.key === t.status)?.color}`}>
                        {STATUS_LIST.find(s => s.key === t.status)?.label}
                      </Badge>
                    </td>
                    <td className="p-2.5 hidden md:table-cell">
                      <Badge className={`text-xs ${PRIORITY_STYLES[t.priority]}`}>{t.priority}</Badge>
                    </td>
                    <td className="p-2.5 hidden lg:table-cell text-muted-foreground">{t.dueDate || '-'}</td>
                    <td className="p-2.5">
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => openEdit(t)}><Edit2 className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => toggleTimer(t.id)}>
                          {t.timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* Performance */}
        <TabsContent value="performance" className="mt-4 space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {userStats.map(u => (
              <Card key={u.user} className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-4 w-4 text-primary" />
                  </div>
                  <p className="font-medium text-sm">{u.user}</p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div><p className="text-xs text-muted-foreground">Total</p><p className="font-semibold">{u.total}</p></div>
                  <div><p className="text-xs text-muted-foreground">Done</p><p className="font-semibold">{u.done}</p></div>
                  <div><p className="text-xs text-muted-foreground">Overdue</p><p className="font-semibold text-destructive">{u.overdue}</p></div>
                  <div><p className="text-xs text-muted-foreground">Time</p><p className="font-semibold">{formatTime(u.time)}</p></div>
                </div>
              </Card>
            ))}
            {userStats.length === 0 && <p className="text-sm text-muted-foreground col-span-full">No task data yet</p>}
          </div>
        </TabsContent>

        {/* Calendar */}
        <TabsContent value="calendar" className="mt-4">
          <div className="flex items-center justify-between mb-3">
            <Button variant="ghost" size="sm" onClick={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() - 1))}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <p className="font-medium text-sm">
              {calMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </p>
            <Button variant="ghost" size="sm" onClick={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() + 1))}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden">
            {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
              <div key={d} className="bg-muted p-2 text-center text-xs font-medium">{d}</div>
            ))}
            {calDays.map((d, i) => {
              const isToday = d.date.toDateString() === new Date().toDateString();
              const isMonth = d.date.getMonth() === calMonth.getMonth();
              return (
                <div key={i} className={`bg-card p-1.5 min-h-[60px] ${!isMonth ? 'opacity-30' : ''} ${isToday ? 'ring-1 ring-primary' : ''}`}>
                  <p className={`text-xs ${isToday ? 'font-bold text-primary' : 'text-muted-foreground'}`}>{d.date.getDate()}</p>
                  {d.tasks.slice(0, 2).map(t => (
                    <div key={t.id} className="text-[10px] bg-primary/10 rounded px-1 mt-0.5 truncate">{t.title}</div>
                  ))}
                  {d.tasks.length > 2 && <p className="text-[10px] text-muted-foreground">+{d.tasks.length - 2} more</p>}
                </div>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* Add/Edit Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editTask ? 'Edit Task' : 'New Task'}</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <div><Label>Title *</Label><Input value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} /></div>
            <div><Label>Description</Label><Textarea value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} rows={2} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Assigned To</Label><Input value={form.assignedTo || ''} onChange={e => setForm({ ...form, assignedTo: e.target.value })} /></div>
              <div><Label>Due Date</Label><Input type="date" value={form.dueDate || ''} onChange={e => setForm({ ...form, dueDate: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Status</Label>
                <Select value={form.status || 'todo'} onValueChange={v => setForm({ ...form, status: v as Task['status'] })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUS_LIST.map(s => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Priority</Label>
                <Select value={form.priority || 'medium'} onValueChange={v => setForm({ ...form, priority: v as Task['priority'] })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={handleSave}>{editTask ? 'Update' : 'Create Task'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default WorkModule;
