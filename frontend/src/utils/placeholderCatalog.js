import {
  getStartingPrice,
  getVariantStock,
  isVariantAvailable,
} from './productPricing.js';

/**
 * ============================================================================
 * ILLUSTRATIVE DEVELOPMENT PLACEHOLDER CATALOG — NOT FINAL SHOP DATA
 * ============================================================================
 * Pending Owner Confirmation per PROJECT_REQUIREMENTS.md (Items #1, #2, #3, #4, #17):
 * - #1 Confirmed Product & Category List
 * - #2 Confirmed Unit Prices
 * - #3 Confirmed Weight Variants
 * - #4 Authentic Shop & Product Photography
 * - #17 Confirmed Shelf-Life, Ingredient & Allergen Specifications
 *
 * Notice: No fabricated item counts, final retail prices, or fake external image
 * URLs are included. Sample INR values and sample dietary/shelf-life metadata are
 * purely illustrative for UI preview until confirmed by the shop owner.
 * Replace seamlessly with live MongoDB/Cloudinary API responses in Phase 16/18.
 */

export const PLACEHOLDER_CATEGORIES = [
  {
    name: 'Kaju Sweets',
    slug: 'kaju-sweets',
    description:
      'Delicate cashew-based classics including kaju katli and festive nut rolls.',
    image: null,
    displayOrder: 1,
    isActive: true,
  },
  {
    name: 'Ladoo',
    slug: 'ladoo',
    description:
      'Traditional motichoor, besan, and celebratory ladoo varieties crafted for auspicious occasions.',
    image: null,
    displayOrder: 2,
    isActive: true,
  },
  {
    name: 'Bengali Sweets',
    slug: 'bengali-sweets',
    description:
      'Soft chhena delicacies steeped in light sugar syrup and traditional cream.',
    image: null,
    displayOrder: 3,
    isActive: true,
  },
  {
    name: 'Milk Sweets',
    slug: 'milk-sweets',
    description:
      'Rich khoya and slow-simmered milk sweets such as peda, kalakand, and barfi.',
    image: null,
    displayOrder: 4,
    isActive: true,
  },
  {
    name: 'Namkeen',
    slug: 'namkeen',
    description:
      'Crisp savoury snacks, bhujia, and tea-time mixtures packed fresh daily.',
    image: null,
    displayOrder: 5,
    isActive: true,
  },
  {
    name: 'Dry Fruits',
    slug: 'dry-fruits',
    description:
      'Selected dry fruit confections and roasted assortments ideal for gifting.',
    image: null,
    displayOrder: 6,
    isActive: true,
  },
  {
    name: 'Gift Boxes',
    slug: 'gift-boxes',
    description:
      'Curated festive and celebration mithai boxes prepared for family and corporate sharing.',
    image: null,
    displayOrder: 7,
    isActive: true,
  },
  {
    name: 'Special Collections',
    slug: 'special-collections',
    description:
      'Seasonal specialties and festival highlights crafted for weddings, pujas, and celebrations.',
    image: null,
    displayOrder: 8,
    isActive: true,
  },
];

function buildWeightVariants(skuPrefix, tiers, { defaultStock = 20, isAvailable = true } = {}) {
  return tiers.map(({ weightLabel, weightInGrams, price, originalPrice, stock, available }) => {
    const slugKey = weightLabel.toLowerCase().replace(/[^a-z0-9]+/g, '');
    const resolvedAvailable = available !== undefined ? available : isAvailable;
    const resolvedStock = resolvedAvailable ? (stock ?? defaultStock) : 0;

    return {
      _id: `${skuPrefix.toLowerCase()}-${slugKey}`,
      weightLabel,
      label: weightLabel,
      weightInGrams,
      price,
      ...(originalPrice !== undefined ? { originalPrice } : {}),
      stock: resolvedStock,
      stockCount: resolvedStock,
      isAvailable: resolvedAvailable,
      sku: `${skuPrefix}-${slugKey.toUpperCase()}`,
    };
  });
}

function createStandardSweetVariants(skuPrefix, price250g, price500g, price1kg, options) {
  return buildWeightVariants(
    skuPrefix,
    [
      { weightLabel: '250g', weightInGrams: 250, price: price250g },
      { weightLabel: '500g', weightInGrams: 500, price: price500g },
      { weightLabel: '1kg', weightInGrams: 1000, price: price1kg },
    ],
    options
  );
}

