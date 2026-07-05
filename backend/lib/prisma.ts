import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof buildPrismaClient> | undefined
}

const CONNECTION_ERROR_CODES = new Set(['P1001', 'P1002', 'P1008', 'P2024'])

function isConnectionError(error: any): boolean {
  if (CONNECTION_ERROR_CODES.has(error?.code)) return true
  const msg: string = error?.message ?? ''
  return (
    msg.includes('ECONNRESET') ||
    msg.includes('ECONNREFUSED') ||
    msg.includes('connection') ||
    msg.includes('terminated unexpectedly') ||
    msg.includes('Connection pool timeout')
  )
}

function buildPrismaClient() {
  const client = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    datasources: { db: { url: process.env.DATABASE_URL } },
  })

  // Per-query reconnect: catches stale connections after Neon hibernation
  return client.$extends({
    query: {
      async $allOperations({ args, query }: { args: any; query: (args: any) => Promise<any> }) {
        try {
          return await query(args)
        } catch (error: any) {
          if (!isConnectionError(error)) throw error
          console.warn('[Prisma] Connection error detected, reconnecting…', error.code ?? error.message)
          await client.$disconnect()
          await new Promise(r => setTimeout(r, 500))
          await client.$connect()
          return query(args)
        }
      },
    },
  })
}

export const prisma = globalForPrisma.prisma ?? buildPrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

