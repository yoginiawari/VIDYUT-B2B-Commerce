/**
 * VIDYUT B2B Commerce — Product & Category seed data.
 * Uses real product images from public CDNs. No emojis.
 */
import { Category, Product } from './types';

export const categories: Category[] = [
  {
    id: 'electric',
    name: 'Electrical',
    icon: 'Zap',
    subcategories: [
      { id: 'wiring', name: 'Wires & Cables', categoryId: 'electric' },
      { id: 'switches', name: 'Switches & Sockets', categoryId: 'electric' },
      { id: 'lights', name: 'LED Lighting', categoryId: 'electric' },
      { id: 'fans', name: 'Fans', categoryId: 'electric' },
      { id: 'mcb-panels', name: 'MCB & Panels', categoryId: 'electric' },
      { id: 'cables', name: 'Industrial Cables', categoryId: 'electric' },
    ],
  },
  {
    id: 'plumbing',
    name: 'Plumbing',
    icon: 'Droplets',
    subcategories: [
      { id: 'pipes', name: 'Pipes', categoryId: 'plumbing' },
      { id: 'fittings', name: 'Fittings', categoryId: 'plumbing' },
      { id: 'taps', name: 'Taps & Faucets', categoryId: 'plumbing' },
      { id: 'sanitaryware', name: 'Sanitaryware', categoryId: 'plumbing' },
      { id: 'valves', name: 'Valves', categoryId: 'plumbing' },
      { id: 'tanks', name: 'Water Tanks', categoryId: 'plumbing' },
    ],
  },
  {
    id: 'hardware',
    name: 'Hardware',
    icon: 'Wrench',
    subcategories: [
      { id: 'tools', name: 'Power Tools', categoryId: 'hardware' },
      { id: 'fasteners', name: 'Fasteners', categoryId: 'hardware' },
      { id: 'locks', name: 'Locks & Security', categoryId: 'hardware' },
      { id: 'hinges', name: 'Door Hardware', categoryId: 'hardware' },
      { id: 'adhesives', name: 'Adhesives', categoryId: 'hardware' },
      { id: 'paint', name: 'Paints & Coatings', categoryId: 'hardware' },
    ],
  },
];

