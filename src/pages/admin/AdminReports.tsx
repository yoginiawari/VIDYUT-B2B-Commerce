/**
 * AdminReports — Reports for VIDYUT B2B Commerce. Updated branding.
 */
import { useState, useMemo } from 'react';
import { useCart } from '@/context/CartContext';
import { useAdmin } from '@/context/AdminContext';
import { BarChart3, FileText, Package, Users, TrendingUp, Download, Calendar } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

type DateRange = 'week' | 'month' | 'quarter' | 'year' | 'all';

const AdminReports = () => {
  const { bills } = useCart();
  const { products, contacts } = useAdmin();
  const [dateRange, setDateRange] = useState<DateRange>('all');

  const filteredBills = useMemo(() => {
    if (dateRange === 'all') return bills;
    const now = new Date(); const start = new Date();
    if (dateRange === 'week') start.setDate(now.getDate() - 7);
    else if (dateRange === 'month') start.setMonth(now.getMonth() - 1);
    else if (dateRange === 'quarter') start.setMonth(now.getMonth() - 3);
    else start.setFullYear(now.getFullYear() - 1);
    return bills.filter(b => new Date(b.createdAt) >= start);
  }, [bills, dateRange]);

  const revenueByMonth = useMemo(() => {
    const m: Record<string, number> = {};
    filteredBills.forEach(b => { const k = new Date(b.createdAt).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }); m[k] = (m[k] || 0) + b.total; });
    return Object.entries(m).map(([month, revenue]) => ({ month, revenue }));
  }, [filteredBills]);

  const topProducts = useMemo(() => {
    const m: Record<string, { name: string; qty: number; revenue: number }> = {};
    filteredBills.forEach(b => b.items.forEach(i => { const k = i.product.id; if (!m[k]) m[k] = { name: i.product.name, qty: 0, revenue: 0 }; m[k].qty += i.quantity; m[k].revenue += i.product.price * i.quantity; }));
    return Object.values(m).sort((a, b) => b.revenue - a.revenue).slice(0, 10);
  }, [filteredBills]);

  const sourceDist = useMemo(() => {
    const m: Record<string, number> = {};
    contacts.forEach(c => { m[c.source] = (m[c.source] || 0) + 1; });
    return Object.entries(m).map(([source, count]) => ({ source, count }));
  }, [contacts]);

  const exportReport = (type: string) => {
    let csv = '';
    if (type === 'revenue') csv = 'Month,Revenue\n' + revenueByMonth.map(r => `${r.month},${r.revenue}`).join('\n');
    else if (type === 'products') csv = 'Product,Qty,Revenue\n' + topProducts.map(p => `${p.name},${p.qty},${p.revenue}`).join('\n');
    else csv = 'Source,Count\n' + sourceDist.map(s => `${s.source},${s.count}`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `vidyut-${type}.csv`; a.click();
    toast.success('Exported');
  };

  const totalRevenue = filteredBills.reduce((s, b) => s + b.total, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-heading text-xl font-bold text-foreground flex items-center gap-2"><BarChart3 className="h-5 w-5 text-primary" /> Reports</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Analytics & insights</p>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
          <Select value={dateRange} onValueChange={v => setDateRange(v as DateRange)}>
            <SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>{['week', 'month', 'quarter', 'year', 'all'].map(v => <SelectItem key={v} value={v} className="text-xs capitalize">{v === 'all' ? 'All Time' : `Last ${v}`}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[{ icon: TrendingUp, label: 'Revenue', value: `\u20B9${totalRevenue.toLocaleString('en-IN')}` }, { icon: FileText, label: 'Bills', value: filteredBills.length }, { icon: Package, label: 'Products', value: products.length }, { icon: Users, label: 'Contacts', value: contacts.length }].map((s, i) => (
          <div key={i} className="bg-card border border-border rounded-lg p-3"><s.icon className="h-3.5 w-3.5 text-primary mb-1" /><p className="text-[10px] text-muted-foreground">{s.label}</p><p className="font-heading text-xl font-bold text-foreground">{s.value}</p></div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-medium text-foreground">Revenue Trend</h3>
          <Button variant="outline" size="sm" onClick={() => exportReport('revenue')} className="h-7 text-[10px]"><Download className="h-3 w-3 mr-1" /> Export</Button>
        </div>
        {revenueByMonth.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={revenueByMonth}>
              <XAxis dataKey="month" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
              <Tooltip formatter={(v: number) => [`\u20B9${v.toLocaleString('en-IN')}`, 'Revenue']} contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', fontSize: 11 }} />
              <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: 'hsl(var(--primary))' }} />
            </LineChart>
          </ResponsiveContainer>
        ) : <div className="h-[250px] flex items-center justify-center text-xs text-muted-foreground">No data</div>}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-medium text-foreground">Top Products</h3>
            <Button variant="outline" size="sm" onClick={() => exportReport('products')} className="h-7 text-[10px]"><Download className="h-3 w-3 mr-1" /> Export</Button>
          </div>
          {topProducts.length > 0 ? (
            <div className="space-y-1.5">{topProducts.map((p, i) => (
              <div key={i} className="flex items-center justify-between p-2 bg-secondary rounded-md">
                <div className="flex items-center gap-2"><span className="text-[10px] font-bold text-muted-foreground w-4">#{i + 1}</span><span className="text-xs text-foreground truncate max-w-[180px]">{p.name}</span></div>
                <div className="text-right"><p className="text-xs font-bold text-foreground">{'\u20B9'}{p.revenue.toLocaleString('en-IN')}</p><p className="text-[10px] text-muted-foreground">{p.qty} sold</p></div>
              </div>
            ))}</div>
          ) : <p className="text-xs text-muted-foreground text-center py-8">No data</p>}
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-medium text-foreground">Lead Sources</h3>
            <Button variant="outline" size="sm" onClick={() => exportReport('contacts')} className="h-7 text-[10px]"><Download className="h-3 w-3 mr-1" /> Export</Button>
          </div>
          {sourceDist.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={sourceDist} layout="vertical">
                <XAxis type="number" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis type="category" dataKey="source" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" width={80} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', fontSize: 11 }} />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-xs text-muted-foreground text-center py-8">No data</p>}
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
