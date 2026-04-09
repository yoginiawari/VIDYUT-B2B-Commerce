/**
 * AdminSettings — System settings for VIDYUT B2B Commerce.
 * Company profile, appearance, notifications.
 */
import { useState } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { useTheme } from '@/context/ThemeContext';
import {
  Settings, Building2, Shield, Save, LogOut, Bell,
  Moon, Sun, Database
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

const AdminSettings = () => {
  const { logout } = useAdmin();
  const { theme, toggleTheme } = useTheme();

  const [company, setCompany] = useState({
    name: 'VIDYUT',
    phone: '+91 98765 43210',
    email: 'info@vidyut.com',
    address: 'Gondia, Maharashtra',
    gst: '',
    tagline: 'B2B Commerce Platform',
    website: '',
  });

  const [notifications, setNotifications] = useState({
    lowStock: true,
    overduePayments: true,
    newLeads: true,
    taskUpdates: true,
  });

  const handleSave = () => {
    localStorage.setItem('vidyut_company', JSON.stringify(company));
    toast.success('Settings saved');
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-xl font-bold text-foreground flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" /> Settings
          </h1>
          <p className="text-xs text-muted-foreground mt-1">System configuration</p>
        </div>
        <Button variant="outline" onClick={() => logout()} className="gap-2 text-destructive hover:text-destructive text-xs">
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </Button>
      </div>

      {/* Company Profile */}
      <div className="bg-card border border-border rounded-lg p-5">
        <h3 className="text-sm font-medium text-foreground mb-4 flex items-center gap-2">
          <Building2 className="h-4 w-4 text-primary" /> Company Profile
        </h3>
        <div className="grid gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">Company Name</Label><Input value={company.name} onChange={e => setCompany(p => ({ ...p, name: e.target.value }))} className="mt-1" /></div>
            <div><Label className="text-xs">Tagline</Label><Input value={company.tagline} onChange={e => setCompany(p => ({ ...p, tagline: e.target.value }))} className="mt-1" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">Phone</Label><Input value={company.phone} onChange={e => setCompany(p => ({ ...p, phone: e.target.value }))} className="mt-1" /></div>
            <div><Label className="text-xs">Email</Label><Input value={company.email} onChange={e => setCompany(p => ({ ...p, email: e.target.value }))} className="mt-1" /></div>
          </div>
          <div><Label className="text-xs">Address</Label><Textarea value={company.address} onChange={e => setCompany(p => ({ ...p, address: e.target.value }))} className="mt-1" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">GST Number</Label><Input value={company.gst} onChange={e => setCompany(p => ({ ...p, gst: e.target.value }))} placeholder="27AABCU9603R1ZM" className="mt-1" /></div>
            <div><Label className="text-xs">Website</Label><Input value={company.website} onChange={e => setCompany(p => ({ ...p, website: e.target.value }))} className="mt-1" /></div>
          </div>
          <Button onClick={handleSave} className="w-fit gap-2 text-xs">
            <Save className="h-3.5 w-3.5" /> Save
          </Button>
        </div>
      </div>

      {/* Appearance */}
      <div className="bg-card border border-border rounded-lg p-5">
        <h3 className="text-sm font-medium text-foreground mb-4 flex items-center gap-2">
          {theme === 'dark' ? <Moon className="h-4 w-4 text-primary" /> : <Sun className="h-4 w-4 text-primary" />}
          Appearance
        </h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-foreground">Dark Mode</p>
            <p className="text-[10px] text-muted-foreground">Toggle theme</p>
          </div>
          <Switch checked={theme === 'dark'} onCheckedChange={toggleTheme} />
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-card border border-border rounded-lg p-5">
        <h3 className="text-sm font-medium text-foreground mb-4 flex items-center gap-2">
          <Bell className="h-4 w-4 text-primary" /> Notifications
        </h3>
        <div className="space-y-3">
          {[
            { key: 'lowStock', label: 'Low Stock Alerts', desc: 'Notify when products run low' },
            { key: 'overduePayments', label: 'Overdue Payments', desc: 'Alert for overdue invoices' },
            { key: 'newLeads', label: 'New Leads', desc: 'CRM lead notifications' },
            { key: 'taskUpdates', label: 'Task Updates', desc: 'Work order changes' },
          ].map(item => (
            <div key={item.key} className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-foreground">{item.label}</p>
                <p className="text-[10px] text-muted-foreground">{item.desc}</p>
              </div>
              <Switch
                checked={notifications[item.key as keyof typeof notifications]}
                onCheckedChange={v => setNotifications(p => ({ ...p, [item.key]: v }))}
              />
            </div>
          ))}
        </div>
      </div>

      {/* System Info */}
      <div className="bg-card border border-border rounded-lg p-5">
        <h3 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
          <Database className="h-4 w-4 text-primary" /> System
        </h3>
        <div className="grid grid-cols-2 gap-1.5 text-xs">
          <span className="text-muted-foreground">Platform</span><span className="text-foreground">VIDYUT B2B Commerce v1.0</span>
          <span className="text-muted-foreground">Storage</span><span className="text-foreground">LocalStorage</span>
          <span className="text-muted-foreground">Theme</span><span className="text-foreground capitalize">{theme}</span>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
