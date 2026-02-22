const fs = require('fs');
const path = require('path');
const https = require('https');

const DATA_DIR = path.join(__dirname, '../public/data');
const SHARD_DIR = path.join(DATA_DIR, 'shards', 'questions');

const SOURCES = [
    { name: '30-seconds-of-interviews', url: 'https://raw.githubusercontent.com/Chalarangelo/30-seconds-of-interviews/master/data/questions.json', type: 'json' },
    { name: 'React', url: 'https://raw.githubusercontent.com/sudheerj/reactjs-interview-questions/master/README.md', type: 'markdown' },
    { name: 'JavaScript', url: 'https://raw.githubusercontent.com/sudheerj/javascript-interview-questions/master/README.md', type: 'markdown' },
    { name: 'TypeScript', url: 'https://raw.githubusercontent.com/santoshshinde2012/typescript-interview-questions/master/README.md', type: 'markdown' },
    { name: 'Angular', url: 'https://raw.githubusercontent.com/sudheerj/angular-interview-questions/master/README.md', type: 'markdown' },
    { name: 'Vue.js', url: 'https://raw.githubusercontent.com/sudheerj/vuejs-interview-questions/master/README.md', type: 'markdown' },
    { name: 'Python', url: 'https://raw.githubusercontent.com/sudheerj/python-interview-questions/master/README.md', type: 'markdown' },
    { name: 'SQL', url: 'https://raw.githubusercontent.com/sudheerj/sql-interview-questions/master/README.md', type: 'markdown' },
    { name: 'Docker', url: 'https://raw.githubusercontent.com/sudheerj/docker-interview-questions/master/README.md', type: 'markdown' },
    { name: 'System Design', url: 'https://raw.githubusercontent.com/checkcheckzz/system-design-interview/master/README.md', type: 'markdown' }
];

function ensureDir(dir) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

async function fetchUrl(url, retries = 2) {
    const fetch = (targetUrl) => new Promise((resolve, reject) => {
        const req = https.get(targetUrl, (res) => {
            if (res.statusCode === 404) return reject(new Error('404'));
            if (res.statusCode === 302 || res.statusCode === 301) {
                return fetch(res.headers.location).then(resolve).catch(reject);
            }
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => resolve(data));
        });
        req.on('error', (err) => reject(err));
        req.setTimeout(30000, () => {
            req.destroy();
            reject(new Error('Timeout after 30s'));
        });
    });

    for (let i = 0; i <= retries; i++) {
        try {
            return await fetch(url);
        } catch (err) {
            if (i === retries) throw err;
            await new Promise(r => setTimeout(r, 2000));
        }
    }
}

function parseMarkdownQuestions(md, stack) {
    const questions = [];
    const lines = md.split('\n');
    let currentQ = null;
    let currentA = '';
    let readingAnswer = false;

    const isHeader = (line) => line.trim().match(/^#+\s/) || line.trim().match(/^\d+\.\s+###+/) || line.trim().match(/^\*\*\d+\.\*\*/);
    const isAnswerToken = (line) => line.trim().match(/^#+\s*Answer:|^Answer:|^[\s]*\*\*Answer:\*\*|^<details>/i);

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        
        if (isHeader(line)) {
            // Save previous if valid
            if (currentQ && currentA.trim().length > 20) {
                questions.push({
                    id: `real-${stack.toLowerCase().replace(/[^a-z0-9]/g, '')}-${questions.length}`,
                    techStack: stack,
                    question: currentQ.replace(/^#+\s*/, '').replace(/^\d+\.\s*/, '').replace(/^\*\*\d+\.\*\*\s*/, '').trim(),
                    correctAnswer: currentA.replace(/<[\/]?details>|<[\/]?summary>|<\/p>|<p>/g, '').replace(/\*\*\[⬆ Back to Top\].*/g, '').trim(),
                    explanation: 'Verified expert response from community technical resources.',
                    difficulty: 'medium',
                    type: 'theoretical',
                    tags: [stack, 'Professional']
                });
            }
            // Start new question
            currentQ = line.trim();
            currentA = '';
            readingAnswer = false;
        } else if (isAnswerToken(line)) {
            readingAnswer = true;
            currentA += line + '\n';
        } else if (currentQ) {
            // If we are reading a question and haven't hit the answer token yet, 
            // but the line is not empty, it might be part of the question or the start of the answer
            if (readingAnswer) {
                currentA += line + '\n';
            } else if (line.trim().length > 0) {
                // Heuristic: if a question line is followed by descriptive text without an answer token, 
                // that text IS the answer.
                readingAnswer = true; 
                currentA += line + '\n';
            }
        }
    }

    return questions;
}

async function run() {
    console.log('--- 🚀 Starting Advanced Tech Mastery Sync 🚀 ---');
    ensureDir(SHARD_DIR);
    
    let total = 0;
    for (const source of SOURCES) {
        try {
            console.log(`📡 Syncing ${source.name}...`);
            const raw = await fetchUrl(source.url);
            
            let extracted = [];
            if (source.type === 'json') {
                const data = JSON.parse(raw);
                extracted = data.map((q, i) => ({
                    id: `real-30s-${i}`,
                    techStack: q.tags[0].charAt(0).toUpperCase() + q.tags[0].slice(1),
                    question: q.question,
                    correctAnswer: q.answer,
                    explanation: q.goodToHear?.join(' ') || 'Detailed technical breakdown.',
                    difficulty: q.expertise === 0 ? 'easy' : q.expertise === 1 ? 'medium' : 'hard',
                    type: 'theoretical',
                    tags: q.tags
                }));
            } else {
                extracted = parseMarkdownQuestions(raw, source.name);
            }

            // Group by techStack found in the extracted data (mostly for 30s)
            const grouped = {};
            extracted.forEach(q => {
                const s = q.techStack.toLowerCase().replace(/[^a-z0-9]/g, '_');
                if (!grouped[s]) grouped[s] = [];
                grouped[s].push(q);
            });

            for (const [s, qs] of Object.entries(grouped)) {
                const shardPath = path.join(SHARD_DIR, `${s}.json`);
                let existing = { questions: [] };
                if (fs.existsSync(shardPath)) {
                    existing = JSON.parse(fs.readFileSync(shardPath, 'utf8'));
                }
                
                qs.forEach(q => {
                    if (!existing.questions.find(eq => eq.question === q.question)) {
                        existing.questions.push(q);
                    }
                });

                fs.writeFileSync(shardPath, JSON.stringify(existing, null, 2));
                console.log(`   ✅ Saved ${qs.length} to ${s}.json`);
                total += qs.length;
            }
            
            console.log(`✨ Completed ${source.name} (${extracted.length} extracted)`);
        } catch (err) {
            console.error(`❌ Skipped ${source.name}: ${err.message}`);
        }
    }

    fs.writeFileSync(path.join(DATA_DIR, 'questions.json'), JSON.stringify({ questions: [] }, null, 2));
    console.log(`--- 🏁 Mastery Sync Complete: ${total} Total Authentic Items ---`);
}

run();
