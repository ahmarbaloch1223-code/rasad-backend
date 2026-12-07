import 'dotenv/config';
import mongoose, { Types } from 'mongoose';

interface CatalogProductSeed {
  name: string;
  slug: string;
  brand: string;
  categorySlug: string;
  unit: string;
  pricePaisa: number;
  imageUrl: string;
}

const productSeeds: CatalogProductSeed[] = [
  {
    name: 'Granulated Sugar',
    slug: 'granulated-sugar',
    brand: 'Khaas',
    categorySlug: 'rice-grains',
    unit: '1 kg',
    pricePaisa: 18000,
    imageUrl:
      'https://images.unsplash.com/photo-1673791031093-eb8eefa60083?auto=format&fit=crop&w=720&h=720&q=82',
  },
  {
    name: 'Fresh Potatoes',
    slug: 'fresh-potatoes',
    brand: 'Punjab Gold',
    categorySlug: 'rice-grains',
    unit: '1 kg',
    pricePaisa: 10000,
    imageUrl:
      'https://images.unsplash.com/photo-1590165482129-1b8b27698780?auto=format&fit=crop&w=720&h=720&q=82',
  },
  {
    name: 'Red Lentils',
    slug: 'red-lentils',
    brand: 'Punjab Gold',
    categorySlug: 'rice-grains',
    unit: '1 kg',
    pricePaisa: 32000,
    imageUrl:
      'https://images.unsplash.com/photo-1730591857303-0fa44be3f677?auto=format&fit=crop&w=720&h=720&q=82',
  },
  {
    name: 'Chickpeas',
    slug: 'chickpeas',
    brand: 'Punjab Gold',
    categorySlug: 'rice-grains',
    unit: '1 kg',
    pricePaisa: 28000,
    imageUrl:
      'https://images.unsplash.com/photo-1644432757699-bb5a01e8fb0e?auto=format&fit=crop&w=720&h=720&q=82',
  },
  {
    name: 'Canola Cooking Oil',
    slug: 'canola-oil',
    brand: 'Mehran',
    categorySlug: 'cooking-oil',
    unit: '1 litre',
    pricePaisa: 185000,
    imageUrl:
      'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=720&h=720&q=82',
  },
  {
    name: 'Desi Ghee',
    slug: 'desi-ghee',
    brand: 'Khaas',
    categorySlug: 'cooking-oil',
    unit: '1 kg',
    pricePaisa: 450000,
    imageUrl:
      'https://images.unsplash.com/photo-1573812461383-e5f8b759d12e?auto=format&fit=crop&w=720&h=720&q=82',
  },
  {
    name: 'Green Tea',
    slug: 'green-tea',
    brand: 'Tapal',
    categorySlug: 'tea-coffee',
    unit: 'pack',
    pricePaisa: 80000,
    imageUrl:
      'https://images.unsplash.com/photo-1546852199-2d8e8c4aaada?auto=format&fit=crop&w=720&h=720&q=82',
  },
  {
    name: 'Instant Coffee',
    slug: 'instant-coffee',
    brand: 'Nestle',
    categorySlug: 'tea-coffee',
    unit: 'jar',
    pricePaisa: 145000,
    imageUrl:
      'https://images.unsplash.com/photo-1706076876153-9ebbe8f20738?auto=format&fit=crop&w=720&h=720&q=82',
  },
  {
    name: 'Instant Noodles',
    slug: 'instant-noodles',
    brand: 'Shan',
    categorySlug: 'snacks',
    unit: 'pack',
    pricePaisa: 12000,
    imageUrl:
      'https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=720&h=720&q=82',
  },
  {
    name: 'Butter Biscuits',
    slug: 'butter-biscuits',
    brand: 'Peek Freans',
    categorySlug: 'snacks',
    unit: 'pack',
    pricePaisa: 16000,
    imageUrl:
      'https://images.unsplash.com/photo-1551584277-a31a25e08fc8?auto=format&fit=crop&w=720&h=720&q=82',
  },
  {
    name: 'Chocolate Cookies',
    slug: 'chocolate-cookies',
    brand: 'Snackers',
    categorySlug: 'snacks',
    unit: 'pack',
    pricePaisa: 22000,
    imageUrl:
      'https://images.unsplash.com/photo-1557310717-d6bea9f36682?auto=format&fit=crop&w=720&h=720&q=82',
  },
  {
    name: 'Shampoo',
    slug: 'shampoo',
    brand: 'Sunsilk',
    categorySlug: 'personal-care',
    unit: 'bottle',
    pricePaisa: 185000,
    imageUrl:
      'https://images.unsplash.com/photo-1747858989102-cca0f4dc4a11?auto=format&fit=crop&w=720&h=720&q=82',
  },
  {
    name: 'Hand Wash',
    slug: 'hand-wash',
    brand: 'Dettol',
    categorySlug: 'personal-care',
    unit: 'bottle',
    pricePaisa: 80000,
    imageUrl:
      'https://images.unsplash.com/photo-1616622236995-cb00e537365e?auto=format&fit=crop&w=720&h=720&q=82',
  },
  {
    name: 'Bath Soap',
    slug: 'bath-soap',
    brand: 'Lifebuoy',
    categorySlug: 'personal-care',
    unit: 'bar',
    pricePaisa: 35000,
    imageUrl:
      'https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?auto=format&fit=crop&w=720&h=720&q=82',
  },
  {
    name: 'Dishwashing Liquid',
    slug: 'dishwashing-liquid',
    brand: 'Vim',
    categorySlug: 'home-care',
    unit: 'bottle',
    pricePaisa: 65000,
    imageUrl:
      'https://images.unsplash.com/photo-1590610994353-7b0e7546e681?auto=format&fit=crop&w=720&h=720&q=82',
  },
];

