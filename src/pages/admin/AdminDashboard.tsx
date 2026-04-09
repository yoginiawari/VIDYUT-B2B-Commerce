/**
 * AdminDashboard — Main dashboard for VIDYUT B2B Commerce.
 * KPIs, charts, notifications, quick actions.
 */
import { useState, useMemo } from 'react';
import { useCart } from '@/context/CartContext';
import { useAdmin } from '@/context/AdminContext';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, FileText, Users, Package, IndianRupee,
  TrendingUp, AlertTriangle, Briefcase, Bell,
  Calendar, Clock, CheckCircle2, XCircle
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const CHART_COLORS = ['hsl(221,83%,53%)', 'hsl(142,71%,45%)', 'hsl(38,92%,50%)', 'hsl(0,72%,51%)', 'hsl(270,60%,50%)', 'hsl(180,60%,40%)'];
type DateFilter = 'today' | 'week' | 'month' | 'all';

const AdminDashboard = () => {
  const { bills } = useCart();
  const { products, contacts } = useAdmin();
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');

  const filteredBills = useMemo(() => {
    if (dateFilter === 'all') return bills;
    const now = new Date();
    const start = new Date();
    if (dateFilter === 'today') start.setHours(0, 0, 0, 0);
    else if (dateFilter === 'week') start.setDate(now.getDate() - 7);
    else if (dateFilter === 'month') start.setMonth(now.getMonth() - 1);
    return bills.filter(b => new Date(b.createdAt) >= start);
  }, [bills, dateFilter]);

  const totalRevenue = filteredBills.reduce((s, b) => s + b.total, 0);
  const lowStockCount = products.filter(p => p.stock < 10).length;
  const pendingWork = contacts.filter(c => c.workStatus === 'Pending' || c.workStatus === 'In Progress').length;
  const overduePayments = contacts.filter(c => c.paymentStatus === 'Overdue').length;

  const revenueByMonth = useMemo(() => {
    const months: Record<string, number> = {};
    filteredBills.forEach(b => {
      const key = new Date(b.createdAt).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      months[key] = (months[key] || 0) + b.total;
    });
    return Object.entries(months).slice(-6).map(([month, revenue]) => ({ month, revenue }));
  }, [filteredBills]);

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    products.forEach(p => { map[p.category] = (map[p.category] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [products]);

  const notifications = useMemo(() => {
    const n: { type: 'warning' | 'error' | 'info'; message: string; icon: typeof AlertTriangle }[] = [];
    if (lowStockCount > 0) n.push({ type: 'warning', message: `${lowStockCount} products low on stock`, icon: AlertTriangle });
    if (overduePayments > 0) n.push({ type: 'error', message: `${overduePayments} overdue payments`, icon: XCircle });
    if (pendingWork > 0) n.push({ type: 'info', message: `${pendingWork} active work orders`, icon: Clock });
    if (filteredBills.length > 0) n.push({ type: 'info', message: `${filteredBills.length} bills in period`, icon: CheckCircle2 });
    return n;
  }, [lowStockCount, overduePayments, pendingWork, filteredBills.length]);

  const kpis = [
    { icon: IndianRupee, label: 'Revenue', value: `\u20B9${totalRevenue.toLocaleString('en-IN')}`, bg: 'bg-primary/10', color: 'text-primary' },
    { icon: FileText, label: 'Bills', value: filteredBills.length, bg: 'bg-info/10', color: 'text-info' },
    { icon: Users, label: 'Contacts', value: contacts.length, bg: 'bg-primary/10', color: 'text-primary' },
    { icon: Package, label: 'Products', value: products.length, bg: 'bg-secondary', color: 'text-foreground' },
    { icon: Briefcase, label: 'Active Work', value: pendingWork, bg: 'bg-warning/10', color: 'text-warning' },
    { icon: AlertTriangle, label: 'Low Stock', value: lowStockCount, bg: 'bg-destructive/10', color: 'text-destructive' },
  ];

  const quickLinks = [
    { to: '/admin/billing', label: 'Create Bill', icon: FileText },
    { to: '/admin/crm', label: 'CRM', icon: Users },
    { to: '/admin/inventory', label: 'Inventory', icon: Package },
    { to: '/admin/work', label: 'Work Orders', icon: Briefcase },
    { to: '/admin/finance', label: 'Finance', icon: IndianRupee },
    { to: '/products', label: 'Catalog', icon: Package },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-heading text-xl font-bold text-foreground flex items-center gap-2">
            <LayoutDashboard className="h-5 w-5 text-primary" /> Dashboard
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">VIDYUT Business Overview</p>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
          <Select value={dateFilter} onValueChange={v => setDateFilter(v as DateFilter)}>
            <SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="all">All Time</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Notifications */}
      {notifications.length > 0 && (
        <div className="bg-card border border-border rounded-lg p-4">
          <h3 className="text-xs font-medium text-foreground mb-2 flex items-center gap-1.5">
            <Bell className="h-3.5 w-3.5 text-primary" /> Notifications
          </h3>
          <div className="space-y-1.5">
            {notifications.map((n, i) => (
              <div key={i} className={`flex items-center gap-2.5 p-2.5 rounded-md text-xs ${
                n.type === 'error' ? 'bg-destructive/10 text-destructive' :
                n.type === 'warning' ? 'bg-warning/10 text-foreground' : 'bg-secondary text-foreground'
              }`}>
                <n.icon className="h-3.5 w-3.5 shrink-0" />
                <span>{n.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((kpi, i) => (
          <div key={i} className="bg-card border border-border rounded-lg p-3">
            <div className={`p-1.5 rounded-md ${kpi.bg} w-fit mb-1.5`}>
              <kpi.icon className={`h-3.5 w-3.5 ${kpi.color}`} />
            </div>
            <p className="text-[10px] text-muted-foreground">{kpi.label}</p>
            <p className="font-heading text-lg font-bold text-foreground">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-lg p-4">
          <h3 className="text-xs font-medium text-foreground mb-3 flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5 text-primary" /> Revenue
          </h3>
          {revenueByMonth.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={revenueByMonth}>
                <XAxis dataKey="month" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip formatter={(v: number) => [`\u20B9${v.toLocaleString('en-IN')}`, 'Revenue']}
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', fontSize: 11 }} />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-muted-foreground text-xs">No revenue data</div>
          )}
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <h3 className="text-xs font-medium text-foreground mb-3 flex items-center gap-1.5">
            <Package className="h-3.5 w-3.5 text-primary" /> Categories
          </h3>
          {categoryData.length > 0 ? (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="50%" height={180}>
                <PieChart>
                  <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                    {categoryData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                {categoryData.map((cat, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <div className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
                    <span className="capitalize text-foreground">{cat.name}</span>
                    <span className="text-muted-foreground">({cat.value})</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-[180px] flex items-center justify-center text-muted-foreground text-xs">No data</div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-card border border-border rounded-lg p-4">
        <h3 className="text-xs font-medium text-foreground mb-3">Quick Actions</h3>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {quickLinks.map((link, i) => (
            <Link key={i} to={link.to}
              className="flex flex-col items-center gap-1.5 p-3 bg-secondary rounded-lg hover:bg-muted transition-colors text-center">
              <link.icon className="h-4 w-4 text-primary" />
              <span className="text-[10px] font-medium text-foreground">{link.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Bills */}
      {bills.length > 0 && (
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-medium text-foreground">Recent Bills</h3>
            <Link to="/admin/billing" className="text-[10px] text-primary hover:underline">View All</Link>
          </div>
          <div className="space-y-1.5">
            {bills.slice(0, 5).map(bill => (
              <Link key={bill.id} to={`/bill/${bill.id}`}
                className="flex items-center justify-between p-2.5 bg-secondary rounded-md hover:bg-muted transition-colors">
                <div>
                  <p className="text-xs font-medium text-foreground">{bill.billNumber}</p>
                  <p className="text-[10px] text-muted-foreground">{bill.customer.name} · {new Date(bill.createdAt).toLocaleDateString('en-IN')}</p>
                </div>
                <span className="text-xs font-bold text-foreground">{'\u20B9'}{bill.total.toLocaleString('en-IN')}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Low Stock */}
      {lowStockCount > 0 && (
        <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-4">
          <h3 className="text-xs font-medium text-destructive mb-2 flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" /> Low Stock
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
            {products.filter(p => p.stock < 10).map(p => (
              <div key={p.id} className="flex items-center justify-between bg-card border border-border rounded-md p-2.5">
                <span className="text-xs text-foreground truncate max-w-[180px]">{p.name}</span>
                <span className="text-xs font-bold text-destructive">{p.stock} left</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