// Complete illustrative catalogue spanning all 8 categories (15 sample items pending owner confirmation)
export const PLACEHOLDER_PRODUCTS = [
  {
    _id: 'placeholder-kaju-katli',
    name: 'Kaju Katli',
    slug: 'kaju-katli',
    categorySlug: 'kaju-sweets',
    categoryName: 'Kaju Sweets',
    shortDescription:
      'Smooth diamond-cut cashew fudge prepared in small batches for festive occasions and gifting.',
    images: [],
    weightVariants: createStandardSweetVariants('RSS-KK', 260, 500, 980),
    isAvailable: true,
    isFeatured: true,
    isPlaceholder: true,
    dietary: { isPureVeg: true },
    ingredients: ['Cashews', 'Sugar', 'Cardamom', 'Water'],
    allergens: ['Tree Nuts (Cashews)'],
    freshness: {
      shelfLife: 'Est. 7–10 days (confirm with store)',
      preparationInfo: 'Freshly prepared batch • 100% Pure Vegetarian',
    },
    storageInstructions:
      'Store in a cool, dry place in an airtight container away from direct moisture.',
  },
  {
    _id: 'placeholder-motichoor-ladoo',
    name: 'Motichoor Ladoo',
    slug: 'motichoor-ladoo',
    categorySlug: 'ladoo',
    categoryName: 'Ladoo',
    shortDescription:
      'Soft golden boondi pearls shaped into aromatic celebration ladoos for pujas and joyous gatherings.',
    images: [],
    weightVariants: createStandardSweetVariants('RSS-ML', 120, 230, 440),
    isAvailable: true,
    isFeatured: true,
    isPlaceholder: true,
    dietary: { isPureVeg: true },
    ingredients: ['Gram Flour (Besan)', 'Sugar Syrup', 'Ghee', 'Melon Seeds', 'Cardamom'],
    allergens: ['Milk / Dairy (Ghee)', 'Nuts / Seeds'],
    freshness: {
      shelfLife: 'Est. 3–4 days (confirm with store)',
      preparationInfo: 'Freshly prepared batch • 100% Pure Vegetarian',
    },
    storageInstructions:
      'Keep in an airtight box in a cool place; refrigerate for extended freshness and serve at room temperature.',
  },
  {
    _id: 'placeholder-gulab-jamun',
    name: 'Gulab Jamun',
    slug: 'gulab-jamun',
    categorySlug: 'bengali-sweets',
    categoryName: 'Bengali Sweets',
    shortDescription:
      'Golden khoya dumplings gently simmered in fragrant cardamom-rose sugar syrup.',
    images: [],
    weightVariants: createStandardSweetVariants('RSS-GJ', 110, 210, 400),
    isAvailable: true,
    isFeatured: true,
    isPlaceholder: true,
    dietary: { isPureVeg: true },
    ingredients: ['Khoya (Milk Solids)', 'Refined Wheat Flour', 'Sugar', 'Cardamom', 'Rose Water'],
    allergens: ['Milk / Dairy', 'Wheat / Gluten'],
    freshness: {
      shelfLife: 'Est. 3–5 days refrigerated (confirm with store)',
      preparationInfo: 'Freshly prepared batch • 100% Pure Vegetarian',
    },
    storageInstructions:
      'Refrigerate in sealed syrup container and warm gently before serving.',
  },
  {
    _id: 'placeholder-rasgulla',
    name: 'Rasgulla',
    slug: 'rasgulla',
    categorySlug: 'bengali-sweets',
    categoryName: 'Bengali Sweets',
    shortDescription:
      'Light, spongy chhena spheres poached in clear sugar syrup for a refreshing traditional treat.',
    images: [],
    weightVariants: createStandardSweetVariants('RSS-RG', 100, 190, 360),
    isAvailable: true,
    isFeatured: true,
    isPlaceholder: true,
    dietary: { isPureVeg: true },
    ingredients: ['Fresh Chhena (Milk Curd)', 'Sugar', 'Water', 'Green Cardamom'],
    allergens: ['Milk / Dairy'],
    freshness: {
      shelfLife: 'Est. 2–3 days refrigerated (confirm with store)',
      preparationInfo: 'Freshly prepared batch • 100% Pure Vegetarian',
    },
    storageInstructions:
      'Keep chilled in the refrigerator immersed in its syrup and consume promptly.',
  },
  {
    _id: 'placeholder-milk-peda',
    name: 'Milk Peda',
    slug: 'milk-peda',
    categorySlug: 'milk-sweets',
    categoryName: 'Milk Sweets',
    shortDescription:
      'Classic slow-simmered milk peda flavoured subtly with green cardamom for prasadam and daily treats.',
    images: [],
    weightVariants: createStandardSweetVariants('RSS-MP', 130, 250, 480),
    isAvailable: true,
    isFeatured: true,
    isPlaceholder: true,
    dietary: { isPureVeg: true },
    ingredients: ['Milk Solids (Khoya)', 'Sugar', 'Green Cardamom', 'Pistachio Garnish'],
    allergens: ['Milk / Dairy', 'Tree Nuts (Pistachio)'],
    freshness: {
      shelfLife: 'Est. 4–6 days refrigerated (confirm with store)',
      preparationInfo: 'Freshly prepared batch • 100% Pure Vegetarian',
    },
    storageInstructions:
      'Store refrigerated in an airtight container; bring to room temperature before enjoying.',
  },
  {
    _id: 'placeholder-besan-ladoo',
    name: 'Besan Ladoo',
    slug: 'besan-ladoo',
    categorySlug: 'ladoo',
    categoryName: 'Ladoo',
    shortDescription:
      'Slow-roasted gram flour ladoos with a rich nutty aroma ideal for home celebrations and gifting.',
    images: [],
    weightVariants: createStandardSweetVariants('RSS-BL', 120, 230, 440),
    isAvailable: true,
    isFeatured: true,
    isPlaceholder: true,
    dietary: { isPureVeg: true },
    ingredients: ['Gram Flour (Besan)', 'Desi Ghee', 'Powdered Sugar', 'Cardamom', 'Almonds'],
    allergens: ['Milk / Dairy (Ghee)', 'Tree Nuts (Almonds)'],
    freshness: {
      shelfLife: 'Est. 10–14 days (confirm with store)',
      preparationInfo: 'Freshly prepared batch • 100% Pure Vegetarian',
    },
    storageInstructions:
      'Store in a cool, dry place inside a tightly sealed container.',
  },
  {
    _id: 'placeholder-kaju-pista-roll',
    name: 'Kaju Pista Roll',
    slug: 'kaju-pista-roll',
    categorySlug: 'kaju-sweets',
    categoryName: 'Kaju Sweets',
    shortDescription:
      'Silky cashew rolls centred with roasted green pistachio filling, ideal for wedding platters.',
    images: [],
    weightVariants: buildWeightVariants('RSS-KPR', [
      { weightLabel: '250g', weightInGrams: 250, price: 310, stock: 20, available: true },
      { weightLabel: '500g', weightInGrams: 500, price: 600, stock: 12, available: true },
      { weightLabel: '1kg', weightInGrams: 1000, price: 1160, stock: 0, available: false },
    ]),
    isAvailable: true,
    isFeatured: false,
    isPlaceholder: true,
    dietary: { isPureVeg: true },
    ingredients: ['Cashews', 'Pistachios', 'Sugar', 'Cardamom'],
    allergens: ['Tree Nuts (Cashews, Pistachios)'],
    freshness: {
      shelfLife: 'Est. 7–10 days (confirm with store)',
      preparationInfo: 'Freshly prepared batch • 100% Pure Vegetarian',
    },
    storageInstructions:
      'Keep in an airtight container away from humidity and direct sunlight.',
  },
  {
    _id: 'placeholder-kalakand',
    name: 'Malai Kalakand',
    slug: 'malai-kalakand',
    categorySlug: 'milk-sweets',
    categoryName: 'Milk Sweets',
    shortDescription:
      'Soft, granular milk cake lightly sweetened and garnished for traditional household celebrations.',
    images: [],
    weightVariants: createStandardSweetVariants('RSS-MK', 150, 290, 560),
    isAvailable: true,
    isFeatured: false,
    isPlaceholder: true,
    dietary: { isPureVeg: true },
    ingredients: ['Fresh Milk', 'Paneer / Milk Solids', 'Sugar', 'Cardamom', 'Nuts'],
    allergens: ['Milk / Dairy', 'Tree Nuts'],
    freshness: {
      shelfLife: 'Est. 2–3 days refrigerated (confirm with store)',
      preparationInfo: 'Freshly prepared batch • 100% Pure Vegetarian',
    },
    storageInstructions:
      'Refrigerate immediately upon delivery and consume chilled or lightly tempered.',
  },
  {
    _id: 'placeholder-kesariya-rasmalai',
    name: 'Kesariya Rasmalai',
    slug: 'kesariya-rasmalai',
    categorySlug: 'special-collections',
    categoryName: 'Special Collections',
    shortDescription:
      'Delicate chhena patties soaked in saffron-cardamom rabri, reserved for special family occasions.',
    images: [],
    weightVariants: createStandardSweetVariants('RSS-KRM', 180, 350, 680),
    isAvailable: true,
    isFeatured: false,
    isPlaceholder: true,
    dietary: { isPureVeg: true },
    ingredients: ['Fresh Chhena', 'Full Cream Milk', 'Sugar', 'Saffron (Kesar)', 'Pistachios'],
    allergens: ['Milk / Dairy', 'Tree Nuts (Pistachios)'],
    freshness: {
      shelfLife: 'Est. 1–2 days refrigerated (confirm with store)',
      preparationInfo: 'Freshly prepared batch • 100% Pure Vegetarian',
    },
    storageInstructions:
      'Always store chilled in the refrigerator and serve cold.',
  },
  {
    _id: 'placeholder-bikaneri-bhujia',
    name: 'Spiced Bhujia Namkeen',
    slug: 'spiced-bhujia-namkeen',
    categorySlug: 'namkeen',
    categoryName: 'Namkeen',
    shortDescription:
      'Crisp savoury chickpea strands seasoned with mild traditional spices for evening tea.',
    images: [],
    weightVariants: createStandardSweetVariants('RSS-BN', 85, 160, 310),
    isAvailable: true,
    isFeatured: false,
    isPlaceholder: true,
    dietary: { isPureVeg: true },
    ingredients: ['Moth & Gram Flour', 'Edible Vegetable Oil', 'Salt', 'Traditional Spices'],
    allergens: ['May contain traces of Nuts / Gluten'],
    freshness: {
      shelfLife: 'Est. 15–20 days (confirm with store)',
      preparationInfo: 'Freshly packed batch • 100% Pure Vegetarian',
    },
    storageInstructions:
      'Reseal tightly in a dry airtight jar after opening to keep crisp.',
  },
  {
    _id: 'placeholder-kaju-mixture-namkeen',
    name: 'Kaju Dalmoth Mixture',
    slug: 'kaju-dalmoth-mixture',
    categorySlug: 'namkeen',
    categoryName: 'Namkeen',
    shortDescription:
      'Crunchy spiced lentil mixture tossed with roasted cashews and light aromatic seasoning.',
    images: [],
    weightVariants: createStandardSweetVariants('RSS-KDM', 110, 210, 400),
    isAvailable: true,
    isFeatured: false,
    isPlaceholder: true,
    dietary: { isPureVeg: true },
    ingredients: ['Whole Masoor Lentils', 'Cashews', 'Boondi', 'Edible Oil', 'Spices'],
    allergens: ['Tree Nuts (Cashews)'],
    freshness: {
      shelfLife: 'Est. 15–20 days (confirm with store)',
      preparationInfo: 'Freshly packed batch • 100% Pure Vegetarian',
    },
    storageInstructions:
      'Store in an airtight container at room temperature away from humidity.',
  },
  {
    _id: 'placeholder-anjeer-dry-fruit-barfi',
    name: 'Dry Fruit Anjeer Barfi',
    slug: 'dry-fruit-anjeer-barfi',
    categorySlug: 'dry-fruits',
    categoryName: 'Dry Fruits',
    shortDescription:
      'Fig-based mithai packed with chopped almonds, cashews, and pistachios for festive gifting.',
    images: [],
    weightVariants: createStandardSweetVariants('RSS-DAB', 320, 620, 1200),
    isAvailable: true,
    isFeatured: false,
    isPlaceholder: true,
    dietary: { isPureVeg: true },
    ingredients: ['Dried Figs (Anjeer)', 'Almonds', 'Cashews', 'Pistachios', 'Ghee'],
    allergens: ['Tree Nuts (Almonds, Cashews, Pistachios)', 'Milk / Dairy (Ghee)'],
    freshness: {
      shelfLife: 'Est. 10–14 days (confirm with store)',
      preparationInfo: 'Freshly prepared batch • 100% Pure Vegetarian',
    },
    storageInstructions:
      'Store in an airtight box in a cool place or refrigerate during warm weather.',
  },
  {
    _id: 'placeholder-roasted-dry-fruit-assortment',
    name: 'Roasted Dry Fruit Assortment',
    slug: 'roasted-dry-fruit-assortment',
    categorySlug: 'dry-fruits',
    categoryName: 'Dry Fruits',
    shortDescription:
      'Seasonally curated roasted almonds and cashews packed in gift-ready tins.',
    images: [],
    weightVariants: createStandardSweetVariants('RSS-RDF', 340, 660, 1280, {
      defaultStock: 0,
      isAvailable: false,
    }),
    isAvailable: false,
    isFeatured: false,
    isPlaceholder: true,
    dietary: { isPureVeg: true },
    ingredients: ['Roasted Almonds', 'Roasted Cashews', 'Rock Salt / Mild Seasoning'],
    allergens: ['Tree Nuts (Almonds, Cashews)'],
    freshness: {
      shelfLife: 'Est. 20–30 days sealed (confirm with store)',
      preparationInfo: 'Freshly packed • 100% Pure Vegetarian',
    },
    storageInstructions:
      'Keep tightly sealed in a cool, dry pantry away from moisture.',
  },
  {
    _id: 'placeholder-classic-assorted-gift-box',
    name: 'Classic Assorted Gift Box',
    slug: 'classic-assorted-gift-box',
    categorySlug: 'gift-boxes',
    categoryName: 'Gift Boxes',
    shortDescription:
      'Balanced festive single-pack box pairing traditional milk sweets and ladoos for household sharing.',
    images: [],
    weightVariants: buildWeightVariants('RSS-CGB', [
      { weightLabel: 'Assorted Box (500g)', weightInGrams: 500, price: 450, stock: 15 },
    ]),
    isAvailable: true,
    isFeatured: false,
    isPlaceholder: true,
    dietary: { isPureVeg: true },
    ingredients: ['Assorted Milk Sweets & Ladoo (box mix varies by season)'],
    freshness: {
      shelfLife: 'Confirm assorted mix shelf life with store',
      preparationInfo: 'Freshly packed festive box • 100% Pure Vegetarian',
    },
    storageInstructions:
      'Check individual sweet varieties inside and store cool/refrigerated as advised.',
  },
  {
    _id: 'placeholder-festive-shagun-thali-box',
    name: 'Festive Shagun Gift Box',
    slug: 'festive-shagun-gift-box',
    categorySlug: 'special-collections',
    categoryName: 'Special Collections',
    shortDescription:
      'Celebratory assortment featuring kaju sweets and dry-fruit mithai crafted for weddings and pujas.',
    images: [],
    weightVariants: buildWeightVariants('RSS-FSB', [
      { weightLabel: '500g', weightInGrams: 500, price: 680, originalPrice: 740 },
      { weightLabel: '1kg', weightInGrams: 1000, price: 1320, originalPrice: 1420 },
    ]),
    isAvailable: true,
    isFeatured: false,
    isPlaceholder: true,
    dietary: { isPureVeg: true },
    ingredients: ['Assorted Kaju Katli', 'Dry Fruit Barfi', 'Selected Festive Mithai'],
    allergens: ['Tree Nuts', 'Milk / Dairy'],
    freshness: {
      shelfLife: 'Est. 7–10 days (confirm with store)',
      preparationInfo: 'Packed fresh for celebrations • 100% Pure Vegetarian',
    },
    storageInstructions:
      'Store in a cool, dry place in its closed festive box until presentation.',
  },
];

