/**
 * AdminHRMS — Human Resource Management System.
 * 
 * Features:
 * - Employee management (add, edit, delete)
 * - Attendance tracking (present/absent/leave per day)
 * - Leave management (apply, approve, reject)
 * - Department-wise organization
 * - Payroll summary
 * - Employee status (active/inactive)
 */
import { useState, useMemo } from 'react';
import {
  UserCheck, Plus, Search, Trash2, Pencil, Phone,
  Calendar, CheckCircle2, XCircle, Clock, Users
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

/** Employee data structure */
interface Employee {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: string;
  department: string;
  salary: number;
  joinDate: string;
  status: 'active' | 'inactive';
}

/** Attendance record per day per employee */
interface AttendanceRecord {
  employeeId: string;
  date: string;
  status: 'present' | 'absent' | 'leave' | 'half-day';
}

/** Leave request from employee */
interface LeaveRequest {
  id: string;
  employeeId: string;
  type: 'casual' | 'sick' | 'earned' | 'unpaid';
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
}

const DEPARTMENTS = ['Operations', 'Sales', 'Admin', 'Accounts', 'Warehouse', 'Field Work', 'Management'];

const AdminHRMS = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [editEmployee, setEditEmployee] = useState<Employee | null>(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState<Partial<Employee>>({ status: 'active', department: 'Operations' });

  /* Today's date for attendance tracking */
  const today = new Date().toISOString().split('T')[0];

  /** Add new employee */
  const handleAdd = () => {
    if (!form.name || !form.phone) { toast.error('Name & phone required'); return; }
    setEmployees(prev => [...prev, {
      ...form,
      id: `EMP-${Date.now()}`,
      joinDate: form.joinDate || new Date().toISOString(),
    } as Employee]);
    setShowAdd(false);
    setForm({ status: 'active', department: 'Operations' });
    toast.success('Employee added!');
  };

  /** Save edited employee */
  const handleSaveEdit = () => {
    if (!editEmployee) return;
    setEmployees(prev => prev.map(e => e.id === editEmployee.id ? editEmployee : e));
    setEditEmployee(null);
    toast.success('Updated!');
  };

  /** Mark attendance for an employee */
  const markAttendance = (employeeId: string, status: AttendanceRecord['status']) => {
    setAttendance(prev => {
      const existing = prev.findIndex(a => a.employeeId === employeeId && a.date === today);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = { ...updated[existing], status };
        return updated;
      }
      return [...prev, { employeeId, date: today, status }];
    });
    toast.success('Attendance marked');
  };

  /** Get attendance status for today */
  const getAttendanceToday = (employeeId: string) => {
    return attendance.find(a => a.employeeId === employeeId && a.date === today)?.status;
  };

  /** Apply for leave */
  const applyLeave = (employeeId: string, type: LeaveRequest['type'], startDate: string, endDate: string, reason: string) => {
    setLeaveRequests(prev => [...prev, {
      id: `LR-${Date.now()}`,
      employeeId,
      type,
      startDate,
      endDate,
      reason,
      status: 'pending',
    }]);
    toast.success('Leave request submitted');
  };

  const deleteEmployee = (id: string) => {
    setEmployees(prev => prev.filter(e => e.id !== id));
    toast.success('Removed');
  };

  const filtered = employees.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase()) || e.phone.includes(search)
  );
  const activeEmployees = employees.filter(e => e.status === 'active');
  const totalPayroll = activeEmployees.reduce((s, e) => s + (e.salary || 0), 0);
  const presentToday = activeEmployees.filter(e => getAttendanceToday(e.id) === 'present').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2">
            <UserCheck className="h-6 w-6 text-primary" /> HRMS
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Employee, attendance & payroll management</p>
        </div>
        <Dialog open={showAdd} onOpenChange={setShowAdd}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground gap-2"><Plus className="h-4 w-4" /> Add Employee</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Add Employee</DialogTitle></DialogHeader>
            <div className="grid gap-3">
              <div><Label>Full Name *</Label><Input value={form.name || ''} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Phone *</Label><Input value={form.phone || ''} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} /></div>
                <div><Label>Email</Label><Input value={form.email || ''} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Role</Label><Input value={form.role || ''} onChange={e => setForm(p => ({ ...p, role: e.target.value }))} placeholder="e.g. Electrician" /></div>
                <div>
                  <Label>Department</Label>
                  <Select value={form.department || 'Operations'} onValueChange={v => setForm(p => ({ ...p, department: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Monthly Salary (₹)</Label><Input type="number" value={form.salary || ''} onChange={e => setForm(p => ({ ...p, salary: Number(e.target.value) }))} /></div>
                <div><Label>Join Date</Label><Input type="date" value={form.joinDate || ''} onChange={e => setForm(p => ({ ...p, joinDate: e.target.value }))} /></div>
              </div>
              <Button onClick={handleAdd} className="bg-primary text-primary-foreground">Add Employee</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: 'Total Employees', value: employees.length, color: 'text-foreground' },
          { label: 'Active', value: activeEmployees.length, color: 'text-primary' },
          { label: 'Present Today', value: presentToday, color: 'text-info' },
          { label: 'Monthly Payroll', value: `₹${totalPayroll.toLocaleString('en-IN')}`, color: 'text-foreground' },
          { label: 'Departments', value: new Set(employees.map(e => e.department)).size, color: 'text-foreground' },
        ].map((s, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className={`font-heading text-xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <Tabs defaultValue="employees">
        <TabsList>
          <TabsTrigger value="employees">Employees ({employees.length})</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="leaves">Leave Management</TabsTrigger>
        </TabsList>

        {/* Employees Tab */}
        <TabsContent value="employees" className="mt-4 space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search employees..." className="pl-10" />
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <UserCheck className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>{employees.length === 0 ? 'No employees added yet' : 'No matching employees'}</p>
            </div>
          ) : (
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-secondary">
                    <tr>
                      <th className="text-left p-3 font-medium text-muted-foreground">Employee</th>
                      <th className="text-left p-3 font-medium text-muted-foreground hidden sm:table-cell">Role</th>
                      <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">Department</th>
                      <th className="text-right p-3 font-medium text-muted-foreground">Salary</th>
                      <th className="text-center p-3 font-medium text-muted-foreground">Status</th>
                      <th className="text-right p-3 font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(emp => (
                      <tr key={emp.id} className="border-t border-border hover:bg-secondary/50">
                        <td className="p-3">
                          <p className="font-medium text-foreground">{emp.name}</p>
                          <p className="text-xs text-muted-foreground">{emp.phone}</p>
                        </td>
                        <td className="p-3 text-muted-foreground hidden sm:table-cell">{emp.role || '-'}</td>
                        <td className="p-3 text-muted-foreground hidden md:table-cell">{emp.department}</td>
                        <td className="p-3 text-right text-foreground">₹{(emp.salary || 0).toLocaleString('en-IN')}</td>
                        <td className="p-3 text-center">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${emp.status === 'active' ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground'}`}>
                            {emp.status}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex justify-end gap-1">
                            <Dialog>
                              <DialogTrigger asChild>
                                <button onClick={() => setEditEmployee({ ...emp })} className="p-1.5 rounded-lg hover:bg-secondary">
                                  <Pencil className="h-4 w-4 text-muted-foreground" />
                                </button>
                              </DialogTrigger>
                              {editEmployee?.id === emp.id && (
                                <DialogContent className="max-w-md">
                                  <DialogHeader><DialogTitle>Edit Employee</DialogTitle></DialogHeader>
                                  <div className="grid gap-3">
                                    <div><Label>Name</Label><Input value={editEmployee.name} onChange={e => setEditEmployee(p => p ? { ...p, name: e.target.value } : null)} /></div>
                                    <div className="grid grid-cols-2 gap-3">
                                      <div><Label>Phone</Label><Input value={editEmployee.phone} onChange={e => setEditEmployee(p => p ? { ...p, phone: e.target.value } : null)} /></div>
                                      <div><Label>Salary</Label><Input type="number" value={editEmployee.salary} onChange={e => setEditEmployee(p => p ? { ...p, salary: Number(e.target.value) } : null)} /></div>
                                    </div>
                                    <div>
                                      <Label>Status</Label>
                                      <Select value={editEmployee.status} onValueChange={v => setEditEmployee(p => p ? { ...p, status: v as Employee['status'] } : null)}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="active">Active</SelectItem>
                                          <SelectItem value="inactive">Inactive</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <Button onClick={handleSaveEdit} className="bg-primary text-primary-foreground">Save</Button>
                                  </div>
                                </DialogContent>
                              )}
                            </Dialog>
                            <button onClick={() => deleteEmployee(emp.id)} className="p-1.5 rounded-lg hover:bg-destructive/10">
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </TabsContent>

        {/* Attendance Tab */}
        <TabsContent value="attendance" className="mt-4 space-y-4">
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="font-heading font-bold text-foreground mb-3 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" /> Today's Attendance — {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
            </h3>
            {activeEmployees.length === 0 ? (
              <p className="text-sm text-muted-foreground">Add employees first to track attendance</p>
            ) : (
              <div className="space-y-2">
                {activeEmployees.map(emp => {
                  const status = getAttendanceToday(emp.id);
                  return (
                    <div key={emp.id} className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                      <div>
                        <p className="font-medium text-foreground text-sm">{emp.name}</p>
                        <p className="text-xs text-muted-foreground">{emp.department} · {emp.role}</p>
                      </div>
                      <div className="flex gap-1">
                        {(['present', 'absent', 'half-day', 'leave'] as const).map(s => (
                          <button
                            key={s}
                            onClick={() => markAttendance(emp.id, s)}
                            className={`text-xs px-3 py-1.5 rounded-lg transition-colors capitalize ${
                              status === s
                                ? s === 'present' ? 'bg-primary text-primary-foreground'
                                  : s === 'absent' ? 'bg-destructive text-destructive-foreground'
                                  : 'bg-warning text-foreground'
                                : 'bg-card border border-border text-muted-foreground hover:bg-muted'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Leave Management Tab */}
        <TabsContent value="leaves" className="mt-4 space-y-4">
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="font-heading font-bold text-foreground mb-3">Leave Requests</h3>
            {leaveRequests.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No leave requests yet</p>
            ) : (
              <div className="space-y-2">
                {leaveRequests.map(lr => {
                  const emp = employees.find(e => e.id === lr.employeeId);
                  return (
                    <div key={lr.id} className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                      <div>
                        <p className="font-medium text-foreground text-sm">{emp?.name || 'Unknown'}</p>
                        <p className="text-xs text-muted-foreground capitalize">{lr.type} leave · {lr.startDate} to {lr.endDate}</p>
                        <p className="text-xs text-muted-foreground">{lr.reason}</p>
                      </div>
                      <div className="flex gap-1">
                        {lr.status === 'pending' ? (
                          <>
                            <Button size="sm" variant="outline" className="text-primary" onClick={() => {
                              setLeaveRequests(prev => prev.map(l => l.id === lr.id ? { ...l, status: 'approved' } : l));
                              toast.success('Approved');
                            }}>Approve</Button>
                            <Button size="sm" variant="outline" className="text-destructive" onClick={() => {
                              setLeaveRequests(prev => prev.map(l => l.id === lr.id ? { ...l, status: 'rejected' } : l));
                              toast.success('Rejected');
                            }}>Reject</Button>
                          </>
                        ) : (
                          <span className={`text-xs px-2 py-1 rounded-full ${lr.status === 'approved' ? 'bg-primary/15 text-primary' : 'bg-destructive/15 text-destructive'}`}>
                            {lr.status}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminHRMS;
