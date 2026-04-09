/**
 * HomePage — VoltCare landing page inspired by the original website.
 */
import { Link } from 'react-router-dom';
import { Zap, Clock, Users, Shield, Phone, Mail, MapPin, ArrowRight, Wrench, Home, Building2, Factory, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import VoltcareLogo from '@/components/VoltcareLogo';
import Navbar from '@/components/Navbar';

const stats = [
  { value: '25+', label: 'Years Experience' },
  { value: '1000+', label: 'Projects Done' },
  { value: '24/7', label: 'Available' },
  { value: '100%', label: 'Success Rate' },
];

const services = [
  {
    icon: Building2,
    title: 'Commercial Electrical',
    desc: 'Complete electrical solutions for offices, retail spaces, and commercial buildings.',
    tags: ['Office Wiring', 'Energy Management', 'Safety Audits', 'Compliance'],
  },
  {
    icon: Factory,
    title: 'Industrial Solutions',
    desc: 'Heavy-duty electrical systems for factories. Switchboard design, high-voltage installations.',
    tags: ['Switchboard Design', 'Motor Control', 'Load Management', 'Industrial Wiring'],
  },
  {
    icon: Home,
    title: 'Residential Services',
    desc: 'Professional home electrical services including installations, upgrades, and repairs.',
    tags: ['House Wiring', 'Panel Upgrades', 'Home Automation', 'Safety Inspections'],
  },
  {
    icon: Wrench,
    title: 'Fault Repair & Maintenance',
    desc: 'Quick diagnosis and repair of all electrical faults. Preventive maintenance services.',
    tags: ['Fault Diagnosis', 'Emergency Repairs', 'Preventive Maintenance', 'System Testing'],
  },
];

const features = [
  { icon: Clock, title: '24/7 Availability', desc: 'Round-the-clock emergency service for urgent electrical issues.' },
  { icon: Shield, title: 'Certified & Trusted', desc: 'Fully licensed with 25 years of proven track record.' },
  { icon: Users, title: 'Trusted by Thousands', desc: 'Premium platform for commercial, industrial, and residential clients.' },
];

const HomePage = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      {/* ── Hero Section ── */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-voltcare-dark via-voltcare-dark to-voltcare-blue/20" />
        <div className="absolute top-20 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-voltcare-blue/10 rounded-full blur-[100px]" />

        <div className="container relative z-10 pt-20 sm:pt-28 pb-16 sm:pb-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/10 rounded-full px-4 py-1.5 mb-6">
                <Shield className="h-4 w-4 text-primary" />
                <span className="text-sm text-white/80">25 Years of Excellence</span>
              </div>
              <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
                Premium{' '}
                <span className="text-primary">Electrical</span>{' '}
                <span className="text-primary">Solutions</span>
              </h1>
              <p className="text-lg text-white/70 max-w-lg mb-8 leading-relaxed">
                Trusted electrical services for commercial, industrial, and residential needs across Gondia and Nagpur. Expert switchboard design, complete rewiring, fault repairs, and 24/7 emergency support.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/contact">
                  <Button size="lg" className="bg-primary text-primary-foreground font-semibold gap-2">
                    <Zap className="h-5 w-5" /> Get Free Quote
                  </Button>
                </Link>
                <a href="tel:+919876543210">
                  <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 gap-2">
                    <Phone className="h-5 w-5" /> 24/7 Emergency
                  </Button>
                </a>
              </div>
            </div>

            {/* Right side feature cards */}
            <div className="hidden lg:flex flex-col gap-4">
              {features.map((f, i) => (
                <div key={i} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-5 flex items-start gap-4 hover:bg-white/10 transition-colors">
                  <div className="p-2.5 rounded-xl bg-primary/20">
                    <f.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-white mb-1">{f.title}</h3>
                    <p className="text-sm text-white/60">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Stats bar */}
          <div className="mt-16 pt-8 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-6">
            {stats.map((s, i) => (
              <div key={i} className="text-center">
                <div className="font-heading text-2xl sm:text-3xl font-bold text-primary">{s.value}</div>
                <div className="text-sm text-white/60 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Services Section ── */}
      <section className="py-16 sm:py-24 bg-gradient-to-b from-voltcare-dark to-background">
        <div className="container">
          <div className="text-center mb-12">
            <p className="text-primary font-semibold text-sm uppercase tracking-wider mb-2">Our Services</p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-foreground">Complete Electrical Solutions</h2>
            <p className="text-muted-foreground mt-3 max-w-2xl mx-auto">From small repairs to large industrial installations, we handle every electrical need with expertise and precision.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {services.map((svc, i) => (
              <div key={i} className="bg-card rounded-2xl border border-border p-6 hover:shadow-lg hover:border-primary/30 transition-all group">
                <div className="p-3 rounded-xl bg-primary/10 w-fit mb-4 group-hover:bg-primary/20 transition-colors">
                  <svc.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-heading font-bold text-foreground text-lg mb-2">{svc.title}</h3>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{svc.desc}</p>
                <div className="flex flex-wrap gap-1.5">
                  {svc.tags.map((tag, j) => (
                    <span key={j} className="text-[11px] bg-secondary text-muted-foreground px-2 py-0.5 rounded-full">{tag}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/services">
              <Button variant="outline" className="gap-2">
                View All Services <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── About Teaser ── */}
      <section className="py-16 sm:py-24 bg-background">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-primary font-semibold text-sm uppercase tracking-wider mb-2">About VoltCare</p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-foreground mb-4">
                25 Years of Trusted Electrical Expertise
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Since serving Gondia for over two decades, VoltCare Solutions has established itself as the region's most trusted electrical service provider. Now expanding to Nagpur, we bring the same dedication and expertise.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-6">
                From complex switchboard designs for industrial clients to simple home repairs, we handle every project with commitment to quality and safety.
              </p>
              <Link to="/about">
                <Button className="bg-primary text-primary-foreground gap-2">
                  Learn More <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { val: '25+', label: 'Years of Excellence' },
                { val: '1000+', label: 'Happy Clients' },
                { val: '2', label: 'Cities Served' },
                { val: '100%', label: 'Success Rate' },
              ].map((s, i) => (
                <div key={i} className="bg-card border border-border rounded-2xl p-6 text-center hover:border-primary/30 transition-colors">
                  <div className="font-heading text-2xl sm:text-3xl font-bold text-primary">{s.val}</div>
                  <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA / Contact Teaser ── */}
      <section className="py-16 bg-primary/5 border-y border-border">
        <div className="container text-center">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-foreground mb-3">Ready to Solve Your Electrical Needs?</h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">Reach out to us anytime. We're here to help 24/7.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/contact">
              <Button size="lg" className="bg-primary text-primary-foreground gap-2">
                <Mail className="h-5 w-5" /> Contact Us
              </Button>
            </Link>
            <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="outline" className="gap-2">
                <MessageCircle className="h-5 w-5" /> WhatsApp
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-voltcare-dark text-white py-12 border-t border-white/10">
        <div className="container">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <VoltcareLogo size="md" className="mb-4 [&_span]:text-white" />
              <p className="text-sm text-white/60 leading-relaxed">
                Trusted electrical services for commercial, industrial, and residential needs across Gondia and Nagpur.
              </p>
            </div>
            <div>
              <h4 className="font-heading font-bold mb-3 text-white">Quick Links</h4>
              <div className="flex flex-col gap-2 text-sm text-white/60">
                <Link to="/" className="hover:text-primary transition-colors">Home</Link>
                <Link to="/services" className="hover:text-primary transition-colors">Services</Link>
                <Link to="/products" className="hover:text-primary transition-colors">Products</Link>
                <Link to="/about" className="hover:text-primary transition-colors">About</Link>
              </div>
            </div>
            <div>
              <h4 className="font-heading font-bold mb-3 text-white">Services</h4>
              <div className="flex flex-col gap-2 text-sm text-white/60">
                <span>Commercial Electrical</span>
                <span>Industrial Solutions</span>
                <span>Residential Services</span>
                <span>Fault Repair</span>
              </div>
            </div>
            <div>
              <h4 className="font-heading font-bold mb-3 text-white">Contact</h4>
              <div className="flex flex-col gap-2 text-sm text-white/60">
                <div className="flex items-center gap-2"><Phone className="h-4 w-4" /> +91 98765 43210</div>
                <div className="flex items-center gap-2"><Mail className="h-4 w-4" /> www.voltcare.in</div>
                <div className="flex items-center gap-2"><MapPin className="h-4 w-4" /> Gondia & Nagpur</div>
              </div>
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-white/10 text-center text-sm text-white/40">
            © {new Date().getFullYear()} VoltCare Solutions. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
