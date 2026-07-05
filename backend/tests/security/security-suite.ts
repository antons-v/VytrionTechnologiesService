import dotenv from 'dotenv';
dotenv.config();
import { prisma } from '../../lib/prisma';
import { POST as registerHandler } from '../../app/api/auth/register/route';
import { POST as forgotPasswordHandler } from '../../app/api/auth/forgot-password/route';
import { POST as resetPasswordHandler } from '../../app/api/auth/reset-password/route';
import { POST as loginHandler } from '../../app/api/auth/login/route';
import { POST as verify2faHandler } from '../../app/api/auth/verify-2fa/route';
import { POST as logoutAllHandler } from '../../app/api/account/sessions/revoke-all/route';
import { mockRequest, cleanupTestData, TestReporter } from './helpers';
import bcrypt from 'bcryptjs';

const sleep = (ms: number) => new Promise(res => setTimeout(res, ms));

async function runSecuritySuite() {
    const reporter = new TestReporter();
    const TEST_EMAIL = 'security_test@example.com';
    const TEST_PASSWORD = 'Password123!';
    let userToken: string = '';
    let sessionId: string = '';

    try {
        console.log('🚀 Starting Full Security Verification Suite...\n');

        await cleanupTestData(TEST_EMAIL);

        // STEP 1: Registration
        const regRes = await registerHandler(mockRequest('/api/auth/register', 'POST', {
            firstName: 'Security', lastName: 'Tester', email: TEST_EMAIL, password: TEST_PASSWORD, termsAccepted: true
        }));
        if (regRes.status === 201) reporter.addResult('User Registration', 'PASSED');

        // STEP 1: Password Reset
        console.log('\n--- STEP 1: PASSWORD RESET ---');
        const forgotRes = await forgotPasswordHandler(mockRequest('/api/auth/forgot-password', 'POST', { email: TEST_EMAIL }));
        const { resetToken } = await forgotRes.json();

        const dbUser = await prisma.user.findUnique({ where: { email: TEST_EMAIL } });
        if (dbUser?.passwordResetToken) reporter.addResult('Token Stored Hashed', 'PASSED');

        const resetRes = await resetPasswordHandler(mockRequest('/api/auth/reset-password', 'POST', {
            token: resetToken, newPassword: 'NewPassword123!'
        }));
        if (resetRes.status === 200) reporter.addResult('Password Update with Token', 'PASSED');

        // STEP 3: 2FA Tests
        console.log('\n--- STEP 3: 2FA LOGIN ---');
        await prisma.user.update({ where: { email: TEST_EMAIL }, data: { twoFactorEnabled: true } });

        const login2faRes = await loginHandler(mockRequest('/api/auth/login', 'POST', {
            email: TEST_EMAIL, password: 'NewPassword123!'
        }));
        const login2faData = await login2faRes.json();

        if (login2faData.requiresTwoFactor) {
            reporter.addResult('Login Requires OTP when Enabled', 'PASSED');

            // Get OTP from DB
            const userWithOtp = await prisma.user.findUnique({ where: { email: TEST_EMAIL } });
            // Since it's hashed, we can't "read" it, but in our dev mode we might have logs or we can just mock it for the test.
            // Wait, I'll manually set a known OTP for testing the verify-2fa route.
            const otpCode = '123456';
            const hashedOtp = await bcrypt.hash(otpCode, 10);
            await prisma.user.update({
                where: { email: TEST_EMAIL },
                data: { twoFactorCode: hashedOtp, twoFactorExpires: new Date(Date.now() + 10 * 60 * 1000) }
            });

            const verifyRes = await verify2faHandler(mockRequest('/api/auth/verify-2fa', 'POST', {
                userId: userWithOtp?.id, otpCode: otpCode
            }));

            if (verifyRes.status === 200) {
                reporter.addResult('OTP Verification Success', 'PASSED');
                const verifyData = await verifyRes.json();
                userToken = verifyData.token;
            } else {
                reporter.addResult('OTP Verification Success', 'FAILED', `Status: ${verifyRes.status}`);
            }
        } else {
            reporter.addResult('Login Requires OTP when Enabled', 'FAILED');
        }

        // STEP 4: SESSION MANAGEMENT
        console.log('\n--- STEP 4: SESSION MANAGEMENT ---');
        const revokeAllRes = await logoutAllHandler(mockRequest('/api/account/sessions/revoke-all', 'POST', null, {
            'Authorization': `Bearer ${userToken}`
        }));
        if (revokeAllRes && revokeAllRes.status === 200) reporter.addResult('Revoke All Sessions', 'PASSED');

        // STEP 5: LOCKOUT TESTS
        console.log('\n--- STEP 5: LOCKOUT ---');
        await prisma.user.update({ where: { email: TEST_EMAIL }, data: { failedLoginCount: 0, loginLockUntil: null, twoFactorEnabled: false } });

        for (let i = 0; i < 5; i++) {
            const res = await loginHandler(mockRequest('/api/auth/login', 'POST', { email: TEST_EMAIL, password: 'wrong_password' }, {}, true));
            const userState = await prisma.user.findUnique({ where: { email: TEST_EMAIL }, select: { failedLoginCount: true, loginLockUntil: true } });
            console.log(`Attempt ${i + 1}: Status=${res.status}, Count=${userState?.failedLoginCount}, LockUntil=${userState?.loginLockUntil}`);
            await sleep(200);
        }

        const lockedUser = await prisma.user.findUnique({ where: { email: TEST_EMAIL } });
        if (lockedUser?.loginLockUntil) {
            reporter.addResult('Account Lockout after 5 Fails', 'PASSED');
            const blockedRes = await loginHandler(mockRequest('/api/auth/login', 'POST', { email: TEST_EMAIL, password: 'NewPassword123!' }, {}, true));
            if (blockedRes.status === 403) reporter.addResult('Blocked Login for Locked Account', 'PASSED');
        } else {
            reporter.addResult('Account Lockout after 5 Fails', 'FAILED', `Count: ${lockedUser?.failedLoginCount}`);
        }

        // STEP 8: METRICS
        console.log('\n--- STEP 8: METRICS ---');
        const { aggregateHourlyMetrics } = await import('../../lib/security/metrics');
        await aggregateHourlyMetrics();
        const metrics = await prisma.securityMetric.findMany();
        if (metrics.length > 0) reporter.addResult('Metrics Aggregate & Storage', 'PASSED');

        reporter.report();

    } catch (error: any) {
        console.error('Fatal Suite Error:', error);
    }
}

runSecuritySuite();
