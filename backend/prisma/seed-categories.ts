import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// ──────────────────────────────────────────────────────────────────────────
// NON-DESTRUCTIVE category seeder.
// Only UPSERTS the category tree and links existing products to it by name.
// It does NOT delete users, products, messages or anything else — safe to run
// against a database with real data. (The full `db:seed` DOES delete non-admin
// users, so use THIS for categories.)
//
// Run with:  npx ts-node prisma/seed-categories.ts
// (Requires the `parentId` column to exist — apply the schema first via
//  `npx prisma db push` or the migration, then `npx prisma generate`.)
// ──────────────────────────────────────────────────────────────────────────

type CatSeed = { name: string; children?: CatSeed[] }

const categoryTree: CatSeed[] = [
  {
    name: 'Electronics',
    children: [
      { name: 'Audio', children: [{ name: 'Headphones' }, { name: 'Speakers' }] },
      { name: 'Wearables' },
      { name: 'Storage' },
    ],
  },
  { name: 'Smart Home', children: [{ name: 'Lighting' }, { name: 'Security' }] },
  { name: 'Office', children: [{ name: 'Desk Accessories' }] },
  { name: 'Accessories' },
]

async function seedCategories(nodes: CatSeed[], parentId: string | null, map: Map<string, string>) {
  for (const node of nodes) {
    const cat = await prisma.category.upsert({
      where: { name: node.name },
      update: { parentId } as any,
      create: { name: node.name, parentId } as any,
    })
    map.set(node.name, cat.id)
    console.log(`  • ${parentId ? '↳ ' : ''}${node.name}`)
    if (node.children?.length) await seedCategories(node.children, cat.id, map)
  }
}

async function main() {
  console.log('🌱 Seeding category tree (non-destructive)…')
  const map = new Map<string, string>()
  await seedCategories(categoryTree, null, map)

  // Link existing products to their category by matching the `category` name.
  // Pure updates — no products are created or deleted.
  let linked = 0
  for (const [name, id] of map) {
    const res = await prisma.product.updateMany({
      where: { category: name, categoryId: null },
      data: { categoryId: id },
    })
    linked += res.count
  }
  console.log(`✅ Done. ${map.size} categories upserted, ${linked} products linked.`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
