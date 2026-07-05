import { PrismaClient, Prisma } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

/**
 * Check if database tables exist by attempting to query the User table
 * This prevents seed from running before migrations are applied
 */
async function checkTablesExist(): Promise<boolean> {
  try {
    // Try to query the User table - if it doesn't exist, this will throw
    await prisma.$queryRaw`SELECT 1 FROM "User" LIMIT 1`
    return true
  } catch (error: any) {
    // P2021 = Table does not exist (Prisma error code)
    if (error.code === 'P2021' || error.message?.includes('does not exist')) {
      console.error('❌ Database tables do not exist. Please run migrations first:')
      console.error('   pnpm prisma migrate dev')
      return false
    }
    // Re-throw other errors (connection issues, etc.)
    throw error
  }
}

async function main() {
  console.log('🌱 Starting seed...')

  // Safety check: Ensure tables exist before seeding
  const tablesExist = await checkTablesExist()
  if (!tablesExist) {
    process.exit(1)
  }

  // Hash password for admin user
  const adminPasswordHash = await bcrypt.hash('Admin123', 10)

  // Create Admin User (only user in database)
  const admin = await prisma.user.upsert({
    where: { email: 'vytrion@vytriontechnologies.com' },
    update: {
      passwordHash: adminPasswordHash,
      isAdmin: true,
      failedLoginCount: 0,
      loginLockUntil: null,
    },
    create: {
      firstName: 'Admin',
      lastName: 'Vytrion',
      email: 'vytrion@vytriontechnologies.com',
      phone: '+1234567890',
      passwordHash: adminPasswordHash,
      isAdmin: true,
      termsAccepted: true,
      marketingOptIn: false,
    },
  })
  console.log('✅ Created/Updated admin user:', admin.email)

  // Remove all non-admin users (only if they don't have orders)
  // Skip deletion if there are foreign key constraints
  try {
    const deletedUsers = await prisma.user.deleteMany({
      where: {
        isAdmin: false,
      },
    })
    console.log(`✅ Removed ${deletedUsers.count} non-admin users`)
  } catch (error: any) {
    if (error.code === 'P2003') {
      console.log('⚠️  Skipped deleting non-admin users (they have orders)')
    } else {
      throw error
    }
  }

  // ── AI Apps + Plans seed ──────────────────────────────────────────────────

  const appsData = [
    {
      name: 'ai-email',
      displayName: 'AI Email',
      description: 'Generate, reply to, improve, and rewrite emails with perfect tone.',
      iconName: 'Mail',
      color: '#3b82f6',
      usageUnit: 'emails',
      position: 0,
      features: ['Generate from a brief', 'Smart email replies', 'Improve existing emails', 'Change tone instantly'],
    },
    {
      name: 'ai-writing',
      displayName: 'AI Writing',
      description: 'Generate blog posts, copy, emails and more with AI.',
      iconName: 'PenLine',
      color: '#6366f1',
      usageUnit: 'words',
      position: 1,
      features: ['Blog posts & articles', 'Marketing copy', 'Email drafts', 'SEO content'],
    },
    {
      name: 'ai-image',
      displayName: 'AI Image',
      description: 'Create stunning images from text prompts in seconds.',
      iconName: 'ImageIcon',
      color: '#ec4899',
      usageUnit: 'images',
      position: 1,
      features: ['Text-to-image generation', 'Style variations', 'HD exports', 'Commercial license'],
    },
    {
      name: 'ai-code',
      displayName: 'AI Code',
      description: 'Autocomplete, explain and refactor code with AI.',
      iconName: 'Code2',
      color: '#10b981',
      usageUnit: 'completions',
      position: 2,
      features: ['Code completion', 'Bug detection', 'Code explanation', 'Refactoring suggestions'],
    },
    {
      name: 'ai-chat',
      displayName: 'AI Chat',
      description: 'Intelligent conversational assistant for any task.',
      iconName: 'MessageSquare',
      color: '#f59e0b',
      usageUnit: 'messages',
      position: 3,
      features: ['Multi-turn conversations', 'Document Q&A', 'Custom personas', 'Export chats'],
    },
  ]

  const apps: Record<string, any> = {}
  for (const appData of appsData) {
    const app = await (prisma as any).app.upsert({
      where: { name: appData.name },
      update: { ...appData },
      create: { ...appData, status: 'ACTIVE' },
    })
    apps[appData.name] = app
    console.log(`✅ App: ${app.displayName}`)
  }

  // ── Plans ──────────────────────────────────────────────────────────────────
  // FREE plan — covers all apps with strict limits
  const freePlan = await (prisma as any).plan.upsert({
    where: { slug: 'free' },
    update: {},
    create: {
      name: 'Free',
      slug: 'free',
      description: 'Get started with all AI tools — limited usage.',
      type: 'FREE',
      price: 0,
      interval: null,
      isActive: true,
      isPopular: false,
      position: 0,
    },
  })
  console.log('✅ Plan: Free')

  // Free limits per app
  const freeLimits: Record<string, { daily: number; monthly: number }> = {
    'ai-email':    { daily: 5,     monthly: 30     },
    'ai-writing':  { daily: 500,   monthly: 5000   },
    'ai-image':    { daily: 3,     monthly: 20     },
    'ai-code':     { daily: 10,    monthly: 100    },
    'ai-chat':     { daily: 20,    monthly: 200    },
  }
  for (const [appName, limits] of Object.entries(freeLimits)) {
    await (prisma as any).planAppAccess.upsert({
      where: { planId_appId: { planId: freePlan.id, appId: apps[appName].id } },
      update: { dailyLimit: limits.daily, monthlyLimit: limits.monthly },
      create: {
        planId: freePlan.id,
        appId: apps[appName].id,
        dailyLimit: limits.daily,
        monthlyLimit: limits.monthly,
        features: { export: false, priority_queue: false, api_access: false },
      },
    })
  }

  // Per-app paid plans
  const appPlans = [
    {
      slug: 'ai-email-pro',
      name: 'AI Email Pro',
      description: 'Unlimited professional email generation.',
      app: 'ai-email',
      price: 7.99,
      stripePriceId: 'price_1TSa4MRu5LiGqjWzTLd7lMMu',
      dailyLimit: null,    // unlimited
      monthlyLimit: null,
      features: { export: true, priority_queue: true, templates: true },
      isPopular: true,
      position: 0,
    },
    {
      slug: 'ai-writing-pro',
      name: 'AI Writing Pro',
      description: 'Unlimited writing for content creators.',
      app: 'ai-writing',
      price: 9.99,
      stripePriceId: 'price_1TSa4bRu5LiGqjWzldL089ra',
      dailyLimit: null,    // unlimited
      monthlyLimit: null,
      features: { export: true, priority_queue: true, api_access: false },
      isPopular: true,
      position: 1,
    },
    {
      slug: 'ai-image-pro',
      name: 'AI Image Pro',
      description: 'High-volume image generation with HD exports.',
      app: 'ai-image',
      price: 14.99,
      stripePriceId: 'price_1TSa4mRu5LiGqjWzLiL9732s',
      dailyLimit: 200,
      monthlyLimit: 2000,
      features: { export: true, hd: true, commercial_license: true },
      isPopular: false,
      position: 2,
    },
    {
      slug: 'ai-code-pro',
      name: 'AI Code Pro',
      description: 'Unlimited code completions for developers.',
      app: 'ai-code',
      price: 12.99,
      stripePriceId: 'price_1TSa4xRu5LiGqjWzJrvq6lxp',
      dailyLimit: null,
      monthlyLimit: null,
      features: { export: true, priority_queue: true, ide_integration: true },
      isPopular: true,
      position: 3,
    },
    {
      slug: 'ai-chat-pro',
      name: 'AI Chat Pro',
      description: 'Unlimited conversations and document Q&A.',
      app: 'ai-chat',
      price: 9.99,
      stripePriceId: 'price_1TSa57Ru5LiGqjWzi7rEmkLC',
      dailyLimit: null,
      monthlyLimit: null,
      features: { export: true, custom_personas: true, document_qa: true },
      isPopular: false,
      position: 4,
    },
  ]

  for (const planDef of appPlans) {
    const plan = await (prisma as any).plan.upsert({
      where: { slug: planDef.slug },
      update: { price: planDef.price, isPopular: planDef.isPopular, stripePriceId: planDef.stripePriceId },
      create: {
        name: planDef.name,
        slug: planDef.slug,
        description: planDef.description,
        type: 'APP',
        price: planDef.price,
        interval: 'MONTHLY',
        stripePriceId: planDef.stripePriceId,
        isActive: true,
        isPopular: planDef.isPopular,
        position: planDef.position,
      },
    })
    await (prisma as any).planAppAccess.upsert({
      where: { planId_appId: { planId: plan.id, appId: apps[planDef.app].id } },
      update: { dailyLimit: planDef.dailyLimit, monthlyLimit: planDef.monthlyLimit },
      create: {
        planId: plan.id,
        appId: apps[planDef.app].id,
        dailyLimit: planDef.dailyLimit,
        monthlyLimit: planDef.monthlyLimit,
        features: planDef.features,
      },
    })
    console.log(`✅ Plan: ${planDef.name}`)
  }

  // BUNDLE plan — all apps, unlimited
  const bundlePlan = await (prisma as any).plan.upsert({
    where: { slug: 'all-apps-bundle' },
    update: { price: 29.99, stripePriceId: 'price_1TSa5KRu5LiGqjWzGGk7J3fG' },
    create: {
      name: 'All Apps Bundle',
      slug: 'all-apps-bundle',
      description: 'Access every AI tool with unlimited usage.',
      type: 'BUNDLE',
      price: 29.99,
      interval: 'MONTHLY',
      stripePriceId: 'price_1TSa5KRu5LiGqjWzGGk7J3fG',
      isActive: true,
      isPopular: true,
      position: 10,
    },
  })
  console.log('✅ Plan: All Apps Bundle')

  for (const app of Object.values(apps) as any[]) {
    await (prisma as any).planAppAccess.upsert({
      where: { planId_appId: { planId: bundlePlan.id, appId: app.id } },
      update: { dailyLimit: null, monthlyLimit: null },
      create: {
        planId: bundlePlan.id,
        appId: app.id,
        dailyLimit: null,    // unlimited
        monthlyLimit: null,
        features: { export: true, priority_queue: true, api_access: true, custom_personas: true },
      },
    })
  }

  // ── Products ─────────────────────────────────────────────────────────────
  type VariantSeed = {
    sku: string
    price: number
    comparePrice?: number
    stock: number
    attributes: Record<string, string>
    images?: string[]
    position?: number
  }

  type ProductSeed = {
    title: string
    slug: string
    description: string
    price: number
    discount: number | null
    hsCode: string
    category: string
    stock: number
    images: string[]
    featured: boolean
    variants?: VariantSeed[]
  }

  const productsData: ProductSeed[] = [
    {
      title: 'Vytrion Pro Mechanical Keyboard',
      slug: 'vytrion-pro-mechanical-keyboard',
      description: 'High-performance mechanical keyboard with RGB backlighting and tactile switches. Perfect for developers and power users.',
      price: 129.99,
      discount: 10,
      hsCode: '8471.60.90',
      category: 'Electronics',
      stock: 50,
      images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&h=533&fit=crop&crop=entropy'],
      featured: true,
      variants: [
        { sku: 'KB-PRO-RED', price: 129.99, comparePrice: 144.99, stock: 20, attributes: { switch: 'Red (Linear)', layout: 'TKL' }, position: 0 },
        { sku: 'KB-PRO-BLUE', price: 129.99, comparePrice: 144.99, stock: 15, attributes: { switch: 'Blue (Clicky)', layout: 'TKL' }, position: 1 },
        { sku: 'KB-PRO-BROWN', price: 134.99, comparePrice: 149.99, stock: 15, attributes: { switch: 'Brown (Tactile)', layout: 'Full Size' }, position: 2 },
      ],
    },
    {
      title: 'Vytrion Wireless Mouse',
      slug: 'vytrion-wireless-mouse',
      description: 'Ergonomic wireless mouse with 4000 DPI precision sensor. Long battery life up to 90 days.',
      price: 59.99,
      discount: null,
      hsCode: '8471.60.90',
      category: 'Electronics',
      stock: 120,
      images: ['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&h=533&fit=crop&crop=entropy'],
      featured: true,
    },
    {
      title: 'Vytrion 27" 4K Monitor',
      slug: 'vytrion-27-4k-monitor',
      description: '27-inch 4K UHD IPS display with 144Hz refresh rate and HDR600 support. Stunning visuals for work and gaming.',
      price: 449.99,
      discount: 15,
      hsCode: '8528.52.00',
      category: 'Electronics',
      stock: 30,
      images: ['https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&h=533&fit=crop&crop=entropy'],
      featured: true,
    },
    {
      title: 'Vytrion USB-C Hub 7-in-1',
      slug: 'vytrion-usb-c-hub-7-in-1',
      description: '7-in-1 USB-C hub with HDMI 4K, 3x USB 3.0, SD card reader, PD 100W charging, and Ethernet.',
      price: 49.99,
      discount: null,
      hsCode: '8473.30.00',
      category: 'Accessories',
      stock: 200,
      images: ['https://images.unsplash.com/photo-1625895197185-efcec01cffe0?w=800&h=533&fit=crop&crop=entropy'],
      featured: false,
    },
    {
      title: 'Vytrion Noise Cancelling Headphones',
      slug: 'vytrion-noise-cancelling-headphones',
      description: 'Premium over-ear headphones with active noise cancellation and 30-hour battery. Crystal-clear audio for calls and music.',
      price: 199.99,
      discount: 20,
      hsCode: '8518.30.00',
      category: 'Audio',
      stock: 75,
      images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=533&fit=crop&crop=entropy'],
      featured: true,
      variants: [
        { sku: 'HP-NC-BLK', price: 199.99, comparePrice: 249.99, stock: 30, attributes: { color: 'Midnight Black' }, position: 0 },
        { sku: 'HP-NC-WHT', price: 199.99, comparePrice: 249.99, stock: 25, attributes: { color: 'Pearl White' }, position: 1 },
        { sku: 'HP-NC-NVY', price: 209.99, comparePrice: 259.99, stock: 20, attributes: { color: 'Navy Blue' }, position: 2 },
      ],
    },
    {
      title: 'Vytrion Webcam 1080p',
      slug: 'vytrion-webcam-1080p',
      description: 'Full HD 1080p webcam with built-in microphone and AI auto-focus. Ideal for video calls and streaming.',
      price: 79.99,
      discount: null,
      hsCode: '8525.80.30',
      category: 'Electronics',
      stock: 90,
      images: ['https://images.unsplash.com/photo-1616763355548-1b606f439f86?w=800&h=533&fit=crop&crop=entropy'],
      featured: false,
    },
    {
      title: 'Vytrion Standing Desk Mat',
      slug: 'vytrion-standing-desk-mat',
      description: 'Anti-fatigue standing desk mat with ergonomic design. Reduces strain during long working hours.',
      price: 39.99,
      discount: null,
      hsCode: '3918.90.00',
      category: 'Office',
      stock: 150,
      images: ['https://images.unsplash.com/photo-1593642632402-7b4b53cf9819?w=800&h=533&fit=crop&crop=entropy'],
      featured: false,
    },
    {
      title: 'Vytrion Laptop Stand',
      slug: 'vytrion-laptop-stand',
      description: 'Adjustable aluminum laptop stand with 7 height levels. Compatible with laptops 10-17 inches.',
      price: 34.99,
      discount: 5,
      hsCode: '8473.30.00',
      category: 'Accessories',
      stock: 180,
      images: ['https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=800&h=533&fit=crop&crop=entropy'],
      featured: false,
    },
    // ── New products ────────────────────────────────────────────────────────
    {
      title: 'Vytrion Smart Watch Series 3',
      slug: 'vytrion-smart-watch-series-3',
      description: 'Advanced smartwatch with health monitoring, GPS, sleep tracking, and a vibrant AMOLED display. Up to 7 days battery life.',
      price: 249.99,
      discount: 12,
      hsCode: '9102.12.00',
      category: 'Wearables',
      stock: 60,
      images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=533&fit=crop&crop=entropy'],
      featured: true,
      variants: [
        { sku: 'SW3-41-BLK', price: 249.99, comparePrice: 284.99, stock: 15, attributes: { size: '41mm', color: 'Midnight Black' }, position: 0 },
        { sku: 'SW3-41-SLV', price: 249.99, comparePrice: 284.99, stock: 12, attributes: { size: '41mm', color: 'Silver' }, position: 1 },
        { sku: 'SW3-45-BLK', price: 279.99, comparePrice: 319.99, stock: 18, attributes: { size: '45mm', color: 'Midnight Black' }, position: 2 },
        { sku: 'SW3-45-SLV', price: 279.99, comparePrice: 319.99, stock: 10, attributes: { size: '45mm', color: 'Silver' }, position: 3 },
        { sku: 'SW3-45-ROSE', price: 279.99, comparePrice: 319.99, stock: 5, attributes: { size: '45mm', color: 'Rose Gold' }, position: 4 },
      ],
    },
    {
      title: 'Vytrion True Wireless Earbuds',
      slug: 'vytrion-true-wireless-earbuds',
      description: 'True wireless earbuds with active noise cancellation, 8h playtime + 24h with case, and IPX5 water resistance.',
      price: 119.99,
      discount: 15,
      hsCode: '8518.10.00',
      category: 'Audio',
      stock: 100,
      images: ['https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&h=533&fit=crop&crop=entropy'],
      featured: true,
      variants: [
        { sku: 'TWE-BLK', price: 119.99, comparePrice: 139.99, stock: 40, attributes: { color: 'Jet Black' }, position: 0 },
        { sku: 'TWE-WHT', price: 119.99, comparePrice: 139.99, stock: 35, attributes: { color: 'Arctic White' }, position: 1 },
        { sku: 'TWE-SAGE', price: 124.99, comparePrice: 144.99, stock: 25, attributes: { color: 'Sage Green' }, position: 2 },
      ],
    },
    {
      title: 'Vytrion Portable SSD 1TB',
      slug: 'vytrion-portable-ssd-1tb',
      description: 'Ultra-fast portable SSD with NVMe speeds up to 1050 MB/s. Rugged, pocket-sized, and compatible with USB-C and USB-A.',
      price: 99.99,
      discount: null,
      hsCode: '8471.70.50',
      category: 'Storage',
      stock: 80,
      images: ['https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&h=675&q=80'],
      featured: false,
      variants: [
        { sku: 'PSSD-512', price: 64.99, comparePrice: 79.99, stock: 40, attributes: { capacity: '512 GB', color: 'Graphite' }, position: 0 },
        { sku: 'PSSD-1TB', price: 99.99, comparePrice: 119.99, stock: 30, attributes: { capacity: '1 TB', color: 'Graphite' }, position: 1 },
        { sku: 'PSSD-2TB', price: 169.99, comparePrice: 199.99, stock: 10, attributes: { capacity: '2 TB', color: 'Graphite' }, position: 2 },
      ],
    },
    {
      title: 'Vytrion LED Desk Lamp',
      slug: 'vytrion-led-desk-lamp',
      description: 'Smart LED desk lamp with adjustable color temperature and brightness, USB-A charging port, and touch controls.',
      price: 44.99,
      discount: null,
      hsCode: '9405.20.00',
      category: 'Office',
      stock: 120,
      images: ['https://images.unsplash.com/photo-1486946255434-2466348c2166?auto=format&fit=crop&w=1200&h=675&q=80'],
      featured: false,
    },
    {
      title: 'Vytrion Ergonomic Chair Cushion',
      slug: 'vytrion-ergonomic-chair-cushion',
      description: 'Memory foam seat cushion with coccyx cutout for all-day comfort. Non-slip bottom and washable cover.',
      price: 29.99,
      discount: null,
      hsCode: '9404.90.00',
      category: 'Office',
      stock: 200,
      images: ['https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&h=675&q=80'],
      featured: false,
    },
    {
      title: 'Vytrion 65W GaN Charger',
      slug: 'vytrion-65w-gan-charger',
      description: 'Compact 65W GaN USB-C charger with Power Delivery 3.0. Charges laptops, tablets, and phones simultaneously.',
      price: 49.99,
      discount: 10,
      hsCode: '8504.40.00',
      category: 'Accessories',
      stock: 160,
      images: ['https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=1200&h=675&q=80'],
      featured: false,
      variants: [
        { sku: 'GAN-1P', price: 49.99, comparePrice: 54.99, stock: 80, attributes: { ports: '1-Port (65W USB-C)', color: 'White' }, position: 0 },
        { sku: 'GAN-2P', price: 64.99, comparePrice: 72.99, stock: 60, attributes: { ports: '2-Port (65W + 18W)', color: 'White' }, position: 1 },
        { sku: 'GAN-3P', price: 79.99, comparePrice: 89.99, stock: 20, attributes: { ports: '3-Port (65W + 18W + 18W)', color: 'White' }, position: 2 },
      ],
    },
    {
      title: 'Vytrion Wireless Charging Stand',
      slug: 'vytrion-wireless-charging-stand',
      description: '3-in-1 wireless charging stand for phone, earbuds, and smartwatch. 15W fast charging with night mode.',
      price: 54.99,
      discount: 8,
      hsCode: '8504.40.00',
      category: 'Accessories',
      stock: 90,
      images: ['https://images.unsplash.com/photo-1591370874773-6702e8f12fd8?w=800&h=533&fit=crop&crop=entropy'],
      featured: false,
    },
    {
      title: 'Vytrion Bluetooth Tracker (4-pack)',
      slug: 'vytrion-bluetooth-tracker-4pack',
      description: 'Never lose your keys, wallet, or bag again. Compact Bluetooth trackers with 1-year battery and app support.',
      price: 34.99,
      discount: null,
      hsCode: '8543.70.99',
      category: 'Smart Home',
      stock: 150,
      images: ['https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800&h=533&fit=crop&crop=entropy'],
      featured: false,
    },
    {
      title: 'Vytrion Smart Plug (2-pack)',
      slug: 'vytrion-smart-plug-2pack',
      description: 'Wi-Fi enabled smart plugs with energy monitoring, voice control, and scheduling. Works with Alexa and Google Home.',
      price: 24.99,
      discount: null,
      hsCode: '8536.30.00',
      category: 'Smart Home',
      stock: 220,
      images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=533&fit=crop&crop=entropy'],
      featured: false,
    },
  ]

  // ── Seed a sample category tree (parent → child → grandchild) ─────────────
  // Names match the product `category` strings below so the /products sidebar
  // and header mega-menu show real, filterable branches.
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

  const categoryIdByName = new Map<string, string>()
  async function seedCategories(nodes: CatSeed[], parentId: string | null) {
    for (const node of nodes) {
      const cat = await prisma.category.upsert({
        where: { name: node.name },
        update: { parentId } as any,
        create: { name: node.name, parentId } as any,
      })
      categoryIdByName.set(node.name, cat.id)
      if (node.children?.length) await seedCategories(node.children, cat.id)
    }
  }
  await seedCategories(categoryTree, null)
  console.log(`✅ Seeded ${categoryIdByName.size} categories (with subcategories)`)

  for (const productData of productsData) {
    const { variants, ...productFields } = productData
    const categoryId = categoryIdByName.get(productFields.category) ?? null
    const product = await prisma.product.upsert({
      where: { slug: productFields.slug },
      update: {
        title: productFields.title,
        description: productFields.description,
        price: productFields.price,
        discount: productFields.discount,
        category: productFields.category,
        categoryId,
        stock: productFields.stock,
        images: productFields.images,
        featured: productFields.featured,
      },
      create: { ...productFields, categoryId },
    })
    console.log(`✅ Product: ${product.title}`)

    if (variants && variants.length > 0) {
      for (const v of variants) {
        await prisma.variant.upsert({
          where: { sku: v.sku },
          update: {
            price: v.price,
            comparePrice: v.comparePrice ?? null,
            stock: v.stock,
            attributes: v.attributes,
            position: v.position ?? 0,
          },
          create: {
            productId: product.id,
            sku: v.sku,
            price: v.price,
            comparePrice: v.comparePrice ?? null,
            stock: v.stock,
            attributes: v.attributes,
            images: v.images ? v.images : Prisma.JsonNull,
            position: v.position ?? 0,
          },
        })
      }
      console.log(`   ↳ ${variants.length} variants upserted`)
    }
  }

  // ── Shipping ───────────────────────────────────────────────────────────────

  // Global config: free shipping threshold
  const existingConfig = await (prisma as any).shippingConfig.findFirst()
  if (!existingConfig) {
    await (prisma as any).shippingConfig.create({
      data: { freeThreshold: 150, currency: 'USD' },
    })
  }
  console.log('✅ ShippingConfig seeded')

  const shippingZones = [
    {
      zone: 1,
      name: 'Major markets',
      label: 'Standard',
      fastLabel: 'Express',
      rate: 9.99,
      isDefault: false,
      countries: [
        'US', 'CA', 'MX',
        'GB', 'IE', 'DE', 'FR', 'IT', 'ES', 'PT',
        'NL', 'BE', 'LU', 'AT', 'CH',
        'SE', 'NO', 'DK', 'FI', 'IS',
        'AU', 'NZ',
        'JP', 'SG', 'KR', 'HK', 'TW',
      ],
    },
    {
      zone: 2,
      name: 'Secondary markets',
      label: 'Standard',
      fastLabel: 'Express',
      rate: 19.99,
      isDefault: false,
      countries: [
        'BR', 'AR', 'CL', 'CO', 'PE', 'UY', 'PY', 'BO', 'EC', 'VE',
        'CR', 'PA', 'GT', 'HN', 'SV', 'NI', 'BZ',
        'DO', 'CU', 'JM', 'TT', 'BB', 'BS', 'LC', 'VC', 'GD',
        'AG', 'DM', 'KN', 'HT', 'PR', 'TC', 'KY',
        'PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'HR', 'SI',
        'EE', 'LV', 'LT', 'GR', 'CY', 'MT',
        'RS', 'ME', 'MK', 'AL', 'BA', 'XK',
        'RU', 'UA', 'BY', 'MD', 'GE', 'AM', 'AZ',
        'TR', 'IL', 'JO', 'LB',
        'AE', 'SA', 'QA', 'KW', 'BH', 'OM',
        'EG', 'MA', 'TN', 'DZ', 'LY',
        'CN', 'TH', 'MY', 'ID', 'PH', 'VN', 'MM', 'KH', 'LA',
        'MN', 'KZ',
        'IN', 'PK', 'BD', 'LK', 'NP',
        'ZA', 'NG', 'KE', 'GH', 'ET', 'TZ', 'UG',
        'CI', 'CM', 'SN', 'MZ', 'ZW', 'ZM', 'AO',
        'MG', 'MU', 'RW', 'BW', 'NA',
      ],
    },
    {
      zone: 3,
      name: 'Rest of world',
      label: 'Standard',
      fastLabel: 'Express',
      rate: 29.99,
      isDefault: true,
      countries: [],
    },
  ]

  for (const z of shippingZones) {
    await (prisma as any).shippingZone.upsert({
      where: { zone: z.zone },
      update: { rate: z.rate, label: z.label, countries: z.countries },
      create: z,
    })
    console.log(`✅ ShippingZone ${z.zone}: ${z.name}`)
  }

  console.log('🎉 Seed completed successfully!')
  console.log('\n📝 Admin Credentials:')
  console.log('Email: vytrion@vytriontechnologies.com')
  console.log('Password: Admin123')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

