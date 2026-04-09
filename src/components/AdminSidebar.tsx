/**
 * AdminSidebar — Collapsible navigation for VIDYUT B2B Commerce.
 * Grouped modules: Dashboard, Leads/CRM, Sales, Projects, HR, Inventory, Documents, Settings.
 * No emojis. Clean icon-based navigation with expandable sub-items.
 */
import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard, Users, FileText, Briefcase, Package, UserCheck,
  IndianRupee, BarChart3, Settings, ChevronLeft, ChevronRight,
  Wrench, Menu, X, Sun, Moon, LogOut, Zap, ShoppingCart,
  TrendingUp, Megaphone, ChevronDown, FolderOpen, Receipt,
  ClipboardList, Calendar, Target
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useAdmin } from '@/context/AdminContext';

interface MenuItem {
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  exact?: boolean;
  children?: { to: string; label: string }[];
}

const menuItems: MenuItem[] = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  {
    to: '/admin/crm', icon: Users, label: 'Leads & CRM',
    children: [
      { to: '/admin/crm', label: 'Lead Pipeline' },
      { to: '/admin/crm?tab=contacts', label: 'Customer Database' },
    ]
  },
  {
    to: '/admin/sales', icon: TrendingUp, label: 'Sales',
    children: [
      { to: '/admin/sales', label: 'Lead Pipeline' },
      { to: '/admin/billing', label: 'Invoices & Bills' },
      { to: '/admin/sales?tab=reports', label: 'Reports' },
    ]
  },
  {
    to: '/admin/billing', icon: Receipt, label: 'Billing',
  },
  {
    to: '/admin/projects', icon: Briefcase, label: 'Projects',
  },
  {
    to: '/admin/work-module', icon: ClipboardList, label: 'Work',
    children: [
      { to: '/admin/work-module', label: 'My Work' },
      { to: '/admin/work-module?tab=team', label: 'Team Work' },
      { to: '/admin/work-module?tab=calendar', label: 'Calendar' },
    ]
  },
  { to: '/admin/marketing', icon: Megaphone, label: 'Marketing' },
  { to: '/admin/inventory', icon: Package, label: 'Inventory' },
  { to: '/admin/services', icon: Wrench, label: 'Services' },
  { to: '/admin/hrms', icon: UserCheck, label: 'HRMS' },
  { to: '/admin/finance', icon: IndianRupee, label: 'Finance' },
  { to: '/admin/documents', icon: FolderOpen, label: 'Documents' },
  { to: '/admin/reports', icon: BarChart3, label: 'Reports' },
  { to: '/products', icon: ShoppingCart, label: 'Catalog' },
  { to: '/admin/settings', icon: Settings, label: 'Settings' },
];

const AdminSidebar = () => {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);
  const { theme, toggleTheme } = useTheme();
  const { logout } = useAdmin();

  const isActive = (path: string, exact?: boolean) =>
    exact ? location.pathname === path : location.pathname.startsWith(path);

  const toggleExpand = (label: string) => {
    setExpandedMenu(prev => prev === label ? null : label);
  };

  const NavContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="h-14 flex items-center border-b border-sidebar-border px-3 gap-2">
        <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
          <Zap className="h-4 w-4 text-primary-foreground" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="font-heading text-sm font-bold text-sidebar-foreground tracking-tight">VIDYUT</p>
            <p className="text-[10px] text-muted-foreground leading-none">B2B Commerce</p>
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)}
          className="hidden md:flex ml-auto p-1 rounded hover:bg-sidebar-accent text-sidebar-foreground">
          {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-2 px-2 space-y-0.5 overflow-y-auto">
        {menuItems.map(item => {
          const active = isActive(item.to, item.exact);
          const hasChildren = item.children && item.children.length > 0;
          const isExpanded = expandedMenu === item.label;

          return (
            <div key={item.to + item.label}>
              <div className="flex items-center">
                <Link to={item.to} onClick={() => { setMobileOpen(false); if (hasChildren && !collapsed) toggleExpand(item.label); }}
                  className={`flex-1 flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] font-medium transition-colors ${
                    active
                      ? 'bg-primary text-primary-foreground'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent'
                  }`}
                  title={collapsed ? item.label : undefined}>
                  <item.icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="flex-1">{item.label}</span>}
                  {!collapsed && hasChildren && (
                    <ChevronDown className={`h-3 w-3 shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  )}
                </Link>
              </div>
              {/* Sub-items */}
              {!collapsed && hasChildren && isExpanded && (
                <div className="ml-6 mt-0.5 space-y-0.5">
                  {item.children!.map(child => (
                    <Link key={child.to} to={child.to} onClick={() => setMobileOpen(false)}
                      className="block px-2.5 py-1.5 rounded-md text-[12px] text-muted-foreground hover:text-foreground hover:bg-sidebar-accent transition-colors">
                      {child.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-2 border-t border-sidebar-border space-y-0.5">
        <button onClick={toggleTheme}
          className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] text-sidebar-foreground hover:bg-sidebar-accent transition-colors w-full">
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          {!collapsed && <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>}
        </button>
        <button onClick={() => logout()}
          className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] text-destructive hover:bg-destructive/10 transition-colors w-full">
          <LogOut className="h-4 w-4" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button onClick={() => setMobileOpen(!mobileOpen)}
        className="md:hidden fixed top-3 left-3 z-[60] p-2 bg-card border border-border rounded-lg shadow-sm">
        {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
          onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full bg-sidebar border-r border-sidebar-border z-50 transition-all duration-200
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        ${collapsed ? 'w-14' : 'w-52'}`}>
        <NavContent />
      </aside>

      {/* Spacer for desktop */}
      <div className={`hidden md:block shrink-0 transition-all duration-200 ${collapsed ? 'w-14' : 'w-52'}`} />
    </>
  );
};

export default AdminSidebar;
