/**
 * SalesReports — Lead analytics & reporting dashboard.
 * VIDYUT B2B Commerce Platform.
 */
import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, FunnelChart, Funnel, LabelList } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';

const STAGES = ['raw','pre-qualified','qualified','negotiation','connect-future','closed','never-connected','junk','not-interested','not-related'];
const STAGE_LABELS: Record<string,string> = { raw:'Raw','pre-qualified':'Pre-qualified',qualified:'Qualified',negotiation:'Negotiation','connect-future':'Future',closed:'Closed','never-connected':'Never Connected',junk:'Junk','not-interested':'Not Interested','not-related':'Not Related' };
const COLORS = ['hsl(var(--primary))','hsl(var(--chart-2))','hsl(var(--chart-3))','hsl(var(--chart-4))','hsl(var(--chart-5))','hsl(var(--chart-1))','hsl(var(--muted-foreground))','hsl(var(--destructive))'];

interface Lead { id:string; name:string; phone:string; source:string; stage:string; temperature:string; estimatedValue:number; calls:{ id:string; date:string; duration:number; outcome:string }[]; createdAt:string; location:string; }

function loadLeads(): Lead[] {
  try { const s = localStorage.getItem('vidyut_leads'); return s ? JSON.parse(s) : []; } catch { return []; }
}

const SalesReports = () => {
  const leads = loadLeads();
  const [range, setRange] = useState('30');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const filtered = useMemo(() => {
    const now = new Date();
    return leads.filter(l => {
      const d = new Date(l.createdAt);
      if (range === 'custom') {
        if (fromDate && d < new Date(fromDate)) return false;
        if (toDate && d > new Date(toDate + 'T23:59:59')) return false;
        return true;
      }
      const days = parseInt(range);
      const cutoff = new Date(now.getTime() - days * 86400000);
      return d >= cutoff;
    });
  }, [leads, range, fromDate, toDate]);

  /* Metrics */
  const hot = filtered.filter(l => l.temperature === 'hot').length;
  const warm = filtered.filter(l => l.temperature === 'warm').length;
  const cold = filtered.filter(l => l.temperature === 'cold').length;
  const closed = filtered.filter(l => l.stage === 'closed').length;
  const totalCalls = filtered.reduce((s, l) => s + (l.calls?.length || 0), 0);
  const totalDuration = filtered.reduce((s, l) => s + (l.calls || []).reduce((a, c) => a + c.duration, 0), 0);
  const avgCallTime = totalCalls > 0 ? Math.round(totalDuration / totalCalls) : 0;
  const overdue = filtered.filter(l => l.stage !== 'closed').length; // simplified
  const convRate = filtered.length > 0 ? ((closed / filtered.length) * 100).toFixed(1) : '0';
  const pipelineValue = filtered.reduce((s, l) => s + (l.estimatedValue || 0), 0);

  /* Chart data */
  const sourceData = useMemo(() => {
    const map: Record<string, number> = {};
    filtered.forEach(l => { map[l.source] = (map[l.source] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [filtered]);

  const funnelData = useMemo(() => {
    return STAGES.map(s => ({
      name: STAGE_LABELS[s] || s,
      value: filtered.filter(l => l.stage === s).length,
    })).filter(d => d.value > 0);
  }, [filtered]);

  const locationData = useMemo(() => {
    const map: Record<string, number> = {};
    filtered.forEach(l => { if (l.location) map[l.location] = (map[l.location] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 8);
  }, [filtered]);

  const exportCSV = () => {
    const rows = [['Name','Phone','Source','Stage','Temperature','Value','Created'].join(',')];
    filtered.forEach(l => rows.push([l.name, l.phone, l.source, l.stage, l.temperature, String(l.estimatedValue || 0), l.createdAt].join(',')));
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'leads-report.csv'; a.click();
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <Select value={range} onValueChange={setRange}>
          <SelectTrigger className="w-[140px] h-9"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="1">Today</SelectItem>
            <SelectItem value="7">Last 7 Days</SelectItem>
            <SelectItem value="30">Last 30 Days</SelectItem>
            <SelectItem value="90">Last 90 Days</SelectItem>
            <SelectItem value="custom">Custom</SelectItem>
          </SelectContent>
        </Select>
        {range === 'custom' && (
          <>
            <Input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} className="w-[140px] h-9" />
            <Input type="date" value={toDate} onChange={e => setToDate(e.target.value)} className="w-[140px] h-9" />
          </>
        )}
        <Button variant="outline" size="sm" onClick={exportCSV}><Download className="h-4 w-4 mr-1" /> Export CSV</Button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: 'Total Enquiries', value: filtered.length },
          { label: 'Hot / Warm / Cold', value: `${hot} / ${warm} / ${cold}` },
          { label: 'Conversions', value: closed },
          { label: 'Conversion Rate', value: `${convRate}%` },
          { label: 'Pipeline Value', value: `Rs. ${pipelineValue.toLocaleString('en-IN')}` },
          { label: 'Total Calls', value: totalCalls },
          { label: 'Avg Call Time', value: `${avgCallTime}s` },
          { label: 'Active Leads', value: filtered.filter(l => !['closed','junk','not-interested','not-related'].includes(l.stage)).length },
          { label: 'Overdue', value: overdue },
          { label: 'Avg Cycle', value: 'N/A' },
        ].map(m => (
          <Card key={m.label} className="p-3">
            <p className="text-xs text-muted-foreground">{m.label}</p>
            <p className="text-lg font-semibold">{m.value}</p>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Lead Sources</CardTitle></CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sourceData} layout="vertical" margin={{ left: 60 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Pipeline Funnel</CardTitle></CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={funnelData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}`}>
                  {funnelData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2"><CardTitle className="text-sm">Leads by Location</CardTitle></CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={locationData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SalesReports;
