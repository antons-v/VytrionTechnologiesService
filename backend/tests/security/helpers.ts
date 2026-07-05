import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../lib/prisma';
import bcrypt from 'bcryptjs';

/**
 * Mock NextRequest for testing
 */
export function mockRequest(url: string, method: string, body?: any, headers: Record<string, string> = {}, bypassRateLimit: boolean = false) {
    return new NextRequest(new URL(url, 'http://localhost:3000'), {
        method,
        headers: {
            'Content-Type': 'application/json',
            'x-forwarded-for': '127.0.0.1',
            'user-agent': bypassRateLimit ? `Test-UA-${Date.now()}-${Math.random()}` : 'Mozilla/5.0 (Test)',
            ...headers
        },
        body: body ? JSON.stringify(body) : undefined
    });
}

/**
 * Clean up test data
 */
export async function cleanupTestData(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
        await prisma.userSession.deleteMany({ where: { userId: user.id } });
        await prisma.loginAttempt.deleteMany({ where: { email } });
        await prisma.securityLog.deleteMany({ where: { userId: user.id } });
        await prisma.user.delete({ where: { id: user.id } });
    }
}

/**
 * Test result reporter
 */
export class TestReporter {
    results: { name: string; status: 'PASSED' | 'FAILED'; details?: string }[] = [];

    addResult(name: string, status: 'PASSED' | 'FAILED', details?: string) {
        this.results.push({ name, status, details });
        console.log(`[${status}] ${name}${details ? `: ${details}` : ''}`);
    }

    report() {
        console.log('\n==========================================');
        console.log('🛡️ SECURITY VERIFICATION REPORT');
        console.log('==========================================');

        const passed = this.results.filter(r => r.status === 'PASSED').length;
        const failed = this.results.filter(r => r.status === 'FAILED').length;

        this.results.forEach(r => {
            console.log(`${r.status === 'PASSED' ? '✅' : '❌'} ${r.name}`);
        });

        console.log('------------------------------------------');
        console.log(`TOTAL: ${this.results.length} | PASSED: ${passed} | FAILED: ${failed}`);
        console.log('==========================================\n');

        return failed === 0;
    }
}
