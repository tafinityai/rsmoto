import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import pg from 'pg';

function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

const CATEGORIES = [
  { slug: 'wheels-rims', name: 'Wheels & Rims', description: 'Alloy discs, drum rims, hubs, axles, valves & tubeless EV wheels.', icon_name: 'CircleDot', sort_order: 1 },
  { slug: 'brakes-discs', name: 'Brakes & Discs', description: 'Brake shoes, disc rotors, calipers, master cylinders & combi levers.', icon_name: 'Disc', sort_order: 2 },
  { slug: 'motor-controller', name: 'Motor & Controller', description: 'Hub motors, sine-wave controllers, hall sensors & DC converters.', icon_name: 'Cpu', sort_order: 3 },
  { slug: 'suspension-forks', name: 'Suspension & Forks', description: 'Front shockers, rear absorbers, handle T-sets, cone sets & stands.', icon_name: 'GitFork', sort_order: 4 },
  { slug: 'lights-indicators', name: 'Lights & Indicators', description: 'LED headlights, DRL assemblies, tail lamps, indicators & horns.', icon_name: 'Lightbulb', sort_order: 5 },
  { slug: 'battery-charging', name: 'Battery & Charging', description: 'Chargers, MCB breakers, charging sockets, relays & BMS parts.', icon_name: 'BatteryCharging', sort_order: 6 },
  { slug: 'throttle-meters', name: 'Throttle & Meters', description: 'Digital LCD meters, throttles, locks, remotes & switchgear.', icon_name: 'Gauge', sort_order: 7 },
  { slug: 'cables-harnesses', name: 'Cables & Harnesses', description: 'Main wiring harnesses, phase cables, couplers, jacks & thimbles.', icon_name: 'Cable', sort_order: 8 },
  { slug: 'body-fairings', name: 'Body & Fairings', description: 'Side panels, mudguards, trim sets, visors, mirrors & floor mats.', icon_name: 'Shield', sort_order: 9 },
  { slug: 'fasteners-hardware', name: 'Fasteners & Hardware', description: 'High-tensile bolts, nuts, bearings, oil seals, pins & rubber kits.', icon_name: 'Wrench', sort_order: 10 },
  { slug: 'accessories-safety', name: 'Accessories & Safety', description: 'Essential EV utility parts, guards, clamps & workshop replacements.', icon_name: 'Package', sort_order: 11 },
];

const COUPONS = [
  { code: 'RSMOTO10', description: '10% off on all EV spare parts orders above ₹999', discount_type: 'PERCENT', discount_value: 10, min_order_amount: 999, max_discount: 750, usage_limit: 500, days: 90 },
  { code: 'WELCOME250', description: 'Flat ₹250 off on your first workshop order above ₹1,999', discount_type: 'FLAT', discount_value: 250, min_order_amount: 1999, max_discount: 250, usage_limit: 250, days: 120 },
  { code: 'FLEET15', description: '15% bulk partner discount for orders above ₹4,999', discount_type: 'PERCENT', discount_value: 15, min_order_amount: 4999, max_discount: 2000, usage_limit: 100, days: 60 },
];

