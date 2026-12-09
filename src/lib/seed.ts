import { connectToDatabase } from "@/lib/db";
import Product from "@/models/product";
import User, { MongooseUserModel } from "@/models/user";
import { hashPassword } from "@/lib/auth/password";

const SEED_PRODUCTS = [
  {
    name: "iPhone 16 Pro Max",
    slug: "iphone-16-pro-max",
    description:
      "6.9-inch Super Retina XDR display, A18 Pro chip, titanium frame, and pro-grade 48MP triple camera system.",
    price: 1199,
    category: "smartphones",
    subcategory: "flagship",
    brand: "Apple",
    images: [
      "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/1.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/2.webp",
    ],
    variants: [
      { name: "Storage", options: ["256GB Natural", "512GB Black", "1TB Desert"] },
    ],
    stock: 18,
    rating: 4.8,
    numReviews: 0,
    isFeatured: true,
    isActive: true,
  },
  {
    name: "Samsung Galaxy S25 Ultra",
    slug: "samsung-galaxy-s25-ultra",
    description:
      "Built-in S Pen, 200MP quad camera array, Snapdragon flagship silicon, and all-day 5000mAh battery.",
    price: 1099,
    category: "smartphones",
    subcategory: "flagship",
    brand: "Samsung",
    images: [
      "https://cdn.dummyjson.com/product-images/smartphones/samsung-galaxy-s10/1.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/samsung-galaxy-s10/2.webp",
    ],
    variants: [{ name: "Color", options: ["Titanium Gray", "Phantom Black"] }],
    stock: 14,
    rating: 4.7,
    numReviews: 0,
    isFeatured: true,
    isActive: true,
  },
  {
    name: "MacBook Pro 14 M4",
    slug: "macbook-pro-14-m4",
    description:
      "Liquid Retina XDR display, 16GB unified memory, 512GB SSD, and up to 22 hours of battery life for demanding workflows.",
    price: 1599,
    category: "laptops",
    subcategory: "ultrabooks",
    brand: "Apple",
    images: [
      "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/1.webp",
      "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/2.webp",
    ],
    variants: [{ name: "Config", options: ["16GB / 512GB", "24GB / 1TB"] }],
    stock: 4,
    rating: 4.9,
    numReviews: 0,
    isFeatured: true,
    isActive: true,
  },
  {
    name: "ASUS Zenbook Duo OLED",
    slug: "asus-zenbook-duo-oled",
    description:
      "Dual 14-inch 3K OLED touchscreens with detachable Bluetooth keyboard and Intel Core Ultra performance.",
    price: 1349,
    category: "laptops",
    subcategory: "creator",
    brand: "ASUS",
    images: [
      "https://cdn.dummyjson.com/product-images/laptops/asus-zenbook-pro-dual-oled/1.webp",
      "https://cdn.dummyjson.com/product-images/laptops/asus-zenbook-pro-dual-oled/2.webp",
    ],
    variants: [{ name: "Memory", options: ["16GB RAM", "32GB RAM"] }],
    stock: 9,
    rating: 4.6,
    numReviews: 0,
    isFeatured: false,
    isActive: true,
  },
  {
    name: "Studio Wireless ANC Headphones",
    slug: "studio-wireless-anc-headphones",
    description:
      "Active noise cancelling over-ear headphones with spatial audio, 40-hour battery, and plush memory foam earcups.",
    price: 249,
    category: "electronics",
    subcategory: "audio",
    brand: "Sony",
    images: [
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods-max-silver/1.webp",
    ],
    variants: [{ name: "Finish", options: ["Silver", "Midnight", "Sand"] }],
    stock: 25,
    rating: 4.5,
    numReviews: 0,
    isFeatured: true,
    isActive: true,
  },
  {
    name: "Smart Watch Series X",
    slug: "smart-watch-series-x",
    description:
      "AMOLED always-on fitness & health tracker with ECG, GPS, sleep insights, and 50m water resistance.",
    price: 329,
    category: "electronics",
    subcategory: "wearables",
    brand: "Apple",
    images: [
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-watch-series-4-gold/1.webp",
    ],
    variants: [{ name: "Size", options: ["41mm Gold", "45mm Graphite"] }],
    stock: 3,
    rating: 4.6,
    numReviews: 0,
    isFeatured: false,
    isActive: true,
  },
  {
    name: "Chanel Bleu Eau de Parfum",
    slug: "chanel-bleu-eau-de-parfum",
    description:
      "Woody aromatic fragrance blending crisp citrus, warm cedarwood, and New Caledonian sandalwood.",
    price: 128,
    category: "fragrances",
    subcategory: "eau-de-parfum",
    brand: "Chanel",
    images: [
      "https://cdn.dummyjson.com/product-images/fragrances/chanel-coco-noir-eau-de/1.webp",
    ],
    variants: [{ name: "Volume", options: ["50ml", "100ml"] }],
    stock: 22,
    rating: 4.7,
    numReviews: 0,
    isFeatured: true,
    isActive: true,
  },
  {
    name: "Dior Sauvage Elixir",
    slug: "dior-sauvage-elixir",
    description:
      "Concentrated spicy-woody fragrance crafted with grapefruit, lavender essence, and rich licorice notes.",
    price: 145,
    category: "fragrances",
    subcategory: "elixir",
    brand: "Dior",
    images: [
      "https://cdn.dummyjson.com/product-images/fragrances/dior-j'adore/1.webp",
    ],
    variants: [{ name: "Volume", options: ["60ml", "100ml"] }],
    stock: 15,
    rating: 4.8,
    numReviews: 0,
    isFeatured: false,
    isActive: true,
  },
  {
    name: "HydraGlow Vitamin C Serum",
    slug: "hydraglow-vitamin-c-serum",
    description:
      "Dermatologist-tested brightening serum with 15% Vitamin C, hyaluronic acid, and ferulic antioxidants.",
    price: 38,
    category: "skincare",
    subcategory: "serums",
    brand: "Glossier",
    images: [
      "https://cdn.dummyjson.com/product-images/skin-care/attitude-super-leaves-hand-soap/1.webp",
    ],
    variants: [{ name: "Size", options: ["30ml", "50ml"] }],
    stock: 40,
    rating: 4.4,
    numReviews: 0,
    isFeatured: false,
    isActive: true,
  },
  {
    name: "Nordic Lounge Accent Chair",
    slug: "nordic-lounge-accent-chair",
    description:
      "Solid oak frame paired with breathable woven linen upholstery for modern living rooms and reading nooks.",
    price: 289,
    category: "furniture",
    subcategory: "chairs",
    brand: "Annibale Colombo",
    images: [
      "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/1.webp",
    ],
    variants: [{ name: "Fabric", options: ["Oatmeal Linen", "Charcoal Gray"] }],
    stock: 5,
    rating: 4.5,
    numReviews: 0,
    isFeatured: true,
    isActive: true,
  },
  {
    name: "Artisan Solid Wood Dining Table",
    slug: "artisan-solid-wood-dining-table",
    description:
      "Handcrafted walnut-finish 6-seater dining table built with mortise-and-tenon joinery.",
    price: 649,
    category: "furniture",
    subcategory: "tables",
    brand: "Knoll",
    images: [
      "https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/1.webp",
    ],
    variants: [{ name: "Finish", options: ["Walnut", "Natural Oak"] }],
    stock: 0,
    rating: 4.3,
    numReviews: 0,
    isFeatured: false,
    isActive: true,
  },
  {
    name: "Classic Merino Crewneck Sweater",
    slug: "classic-merino-crewneck-sweater",
    description:
      "Ultra-soft 100% extra-fine merino wool knit tailored for breathable everyday layering.",
    price: 79,
    category: "fashion",
    subcategory: "menswear",
    brand: "Ralph Lauren",
    images: [
      "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp",
    ],
    variants: [{ name: "Size", options: ["S", "M", "L", "XL"] }],
    stock: 30,
    rating: 4.6,
    numReviews: 0,
    isFeatured: true,
    isActive: true,
  },
  {
    name: "Organic Arabica Whole Bean Coffee",
    slug: "organic-arabica-whole-bean-coffee",
    description:
      "Single-origin medium roast beans with tasting notes of dark chocolate, caramel, and toasted almond.",
    price: 24,
    category: "groceries",
    subcategory: "beverages",
    brand: "ShopNow Roasters",
    images: [
      "https://cdn.dummyjson.com/product-images/groceries/nescafe-coffee/1.webp",
    ],
    variants: [{ name: "Bag", options: ["340g Whole Bean", "1kg Whole Bean"] }],
    stock: 50,
    rating: 4.7,
    numReviews: 0,
    isFeatured: false,
    isActive: true,
  },
];

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const { isFallback } = await connectToDatabase();
      if (isFallback) {
        const existingFallbackAdmin = await User.findOne({
          email: "admin@shopnow.com",
        });
        if (!existingFallbackAdmin) {
          const passwordHash = await hashPassword("Admin@123");
          await User.create({
            name: "ShopNow Admin",
            email: "admin@shopnow.com",
            passwordHash,
            role: "ADMIN",
          });
        }
        seedPromise = null;
        return;
      }

      const existingProducts = await Product.countDocuments();
      if (existingProducts === 0) {
        await Product.insertMany(SEED_PRODUCTS, { ordered: false }).catch(() => {});
      }

      const existingAdminEmail = await MongooseUserModel.findOne({
        email: "admin@shopnow.com",
      });
      if (!existingAdminEmail) {
        const passwordHash = await hashPassword("Admin@123");
        await MongooseUserModel.create({
          name: "ShopNow Admin",
          email: "admin@shopnow.com",
          passwordHash,
          role: "ADMIN",
        });
      }
    } catch (err) {
      console.error("[Seed] Failed:", err);
      seedPromise = null;
    }
  })();

  return seedPromise;
}
