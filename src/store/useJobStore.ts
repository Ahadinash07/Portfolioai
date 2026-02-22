// Zustand Job Tracker Store — Kanban board state management
import { create } from 'zustand';

type JobStatus = 'wishlist' | 'applied' | 'screening' | 'technical' | 'final' | 'offer' | 'closed';

interface JobApplication {
    id: string;
    company: string;
    role: string;
    status: JobStatus;
    priority: 'high' | 'medium' | 'low';
    appliedDate: string;
    matchScore?: number;
    [key: string]: any;
}

interface JobState {
    applications: JobApplication[];
    filter: { status?: JobStatus; priority?: string; search: string };
    viewMode: 'kanban' | 'list';
    setApplications: (apps: JobApplication[]) => void;
    addApplication: (app: JobApplication) => void;
    updateStatus: (id: string, status: JobStatus) => void;
    removeApplication: (id: string) => void;
    setFilter: (filter: Partial<JobState['filter']>) => void;
    setViewMode: (mode: 'kanban' | 'list') => void;
    getByStatus: (status: JobStatus) => JobApplication[];
}

export const useJobStore = create<JobState>((set, get) => ({
    applications: [],
    filter: { search: '' },
    viewMode: 'kanban',
    setApplications: (applications) => set({ applications }),
    addApplication: (app) => set((s) => ({ applications: [...s.applications, app] })),
    updateStatus: (id, status) => set((s) => ({
        applications: s.applications.map(a => a.id === id ? { ...a, status, updatedAt: new Date().toISOString() } : a),
    })),
    removeApplication: (id) => set((s) => ({ applications: s.applications.filter(a => a.id !== id) })),
    setFilter: (filter) => set((s) => ({ filter: { ...s.filter, ...filter } })),
    setViewMode: (mode) => set({ viewMode: mode }),
    getByStatus: (status) => get().applications.filter(a => a.status === status),
}));