const BLOGS = [
  {
    slug: 'diagnosing-ev-hub-motor-hall-sensor-failures',
    title: 'Diagnosing EV Hub Motor Hall Sensor Failures Before Replacing the Stator',
    excerpt: 'A field-tested checklist for workshops to isolate jerky throttle response, dead-start vibration, and phase-angle drift in 10-inch and 12-inch hub motors.',
    category: 'Diagnostics',
    read_time: '5 min read',
    cover_image: '/images/hero-scooter-angle.png',
    content: `When an electric scooter hesitates off the line or produces a metallic stutter under load, workshops often replace the entire hub motor unnecessarily. In most cases, the fault originates in the hall sensor plate or a degraded 5-pin coupler.

### 1. Inspect the Sensor Harness & 5-Pin Coupler
Start with visual continuity checks. Heat cycles and road moisture corrode thin signal leads before the PCB fails. If the yellow, green, or blue hall pins show oxidation, replace the harness or thimble kit first.

### 2. Verify 5V Reference Rail
Measure across the red (+5V) and black (GND) sensor wires with the ignition ON. Readings below 4.5V point toward a weakened DC controller rail rather than a faulty motor.

### 3. Test Each Hall Channel While Rotating Slowly
Rotate the rear wheel smoothly by hand and observe each phase wire switching cleanly between 0V and 4.8–5.0V. A channel stuck permanently high or low confirms a damaged sensor PCB — easily swapped with an RS MOTO replacement sensor plate.

### Key Takeaway
Always stock 10-inch and 12-inch hall sensor plates alongside high-temp thimbles. Fast component-level repairs slash vehicle downtime and build lasting rider trust.`,
  },
  {
    slug: 'alloy-disc-vs-drum-rims-for-indian-ev-roads',
    title: 'Alloy Disc vs Drum Rims: Choosing the Right Wheel Spec for Fleet EVs',
    excerpt: 'Comparing heat dissipation, braking stability, unsprung mass, and long-term maintenance cost across Indian city and delivery conditions.',
    category: 'Engineering',
    read_time: '4 min read',
    cover_image: '/images/hero-scooter-side.png',
    content: `Wheel selection directly shapes range, stopping distance, and tire longevity on electric scooters. Whether maintaining personal commuter scooters or high-mileage last-mile delivery fleets, understanding disc vs. drum wheel specs prevents costly comebacks.

### Thermal Stability & Braking Feel
10-inch and 12-inch alloy disc wheels shed braking heat dramatically faster during repeat stop-and-go traffic. Paired with fresh brake pads and properly bled calipers, stopping distances stay crisp even in monsoon conditions.

### When Drum Wheels Still Shine
Rear drum setups remain favored for sealed, low-maintenance fleet duty. Quality 110mm brake shoes resist grit ingress and keep scheduled servicing affordable for high-utilization vehicles.

### Trueing & Bearing Checks
During every tire swap, spin the wheel unloaded and inspect for radial play. Replacing worn bearings and oil seals early protects hub motor magnets and extends tire carcass life by up to 20%.`,
  },
  {
    slug: 'upgrading-mcb-and-wiring-harness-safety',
    title: 'Why Heavy-Duty MCBs and High-Gauge Wiring Prevent Thermal Dropouts',
    excerpt: 'A practical breakdown of voltage sag, melted connectors, and how proper MCB ratings protect lithium packs and sine-wave controllers.',
    category: 'Safety',
    read_time: '6 min read',
    cover_image: '/images/hero-scooter-angle.png',
    content: `Peak acceleration events draw heavy instantaneous current from lithium battery packs. Undersized circuit breakers, loose thimbles, and fatigued MCB wires turn electrical resistance straight into heat.

### Spotting Early Resistance Damage
Check the main MCB terminals, charging socket, and controller phase block every 5,000 km. Discolored insulation or faintly brittle plastic housings signal elevated contact resistance.

### Matching Wire Gauge & Heavy-Duty Thimbles
Use properly crimped copper lugs and heat-shrunk sleeves on every power lead. Loose spade connectors are the single highest-frequency cause of intermittent power-cut complaints on daily commuters.

### Reliable Replacements from Stock
All RS MOTO LLP MCB wires, sockets, converters, and wiring harnesses are curated for OEM-grade current handling and clean plug-and-play fitment across popular Indian EV platforms.`,
  },
];