export const products: Product[] = [
  /* ─── Electrical — Wires & Cables ─── */
  {
    id: 'e1', name: 'Havells Lifeline FR Cable', category: 'electric', subcategory: 'wiring',
    price: 850, unit: 'Roll (90m)', stock: 150,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=300&fit=crop',
    description: 'Flame retardant PVC insulated industrial copper cable for residential & commercial use',
    brand: 'Havells', sku: 'HAV-FR-LIFE',
    availableSizes: ['1 sq mm', '1.5 sq mm', '2.5 sq mm', '4 sq mm', '6 sq mm'],
    availableColors: ['Red', 'Blue', 'Green', 'Black', 'Yellow'],
    variants: [
      { size: '1 sq mm', color: 'Red', label: '1mm Red', price: 850, stock: 30, sku: 'HAV-FR-1-R' },
      { size: '1 sq mm', color: 'Blue', label: '1mm Blue', price: 850, stock: 25, sku: 'HAV-FR-1-B' },
      { size: '1 sq mm', color: 'Black', label: '1mm Black', price: 850, stock: 35, sku: 'HAV-FR-1-BK' },
      { size: '1.5 sq mm', color: 'Red', label: '1.5mm Red', price: 1250, stock: 30, sku: 'HAV-FR-1.5-R' },
      { size: '1.5 sq mm', color: 'Blue', label: '1.5mm Blue', price: 1250, stock: 25, sku: 'HAV-FR-1.5-B' },
      { size: '1.5 sq mm', color: 'Black', label: '1.5mm Black', price: 1250, stock: 35, sku: 'HAV-FR-1.5-BK' },
      { size: '2.5 sq mm', color: 'Red', label: '2.5mm Red', price: 2100, stock: 20, sku: 'HAV-FR-2.5-R' },
      { size: '2.5 sq mm', color: 'Blue', label: '2.5mm Blue', price: 2100, stock: 18, sku: 'HAV-FR-2.5-B' },
      { size: '2.5 sq mm', color: 'Black', label: '2.5mm Black', price: 2100, stock: 22, sku: 'HAV-FR-2.5-BK' },
      { size: '4 sq mm', color: 'Red', label: '4mm Red', price: 3500, stock: 12, sku: 'HAV-FR-4-R' },
      { size: '4 sq mm', color: 'Black', label: '4mm Black', price: 3500, stock: 15, sku: 'HAV-FR-4-BK' },
      { size: '6 sq mm', color: 'Red', label: '6mm Red', price: 5200, stock: 8, sku: 'HAV-FR-6-R' },
      { size: '6 sq mm', color: 'Black', label: '6mm Black', price: 5200, stock: 10, sku: 'HAV-FR-6-BK' },
    ],
  },
  {
    id: 'e2', name: 'Polycab Optima Plus Wire', category: 'electric', subcategory: 'wiring',
    price: 900, unit: 'Roll (90m)', stock: 120,
    image: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=400&h=300&fit=crop',
    description: 'Premium quality HRFR copper wire with enhanced insulation',
    brand: 'Polycab', sku: 'POL-OPT',
    availableSizes: ['1 sq mm', '1.5 sq mm', '2.5 sq mm', '4 sq mm'],
    availableColors: ['Red', 'Blue', 'Black'],
    variants: [
      { size: '1 sq mm', color: 'Red', label: '1mm Red', price: 900, stock: 20, sku: 'POL-OPT-1-R' },
      { size: '1 sq mm', color: 'Blue', label: '1mm Blue', price: 900, stock: 18, sku: 'POL-OPT-1-B' },
      { size: '1.5 sq mm', color: 'Red', label: '1.5mm Red', price: 1300, stock: 25, sku: 'POL-OPT-1.5-R' },
      { size: '1.5 sq mm', color: 'Black', label: '1.5mm Black', price: 1300, stock: 30, sku: 'POL-OPT-1.5-BK' },
      { size: '2.5 sq mm', color: 'Red', label: '2.5mm Red', price: 2100, stock: 15, sku: 'POL-OPT-2.5-R' },
      { size: '2.5 sq mm', color: 'Black', label: '2.5mm Black', price: 2100, stock: 18, sku: 'POL-OPT-2.5-BK' },
      { size: '4 sq mm', color: 'Red', label: '4mm Red', price: 3600, stock: 10, sku: 'POL-OPT-4-R' },
      { size: '4 sq mm', color: 'Black', label: '4mm Black', price: 3600, stock: 12, sku: 'POL-OPT-4-BK' },
    ],
  },
  {
    id: 'e3', name: 'Finolex Industrial Cable', category: 'electric', subcategory: 'wiring',
    price: 950, unit: 'Roll (90m)', stock: 100,
    image: 'https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?w=400&h=300&fit=crop',
    description: 'Industrial grade copper cable for heavy-duty installations',
    brand: 'Finolex', sku: 'FIN-IND',
  },

  /* ─── Electrical — Switches ─── */
  {
    id: 'e4', name: 'Anchor Roma 6A Switch', category: 'electric', subcategory: 'switches',
    price: 45, unit: 'Piece', stock: 200,
    image: 'https://images.unsplash.com/photo-1558449028-b53a39d100fc?w=400&h=300&fit=crop',
    description: 'Premium modular 6A one-way switch with silver contact',
    brand: 'Anchor', sku: 'ANC-SW-6A',
  },
  {
    id: 'e5', name: 'Legrand Myrius 16A Switch', category: 'electric', subcategory: 'switches',
    price: 85, unit: 'Piece', stock: 150,
    image: 'https://images.unsplash.com/photo-1565108442408-7c90f1586cdf?w=400&h=300&fit=crop',
    description: 'Designer modular 16A switch with neon indicator',
    brand: 'Legrand', sku: 'LEG-MYR-16',
  },
  {
    id: 'e6', name: 'GM 8-Module Board', category: 'electric', subcategory: 'switches',
    price: 320, unit: 'Piece', stock: 60,
    image: 'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?w=400&h=300&fit=crop',
    description: 'Flush-mount 8-module switch board with cover plate',
    brand: 'GM', sku: 'GM-SB-8M',
  },

  /* ─── Electrical — LED Lighting ─── */
  {
    id: 'e7', name: 'Philips Ace Saver 9W LED', category: 'electric', subcategory: 'lights',
    price: 85, unit: 'Piece', stock: 300,
    image: 'https://images.unsplash.com/photo-1565814329452-e1432318c138?w=400&h=300&fit=crop',
    description: 'Energy-efficient B22 LED bulb, 900 lumens, cool daylight',
    brand: 'Philips', sku: 'PHI-ACE-9W',
  },
  {
    id: 'e8', name: 'Syska T5 LED Tube 20W', category: 'electric', subcategory: 'lights',
    price: 220, unit: 'Piece', stock: 100,
    image: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=400&h=300&fit=crop',
    description: '4-foot batten LED tube light with integrated driver',
    brand: 'Syska', sku: 'SYS-T5-20W',
  },
  {
    id: 'e9', name: 'Wipro Garnet Panel 15W', category: 'electric', subcategory: 'lights',
    price: 450, unit: 'Piece', stock: 50,
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop',
    description: 'Slim round recessed LED panel light, 3000K warm white',
    brand: 'Wipro', sku: 'WIP-GRN-15W',
  },

  /* ─── Electrical — Fans ─── */
  {
    id: 'e10', name: 'Crompton Super Air 48"', category: 'electric', subcategory: 'fans',
    price: 1800, unit: 'Piece', stock: 25,
    image: 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=400&h=300&fit=crop',
    description: 'High-speed 3-blade ceiling fan with powder-coated finish',
    brand: 'Crompton', sku: 'CRM-SA-48',
  },
  {
    id: 'e11', name: 'Havells Ventilair 9"', category: 'electric', subcategory: 'fans',
    price: 950, unit: 'Piece', stock: 30,
    image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=300&fit=crop',
    description: 'Kitchen exhaust fan with copper winding motor',
    brand: 'Havells', sku: 'HAV-VENT-9',
  },

  /* ─── Electrical — MCB & Panels ─── */
  {
    id: 'e12', name: 'Schneider Acti9 MCB 32A', category: 'electric', subcategory: 'mcb-panels',
    price: 280, unit: 'Piece', stock: 80,
    image: 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=400&h=300&fit=crop',
    description: 'Single-pole miniature circuit breaker, C-curve, 10kA',
    brand: 'Schneider', sku: 'SCH-MCB-32',
  },
  {
    id: 'e13', name: 'Havells 8-Way SPN DB', category: 'electric', subcategory: 'mcb-panels',
    price: 1450, unit: 'Piece', stock: 15,
    image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400&h=300&fit=crop',
    description: 'Single-phase 8-way distribution board with MCB slots',
    brand: 'Havells', sku: 'HAV-DB-8SPN',
  },

  /* ─── Plumbing ─── */
  {
    id: 'p1', name: 'Astral CPVC Pro Pipe 1/2"', category: 'plumbing', subcategory: 'pipes',
    price: 180, unit: 'Per 3m', stock: 100,
    image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=300&fit=crop',
    description: 'Hot & cold water CPVC pipe, SDR 11, lead-free',
    brand: 'Astral', sku: 'AST-CPVC-05',
  },
  {
    id: 'p2', name: 'Supreme PVC Pipe 3"', category: 'plumbing', subcategory: 'pipes',
    price: 350, unit: 'Per 3m', stock: 60,
    image: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=400&h=300&fit=crop',
    description: 'Type-B drainage PVC pipe, ISI certified',
    brand: 'Supreme', sku: 'SUP-PVC-3',
  },
  {
    id: 'p3', name: 'Astral CPVC Elbow 1/2"', category: 'plumbing', subcategory: 'fittings',
    price: 18, unit: 'Piece', stock: 500,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=300&fit=crop',
    description: '90-degree CPVC elbow fitting for hot & cold lines',
    brand: 'Astral', sku: 'AST-ELB-05',
  },
  {
    id: 'p4', name: 'Jaquar Continental Pillar Cock', category: 'plumbing', subcategory: 'taps',
    price: 1200, unit: 'Piece', stock: 20,
    image: 'https://images.unsplash.com/photo-1585351650024-baee2890e5b9?w=400&h=300&fit=crop',
    description: 'Chrome-plated brass pillar cock with ceramic cartridge',
    brand: 'Jaquar', sku: 'JAQ-PC-CNT',
  },
  {
    id: 'p5', name: 'Hindware Eleganza Basin Mixer', category: 'plumbing', subcategory: 'taps',
    price: 2800, unit: 'Piece', stock: 15,
    image: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=400&h=300&fit=crop',
    description: 'Single-lever basin mixer with hot & cold connection',
    brand: 'Hindware', sku: 'HIN-BM-ELG',
  },
  {
    id: 'p6', name: 'Cera S-Line Wash Basin', category: 'plumbing', subcategory: 'sanitaryware',
    price: 2500, unit: 'Piece', stock: 10,
    image: 'https://images.unsplash.com/photo-1564540583246-934409427776?w=400&h=300&fit=crop',
    description: 'Wall-mounted ceramic wash basin, antibacterial glaze',
    brand: 'Cera', sku: 'CER-WB-SL',
  },

  /* ─── Hardware ─── */
  {
    id: 'h1', name: 'Stanley FatMax Hammer 500g', category: 'hardware', subcategory: 'tools',
    price: 450, unit: 'Piece', stock: 40,
    image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400&h=300&fit=crop',
    description: 'Anti-vibration ball pein hammer with fibreglass handle',
    brand: 'Stanley', sku: 'STN-FM-500',
  },
  {
    id: 'h2', name: 'Taparia Pro 6-Piece Screwdriver Set', category: 'hardware', subcategory: 'tools',
    price: 380, unit: 'Set', stock: 35,
    image: 'https://images.unsplash.com/photo-1530124566582-a45a7e3f4b5b?w=400&h=300&fit=crop',
    description: 'Chrome vanadium steel screwdrivers with cushion grip',
    brand: 'Taparia', sku: 'TAP-SD-6PC',
  },
  {
    id: 'h3', name: 'Bosch GSB 500W Drill', category: 'hardware', subcategory: 'tools',
    price: 2800, unit: 'Piece', stock: 15,
    image: 'https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=400&h=300&fit=crop',
    description: '10mm variable-speed impact drill with forward/reverse',
    brand: 'Bosch', sku: 'BOS-GSB-500',
  },
  {
    id: 'h4', name: 'GI Hex Bolts M8x50mm', category: 'hardware', subcategory: 'fasteners',
    price: 120, unit: 'Pack (100)', stock: 80,
    image: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=400&h=300&fit=crop',
    description: 'Hot-dip galvanized hexagonal bolts, Grade 8.8',
    sku: 'GI-HB-M8x50',
  },
  {
    id: 'h5', name: 'Godrej Navtal 8-Lever Lock', category: 'hardware', subcategory: 'locks',
    price: 850, unit: 'Piece', stock: 25,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=300&fit=crop',
    description: 'Double-locking deadbolt with hardened shackle',
    brand: 'Godrej', sku: 'GOD-NAV-8L',
  },
  {
    id: 'h6', name: 'SS Butt Hinge 4" (Pair)', category: 'hardware', subcategory: 'hinges',
    price: 85, unit: 'Pair', stock: 100,
    image: 'https://images.unsplash.com/photo-1530124566582-a45a7e3f4b5b?w=400&h=300&fit=crop',
    description: 'Grade 304 stainless steel butt hinge, satin finish',
    sku: 'SS-BH-4',
  },
  {
    id: 'h7', name: 'Fevicol SH 1kg', category: 'hardware', subcategory: 'adhesives',
    price: 280, unit: 'Piece', stock: 50,
    image: 'https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=400&h=300&fit=crop',
    description: 'Synthetic resin adhesive for wood-to-wood bonding',
    brand: 'Pidilite', sku: 'FEV-SH-1K',
  },
  {
    id: 'h8', name: 'Asian Paints Tractor Emulsion 1L', category: 'hardware', subcategory: 'paint',
    price: 250, unit: 'Litre', stock: 40,
    image: 'https://images.unsplash.com/photo-1562259929-b4e1fd3aef09?w=400&h=300&fit=crop',
    description: 'Interior acrylic emulsion paint, washable, 200+ shades',
    brand: 'Asian Paints', sku: 'AP-TE-1L',
  },
];
