import { NextResponse } from 'next/server';
import { readJSON } from '@/lib/json-db';
import { comparePassword, generateToken, setSessionCookie } from '@/lib/auth';
import type { User } from '@/types';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
        }

        const data = readJSON<{ users: User[] }>('users.json');
        const user = data.users?.find((u) => u.email === email);

        if (!user) {
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        const isValid = await comparePassword(password, user.password);
        if (!isValid) {
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        const { password: _, ...userWithoutPassword } = user;
        const token = generateToken(userWithoutPassword as Omit<User, 'password'>);
        await setSessionCookie(token);

        return NextResponse.json({ user: userWithoutPassword, token });
    } catch (error) {
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