// Preserved export for BestSellersSection on Homepage (6 proposal favourites)
export const PLACEHOLDER_BEST_SELLERS = PLACEHOLDER_PRODUCTS.filter(
  (product) => product.isFeatured
);

export const CATALOG_SORT_OPTIONS = [
  { value: 'featured', label: 'Sort: Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
];

export function matchesProductCategory(product, targetSlug) {
  if (!targetSlug || targetSlug === 'all') {
    return true;
  }

  const normalizedTarget = String(targetSlug).trim().toLowerCase();
  const candidateSlug =
    product?.categorySlug ||
    (typeof product?.category === 'string'
      ? product.category
      : product?.category?.slug) ||
    '';

  return String(candidateSlug).trim().toLowerCase() === normalizedTarget;
}

export function isProductInStock(product) {
  const masterAvailable = product?.isAvailable !== false;
  const variants = Array.isArray(product?.weightVariants)
    ? product.weightVariants
    : [];

  return variants.some(
    (variant) =>
      isVariantAvailable(variant, masterAvailable) &&
      getVariantStock(variant) > 0
  );
}

export const getProductStartingPrice = getStartingPrice;

export function sortCatalogProducts(items, sortBy = 'featured') {
  const sorted = [...items];

  if (sortBy === 'price-asc') {
    sorted.sort(
      (a, b) => getProductStartingPrice(a) - getProductStartingPrice(b)
    );
  } else if (sortBy === 'price-desc') {
    sorted.sort(
      (a, b) => getProductStartingPrice(b) - getProductStartingPrice(a)
    );
  } else if (sortBy === 'name-asc') {
    sorted.sort((a, b) =>
      String(a?.name || '').localeCompare(String(b?.name || ''))
    );
  } else {
    sorted.sort(
      (a, b) => Number(Boolean(b?.isFeatured)) - Number(Boolean(a?.isFeatured))
    );
  }

  return sorted;
}

export default PLACEHOLDER_CATEGORIES;
