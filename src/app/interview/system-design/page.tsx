'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Zap, CheckCircle, XCircle, Layers, Shield, Gauge, ChevronRight, Clock, RotateCcw, List } from 'lucide-react';
import { pageVariants, staggerContainer, staggerItem } from '@/lib/animations';

const COMPONENTS = [
    { category: 'Client', items: [{ id: 'client', label: 'Client/Browser', icon: '🖥️' }, { id: 'mobile', label: 'Mobile App', icon: '📱' }] },
    { category: 'Networking', items: [{ id: 'lb', label: 'Load Balancer', icon: '⚖️' }, { id: 'cdn', label: 'CDN', icon: '🌐' }, { id: 'gateway', label: 'API Gateway', icon: '🚪' }, { id: 'dns', label: 'DNS', icon: '📡' }] },
    { category: 'Services', items: [{ id: 'service', label: 'App Service', icon: '⚙️' }, { id: 'worker', label: 'Worker', icon: '👷' }, { id: 'auth', label: 'Auth Service', icon: '🔐' }, { id: 'search', label: 'Search Service', icon: '🔍' }] },
    { category: 'Database', items: [{ id: 'sql', label: 'SQL DB', icon: '🗄️' }, { id: 'nosql', label: 'NoSQL DB', icon: '📦' }, { id: 'cache', label: 'Redis Cache', icon: '⚡' }, { id: 'storage', label: 'Object Storage', icon: '💾' }] },
    { category: 'Messaging', items: [{ id: 'queue', label: 'Message Queue', icon: '📬' }, { id: 'stream', label: 'Event Stream', icon: '🌊' }, { id: 'ws', label: 'WebSocket', icon: '🔌' }] },
    { category: 'Monitoring', items: [{ id: 'monitor', label: 'Monitoring', icon: '📊' }, { id: 'logs', label: 'Log Aggregator', icon: '📝' }, { id: 'alert', label: 'Alerting', icon: '🔔' }] },
];

const QUESTIONS = [
    { id: 'sd1', title: 'Design a URL Shortener', difficulty: 'Medium', timeLimit: 30, requirements: ['Short URL generation', 'Redirect to original', 'Click analytics', 'Custom aliases'] },
    { id: 'sd2', title: 'Design Twitter/X', difficulty: 'Hard', timeLimit: 45, requirements: ['Post tweets', 'News feed', 'Follow system', 'Trending topics', 'Search'] },
    { id: 'sd3', title: 'Design YouTube', difficulty: 'Hard', timeLimit: 45, requirements: ['Upload & stream video', 'Adaptive bitrate', 'Search & recommendations', 'Comments/likes'] },
    { id: 'sd4', title: 'Design WhatsApp', difficulty: 'Hard', timeLimit: 45, requirements: ['1-on-1 chat', 'Group chats', 'Media sharing', 'E2E encryption', 'Read receipts'] },
    { id: 'sd5', title: 'Design Uber', difficulty: 'Hard', timeLimit: 45, requirements: ['Rider-driver matching', 'Real-time location', 'Fare estimation', 'Surge pricing'] },
];

type PlacedNode = { id: string; label: string; icon: string; x: number; y: number; };
type Connection = { from: string; to: string; label: string; };

