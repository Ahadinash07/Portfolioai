// Zustand Portfolio Store — Portfolio builder state management
import { create } from 'zustand';

interface PortfolioState {
    activeTheme: string;
    sections: Record<string, any>;
    sectionOrder: string[];
    isDirty: boolean;
    previewDevice: 'desktop' | 'tablet' | 'mobile';
    setTheme: (theme: string) => void;
    updateSection: (key: string, data: any) => void;
    toggleSection: (key: string) => void;
    setSectionOrder: (order: string[]) => void;
    setPreviewDevice: (device: 'desktop' | 'tablet' | 'mobile') => void;
    markClean: () => void;
    reset: () => void;
}

export const usePortfolioStore = create<PortfolioState>((set) => ({
    activeTheme: 'cyberpunk',
    sections: {},
    sectionOrder: ['hero', 'about', 'skills', 'experience', 'projects', 'education', 'stats', 'contact'],
    isDirty: false,
    previewDevice: 'desktop',
    setTheme: (theme) => set({ activeTheme: theme, isDirty: true }),
    updateSection: (key, data) => set((s) => ({ sections: { ...s.sections, [key]: data }, isDirty: true })),
    toggleSection: (key) => set((s) => ({
        sections: { ...s.sections, [key]: { ...s.sections[key], enabled: !s.sections[key]?.enabled } },
        isDirty: true,
    })),
    setSectionOrder: (order) => set({ sectionOrder: order, isDirty: true }),
    setPreviewDevice: (device) => set({ previewDevice: device }),
    markClean: () => set({ isDirty: false }),
    reset: () => set({ activeTheme: 'cyberpunk', sections: {}, isDirty: false }),
}));
