import { encryptText as encryptTextUtil, decryptText as decryptTextUtil } from './utils/crypto.ts';
import { SECRET_KEY } from '$app/env/private';

const buf = Buffer.from(SECRET_KEY, 'utf-8');

export function encryptText(plainText: string): string {
    return encryptTextUtil(plainText, buf);
}

export function decryptText(encryptedData: string): string {
    return decryptTextUtil(encryptedData, buf);
}
