/**
 * OurWorkPage — Showcase of VoltCare projects, pricing tiers, and capabilities.
 */
import Navbar from '@/components/Navbar';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, Zap } from 'lucide-react';

const pricingTiers = [
  {
    title: 'Residential',
    subtitle: 'Perfect for homeowners',
    items: [
      { name: 'House Wiring (per point)', price: '₹350 - ₹500' },
      { name: 'Fan Installation', price: '₹250 - ₹400' },
      { name: 'Light Fitting', price: '₹150 - ₹300' },
      { name: 'Switch/Socket Installation', price: '₹100 - ₹200' },
      { name: 'MCB/DB Installation', price: '₹500 - ₹1,500' },
      { name: 'Complete House Rewiring', price: 'Based on sq.ft' },
      { name: 'Emergency Service', price: '₹800 - ₹1,200' },
    ],
    highlight: false,
  },
  {
    title: 'Commercial',
    subtitle: 'For offices and shops',
    items: [
      { name: 'Office Wiring (per point)', price: '₹400 - ₹600' },
      { name: 'Panel Installation', price: '₹2,000 - ₹5,000' },
      { name: 'Commercial Lighting', price: '₹300 - ₹800' },
      { name: 'Power Distribution Setup', price: 'Custom Quote' },
      { name: 'Energy Audit', price: '₹3,000 - ₹10,000' },
      { name: 'Safety Compliance Check', price: '₹2,500 - ₹8,000' },
      { name: '24/7 Maintenance Contract', price: 'Custom Quote' },
    ],
    highlight: true,
  },
  {
    title: 'Industrial',
    subtitle: 'For factories and plants',
    items: [
      { name: 'Switchboard Design', price: 'Custom Quote' },
      { name: 'Three-Phase Installation', price: 'Custom Quote' },
      { name: 'Motor Control Panel', price: '₹15,000+' },
      { name: 'Load Management System', price: 'Custom Quote' },
      { name: 'Industrial Wiring', price: 'Based on project' },
      { name: 'Preventive Maintenance', price: 'Contract basis' },
      { name: 'Emergency Support 24/7', price: 'Contract basis' },
    ],
    highlight: false,
  },
];

const OurWorkPage = () => (
  <div className="min-h-screen bg-background">
    <Navbar />

    {/* Hero */}
    <section className="bg-voltcare-dark text-white py-16 sm:py-24">
      <div className="container text-center">
        <p className="text-primary font-semibold text-sm uppercase tracking-wider mb-2">Transparent Pricing</p>
        <h1 className="font-heading text-3xl sm:text-5xl font-bold mb-4">Competitive & Fair Rates</h1>
        <p className="text-white/70 max-w-2xl mx-auto">Clear, upfront pricing with no hidden charges. Get quality electrical services at competitive rates.</p>
      </div>
    </section>

    {/* Pricing Grid */}
    <section className="py-16 container">
      <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {pricingTiers.map((tier, i) => (
          <div
            key={i}
            className={`rounded-2xl border p-6 sm:p-8 relative ${
              tier.highlight
                ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10'
                : 'border-border bg-card'
            }`}
          >
            {tier.highlight && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-4 py-1 rounded-full">
                Most Popular
              </span>
            )}
            <h3 className="font-heading text-xl font-bold text-foreground">{tier.title}</h3>
            <p className="text-sm text-muted-foreground mb-6">{tier.subtitle}</p>
            <div className="space-y-3">
              {tier.items.map((item, j) => (
                <div key={j} className="flex justify-between items-center text-sm">
                  <span className="text-foreground">{item.name}</span>
                  <span className="text-primary font-semibold text-xs whitespace-nowrap ml-2">{item.price}</span>
                </div>
              ))}
            </div>
            <Link to="/contact" className="block mt-6">
              <Button className={`w-full gap-2 ${tier.highlight ? 'bg-primary text-primary-foreground' : ''}`} variant={tier.highlight ? 'default' : 'outline'}>
                Get Quote <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        ))}
      </div>

      {/* Additional services */}
      <div className="mt-12 bg-card border border-border rounded-2xl p-8 max-w-4xl mx-auto">
        <h3 className="font-heading text-lg font-bold text-foreground mb-4 flex items-center gap-2">
          <Zap className="h-5 w-5 text-primary" /> Additional Services Available
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            'LED Conversion & Upgrades', 'Home Automation Setup', 'Solar Panel Installation', 'Earthing & Lightning Protection',
            'Generator Installation', 'CCTV Power Management', 'Voltage Stabilizer', 'Power Backup Solutions',
          ].map((s, i) => (
            <span key={i} className="text-sm text-muted-foreground bg-secondary rounded-lg px-3 py-2 text-center">{s}</span>
          ))}
        </div>
      </div>

      <p className="text-center text-xs text-muted-foreground mt-8">
        * Prices may vary based on materials, location, and project complexity. Final quote provided after inspection.
      </p>
    </section>
  </div>
);

export default OurWorkPage;
