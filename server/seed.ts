import { db } from "./db";
import { categories, products } from "@shared/schema";

async function seed() {
  console.log("Seeding database...");

  // Insert categories
  const categoryData = [
    { name: "Dining Tables", description: "Premium teak dining tables for your family" },
    { name: "Chairs", description: "Comfortable and elegant teak chairs" },
    { name: "Wardrobes", description: "Spacious teak wardrobes for storage" },
    { name: "Beds", description: "Luxurious teak beds for ultimate comfort" },
    { name: "Sofas", description: "Stylish teak sofas for your living room" },
    { name: "Cabinets", description: "Functional teak cabinets for organization" },
  ];

  const insertedCategories = await db.insert(categories).values(categoryData).returning();
  console.log("Categories inserted:", insertedCategories.length);

  // Insert products
  const productData = [
    // Featured Teak Furniture Products
    {
      name: "Royal Maharaja Dining Table",
      description: "Exquisite 8-seater solid teak dining table with hand-carved traditional motifs and brass inlays",
      price: "75000",
      originalPrice: "95000",
      categoryId: insertedCategories[0].id,
      imageUrl: "https://images.unsplash.com/photo-1549497538-303791108f95?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      featured: true,
      inStock: true,
      stock: 3,
    },
    {
      name: "Heritage Teak Executive Chair",
      description: "Premium ergonomic teak executive chair with genuine leather upholstery and traditional carvings",
      price: "32000",
      originalPrice: "42000",
      categoryId: insertedCategories[1].id,
      imageUrl: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      featured: true,
      inStock: true,
      stock: 8,
    },
    {
      name: "Emperor Teak Wardrobe",
      description: "Magnificent 4-door solid teak wardrobe with mirror, drawers and premium brass fittings",
      price: "85000",
      originalPrice: "110000",
      categoryId: insertedCategories[2].id,
      imageUrl: "https://images.unsplash.com/photo-1631049035763-9e42c1effc1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      featured: true,
      inStock: true,
      stock: 2,
    },
    {
      name: "Royal King Size Teak Bed",
      description: "Luxurious king size solid teak bed with storage compartments and intricate headboard design",
      price: "95000",
      originalPrice: "125000",
      categoryId: insertedCategories[3].id,
      imageUrl: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      featured: true,
      inStock: true,
      stock: 2,
    },
    {
      name: "Imperial Teak Sofa Set",
      description: "Elegant 3+2+1 solid teak sofa set with premium fabric upholstery and traditional design",
      price: "125000",
      originalPrice: "155000",
      categoryId: insertedCategories[4].id,
      imageUrl: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      featured: true,
      inStock: true,
      stock: 1,
    },
    {
      name: "Heritage Teak Entertainment Unit",
      description: "Traditional solid teak TV entertainment unit with storage shelves and cable management",
      price: "48000",
      originalPrice: "62000",
      categoryId: insertedCategories[5].id,
      imageUrl: "https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      featured: true,
      inStock: true,
      stock: 5,
    },

    // ₹1 Deal Products - Flash Sales
    {
      name: "Teak Side Table - Flash Deal",
      description: "Beautiful solid teak side table with drawer - Limited time ₹1 deal!",
      price: "15000",
      originalPrice: "22000",
      dealPrice: "1",
      categoryId: insertedCategories[0].id,
      imageUrl: "https://images.unsplash.com/photo-1549497538-303791108f95?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      isDeal: true,
      dealExpiry: new Date(Date.now() + 86400000), // 24 hours from now
      inStock: true,
      stock: 15,
    },
    {
      name: "Teak Dining Chair - ₹1 Deal",
      description: "Premium solid teak dining chair with cushioned seat - Incredible ₹1 flash sale!",
      price: "8500",
      originalPrice: "13500",
      dealPrice: "1",
      categoryId: insertedCategories[1].id,
      imageUrl: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      isDeal: true,
      dealExpiry: new Date(Date.now() + 86400000), // 24 hours from now
      inStock: true,
      stock: 20,
    },
    {
      name: "Teak Bedside Cabinet - Flash Sale",
      description: "Compact solid teak bedside cabinet with drawer - Unbelievable ₹1 deal!",
      price: "12000",
      originalPrice: "18000",
      dealPrice: "1",
      categoryId: insertedCategories[5].id,
      imageUrl: "https://images.unsplash.com/photo-1631049035763-9e42c1effc1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      isDeal: true,
      dealExpiry: new Date(Date.now() + 86400000), // 24 hours from now
      inStock: true,
      stock: 25,
    },
    {
      name: "Teak Coffee Table - ₹1 Special",
      description: "Elegant solid teak coffee table with lower shelf - Amazing ₹1 flash deal!",
      price: "25000",
      originalPrice: "35000",
      dealPrice: "1",
      categoryId: insertedCategories[0].id,
      imageUrl: "https://images.unsplash.com/photo-1549497538-303791108f95?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      isDeal: true,
      dealExpiry: new Date(Date.now() + 86400000), // 24 hours from now
      inStock: true,
      stock: 12,
    },
    {
      name: "Teak Stool Set - Flash Deal",
      description: "Set of 2 solid teak stools with traditional design - Incredible ₹1 offer!",
      price: "6000",
      originalPrice: "9500",
      dealPrice: "1",
      categoryId: insertedCategories[1].id,
      imageUrl: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      isDeal: true,
      dealExpiry: new Date(Date.now() + 86400000), // 24 hours from now
      inStock: true,
      stock: 30,
    },

    // Regular Teak Furniture Products
    {
      name: "Classic Teak Study Table",
      description: "Spacious solid teak study table with drawers and keyboard tray, perfect for home office",
      price: "35000",
      originalPrice: "42000",
      categoryId: insertedCategories[0].id,
      imageUrl: "https://images.unsplash.com/photo-1549497538-303791108f95?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      inStock: true,
      stock: 8,
    },
    {
      name: "Teak Dining Chair Set of 6",
      description: "Premium set of 6 matching solid teak dining chairs with cushioned seats",
      price: "48000",
      originalPrice: "58000",
      categoryId: insertedCategories[1].id,
      imageUrl: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      inStock: true,
      stock: 4,
    },
    {
      name: "Single Door Teak Wardrobe",
      description: "Compact single door solid teak wardrobe with hanging space and shelf",
      price: "28000",
      originalPrice: "35000",
      categoryId: insertedCategories[2].id,
      imageUrl: "https://images.unsplash.com/photo-1631049035763-9e42c1effc1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      inStock: true,
      stock: 12,
    },
    {
      name: "Queen Size Teak Platform Bed",
      description: "Modern queen size solid teak platform bed with minimalist design",
      price: "55000",
      originalPrice: "68000",
      categoryId: insertedCategories[3].id,
      imageUrl: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      inStock: true,
      stock: 6,
    },
    {
      name: "Teak 2-Seater Loveseat",
      description: "Intimate 2-seater solid teak loveseat with plush cushioning",
      price: "45000",
      originalPrice: "55000",
      categoryId: insertedCategories[4].id,
      imageUrl: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      inStock: true,
      stock: 7,
    },
    {
      name: "Teak Book Shelf Cabinet",
      description: "Tall solid teak bookshelf cabinet with glass doors and adjustable shelves",
      price: "38000",
      originalPrice: "48000",
      categoryId: insertedCategories[5].id,
      imageUrl: "https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      inStock: true,
      stock: 9,
    },
    {
      name: "Teak Console Table",
      description: "Elegant solid teak console table with carved legs and marble top",
      price: "32000",
      originalPrice: "40000",
      categoryId: insertedCategories[0].id,
      imageUrl: "https://images.unsplash.com/photo-1549497538-303791108f95?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      inStock: true,
      stock: 5,
    },
    {
      name: "Teak Bar Stool Set",
      description: "Set of 4 solid teak bar stools with backrest and footrest",
      price: "24000",
      originalPrice: "30000",
      categoryId: insertedCategories[1].id,
      imageUrl: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      inStock: true,
      stock: 8,
    },
    {
      name: "Double Door Teak Wardrobe",
      description: "Spacious double door solid teak wardrobe with mirror and multiple compartments",
      price: "65000",
      originalPrice: "78000",
      categoryId: insertedCategories[2].id,
      imageUrl: "https://images.unsplash.com/photo-1631049035763-9e42c1effc1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      inStock: true,
      stock: 3,
    },
    {
      name: "Single Teak Bed with Storage",
      description: "Single size solid teak bed with under-bed storage drawers",
      price: "28000",
      originalPrice: "35000",
      categoryId: insertedCategories[3].id,
      imageUrl: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      inStock: true,
      stock: 10,
    }
  ];

  const insertedProducts = await db.insert(products).values(productData).returning();
  console.log("Products inserted:", insertedProducts.length);

  console.log("Database seeded successfully!");
}

seed().catch(console.error);