import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { CATALOG_PRODUCTS } from "@/data/catalog";

let seedPromise: Promise<void> | null = null;

function parseBdtPrice(priceStr: string): number {
  const cleaned = priceStr.replace(/[^\d.]/g, "");
  return Math.round(parseFloat(cleaned)) || 1000;
}

export async function ensureSeeded() {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const [userCount, productCount] = await Promise.all([
        prisma.user.count(),
        prisma.product.count(),
      ]);

      if (userCount > 0 && productCount > 0) return;

      const passwordHash = await bcrypt.hash("cyos1234", 10);
      const demoUser = await prisma.user.upsert({
        where: { phone: "8801760048857" },
        update: {},
        create: {
          name: "CYOS User",
          phone: "8801760048857",
          email: "user@cyosbd.com",
          passwordHash,
          country: "Bangladesh",
          district: "Dhaka",
          address: "Priyo Prangon, Paribagh, Dhaka",
          role: "customer",
        },
      });

      const adminPasswordHash = await bcrypt.hash("admin1234", 10);
      await prisma.user.upsert({
        where: { phone: "8801700563958" },
        update: {},
        create: {
          name: "CYOS Admin",
          phone: "8801700563958",
          email: "admin@cyosbd.com",
          passwordHash: adminPasswordHash,
          country: "Bangladesh",
          district: "Dhaka",
          address: "Priyo Prangon, Paribagh, Dhaka",
          role: "admin",
        },
      });

      const defaultCategories = [
        "Women / Kameez",
        "Women / Shrug",
        "Women / Abaya",
        "Women / Shirt",
        "Women / Kimono",
        "Men / Panjabi",
        "Men / Shirt",
        "Kids / Festive",
        "Bags",
        "Jewellery",
      ];

      for (const catName of defaultCategories) {
        const catSlug = catName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
        await prisma.category.upsert({
          where: { name: catName },
          update: {},
          create: { name: catName, slug: catSlug },
        });
      }

      if (productCount === 0) {
        for (const item of CATALOG_PRODUCTS) {
          const priceBdt = parseBdtPrice(item.price);
          const product = await prisma.product.upsert({
            where: { slug: item.slug },
            update: {},
            create: {
              slug: item.slug,
              title: item.title,
              description: item.description,
              priceBdt,
              salePriceBdt: item.collection === "sale" ? priceBdt : null,
              sku: item.sku,
              color: item.color,
              category: item.category,
              collection: item.collection,
              image: item.image,
              gallery: item.gallery,
            },
          });

          for (const size of item.sizes) {
            await prisma.productVariant.upsert({
              where: {
                productId_size: { productId: product.id, size },
              },
              update: {},
              create: {
                productId: product.id,
                size,
                sku: `${item.sku}-${size}`,
                stock: 15,
              },
            });
          }
        }
      }

      await prisma.voucher.upsert({
        where: { code: "CYOSWELCOME10" },
        update: {},
        create: {
          code: "CYOSWELCOME10",
          discountPercent: 10,
          minSpendBdt: 1000,
          active: true,
        },
      });

      const firstProduct = await prisma.product.findFirst();
      if (firstProduct) {
        await prisma.order.upsert({
          where: { orderNumber: "CYOS-2026-1042" },
          update: {},
          create: {
            orderNumber: "CYOS-2026-1042",
            userId: demoUser.id,
            customerName: demoUser.name,
            customerPhone: demoUser.phone,
            district: "Dhaka",
            address: "Priyo Prangon, Paribagh, Dhaka",
            subtotalBdt: firstProduct.priceBdt,
            deliveryBdt: 60,
            discountBdt: 0,
            totalBdt: firstProduct.priceBdt + 60,
            paymentMethod: "COD",
            paymentStatus: "paid",
            status: "delivered",
            items: {
              create: [
                {
                  productId: firstProduct.id,
                  title: firstProduct.title,
                  size: "M",
                  quantity: 1,
                  priceBdt: firstProduct.priceBdt,
                },
              ],
            },
          },
        });
      }
    } catch (err) {
      console.error("Auto-seed error:", err);
      seedPromise = null;
    }
  })();

  return seedPromise;
}
