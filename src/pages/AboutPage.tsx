/**
 * AboutPage — Company story, mission, and why choose VoltCare.
 */
import { Shield, Clock, Users, Award, CheckCircle2 } from 'lucide-react';
import Navbar from '@/components/Navbar';

const reasons = [
  { icon: Clock, title: '24/7 Availability', desc: 'Round-the-clock emergency service for urgent electrical issues. We\'re always here when you need us.' },
  { icon: Shield, title: 'Certified & Trusted', desc: 'Fully licensed and certified electrician with 25 years of proven track record in the industry.' },
  { icon: Award, title: 'Quality Guaranteed', desc: 'Premium quality workmanship with attention to detail. We stand behind every job we complete.' },
  { icon: Users, title: 'Premium Platform', desc: 'Recognized as one of India\'s top electrical service providers, trusted by thousands of clients.' },
];

const AboutPage = () => (
  <div className="min-h-screen bg-background">
    <Navbar />

    {/* Hero */}
    <section className="bg-voltcare-dark text-white py-16 sm:py-24">
      <div className="container">
        <p className="text-primary font-semibold text-sm uppercase tracking-wider mb-2">About VoltCare Solutions</p>
        <h1 className="font-heading text-3xl sm:text-5xl font-bold mb-6">
          25 Years of Trusted <span className="text-primary">Electrical Expertise</span>
        </h1>
        <p className="text-white/70 max-w-3xl leading-relaxed text-lg">
          Since serving Gondia for over two decades, VoltCare Solutions has established itself as the region's most trusted electrical service provider. Our journey began with a simple mission: to provide reliable, professional electrical solutions that people can depend on.
        </p>
      </div>
    </section>

    {/* Story */}
    <section className="py-16 container max-w-4xl">
      <div className="prose prose-lg max-w-none">
        <p className="text-muted-foreground leading-relaxed text-base sm:text-lg">
          Now expanding our services to Nagpur, we bring the same dedication and expertise that made us Gondia's preferred choice. We specialize in comprehensive electrical services for commercial establishments, industrial facilities, and residential properties.
        </p>
        <p className="text-muted-foreground leading-relaxed text-base sm:text-lg mt-4">
          From complex switchboard designs for industrial clients to simple home repairs, we handle every project with the same commitment to quality and safety. Our 24/7 emergency service ensures that help is always available when you need it most.
        </p>
        <p className="text-muted-foreground leading-relaxed text-base sm:text-lg mt-4 font-medium text-foreground">
          We don't just fix electrical problems — we build lasting relationships through trust, quality, and exceptional service.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-12">
        {[
          { val: '25+', label: 'Years of Excellence' },
          { val: '1000+', label: 'Happy Clients' },
          { val: '2', label: 'Cities Served' },
          { val: '100%', label: 'Success Rate' },
        ].map((s, i) => (
          <div key={i} className="bg-card border border-border rounded-2xl p-6 text-center">
            <div className="font-heading text-2xl sm:text-3xl font-bold text-primary">{s.val}</div>
            <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
          </div>
        ))}
      </div>
    </section>

    {/* Why Choose Us */}
    <section className="py-16 bg-secondary/50">
      <div className="container">
        <h2 className="font-heading text-2xl sm:text-3xl font-bold text-foreground text-center mb-10">Why Choose VoltCare Solutions?</h2>
        <div className="grid sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {reasons.map((r, i) => (
            <div key={i} className="bg-card border border-border rounded-2xl p-6 flex items-start gap-4">
              <div className="p-3 rounded-xl bg-primary/10 shrink-0">
                <r.icon className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-foreground mb-1">{r.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{r.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Service Areas */}
    <section className="py-16 container text-center">
      <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Serving Gondia & Nagpur</h2>
      <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
        Whether you need a complete electrical installation, industrial switchboard design, or emergency home repairs, VoltCare Solutions is your trusted partner for all electrical needs.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        {['Gondia, Maharashtra', 'Nagpur, Maharashtra'].map(area => (
          <span key={area} className="bg-primary/10 text-primary font-medium px-5 py-2.5 rounded-full text-sm flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" /> {area}
          </span>
        ))}
      </div>
    </section>
  </div>
);

export default AboutPage;
