import { NextResponse } from 'next/server';

export async function GET() {
    try {
        // Fetch top stories from HN
        const topStoriesRes = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json?print=pretty');
        const storyIds = await topStoriesRes.json();

        // Get details for top 10
        const stories = await Promise.all(
            storyIds.slice(0, 15).map(async (id: number) => {
                const res = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json?print=pretty`);
                return res.json();
            })
        );

        // Filter for career/interview related or just tech trends
        const filtered = stories.filter(s =>
            s.title.toLowerCase().includes('interview') ||
            s.title.toLowerCase().includes('career') ||
            s.title.toLowerCase().includes('job') ||
            s.title.toLowerCase().includes('hiring') ||
            s.title.toLowerCase().includes('dev') ||
            s.title.toLowerCase().includes('software')
        ).slice(0, 5);

        // Fallback if none found
        if (filtered.length === 0) {
            return NextResponse.json({
                news: stories.slice(0, 5).map(s => ({
                    title: s.title,
                    url: s.url || `https://news.ycombinator.com/item?id=${s.id}`,
                    time: new Date(s.time * 1000).toLocaleDateString()
                }))
            });
        }

        return NextResponse.json({
            news: filtered.map(s => ({
                title: s.title,
                url: s.url || `https://news.ycombinator.com/item?id=${s.id}`,
                time: new Date(s.time * 1000).toLocaleDateString()
            }))
        });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch news' }, { status: 500 });
    }
}