async function seedCatalog(): Promise<void> {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required before running the catalog seed');
  }

  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  });
  const db = mongoose.connection.db;
  if (!db) throw new Error('MongoDB database unavailable');

  const categoryRecords = await db
    .collection('categories')
    .find({ status: 'ACTIVE' }, { projection: { _id: 1, slug: 1 } })
    .toArray();
  const categoryIds = new Map(
    categoryRecords.map((category) => [
      category.slug as string,
      category._id as Types.ObjectId,
    ]),
  );
  const missingCategories = [
    ...new Set(productSeeds.map((product) => product.categorySlug)),
  ].filter((slug) => !categoryIds.has(slug));
  if (missingCategories.length) {
    throw new Error(
      `Active catalog categories are missing: ${missingCategories.join(', ')}`,
    );
  }

  const warehouse = await db
    .collection('warehouses')
    .findOne({ status: 'ACTIVE' });
  if (!warehouse)
    throw new Error(
      'An active warehouse is required to stock catalog products',
    );

  const now = new Date();
  const brandIds = new Map<string, Types.ObjectId>();
  const brandNames = [...new Set(productSeeds.map((product) => product.brand))];
  for (const name of brandNames) {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const brand = await db.collection('brands').findOneAndUpdate(
      { slug },
      {
        $set: { name, slug, status: 'ACTIVE', updatedAt: now },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true, returnDocument: 'after' },
    );
    if (!brand) throw new Error(`Could not create or load brand: ${name}`);
    brandIds.set(name, brand._id as Types.ObjectId);
  }

  for (const [index, product] of productSeeds.entries()) {
    const { brand, categorySlug, ...fields } = product;
    const pricePaisa = product.pricePaisa;
    const productData = {
      ...fields,
      sku: `RS-CAT-${String(index + 1).padStart(3, '0')}`,
      brandId: brandIds.get(brand),
      categoryId: categoryIds.get(categorySlug),
      mrpPaisa: Math.round(pricePaisa * 1.12),
      costPricePaisa: Math.round(pricePaisa * 0.78),
      taxPercent: 0,
      variants: [
        { id: 'single', label: product.unit, multiplier: 1, pricePaisa },
        {
          id: 'carton',
          label: 'Carton · 12 units',
          multiplier: 12,
          pricePaisa: Math.round(pricePaisa * 11.4),
        },
      ],
      bulkTiers: [
        { minimum: 6, pricePerUnitPaisa: Math.round(pricePaisa * 0.97) },
        { minimum: 12, pricePerUnitPaisa: Math.round(pricePaisa * 0.94) },
      ],
      images: [product.imageUrl],
      status: 'ACTIVE',
      createdAt: now,
      updatedAt: now,
    };
    const savedProduct = await db
      .collection('products')
      .findOneAndUpdate(
        { slug: product.slug },
        { $setOnInsert: productData },
        { upsert: true, returnDocument: 'after' },
      );
    if (!savedProduct)
      throw new Error(`Could not create or load product: ${product.name}`);

    await db.collection('products').updateOne(
      { _id: savedProduct._id },
      {
        $set: {
          'variants.0.label': product.unit,
          'variants.1.label': 'Carton · 12 units',
        },
      },
    );

    await db.collection('inventories').updateOne(
      {
        warehouseId: warehouse._id,
        productId: savedProduct._id,
        variantId: 'single',
      },
      {
        $setOnInsert: {
          warehouseId: warehouse._id,
          productId: savedProduct._id,
          variantId: 'single',
          onHand: 100,
          reserved: 0,
          lowStockThreshold: 10,
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true },
    );
  }

  console.log(
    `Catalog seed complete: ${productSeeds.length} additional products are available.`,
  );
}

void seedCatalog()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
