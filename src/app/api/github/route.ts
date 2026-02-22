import { NextResponse } from 'next/server';

const GITHUB_API = 'https://api.github.com';

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const username = searchParams.get('username');
    if (!username) return NextResponse.json({ error: 'Username required' }, { status: 400 });

    try {
        const [profileRes, reposRes] = await Promise.all([
            fetch(`${GITHUB_API}/users/${username}`, { headers: { 'User-Agent': 'PortfolioAI' } }),
            fetch(`${GITHUB_API}/users/${username}/repos?sort=stars&per_page=20`, { headers: { 'User-Agent': 'PortfolioAI' } }),
        ]);
        const profile = await profileRes.json();
        const repos = await reposRes.json();
        if (profile.message) return NextResponse.json({ error: profile.message }, { status: 404 });

        const languages: Record<string, number> = {};
        const repoList = Array.isArray(repos) ? repos : [];
        repoList.forEach((r: any) => { if (r.language) languages[r.language] = (languages[r.language] || 0) + 1; });

        return NextResponse.json({
            profile: { name: profile.name, bio: profile.bio, followers: profile.followers, following: profile.following, publicRepos: profile.public_repos, location: profile.location, blog: profile.blog, avatar: profile.avatar_url },
            repos: repoList.slice(0, 6).map((r: any) => ({ name: r.name, description: r.description, stars: r.stargazers_count, forks: r.forks_count, language: r.language, url: r.html_url, topics: r.topics || [] })),
            languages,
            totalStars: repoList.reduce((s: number, r: any) => s + (r.stargazers_count || 0), 0),
            topLanguage: Object.entries(languages).sort((a, b) => b[1] - a[1])[0]?.[0] || null,
        });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
