import 'dotenv/config';
import mongoose, { Types } from 'mongoose';
import bcrypt from 'bcrypt';

async function seed(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is required before running the seed script');

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  const db = mongoose.connection.db;
  if (!db) throw new Error('MongoDB database unavailable');
  const now = new Date();

  const rolePermissions: Record<string, string[]> = {
    'Super Admin': ['orders.manage', 'inventory.manage', 'payments.manage', 'staff.manage', 'customers.manage', 'reports.view', '*'],
    Operations: ['orders.manage', 'inventory.manage', 'reports.view'],
    Warehouse: ['inventory.manage'],
    Finance: ['payments.manage', 'reports.view'],
    Support: ['orders.manage'],
    Rider: ['deliveries.manage'],
  };
  const roleIds = new Map<string, Types.ObjectId>();
  for (const [name, permissions] of Object.entries(rolePermissions)) {
    const result = await db.collection('roles').findOneAndUpdate(
      { name },
      { $set: { name, permissions, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true, returnDocument: 'after' },
    );
    if (result) roleIds.set(name, result._id as Types.ObjectId);
  }

  const email = process.env.SUPER_ADMIN_EMAIL ?? 'admin@rasad.pk';
  const password = process.env.SUPER_ADMIN_PASSWORD ?? 'Admin@123';
  await db.collection('staff').updateOne(
    { email },
    { $set: { email, name: 'Rasad Super Admin', passwordHash: await bcrypt.hash(password, 12), roleIds: [roleIds.get('Super Admin')], status: 'ACTIVE', failedLoginAttempts: 0, twoFactorEnabled: false, updatedAt: now }, $setOnInsert: { createdAt: now } },
    { upsert: true },
  );

  const categoryNames = ['Rice & Grains', 'Cooking Oil', 'Tea & Coffee', 'Snacks', 'Personal Care', 'Home Care'];
  const categoryIds = new Map<string, Types.ObjectId>();
  for (const [index, name] of categoryNames.entries()) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const result = await db.collection('categories').findOneAndUpdate(
      { slug }, { $set: { name, slug, sortOrder: index + 1, status: 'ACTIVE', updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true, returnDocument: 'after' },
    );
    if (result) categoryIds.set(slug, result._id as Types.ObjectId);
  }

  const brandNames = ['Punjab Gold', 'Mehran', 'Tapal', 'Snackers', 'Ariel', 'Colgate', 'Khaas', 'Shan'];
  const brandIds = new Map<string, Types.ObjectId>();
  for (const name of brandNames) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const result = await db.collection('brands').findOneAndUpdate(
      { slug }, { $set: { name, slug, status: 'ACTIVE', updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true, returnDocument: 'after' },
    );
    if (result) brandIds.set(name, result._id as Types.ObjectId);
  }

  const productSeeds = [
    ['Super Basmati Rice', 'Punjab Gold', 'rice-grains', '285000', '319200', '235000', '1'],
    ['Sunflower Oil', 'Mehran', 'cooking-oil', '164000', '183680', '145000', '2'],
    ['Premium Tea', 'Tapal', 'tea-coffee', '98000', '109760', '82000', '3'],
    ['Masala Chips', 'Snackers', 'snacks', '12000', '13440', '9000', '4'],
    ['Washing Powder', 'Ariel', 'home-care', '54000', '60480', '42000', '5'],
    ['Toothpaste', 'Colgate', 'personal-care', '31000', '34720', '22000', '6'],
  ] as const;
  const productIds: Types.ObjectId[] = [];
  for (const [name, brand, categorySlug, price, mrp, cost, skuSuffix] of productSeeds) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const result = await db.collection('products').findOneAndUpdate(
      { slug },
      { $set: {
        name, slug, sku: `RS-${skuSuffix.padStart(4, '0')}`, brandId: brandIds.get(brand), categoryId: categoryIds.get(categorySlug),
        unit: 'pack', pricePaisa: Number(price), mrpPaisa: Number(mrp), costPricePaisa: Number(cost), taxPercent: 0,
        variants: [{ id: 'single', label: '1 pack', multiplier: 1, pricePaisa: Number(price) }, { id: 'carton', label: 'Carton', multiplier: 12, pricePaisa: Math.round(Number(price) * 11.4) }],
        bulkTiers: [{ minimum: 6, pricePerUnitPaisa: Number(price) - 800 }, { minimum: 12, pricePerUnitPaisa: Number(price) - 1400 }],
        status: 'ACTIVE', images: [], updatedAt: now,
      }, $setOnInsert: { createdAt: now } },
      { upsert: true, returnDocument: 'after' },
    );
    if (result) productIds.push(result._id as Types.ObjectId);
  }

  const warehouses = [
    ['Central Warehouse Karachi', 'Karachi', 'Clifton'],
    ['North Warehouse Lahore', 'Lahore', 'Industrial Estate'],
    ['Islamabad Distribution Hub', 'Islamabad', 'I-9'],
  ] as const;
  const warehouseIds: Types.ObjectId[] = [];
  for (const [name, city, address] of warehouses) {
    const result = await db.collection('warehouses').findOneAndUpdate(
      { name }, { $set: { name, city, address, status: 'ACTIVE', updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true, returnDocument: 'after' },
    );
    if (result) warehouseIds.push(result._id as Types.ObjectId);
  }
  for (const [index, productId] of productIds.entries()) {
    await db.collection('inventories').updateOne(
      { warehouseId: warehouseIds[index % warehouseIds.length], productId, variantId: 'single' },
      { $set: { warehouseId: warehouseIds[index % warehouseIds.length], productId, variantId: 'single', onHand: 40 + index * 12, reserved: 0, lowStockThreshold: 10, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true },
    );
  }

  const customerSeeds = [
    ['+923001111111', 'Al-Falah Traders', 'B2B', 'Karachi'],
    ['+923002222222', 'Ayesha Bakery', 'B2B', 'Lahore'],
    ['+923003333333', 'Nadia Households', 'B2C', 'Karachi'],
  ] as const;
  for (const [phone, name, customerType, city] of customerSeeds) {
    const result = await db.collection('users').findOneAndUpdate(
      { phone }, { $set: { phone, name, businessName: name, customerType, status: 'VERIFIED', walletBalancePaisa: 500000, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true, returnDocument: 'after' },
    );
    if (result) await db.collection('addresses').updateOne({ userId: result._id, isDefault: true }, { $set: { userId: result._id, label: 'Main shop', line: 'Shop 18, Barkat Market', city, isDefault: true, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  }

  const riderSeeds = [
    ['Usman Ali', '+923101111111', 'KHI-1', 'Karachi'],
    ['Bilal Hassan', '+923102222222', 'LHR-3', 'Lahore'],
    ['Saad Ahmed', '+923103333333', 'ISB-2', 'Islamabad'],
  ] as const;
  for (const [name, phone, zoneId, city] of riderSeeds) {
    await db.collection('riders').updateOne({ phone }, { $set: { name, phone, zoneId, city, status: 'ACTIVE', updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  }

  const settingsValue = {
    name: 'Rasad',
    currency: 'PKR',
    timezone: 'Asia/Karachi',
    minimumOrderPaisa: 500000,
    deliveryChargePaisa: 35000,
    freeDeliveryFromPaisa: 500000,
  };
  await db.collection('settings').updateOne(
    { key: 'business' },
    { $set: { key: 'business', value: settingsValue, updatedAt: now } },
    { upsert: true },
  );

  console.log(`Seeded Rasad demo data and super admin: ${email}`);
  await mongoose.disconnect();
}

void seed().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
