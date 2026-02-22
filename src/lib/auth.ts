import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import type { User } from '@/types';

const JWT_SECRET = process.env.JWT_SECRET || 'portfolioai-secret-key-2024';
const TOKEN_EXPIRY = '7d';

export async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
}

export function generateToken(user: Omit<User, 'password'>): string {
    return jwt.sign(
        { id: user.id, email: user.email, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: TOKEN_EXPIRY }
    );
}

export function verifyToken(token: string): { id: string; email: string; username: string; role: string } | null {
    try {
        return jwt.verify(token, JWT_SECRET) as { id: string; email: string; username: string; role: string };
    } catch {
        return null;
    }
}

export async function getSessionUser(): Promise<{ id: string; email: string; username: string; role: string } | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    if (!token) return null;
    return verifyToken(token);
}

export async function setSessionCookie(token: string) {
    const cookieStore = await cookies();
    cookieStore.set('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: '/',
    });
}

export async function clearSessionCookie() {
    const cookieStore = await cookies();
    cookieStore.delete('token');
}
