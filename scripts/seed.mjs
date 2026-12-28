import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import mysql from 'mysql2/promise';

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
    cover_image: '/images/hero-scooter-angle.jpg',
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
    cover_image: '/images/hero-scooter-side.jpg',
    content: `Wheel selection directly shapes range, stopping distance, and tire longevity on electric two-wheelers. Whether maintaining personal commuter scooters or high-mileage last-mile delivery fleets, understanding disc vs. drum wheel specs prevents costly comebacks.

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
    cover_image: '/images/hero-scooter-angle.jpg',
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
    is_featured: 1,
    sort_order: 1,
  },
  {
    author_name: 'Imran Shaikh',
    author_role: 'Fleet Maintenance Lead',
    location: 'Pune, Maharashtra',
    rating: 5,
    quote: 'We maintain 140 delivery scooters. RS MOTO LLP delivers heavy-duty brake shoes, front shockers, and MCB wires with consistent quality and real-time shipment tracking.',
    is_featured: 1,
    sort_order: 2,
  },
  {
    author_name: 'Karthik Nair',
    author_role: 'EV Spare Parts Distributor',
    location: 'Bengaluru, Karnataka',
    rating: 5,
    quote: 'The catalogue depth is unmatched — switches, converters, body trims, bearings, down to exact bolt sizes. Ordering online with coupon pricing and dispatch updates saves hours every week.',
    is_featured: 1,
    sort_order: 3,
  },
  {
    author_name: 'Harpreet Singh',
    author_role: 'Founder, Apex Electric Garage',
    location: 'Ludhiana, Punjab',
    rating: 5,
    quote: 'Zero counterfeit surprises. Every controller, meter cover, and wiring kit arrives packed securely and matches our catalogue SKU numbers cleanly.',
    is_featured: 1,
    sort_order: 4,
  },
];

async function seed() {
  loadEnv();
  const host = process.env.MYSQL_HOST || '127.0.0.1';
  const port = Number(process.env.MYSQL_PORT || 3306);
  const user = process.env.MYSQL_USER || 'root';
  const password = process.env.MYSQL_PASSWORD || '';
  const database = process.env.MYSQL_DATABASE || 'rs_moto';
  const ssl = process.env.MYSQL_SSL === 'true' ? { rejectUnauthorized: false } : undefined;

  console.log(`Connecting to MySQL at ${host}:${port} as ${user}...`);
  const rootConn = await mysql.createConnection({
    host,
    port,
    user,
    password,
    ssl,
    multipleStatements: true,
    charset: 'utf8mb4',
  });

  const schemaSql = fs.readFileSync(path.resolve(process.cwd(), 'database/schema.sql'), 'utf8');
  await rootConn.query(schemaSql);
  console.log(`Schema ensured for database "${database}".`);
  await rootConn.end();

  const conn = await mysql.createConnection({
    host,
    port,
    user,
    password,
    database,
    ssl,
    charset: 'utf8mb4',
  });

  // 1. Seed Admin + Demo Customer
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@rsmoto.in').toLowerCase();
  const adminPass = process.env.ADMIN_PASSWORD || 'RsMoto@2026';
  await conn.execute(
    `INSERT INTO users (email, name, phone, role, password_hash, is_active, city, state)
     VALUES (?, ?, ?, 'ADMIN', ?, 1, 'New Delhi', 'Delhi')
     ON DUPLICATE KEY UPDATE role = 'ADMIN', password_hash = VALUES(password_hash), name = VALUES(name)`,
    [adminEmail, 'RS Moto Admin', '+91 9582618173', hashPassword(adminPass)]
  );

  await conn.execute(
    `INSERT INTO users (email, name, phone, role, is_active, address_line1, city, state, pincode)
     VALUES (?, ?, ?, 'USER', 1, 'Plot 42, Industrial Area Phase 2', 'Pune', 'Maharashtra', '411019')
     ON DUPLICATE KEY UPDATE name = VALUES(name)`,
    ['rider@rsmoto.in', 'Aarav Sharma', '+91 9811002233']
  );

  // 2. Seed Categories
  for (const cat of CATEGORIES) {
    await conn.execute(
      `INSERT INTO categories (slug, name, description, icon_name, sort_order)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description), icon_name = VALUES(icon_name), sort_order = VALUES(sort_order)`,
      [cat.slug, cat.name, cat.description, cat.icon_name, cat.sort_order]
    );
  }
  const [catRows] = await conn.query('SELECT id, slug FROM categories');
  const catMap = new Map(catRows.map((r) => [r.slug, r.id]));
  console.log(`Seeded ${CATEGORIES.length} categories.`);

  // 3. Seed ALL 493 Catalogue Products
  const dataPath = path.resolve(process.cwd(), 'data/catalogue_items.json');
  if (!fs.existsSync(dataPath)) {
    throw new Error(`Missing ${dataPath}. Run extract_catalogue.py first!`);
  }
  const items = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  let seededProducts = 0;

  for (const it of items) {
    const categoryId = catMap.get(it.category_slug) || catMap.get('accessories-safety');
    await conn.execute(
      `INSERT INTO products
        (sku, slug, name, category_id, description, specs_json, price, compare_price, stock, moq, image_url, catalogue_image_url, pdf_page, is_featured, is_active, price_verified)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0)
       ON DUPLICATE KEY UPDATE
         name = VALUES(name),
         category_id = VALUES(category_id),
         image_url = VALUES(image_url),
         catalogue_image_url = VALUES(catalogue_image_url),
         pdf_page = VALUES(pdf_page),
         description = VALUES(description),
         specs_json = VALUES(specs_json)`,
      [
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
        it.is_featured ? 1 : 0,
      ]
    );
    seededProducts++;
  }
  console.log(`Seeded ALL ${seededProducts} catalogue products!`);

  // 4. Seed Coupons
  for (const c of COUPONS) {
    const expiresAt = new Date(Date.now() + c.days * 86400000).toISOString().slice(0, 19).replace('T', ' ');
    await conn.execute(
      `INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_discount, usage_limit, is_active, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
       ON DUPLICATE KEY UPDATE description = VALUES(description), is_active = 1`,
      [c.code, c.description, c.discount_type, c.discount_value, c.min_order_amount, c.max_discount, c.usage_limit, expiresAt]
    );
  }
  console.log(`Seeded ${COUPONS.length} coupons.`);

  // 5. Seed Blogs
  for (const b of BLOGS) {
    await conn.execute(
      `INSERT INTO blogs (slug, title, excerpt, content, cover_image, author, category, read_time, is_published)
       VALUES (?, ?, ?, ?, ?, 'RS Moto Engineering', ?, ?, 1)
       ON DUPLICATE KEY UPDATE title = VALUES(title), excerpt = VALUES(excerpt), content = VALUES(content), cover_image = VALUES(cover_image)`,
      [b.slug, b.title, b.excerpt, b.content, b.cover_image, b.category, b.read_time]
    );
  }
  console.log(`Seeded ${BLOGS.length} blogs.`);

  // 6. Seed Testimonials (avoid duplicates by author_name)
  const [tRows] = await conn.query('SELECT COUNT(*) AS cnt FROM testimonials');
  if (tRows[0].cnt === 0) {
    for (const t of TESTIMONIALS) {
      await conn.execute(
        `INSERT INTO testimonials (author_name, author_role, location, rating, quote, is_featured, is_active, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, 1, ?)`,
        [t.author_name, t.author_role, t.location, t.rating, t.quote, t.is_featured, t.sort_order]
      );
    }
    console.log(`Seeded ${TESTIMONIALS.length} testimonials.`);
  }

  // 7. Seed a Sample Order (in SHIPPED state) & Support Query so CMS & Order Tracking shine immediately
  const [uRows] = await conn.query('SELECT id FROM users WHERE email = ? LIMIT 1', ['rider@rsmoto.in']);
  const [oCount] = await conn.query('SELECT COUNT(*) AS cnt FROM orders');
  if (uRows.length && oCount[0].cnt === 0) {
    const demoUserId = uRows[0].id;
    const [pRows] = await conn.query('SELECT id, sku, name, price, image_url FROM products ORDER BY pdf_page ASC LIMIT 3');
    if (pRows.length >= 2) {
      const subtotal = Number(pRows[0].price) + Number(pRows[1].price) * 2;
      const discount = Math.round(subtotal * 0.1);
      const total = subtotal - discount;
      const eta = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);

      const [orderRes] = await conn.execute(
        `INSERT INTO orders
          (order_number, user_id, status, payment_status, payment_method, subtotal, discount_amount, shipping_amount, total_amount, coupon_code,
           shipping_name, shipping_phone, shipping_email, shipping_address, shipping_city, shipping_state, shipping_pincode,
           tracking_number, courier_name, estimated_delivery, notes)
         VALUES (?, ?, 'SHIPPED', 'PAID', 'UPI / Online', ?, ?, 0, ?, 'RSMOTO10',
           'Aarav Sharma', '+91 9811002233', 'rider@rsmoto.in', 'Plot 42, Industrial Area Phase 2', 'Pune', 'Maharashtra', '411019',
           'DEL-RSM-884210', 'Delhivery Surface', ?, 'Deliver to workshop gate #2')`,
        ['RSM-2026-1001', demoUserId, subtotal, discount, total, eta]
      );
      const orderId = orderRes.insertId;

      await conn.execute(
        `INSERT INTO order_items (order_id, product_id, sku, product_name, image_url, unit_price, quantity, line_total)
         VALUES (?, ?, ?, ?, ?, ?, 1, ?)`,
        [orderId, pRows[0].id, pRows[0].sku, pRows[0].name, pRows[0].image_url, pRows[0].price, pRows[0].price]
      );
      await conn.execute(
        `INSERT INTO order_items (order_id, product_id, sku, product_name, image_url, unit_price, quantity, line_total)
         VALUES (?, ?, ?, ?, ?, ?, 2, ?)`,
        [orderId, pRows[1].id, pRows[1].sku, pRows[1].name, pRows[1].image_url, pRows[1].price, Number(pRows[1].price) * 2]
      );

      const timeline = [
        ['PENDING', 'Order placed online with coupon RSMOTO10.', 'Online Store'],
        ['CONFIRMED', 'Stock verified and order approved by dispatch team.', 'New Delhi Hub'],
        ['PACKED', 'Parts quality-checked and packed in protective foam crate.', 'RS Moto Warehouse'],
        ['SHIPPED', 'Picked up by Delhivery Surface (AWB DEL-RSM-884210).', 'Delhi NCR Sortation'],
      ];
      for (const [st, note, loc] of timeline) {
        await conn.execute(
          `INSERT INTO order_status_history (order_id, status, note, location, updated_by) VALUES (?, ?, ?, ?, 'RS Moto Admin')`,
          [orderId, st, note, loc]
        );
      }

      // Add a sample wishlist entry
      if (pRows[2]) {
        await conn.execute(
          `INSERT IGNORE INTO wishlists (user_id, product_id) VALUES (?, ?)`,
          [demoUserId, pRows[2].id]
        );
      }
      console.log('Seeded demo order RSM-2026-1001 and sample wishlist item.');
    }
  }

  const [qCount] = await conn.query('SELECT COUNT(*) AS cnt FROM support_queries');
  if (qCount[0].cnt === 0) {
    await conn.execute(
      `INSERT INTO support_queries (ticket_number, name, email, phone, subject, message, status, priority)
       VALUES ('TKT-2026-001', 'Vikram Patel', 'vikram@evworks.in', '+91 9825011223', 'Bulk pricing for 10 Inch Alloy Disc',
         'Hi RS Moto team, we need 25 units of SKU RSM-001 (10 Inch Alloy Disc) for our Ahmedabad workshop. Please share wholesale dispatch timelines.', 'OPEN', 'HIGH')`
    );
    await conn.execute(
      `INSERT INTO support_queries (ticket_number, name, email, phone, subject, message, status, priority, admin_reply, replied_at)
       VALUES ('TKT-2026-002', 'Meera Joshi', 'meera@greenride.co.in', '+91 9765432109', 'Controller wiring compatibility',
         'Does RSM-492 work with standard 48V/60V brushless hub motors?', 'RESOLVED', 'MEDIUM',
         'Yes! RSM-492 supports standard 48V/60V dual-mode brushless hub motors. Call +91 9582618173 if you need the pinout diagram.', NOW())`
    );
    console.log('Seeded 2 sample support queries.');
  }

  await conn.end();
  console.log('\n✅ RS MOTO LLP database seeding complete!');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
