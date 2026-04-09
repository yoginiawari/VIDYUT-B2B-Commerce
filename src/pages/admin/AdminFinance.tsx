/**
 * AdminFinance — Finance module for VIDYUT B2B Commerce. Updated branding.
 */
import { useState, useMemo } from 'react';
import { useCart } from '@/context/CartContext';
import { IndianRupee, Plus, Search, Trash2, TrendingDown, TrendingUp, Wallet, Download, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface Transaction { id: string; type: 'income' | 'expense'; description: string; amount: number; category: string; date: string; reference: string; }
const EXPENSE_CATS = ['Materials', 'Labour', 'Transport', 'Utilities', 'Rent', 'Tools', 'Marketing', 'Salary', 'Tax', 'Other'];
const INCOME_CATS = ['Sales', 'Services', 'Consultation', 'Other'];
const COLORS = ['hsl(221,83%,53%)', 'hsl(142,71%,45%)', 'hsl(38,92%,50%)', 'hsl(0,72%,51%)', 'hsl(270,60%,50%)', 'hsl(180,60%,40%)', 'hsl(30,80%,50%)', 'hsl(330,60%,50%)'];

const AdminFinance = () => {
  const { bills } = useCart();
  const [transactions, setTransactions] = useState<Transaction[]>(() => { try { const s = localStorage.getItem('vidyut_txn'); return s ? JSON.parse(s) : []; } catch { return []; } });
  const save = (t: Transaction[]) => { setTransactions(t); localStorage.setItem('vidyut_txn', JSON.stringify(t)); };
  const [showAdd, setShowAdd] = useState(false); const [search, setSearch] = useState(''); const [filterType, setFilterType] = useState('all');
  const [form, setForm] = useState<Partial<Transaction>>({ type: 'expense', category: 'Materials' });

  const handleAdd = () => {
    if (!form.description || !form.amount) { toast.error('Required fields missing'); return; }
    save([...transactions, { ...form, id: `TXN-${Date.now()}`, date: form.date || new Date().toISOString() } as Transaction]);
    setShowAdd(false); setForm({ type: 'expense', category: 'Materials' }); toast.success('Added');
  };

  const totalBillIncome = bills.filter(b => b.type === 'invoice').reduce((s, b) => s + b.total, 0);
  const manualIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalIncome = totalBillIncome + manualIncome;
  const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const profit = totalIncome - totalExpenses;

  const expenseByCategory = useMemo(() => {
    const m: Record<string, number> = {};
    transactions.filter(t => t.type === 'expense').forEach(t => { m[t.category] = (m[t.category] || 0) + t.amount; });
    return Object.entries(m).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  const monthlyPL = useMemo(() => {
    const m: Record<string, { income: number; expense: number }> = {};
    bills.forEach(b => { const k = new Date(b.createdAt).toLocaleDateString('en-IN', { month: 'short' }); if (!m[k]) m[k] = { income: 0, expense: 0 }; m[k].income += b.total; });
    transactions.forEach(t => { const k = new Date(t.date).toLocaleDateString('en-IN', { month: 'short' }); if (!m[k]) m[k] = { income: 0, expense: 0 }; if (t.type === 'income') m[k].income += t.amount; else m[k].expense += t.amount; });
    return Object.entries(m).map(([month, d]) => ({ month, ...d }));
  }, [bills, transactions]);

  const exportCSV = () => {
    const csv = 'Date,Type,Description,Category,Amount,Reference\n' + transactions.map(t => `${new Date(t.date).toLocaleDateString('en-IN')},${t.type},${t.description},${t.category},${t.amount},${t.reference || ''}`).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `vidyut-finance.csv`; a.click(); toast.success('Exported');
  };

  const filtered = transactions.filter(t => { const ms = !search || t.description.toLowerCase().includes(search.toLowerCase()); const mt = filterType === 'all' || t.type === filterType; return ms && mt; });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="font-heading text-xl font-bold text-foreground flex items-center gap-2"><IndianRupee className="h-5 w-5 text-primary" /> Finance</h1><p className="text-xs text-muted-foreground mt-0.5">Income, expenses & P&L</p></div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportCSV} className="gap-2 text-xs h-8"><Download className="h-3.5 w-3.5" /> CSV</Button>
          <Dialog open={showAdd} onOpenChange={setShowAdd}>
            <DialogTrigger asChild><Button className="gap-2 text-xs h-8"><Plus className="h-3.5 w-3.5" /> Add</Button></DialogTrigger>
            <DialogContent className="max-w-sm">
              <DialogHeader><DialogTitle className="text-sm">Add Transaction</DialogTitle></DialogHeader>
              <div className="grid gap-3">
                <div><Label className="text-xs">Type</Label><Select value={form.type || 'expense'} onValueChange={v => setForm(p => ({ ...p, type: v as 'income' | 'expense', category: v === 'income' ? 'Sales' : 'Materials' }))}><SelectTrigger className="h-8 text-xs mt-0.5"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="income" className="text-xs">Income</SelectItem><SelectItem value="expense" className="text-xs">Expense</SelectItem></SelectContent></Select></div>
                <div><Label className="text-xs">Description *</Label><Input value={form.description || ''} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className="text-xs h-8 mt-0.5" /></div>
                <div className="grid grid-cols-2 gap-2">
                  <div><Label className="text-xs">Amount *</Label><Input type="number" value={form.amount || ''} onChange={e => setForm(p => ({ ...p, amount: Number(e.target.value) }))} className="text-xs h-8 mt-0.5" /></div>
                  <div><Label className="text-xs">Category</Label><Select value={form.category} onValueChange={v => setForm(p => ({ ...p, category: v }))}><SelectTrigger className="h-8 text-xs mt-0.5"><SelectValue /></SelectTrigger><SelectContent>{(form.type === 'income' ? INCOME_CATS : EXPENSE_CATS).map(c => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}</SelectContent></Select></div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div><Label className="text-xs">Date</Label><Input type="date" value={form.date || ''} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} className="text-xs h-8 mt-0.5" /></div>
                  <div><Label className="text-xs">Reference</Label><Input value={form.reference || ''} onChange={e => setForm(p => ({ ...p, reference: e.target.value }))} className="text-xs h-8 mt-0.5" /></div>
                </div>
                <Button onClick={handleAdd} className="text-xs">Add</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-card border border-border rounded-lg p-3"><div className="flex items-center gap-1.5 mb-0.5"><TrendingUp className="h-3.5 w-3.5 text-primary" /><p className="text-[10px] text-muted-foreground">Income</p></div><p className="font-heading text-xl font-bold text-primary">{'\u20B9'}{totalIncome.toLocaleString('en-IN')}</p></div>
        <div className="bg-card border border-border rounded-lg p-3"><div className="flex items-center gap-1.5 mb-0.5"><TrendingDown className="h-3.5 w-3.5 text-destructive" /><p className="text-[10px] text-muted-foreground">Expenses</p></div><p className="font-heading text-xl font-bold text-destructive">{'\u20B9'}{totalExpenses.toLocaleString('en-IN')}</p></div>
        <div className="bg-card border border-border rounded-lg p-3"><div className="flex items-center gap-1.5 mb-0.5"><Wallet className="h-3.5 w-3.5" /><p className="text-[10px] text-muted-foreground">Profit</p></div><p className={`font-heading text-xl font-bold ${profit >= 0 ? 'text-primary' : 'text-destructive'}`}>{'\u20B9'}{profit.toLocaleString('en-IN')}</p></div>
        <div className="bg-card border border-border rounded-lg p-3"><div className="flex items-center gap-1.5 mb-0.5"><FileText className="h-3.5 w-3.5" /><p className="text-[10px] text-muted-foreground">Transactions</p></div><p className="font-heading text-xl font-bold text-foreground">{transactions.length}</p></div>
      </div>

      <Tabs defaultValue="transactions">
        <TabsList><TabsTrigger value="transactions" className="text-xs">Transactions</TabsTrigger><TabsTrigger value="reports" className="text-xs">Charts</TabsTrigger></TabsList>
        <TabsContent value="transactions" className="mt-4 space-y-4">
          <div className="flex gap-2 flex-wrap">
            <div className="relative flex-1 max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" /><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="pl-9 h-8 text-xs" /></div>
            <Select value={filterType} onValueChange={setFilterType}><SelectTrigger className="w-24 h-8 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all" className="text-xs">All</SelectItem><SelectItem value="income" className="text-xs">Income</SelectItem><SelectItem value="expense" className="text-xs">Expense</SelectItem></SelectContent></Select>
          </div>
          {filtered.length === 0 ? <div className="text-center py-16"><IndianRupee className="h-10 w-10 mx-auto mb-3 text-muted-foreground/20" /><p className="text-xs text-muted-foreground">No transactions</p></div> : (
            <div className="space-y-1.5">{filtered.map(txn => (
              <div key={txn.id} className="bg-card border border-border rounded-lg p-3 flex items-center gap-3">
                <div className={`p-1.5 rounded-md ${txn.type === 'income' ? 'bg-primary/10' : 'bg-destructive/10'}`}>{txn.type === 'income' ? <TrendingUp className="h-3.5 w-3.5 text-primary" /> : <TrendingDown className="h-3.5 w-3.5 text-destructive" />}</div>
                <div className="flex-1 min-w-0"><p className="text-xs font-medium text-foreground">{txn.description}</p><p className="text-[10px] text-muted-foreground">{txn.category} · {new Date(txn.date).toLocaleDateString('en-IN')}</p></div>
                <span className={`text-xs font-bold ${txn.type === 'income' ? 'text-primary' : 'text-destructive'}`}>{txn.type === 'income' ? '+' : '-'}{'\u20B9'}{txn.amount.toLocaleString('en-IN')}</span>
                <button onClick={() => { save(transactions.filter(t => t.id !== txn.id)); toast.success('Deleted'); }} className="p-1 rounded hover:bg-destructive/10"><Trash2 className="h-3.5 w-3.5 text-destructive" /></button>
              </div>
            ))}</div>
          )}
        </TabsContent>
        <TabsContent value="reports" className="mt-4 space-y-4">
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-xs font-medium text-foreground mb-3">Monthly P&L</h3>
              {monthlyPL.length > 0 ? <ResponsiveContainer width="100%" height={220}><BarChart data={monthlyPL}><XAxis dataKey="month" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" /><YAxis tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" /><Tooltip contentStyle={{ fontSize: 11 }} /><Bar dataKey="income" fill="hsl(var(--primary))" name="Income" radius={[3, 3, 0, 0]} /><Bar dataKey="expense" fill="hsl(var(--destructive))" name="Expense" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer> : <p className="text-xs text-muted-foreground text-center py-16">No data</p>}
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-xs font-medium text-foreground mb-3">Expense Breakdown</h3>
              {expenseByCategory.length > 0 ? <div className="flex items-center gap-4"><ResponsiveContainer width="50%" height={180}><PieChart><Pie data={expenseByCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}>{expenseByCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer><div className="space-y-1">{expenseByCategory.map((c, i) => <div key={i} className="flex items-center gap-2 text-[10px]"><div className="h-2 w-2 rounded-sm" style={{ backgroundColor: COLORS[i % COLORS.length] }} /><span className="text-foreground">{c.name}</span><span className="text-muted-foreground">{'\u20B9'}{c.value.toLocaleString('en-IN')}</span></div>)}</div></div> : <p className="text-xs text-muted-foreground text-center py-16">No data</p>}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminFinance;