const TESTIMONIALS = [
  {
    author_name: 'Rajesh Verma',
    author_role: 'Owner, VoltCraft EV Service Hub',
    location: 'Delhi NCR',
    rating: 5,
    quote: 'Having all 490+ fast-moving EV parts organized under one roof changed our turnaround time. From 10-inch alloy discs to hall sensor plates, fitment is spot-on every single dispatch.',
    is_featured: true,
    sort_order: 1,
  },
  {
    author_name: 'Imran Shaikh',
    author_role: 'Fleet Maintenance Lead',
    location: 'Pune, Maharashtra',
    rating: 5,
    quote: 'We maintain 140 delivery scooters. RS MOTO LLP delivers heavy-duty brake shoes, front shockers, and MCB wires with consistent quality and real-time shipment tracking.',
    is_featured: true,
    sort_order: 2,
  },
  {
    author_name: 'Karthik Nair',
    author_role: 'EV Spare Parts Distributor',
    location: 'Bengaluru, Karnataka',
    rating: 5,
    quote: 'The catalogue depth is unmatched — switches, converters, body trims, bearings, down to exact bolt sizes. Ordering online with coupon pricing and dispatch updates saves hours every week.',
    is_featured: true,
    sort_order: 3,
  },
  {
    author_name: 'Harpreet Singh',
    author_role: 'Founder, Apex Electric Garage',
    location: 'Ludhiana, Punjab',
    rating: 5,
    quote: 'Zero counterfeit surprises. Every controller, meter cover, and wiring kit arrives packed securely and matches our catalogue SKU numbers cleanly.',
    is_featured: true,
    sort_order: 4,
  },
];

