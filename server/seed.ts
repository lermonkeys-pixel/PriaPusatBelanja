import { db } from "./db";
import { categories, products, users } from "@shared/schema";

async function seed() {
  console.log("Seeding database...");

  // Seed categories
  const categoryData = [
    {
      name: "Pakaian",
      slug: "pakaian",
      description: "Koleksi pakaian pria berkualitas tinggi",
      imageUrl: "https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=400&h=400&fit=crop",
    },
    {
      name: "Aksesoris",
      slug: "aksesoris",
      description: "Aksesoris pria untuk melengkapi gaya Anda",
      imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop",
    },
    {
      name: "Sepatu",
      slug: "sepatu",
      description: "Koleksi sepatu pria dari berbagai merek",
      imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop",
    },
    {
      name: "Jam Tangan",
      slug: "jam-tangan",
      description: "Jam tangan pria premium dan elegan",
      imageUrl: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=400&h=400&fit=crop",
    },
    {
      name: "Perawatan",
      slug: "perawatan",
      description: "Produk perawatan dan grooming pria",
      imageUrl: "https://images.unsplash.com/photo-1621607512214-68297480165e?w=400&h=400&fit=crop",
    },
  ];

  const insertedCategories = await db
    .insert(categories)
    .values(categoryData)
    .onConflictDoNothing()
    .returning();

  console.log(`Inserted ${insertedCategories.length} categories`);

  // Get category IDs
  const allCategories = await db.select().from(categories);
  const categoryMap = Object.fromEntries(allCategories.map((c) => [c.slug, c.id]));

  // Seed products
  const productData = [
    // Pakaian
    {
      name: "Kemeja Oxford Premium",
      slug: "kemeja-oxford-premium",
      description: "Kemeja oxford klasik dengan bahan katun premium 100%. Cocok untuk acara formal maupun kasual. Detail jahitan rapi dan kancing berkualitas tinggi.",
      price: "450000",
      originalPrice: "550000",
      categoryId: categoryMap["pakaian"],
      imageUrl: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&h=800&fit=crop",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: ["White", "Blue", "Navy"],
      stock: 50,
      featured: true,
      isNew: true,
      rating: "4.8",
      reviewCount: 124,
    },
    {
      name: "Polo Shirt Classic",
      slug: "polo-shirt-classic",
      description: "Polo shirt dengan bahan pique cotton yang nyaman. Design timeless yang cocok untuk berbagai kesempatan.",
      price: "285000",
      categoryId: categoryMap["pakaian"],
      imageUrl: "https://images.unsplash.com/photo-1625910513413-5fc5e01a0bc3?w=600&h=800&fit=crop",
      sizes: ["S", "M", "L", "XL"],
      colors: ["Black", "Navy", "White", "Green"],
      stock: 75,
      featured: true,
      isNew: false,
      rating: "4.6",
      reviewCount: 89,
    },
    {
      name: "Jaket Denim Vintage",
      slug: "jaket-denim-vintage",
      description: "Jaket denim dengan wash vintage yang trendy. Material denim tebal berkualitas tinggi dengan detail button copper.",
      price: "650000",
      originalPrice: "750000",
      categoryId: categoryMap["pakaian"],
      imageUrl: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&h=800&fit=crop",
      sizes: ["M", "L", "XL"],
      colors: ["Blue", "Black"],
      stock: 30,
      featured: true,
      isNew: true,
      rating: "4.9",
      reviewCount: 67,
    },
    {
      name: "Celana Chino Slim Fit",
      slug: "celana-chino-slim-fit",
      description: "Celana chino dengan potongan slim fit modern. Bahan cotton twill yang nyaman dan tidak mudah kusut.",
      price: "375000",
      categoryId: categoryMap["pakaian"],
      imageUrl: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&h=800&fit=crop",
      sizes: ["28", "30", "32", "34", "36"],
      colors: ["Khaki", "Navy", "Black", "Grey"],
      stock: 60,
      featured: false,
      isNew: false,
      rating: "4.5",
      reviewCount: 156,
    },
    // Aksesoris
    {
      name: "Dompet Kulit Premium",
      slug: "dompet-kulit-premium",
      description: "Dompet kulit sapi asli dengan finishing premium. Memiliki banyak slot kartu dan kompartemen uang.",
      price: "350000",
      originalPrice: "425000",
      categoryId: categoryMap["aksesoris"],
      imageUrl: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&h=800&fit=crop",
      colors: ["Brown", "Black", "Tan"],
      stock: 40,
      featured: true,
      isNew: false,
      rating: "4.7",
      reviewCount: 203,
    },
    {
      name: "Ikat Pinggang Kulit",
      slug: "ikat-pinggang-kulit",
      description: "Ikat pinggang kulit genuine leather dengan buckle metal berkualitas. Cocok untuk formal dan kasual.",
      price: "275000",
      categoryId: categoryMap["aksesoris"],
      imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=800&fit=crop",
      sizes: ["S", "M", "L", "XL"],
      colors: ["Black", "Brown"],
      stock: 55,
      featured: false,
      isNew: true,
      rating: "4.4",
      reviewCount: 78,
    },
    {
      name: "Kacamata Hitam Polarized",
      slug: "kacamata-hitam-polarized",
      description: "Kacamata dengan lensa polarized UV400 protection. Frame acetate berkualitas dengan design classic aviator.",
      price: "485000",
      categoryId: categoryMap["aksesoris"],
      imageUrl: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&h=800&fit=crop",
      colors: ["Black", "Gold", "Silver"],
      stock: 35,
      featured: true,
      isNew: true,
      rating: "4.6",
      reviewCount: 92,
    },
    // Sepatu
    {
      name: "Sneakers Leather White",
      slug: "sneakers-leather-white",
      description: "Sneakers kulit putih klasik dengan sole rubber yang nyaman. Design minimalis yang timeless.",
      price: "850000",
      originalPrice: "950000",
      categoryId: categoryMap["sepatu"],
      imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&h=800&fit=crop",
      sizes: ["39", "40", "41", "42", "43", "44"],
      colors: ["White", "Black"],
      stock: 45,
      featured: true,
      isNew: false,
      rating: "4.8",
      reviewCount: 312,
    },
    {
      name: "Sepatu Oxford Formal",
      slug: "sepatu-oxford-formal",
      description: "Sepatu oxford formal dari kulit asli dengan finishing glossy. Sempurna untuk acara bisnis dan formal.",
      price: "1250000",
      categoryId: categoryMap["sepatu"],
      imageUrl: "https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=600&h=800&fit=crop",
      sizes: ["40", "41", "42", "43", "44"],
      colors: ["Black", "Brown"],
      stock: 25,
      featured: true,
      isNew: true,
      rating: "4.9",
      reviewCount: 87,
    },
    {
      name: "Loafers Suede",
      slug: "loafers-suede",
      description: "Loafers suede dengan design penny loafer klasik. Nyaman untuk penggunaan sehari-hari.",
      price: "725000",
      categoryId: categoryMap["sepatu"],
      imageUrl: "https://images.unsplash.com/photo-1582897085656-c636d006a246?w=600&h=800&fit=crop",
      sizes: ["40", "41", "42", "43"],
      colors: ["Navy", "Brown", "Grey"],
      stock: 30,
      featured: false,
      isNew: false,
      rating: "4.5",
      reviewCount: 64,
    },
    // Jam Tangan
    {
      name: "Chronograph Silver",
      slug: "chronograph-silver",
      description: "Jam tangan chronograph dengan case stainless steel. Water resistant hingga 50m dengan movement Japan Quartz.",
      price: "1850000",
      originalPrice: "2250000",
      categoryId: categoryMap["jam-tangan"],
      imageUrl: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&h=800&fit=crop",
      colors: ["Silver", "Gold", "Rose Gold"],
      stock: 20,
      featured: true,
      isNew: true,
      rating: "4.8",
      reviewCount: 145,
    },
    {
      name: "Minimalist Watch Black",
      slug: "minimalist-watch-black",
      description: "Jam tangan minimalis dengan strap leather genuine. Design clean dan elegan untuk everyday wear.",
      price: "985000",
      categoryId: categoryMap["jam-tangan"],
      imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=800&fit=crop",
      colors: ["Black", "Brown", "Navy"],
      stock: 35,
      featured: true,
      isNew: false,
      rating: "4.7",
      reviewCount: 198,
    },
    {
      name: "Dive Watch Sport",
      slug: "dive-watch-sport",
      description: "Jam tangan dive dengan water resistance 200m. Rotating bezel dan luminous dial untuk visibility maksimal.",
      price: "2450000",
      categoryId: categoryMap["jam-tangan"],
      imageUrl: "https://images.unsplash.com/photo-1548171915-e79a380a2a4b?w=600&h=800&fit=crop",
      colors: ["Black", "Blue", "Green"],
      stock: 15,
      featured: false,
      isNew: true,
      rating: "4.9",
      reviewCount: 56,
    },
    // Perawatan
    {
      name: "Beard Oil Premium",
      slug: "beard-oil-premium",
      description: "Minyak jenggot dengan formula argan oil dan vitamin E. Melembapkan dan menutrisi jenggot serta kulit.",
      price: "185000",
      categoryId: categoryMap["perawatan"],
      imageUrl: "https://images.unsplash.com/photo-1621607512214-68297480165e?w=600&h=800&fit=crop",
      stock: 80,
      featured: false,
      isNew: true,
      rating: "4.6",
      reviewCount: 234,
    },
    {
      name: "Pomade Strong Hold",
      slug: "pomade-strong-hold",
      description: "Pomade water-based dengan strong hold dan high shine. Mudah dicuci dan tidak lengket.",
      price: "125000",
      categoryId: categoryMap["perawatan"],
      imageUrl: "https://images.unsplash.com/photo-1626808642875-0aa545482dfb?w=600&h=800&fit=crop",
      stock: 100,
      featured: true,
      isNew: false,
      rating: "4.5",
      reviewCount: 312,
    },
    {
      name: "Face Wash Charcoal",
      slug: "face-wash-charcoal",
      description: "Sabun muka dengan activated charcoal untuk deep cleansing. Mengangkat kotoran dan minyak berlebih.",
      price: "95000",
      categoryId: categoryMap["perawatan"],
      imageUrl: "https://images.unsplash.com/photo-1570194065650-d99fb4b38b15?w=600&h=800&fit=crop",
      stock: 120,
      featured: true,
      isNew: true,
      rating: "4.4",
      reviewCount: 178,
    },
  ];

  const insertedProducts = await db
    .insert(products)
    .values(productData)
    .onConflictDoNothing()
    .returning();

  console.log(`Inserted ${insertedProducts.length} products`);

  console.log("Seeding completed!");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seeding failed:", err);
    process.exit(1);
  });
