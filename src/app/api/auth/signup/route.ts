import { NextResponse } from 'next/server';
import { readJSON, writeJSON } from '@/lib/json-db';
import { hashPassword, generateToken, setSessionCookie } from '@/lib/auth';
import { v4 as uuidv4 } from 'uuid';
import type { User } from '@/types';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, email, password, username, techStack, experienceLevel } = body;

        if (!name || !email || !password || !username) {
            return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
        }

        const data = readJSON<{ users: User[] }>('users.json');
        if (!data.users) data.users = [];

        if (data.users.find((u) => u.email === email)) {
            return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
        }
        if (data.users.find((u) => u.username === username)) {
            return NextResponse.json({ error: 'Username already taken' }, { status: 409 });
        }

        const hashedPassword = await hashPassword(password);
        const newUser: User = {
            id: uuidv4(),
            name,
            email,
            password: hashedPassword,
            username,
            avatar: '',
            role: 'user',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            techStack: techStack || [],
            experienceLevel: experienceLevel || 'junior',
            location: '',
            githubUsername: '',
            website: '',
            bio: '',
            resumeId: null,
            portfolioId: null,
            xp: 100,
            rank: 'Intern',
            streak: 0,
            lastLoginDate: new Date().toISOString(),
            interviewCount: 0,
            avgScore: 0,
            avgInterviewScore: 0,
            badges: [],
            preferences: { theme: 'dark', animationIntensity: 'rich', emailNotifications: true },
        };

        data.users.push(newUser);
        writeJSON('users.json', data);

        const { password: _, ...userWithoutPassword } = newUser;
        const token = generateToken(userWithoutPassword as Omit<User, 'password'>);
        await setSessionCookie(token);

        return NextResponse.json({ user: userWithoutPassword, token }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