export default function SystemDesignPage() {
    const [selectedQ, setSelectedQ] = useState<typeof QUESTIONS[0] | null>(null);
    const [nodes, setNodes] = useState<PlacedNode[]>([]);
    const [connections, setConnections] = useState<Connection[]>([]);
    const [connectMode, setConnectMode] = useState<string | null>(null);
    const [evaluated, setEvaluated] = useState<Record<string, number> | null>(null);
    const [tab, setTab] = useState<'questions' | 'canvas'>('questions');
    const [dragItem, setDragItem] = useState<string | null>(null);

    const addNode = (item: { id: string; label: string; icon: string }) => {
        const newNode: PlacedNode = { id: `${item.id}-${Date.now()}`, label: item.label, icon: item.icon, x: 200 + Math.random() * 400, y: 100 + Math.random() * 300 };
        setNodes(p => [...p, newNode]);
    };

    const handleCanvasClick = (nodeId: string) => {
        if (!connectMode) { setConnectMode(nodeId); return; }
        if (connectMode === nodeId) { setConnectMode(null); return; }
        setConnections(p => [...p, { from: connectMode, to: nodeId, label: 'HTTP' }]);
        setConnectMode(null);
    };

    const evaluateDesign = () => {
        const scores: Record<string, number> = {};
        const hasLB = nodes.some(n => n.label.includes('Load Balancer'));
        const hasCache = nodes.some(n => n.label.includes('Cache') || n.label.includes('Redis'));
        const hasDB = nodes.some(n => n.label.includes('DB') || n.label.includes('SQL'));
        const hasQueue = nodes.some(n => n.label.includes('Queue') || n.label.includes('Stream'));
        const hasCDN = nodes.some(n => n.label.includes('CDN'));
        const hasMonitor = nodes.some(n => n.label.includes('Monitor'));
        const hasAuth = nodes.some(n => n.label.includes('Auth'));

        scores.scalability = (hasLB ? 25 : 0) + (hasCache ? 25 : 0) + (hasCDN ? 25 : 0) + (nodes.length > 5 ? 25 : 10);
        scores.reliability = (hasQueue ? 30 : 0) + (hasDB ? 25 : 0) + (connections.length > 3 ? 25 : 10) + (nodes.length > 4 ? 20 : 5);
        scores.performance = (hasCache ? 35 : 0) + (hasCDN ? 30 : 0) + (hasLB ? 20 : 0) + 15;
        scores.security = (hasAuth ? 40 : 0) + (hasLB ? 20 : 0) + (hasMonitor ? 20 : 10) + 20;
        scores.completeness = Math.min(100, (nodes.length * 8) + (connections.length * 6) + ((selectedQ?.requirements.length || 0) > 3 ? 20 : 0));
        setEvaluated(scores);
    };

    return (
        <motion.div variants={pageVariants} initial="initial" animate="animate" className="p-6 max-w-[1400px] mx-auto">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl animated-gradient flex items-center justify-center"><Brain className="w-6 h-6 text-white" /></div>
                <div>
                    <h1 className="text-2xl font-bold">System Design Whiteboard</h1>
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">Drag components, draw connections, get evaluated</p>
                </div>
            </div>

            <div className="flex gap-2 mb-6">
                <button onClick={() => setTab('questions')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === 'questions' ? 'animated-gradient text-white' : 'bg-[hsl(var(--muted))]'}`}><List className="w-4 h-4 inline mr-1" /> Problems</button>
                <button onClick={() => setTab('canvas')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === 'canvas' ? 'animated-gradient text-white' : 'bg-[hsl(var(--muted))]'}`}><Layers className="w-4 h-4 inline mr-1" /> Canvas</button>
            </div>

            <AnimatePresence mode="wait">
                {tab === 'questions' && (
                    <motion.div key="qs" variants={staggerContainer} initial="initial" animate="animate" exit={{ opacity: 0 }} className="grid md:grid-cols-2 gap-4">
                        {QUESTIONS.map(q => (
                            <motion.div key={q.id} variants={staggerItem} className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-5 hover:border-[hsl(var(--primary))] transition-all cursor-pointer"
                                onClick={() => { setSelectedQ(q); setNodes([]); setConnections([]); setEvaluated(null); setTab('canvas'); }}>
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="font-semibold">{q.title}</h3>
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${q.difficulty === 'Hard' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{q.difficulty}</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-[hsl(var(--muted-foreground))] mb-3"><Clock className="w-3 h-3" /> {q.timeLimit} min</div>
                                <div className="flex flex-wrap gap-1">{q.requirements.map(r => <span key={r} className="px-2 py-0.5 rounded-full text-xs bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]">{r}</span>)}</div>
                                <div className="mt-3 text-xs text-[hsl(var(--primary))] flex items-center gap-1">Start Challenge <ChevronRight className="w-3 h-3" /></div>
                            </motion.div>
                        ))}
                    </motion.div>
                )}

                {tab === 'canvas' && (
                    <motion.div key="cv" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-[260px_1fr] gap-4">
                        {/* Component Library */}
                        <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 max-h-[70vh] overflow-y-auto space-y-4">
                            <h3 className="font-semibold text-sm">Components</h3>
                            {COMPONENTS.map(cat => (
                                <div key={cat.category}>
                                    <p className="text-xs font-medium text-[hsl(var(--muted-foreground))] mb-1">{cat.category}</p>
                                    <div className="grid grid-cols-2 gap-1">{cat.items.map(item => (
                                        <button key={item.id} onClick={() => addNode(item)} className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs border border-[hsl(var(--border))] hover:bg-[hsl(var(--primary)/0.1)] hover:border-[hsl(var(--primary))] transition-all">
                                            <span>{item.icon}</span> {item.label.length > 10 ? item.label.slice(0, 10) + '…' : item.label}
                                        </button>
                                    ))}</div>
                                </div>
                            ))}

                            {selectedQ && (
                                <div className="border-t border-[hsl(var(--border))] pt-3 space-y-2">
                                    <h4 className="font-semibold text-xs">{selectedQ.title}</h4>
                                    <ul className="space-y-1">{selectedQ.requirements.map(r => <li key={r} className="text-xs flex items-center gap-1"><CheckCircle className="w-3 h-3 text-green-400" /> {r}</li>)}</ul>
                                </div>
                            )}

                            <div className="border-t border-[hsl(var(--border))] pt-3 space-y-2">
                                <button onClick={evaluateDesign} className="w-full px-3 py-2 rounded-lg animated-gradient text-white text-xs font-bold">Evaluate Design</button>
                                <button onClick={() => { setNodes([]); setConnections([]); setEvaluated(null); }} className="w-full px-3 py-2 rounded-lg border border-[hsl(var(--border))] text-xs"><RotateCcw className="w-3 h-3 inline mr-1" /> Reset</button>
                            </div>
                        </div>

                        {/* Canvas Area */}
                        <div className="space-y-4">
                            <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] relative overflow-hidden" style={{ height: '500px', backgroundImage: 'radial-gradient(circle, hsl(var(--muted-foreground)/0.1) 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
                                {connectMode && <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-blue-500/20 text-blue-400 text-xs px-3 py-1 rounded-full z-10">🔗 Click another node to connect</div>}

                                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                                    {connections.map((conn, i) => {
                                        const fromNode = nodes.find(n => n.id === conn.from);
                                        const toNode = nodes.find(n => n.id === conn.to);
                                        if (!fromNode || !toNode) return null;
                                        return <g key={i}>
                                            <line x1={fromNode.x + 40} y1={fromNode.y + 20} x2={toNode.x + 40} y2={toNode.y + 20} stroke="hsl(var(--primary))" strokeWidth={2} strokeDasharray="6,3" />
                                            <text x={(fromNode.x + toNode.x) / 2 + 40} y={(fromNode.y + toNode.y) / 2 + 10} fill="hsl(var(--muted-foreground))" fontSize={10} textAnchor="middle">{conn.label}</text>
                                        </g>;
                                    })}
                                </svg>

                                {nodes.map(node => (
                                    <motion.div key={node.id} drag dragMomentum={false}
                                        onDragEnd={(_, info) => setNodes(p => p.map(n => n.id === node.id ? { ...n, x: n.x + info.offset.x, y: n.y + info.offset.y } : n))}
                                        className={`absolute cursor-grab active:cursor-grabbing flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-all ${connectMode === node.id ? 'border-blue-500 bg-blue-500/10 ring-2 ring-blue-500' : 'border-[hsl(var(--border))] bg-[hsl(var(--background))]'}`}
                                        style={{ left: node.x, top: node.y }} onClick={() => handleCanvasClick(node.id)}>
                                        <span className="text-base">{node.icon}</span> {node.label}
                                    </motion.div>
                                ))}

                                {nodes.length === 0 && <div className="absolute inset-0 flex items-center justify-center text-sm text-[hsl(var(--muted-foreground))]">Click components on the left to add them to the canvas</div>}
                            </div>

                            {/* Evaluation Results */}
                            {evaluated && (
                                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-5">
                                    <h3 className="font-semibold mb-4 flex items-center gap-2"><Zap className="w-4 h-4 text-yellow-400" /> Design Evaluation</h3>
                                    <div className="grid grid-cols-5 gap-3">
                                        {Object.entries(evaluated).map(([key, score]) => (
                                            <div key={key} className="text-center">
                                                <div className={`text-2xl font-mono font-black ${score >= 70 ? 'text-green-400' : score >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>{score}</div>
                                                <div className="text-xs capitalize text-[hsl(var(--muted-foreground))]">{key}</div>
                                                <div className="h-1.5 rounded-full bg-[hsl(var(--muted))] mt-1 overflow-hidden">
                                                    <motion.div initial={{ width: 0 }} animate={{ width: `${score}%` }} transition={{ duration: 1 }} className={`h-full rounded-full ${score >= 70 ? 'bg-green-500' : score >= 40 ? 'bg-yellow-500' : 'bg-red-500'}`} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-4 text-center">
                                        <div className="text-3xl font-black">{Math.round(Object.values(evaluated).reduce((s, v) => s + v, 0) / 5)}<span className="text-sm font-normal text-[hsl(var(--muted-foreground))]">/100 overall</span></div>
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
