import { NextResponse } from 'next/server';
import { readJSON } from '@/lib/json-db';

export async function GET() {
    try {
        const data = readJSON<{ testimonials: any[] }>('testimonials.json');
        return NextResponse.json({ testimonials: data.testimonials || [] });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch testimonials' }, { status: 500 });
    }
}
