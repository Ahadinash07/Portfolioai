// JSON Encryption Layer — AES encryption using Web Crypto API
// Encrypt before saving, decrypt before reading

const ALGORITHM = 'AES-GCM';
const KEY_LENGTH = 256;

// Derive a key from a passphrase using PBKDF2
async function deriveKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
    const encoder = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
        'raw', encoder.encode(passphrase), 'PBKDF2', false, ['deriveKey']
    );
    return crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt: salt as any, iterations: 100000, hash: 'SHA-256' },
        keyMaterial,
        { name: ALGORITHM, length: KEY_LENGTH },
        false,
        ['encrypt', 'decrypt']
    );
}

// Encrypt data
export async function encryptData(data: any, passphrase: string = 'portfolioai-secret-key'): Promise<string> {
    const encoder = new TextEncoder();
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(passphrase, salt);

    const plaintext = encoder.encode(JSON.stringify(data));
    const ciphertext = await crypto.subtle.encrypt(
        { name: ALGORITHM, iv }, key, plaintext
    );

    // Combine salt + iv + ciphertext into one base64 string
    const combined = new Uint8Array(salt.length + iv.length + new Uint8Array(ciphertext).length);
    combined.set(salt, 0);
    combined.set(iv, salt.length);
    combined.set(new Uint8Array(ciphertext), salt.length + iv.length);

    return btoa(String.fromCharCode(...combined));
}

// Decrypt data
export async function decryptData<T = any>(encrypted: string, passphrase: string = 'portfolioai-secret-key'): Promise<T> {
    const decoder = new TextDecoder();
    const combined = Uint8Array.from(atob(encrypted), c => c.charCodeAt(0));

    const salt = combined.slice(0, 16);
    const iv = combined.slice(16, 28);
    const ciphertext = combined.slice(28);

    const key = await deriveKey(passphrase, salt);
    const plaintext = await crypto.subtle.decrypt(
        { name: ALGORITHM, iv }, key, ciphertext
    );

    return JSON.parse(decoder.decode(plaintext)) as T;
}

// Check if a string is encrypted (base64-like)
export function isEncrypted(data: string): boolean {
    try {
        const decoded = atob(data);
        return decoded.length > 28; // salt(16) + iv(12) + at least some data
    } catch {
        return false;
    }
}

// Encrypt localStorage item
export async function encryptLocalStorage(key: string, data: any): Promise<void> {
    const encrypted = await encryptData(data);
    localStorage.setItem(key, encrypted);
}

// Decrypt localStorage item
export async function decryptLocalStorage<T = any>(key: string): Promise<T | null> {
    const encrypted = localStorage.getItem(key);
    if (!encrypted) return null;
    try {
        return await decryptData<T>(encrypted);
    } catch {
        return null;
    }
}
