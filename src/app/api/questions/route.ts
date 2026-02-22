import { NextResponse } from 'next/server';
import { readJSON, getPaginated } from '@/lib/json-db';
import { getQuestionShardPath, SUPPORTED_SHARDS } from '@/lib/sharding-util';
import type { Question } from '@/types';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const techStack = searchParams.get('techStack');
        const difficulty = searchParams.get('difficulty');
        const type = searchParams.get('type');
        const search = searchParams.get('search');
        const page = parseInt(searchParams.get('page') || '1');
        const pageSize = parseInt(searchParams.get('pageSize') || '20');

        let allQuestions: Question[] = [];

        // Determine which shards to load for the "millions" scale
        let shardsToLoad: string[] = [];
        if (techStack && techStack !== 'All') {
            shardsToLoad = techStack.split(',');
        } else {
            // Load a representative sample of shards if "All" is selected
            // Loading every single shard might be slow, so we take the top trending ones
            shardsToLoad = SUPPORTED_SHARDS.slice(0, 8);
        }

        for (const stack of shardsToLoad) {
            const shardPath = getQuestionShardPath(stack);
            try {
                const shardData = readJSON<{ questions: Question[] }>(shardPath);
                if (shardData.questions) {
                    allQuestions.push(...shardData.questions);
                }
            } catch (err) {
                // Ignore missing shards
            }
        }

        // Apply Filters & Search
        let filtered = allQuestions;

        if (difficulty && difficulty !== 'mixed') {
            filtered = filtered.filter((q) => q.difficulty === difficulty);
        }
        if (type && type !== 'mixed') {
            filtered = filtered.filter((q) => q.type === type);
        }
        if (search) {
            const query = search.toLowerCase();
            filtered = filtered.filter((q) =>
                q.question.toLowerCase().includes(query) ||
                q.techStack.toLowerCase().includes(query) ||
                q.category?.toLowerCase().includes(query)
            );
        }

        // Server-Side Pagination for smooth UI
        const paginatedData = getPaginated(filtered, page, pageSize);

        return NextResponse.json({
            questions: paginatedData.items,
            total: paginatedData.total,
            page,
            totalPages: paginatedData.totalPages
        });
    } catch (err) {
        console.error('Questions API Error:', err);
        return NextResponse.json({ error: 'Failed to fetch questions' }, { status: 500 });
    }
}