async function seed() {
  loadEnv();
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      'Missing DATABASE_URL. Copy your Supabase PostgreSQL Connection String (Session or Transaction Pooler URI) into .env.local or pass it in your terminal.'
    );
  }

  const isLocal = connectionString.includes('localhost') || connectionString.includes('127.0.0.1');
  const client = new pg.Client({
    connectionString,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });

  console.log('Connecting to Supabase PostgreSQL...');
  await client.connect();

  // 1. Apply schema idempotently
  const schemaSql = fs.readFileSync(path.resolve(process.cwd(), 'database/supabase-schema.sql'), 'utf8');
  await client.query(schemaSql);
  console.log('Schema ensured in PostgreSQL.');

  // 2. Seed Admin + Demo Customer
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@rsmoto.in').toLowerCase();
  const adminPass = process.env.ADMIN_PASSWORD || 'RsMoto@2026';
  await client.query(
    `INSERT INTO users (email, name, phone, role, password_hash, is_active, city, state)
     VALUES ($1, $2, $3, 'ADMIN', $4, TRUE, 'New Delhi', 'Delhi')
     ON CONFLICT (email) DO UPDATE
       SET role = 'ADMIN', password_hash = EXCLUDED.password_hash, name = EXCLUDED.name`,
    [adminEmail, 'RS Moto Admin', '+91 9582618173', hashPassword(adminPass)]
  );

  await client.query(
    `INSERT INTO users (email, name, phone, role, is_active, address_line1, city, state, pincode)
     VALUES ($1, $2, $3, 'USER', TRUE, 'Plot 42, Industrial Area Phase 2', 'Pune', 'Maharashtra', '411019')
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name`,
    ['rider@rsmoto.in', 'Aarav Sharma', '+91 9811002233']
  );

  // 3. Seed Categories
  for (const cat of CATEGORIES) {
    await client.query(
      `INSERT INTO categories (slug, name, description, icon_name, sort_order)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (slug) DO UPDATE
         SET name = EXCLUDED.name, description = EXCLUDED.description, icon_name = EXCLUDED.icon_name, sort_order = EXCLUDED.sort_order`,
      [cat.slug, cat.name, cat.description, cat.icon_name, cat.sort_order]
    );
  }
  const catRes = await client.query('SELECT id, slug FROM categories');
  const catMap = new Map(catRes.rows.map((r) => [r.slug, Number(r.id)]));
  console.log(`Seeded ${CATEGORIES.length} categories.`);

  // 4. Batch-seed ALL 493 Catalogue Products (fast chunks of 50!)
  const dataPath = path.resolve(process.cwd(), 'data/catalogue_items.json');
  const items = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const chunkSize = 50;
  let seededProducts = 0;

  for (let start = 0; start < items.length; start += chunkSize) {
    const chunk = items.slice(start, start + chunkSize);
    const values = [];
    const placeholders = chunk.map((it, idx) => {
      const base = idx * 14;
      const categoryId = catMap.get(it.category_slug) || catMap.get('accessories-safety');
      values.push(
        it.sku,
        it.slug,
        it.name,
        categoryId,
        it.description,
        JSON.stringify(it.specs || {}),
        it.price,
        it.compare_price,
        it.stock,
        it.moq || 1,
        it.image_url,
        it.catalogue_image_url,
        it.pdf_page,
        Boolean(it.is_featured)
      );
      return `($${base+1},$${base+2},$${base+3},$${base+4},$${base+5},$${base+6}::jsonb,$${base+7},$${base+8},$${base+9},$${base+10},$${base+11},$${base+12},$${base+13},$${base+14},TRUE,FALSE)`;
    });

    await client.query(
      `INSERT INTO products
        (sku, slug, name, category_id, description, specs_json, price, compare_price, stock, moq, image_url, catalogue_image_url, pdf_page, is_featured, is_active, price_verified)
       VALUES ${placeholders.join(',')}
       ON CONFLICT (sku) DO UPDATE SET
         name = EXCLUDED.name,
         category_id = EXCLUDED.category_id,
         image_url = EXCLUDED.image_url,
         catalogue_image_url = EXCLUDED.catalogue_image_url,
         pdf_page = EXCLUDED.pdf_page,
         description = EXCLUDED.description,
         specs_json = EXCLUDED.specs_json`,
      values
    );
    seededProducts += chunk.length;
    console.log(`  Seeded products: ${seededProducts}/${items.length}`);
  }
  console.log(`Seeded ALL ${seededProducts} catalogue products!`);

  // 5. Seed Coupons
  for (const c of COUPONS) {
    const expiresAt = new Date(Date.now() + c.days * 86400000).toISOString();
    await client.query(
      `INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_discount, usage_limit, is_active, expires_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,TRUE,$8)
       ON CONFLICT (code) DO UPDATE SET description = EXCLUDED.description, is_active = TRUE`,
      [c.code, c.description, c.discount_type, c.discount_value, c.min_order_amount, c.max_discount, c.usage_limit, expiresAt]
    );
  }
  console.log(`Seeded ${COUPONS.length} coupons.`);

  // 6. Seed Blogs
  for (const b of BLOGS) {
    await client.query(
      `INSERT INTO blogs (slug, title, excerpt, content, cover_image, author, category, read_time, is_published)
       VALUES ($1,$2,$3,$4,$5,'RS Moto Engineering',$6,$7,TRUE)
       ON CONFLICT (slug) DO UPDATE
         SET title = EXCLUDED.title, excerpt = EXCLUDED.excerpt, content = EXCLUDED.content, cover_image = EXCLUDED.cover_image`,
      [b.slug, b.title, b.excerpt, b.content, b.cover_image, b.category, b.read_time]
    );
  }
  console.log(`Seeded ${BLOGS.length} blogs.`);

  // 7. Seed Testimonials
  const tCount = await client.query('SELECT COUNT(*)::int AS cnt FROM testimonials');
  if (tCount.rows[0].cnt === 0) {
    for (const t of TESTIMONIALS) {
      await client.query(
        `INSERT INTO testimonials (author_name, author_role, location, rating, quote, is_featured, is_active, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,TRUE,$7)`,
        [t.author_name, t.author_role, t.location, t.rating, t.quote, t.is_featured, t.sort_order]
      );
    }
    console.log(`Seeded ${TESTIMONIALS.length} testimonials.`);
  }

  // 8. Seed Demo Order & Wishlist
  const uRes = await client.query(`SELECT id FROM users WHERE email = 'rider@rsmoto.in' LIMIT 1`);
  const oCount = await client.query('SELECT COUNT(*)::int AS cnt FROM orders');
  if (uRes.rows.length && oCount.rows[0].cnt === 0) {
    const demoUserId = Number(uRes.rows[0].id);
    const pRes = await client.query('SELECT id, sku, name, price, image_url FROM products ORDER BY pdf_page ASC LIMIT 3');
    if (pRes.rows.length >= 2) {
      const p0 = pRes.rows[0];
      const p1 = pRes.rows[1];
      const subtotal = Number(p0.price) + Number(p1.price) * 2;
      const discount = Math.round(subtotal * 0.1);
      const total = subtotal - discount;
      const eta = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);

      const orderRes = await client.query(
        `INSERT INTO orders
          (order_number, user_id, status, payment_status, payment_method, subtotal, discount_amount, shipping_amount, total_amount, coupon_code,
           shipping_name, shipping_phone, shipping_email, shipping_address, shipping_city, shipping_state, shipping_pincode,
           tracking_number, courier_name, estimated_delivery, notes)
         VALUES ($1,$2,'SHIPPED','PAID','UPI / Online',$3,$4,0,$5,'RSMOTO10',
           'Aarav Sharma','+91 9811002233','rider@rsmoto.in','Plot 42, Industrial Area Phase 2','Pune','Maharashtra','411019',
           'DEL-RSM-884210','Delhivery Surface',$6,'Deliver to workshop gate #2')
         RETURNING id`,
        ['RSM-2026-1001', demoUserId, subtotal, discount, total, eta]
      );
      const orderId = Number(orderRes.rows[0].id);

      await client.query(
        `INSERT INTO order_items (order_id, product_id, sku, product_name, image_url, unit_price, quantity, line_total)
         VALUES ($1,$2,$3,$4,$5,$6,1,$6)`,
        [orderId, p0.id, p0.sku, p0.name, p0.image_url, Number(p0.price)]
      );
      await client.query(
        `INSERT INTO order_items (order_id, product_id, sku, product_name, image_url, unit_price, quantity, line_total)
         VALUES ($1,$2,$3,$4,$5,$6,2,$7)`,
        [orderId, p1.id, p1.sku, p1.name, p1.image_url, Number(p1.price), Number(p1.price) * 2]
      );

      const timeline = [
        ['PENDING', 'Order placed online with coupon RSMOTO10.', 'Online Store'],
        ['CONFIRMED', 'Stock verified and order approved by dispatch team.', 'New Delhi Hub'],
        ['PACKED', 'Parts quality-checked and packed in protective foam crate.', 'RS Moto Warehouse'],
        ['SHIPPED', 'Picked up by Delhivery Surface (AWB DEL-RSM-884210).', 'Delhi NCR Sortation'],
      ];
      for (const [st, note, loc] of timeline) {
        await client.query(
          `INSERT INTO order_status_history (order_id, status, note, location, updated_by)
           VALUES ($1,$2,$3,$4,'RS Moto Admin')`,
          [orderId, st, note, loc]
        );
      }

      if (pRes.rows[2]) {
        await client.query(
          `INSERT INTO wishlists (user_id, product_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`,
          [demoUserId, pRes.rows[2].id]
        );
      }
      console.log('Seeded demo order RSM-2026-1001 and sample wishlist item.');
    }
  }

  // 9. Seed Support Queries
  const qCount = await client.query('SELECT COUNT(*)::int AS cnt FROM support_queries');
  if (qCount.rows[0].cnt === 0) {
    await client.query(
      `INSERT INTO support_queries (ticket_number, name, email, phone, subject, message, status, priority)
       VALUES ('TKT-2026-001','Vikram Patel','vikram@evworks.in','+91 9825011223','Bulk pricing for 10 Inch Alloy Disc',
         'Hi RS Moto team, we need 25 units of SKU RSM-001 (10 Inch Alloy Disc) for our Ahmedabad workshop. Please share wholesale dispatch timelines.','OPEN','HIGH')`
    );
    await client.query(
      `INSERT INTO support_queries (ticket_number, name, email, phone, subject, message, status, priority, admin_reply, replied_at)
       VALUES ('TKT-2026-002','Meera Joshi','meera@greenride.co.in','+91 9765432109','Controller wiring compatibility',
         'Does RSM-492 work with standard 48V/60V brushless hub motors?','RESOLVED','MEDIUM',
         'Yes! RSM-492 supports standard 48V/60V dual-mode brushless hub motors. Call +91 9582618173 if you need the pinout diagram.',NOW())`
    );
    console.log('Seeded 2 sample support queries.');
  }

  await client.end();
  console.log('\n✅ RS MOTO LLP Supabase PostgreSQL seeding complete!');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
