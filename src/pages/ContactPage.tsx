/**
 * ContactPage — Contact form, phone/email details, service areas, social links.
 */
import { useState } from 'react';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Phone, Mail, MapPin, Clock, MessageCircle, Send } from 'lucide-react';
import { toast } from 'sonner';

const ContactPage = () => {
  const [form, setForm] = useState({ name: '', phone: '', email: '', service: '', message: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone) { toast.error('Name and phone are required'); return; }
    // Build WhatsApp message
    const msg = `Hi, I'm ${form.name}.\nService: ${form.service || 'General Inquiry'}\n${form.message}`;
    window.open(`https://wa.me/919876543210?text=${encodeURIComponent(msg)}`, '_blank');
    toast.success('Redirecting to WhatsApp...');
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="bg-voltcare-dark text-white py-16 sm:py-24">
        <div className="container text-center">
          <p className="text-primary font-semibold text-sm uppercase tracking-wider mb-2">Get In Touch</p>
          <h1 className="font-heading text-3xl sm:text-5xl font-bold mb-4">Contact VoltCare Solutions</h1>
          <p className="text-white/70 max-w-2xl mx-auto">Ready to solve your electrical needs? Reach out to us anytime. We're here to help 24/7.</p>
        </div>
      </section>

      <section className="py-16 container">
        <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Form */}
          <div className="bg-card border border-border rounded-2xl p-6 sm:p-8">
            <h2 className="font-heading text-xl font-bold text-foreground mb-6">Send Us a Message</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label className="text-sm">Full Name *</Label>
                <Input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Your name" />
              </div>
              <div>
                <Label className="text-sm">Phone Number *</Label>
                <Input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="+91 ..." />
              </div>
              <div>
                <Label className="text-sm">Email Address</Label>
                <Input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="email@example.com" />
              </div>
              <div>
                <Label className="text-sm">Service Type</Label>
                <Select value={form.service} onValueChange={v => setForm(p => ({ ...p, service: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select a service" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="residential">Residential</SelectItem>
                    <SelectItem value="commercial">Commercial</SelectItem>
                    <SelectItem value="industrial">Industrial</SelectItem>
                    <SelectItem value="emergency">Emergency Service</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm">Message</Label>
                <Textarea value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} placeholder="Describe your needs..." rows={4} />
              </div>
              <Button type="submit" className="w-full bg-primary text-primary-foreground gap-2">
                <Send className="h-4 w-4" /> Send via WhatsApp
              </Button>
            </form>
          </div>

          {/* Contact Details */}
          <div className="space-y-6">
            {[
              { icon: Phone, title: '24/7 Emergency Hotline', lines: ['+91 98765 43210', '+91 98765 43211'] },
              { icon: Mail, title: 'Email Us', lines: ['www.voltcare.in', 'support@voltcare.in'] },
              { icon: MapPin, title: 'Service Areas', lines: ['Gondia, Maharashtra', 'Nagpur, Maharashtra'] },
              { icon: Clock, title: 'Working Hours', lines: ['24/7 Emergency Service', 'Regular: Mon-Sat 9AM-7PM'] },
            ].map((block, i) => (
              <div key={i} className="bg-card border border-border rounded-2xl p-6 flex items-start gap-4">
                <div className="p-3 rounded-xl bg-primary/10 shrink-0">
                  <block.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-foreground mb-1">{block.title}</h3>
                  {block.lines.map((line, j) => (
                    <p key={j} className="text-sm text-muted-foreground">{line}</p>
                  ))}
                </div>
              </div>
            ))}

            {/* Social / WhatsApp CTA */}
            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 text-center">
              <h3 className="font-heading font-bold text-foreground mb-2">Connect Instantly</h3>
              <p className="text-sm text-muted-foreground mb-4">Chat with us directly on WhatsApp for quick responses</p>
              <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer">
                <Button className="bg-primary text-primary-foreground gap-2">
                  <MessageCircle className="h-5 w-5" /> Chat on WhatsApp
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
