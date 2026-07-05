
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

/**
 * Generate 8 backup recovery codes (8-char strings)
 */
export function generateBackupCodes(): string[] {
    const codes: string[] = [];
    for (let i = 0; i < 8; i++) {
        codes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
    }
    return codes;
}

/**
 * Hash backup codes for secure storage
 */
export async function hashBackupCodes(codes: string[]): Promise<string[]> {
    return Promise.all(codes.map(code => bcrypt.hash(code, 10)));
}

/**
 * Verify if a provided code matches any stored hashed backup code
 */
export async function verifyAndUseBackupCode(providedCode: string, hashedCodes: string[]): Promise<{ isValid: boolean; remainingCodes: string[] }> {
    for (let i = 0; i < hashedCodes.length; i++) {
        const isMatch = await bcrypt.compare(providedCode.toUpperCase(), hashedCodes[i]);
        if (isMatch) {
            // Remove the used code
            const remaining = hashedCodes.filter((_, index) => index !== i);
            return { isValid: true, remainingCodes: remaining };
        }
    }
    return { isValid: false, remainingCodes: hashedCodes };
}
