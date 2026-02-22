'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WifiOff, Wifi, RefreshCw } from 'lucide-react';

export function OfflineIndicator() {
    const [isOnline, setIsOnline] = useState(true);
    const [justCameOnline, setJustCameOnline] = useState(false);

    useEffect(() => {
        setIsOnline(navigator.onLine);
        const handleOnline = () => { setIsOnline(true); setJustCameOnline(true); setTimeout(() => setJustCameOnline(false), 3000); };
        const handleOffline = () => { setIsOnline(false); setJustCameOnline(false); };
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => { window.removeEventListener('online', handleOnline); window.removeEventListener('offline', handleOffline); };
    }, []);

    if (isOnline && !justCameOnline) return null;

    return (
        <AnimatePresence>
            <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -50, opacity: 0 }}
                className={`fixed top-0 inset-x-0 z-[200] py-2 px-4 text-center text-xs font-medium flex items-center justify-center gap-2 ${
                    isOnline ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                }`}>
                {isOnline ? <><Wifi size={14} /> Back online — syncing changes...</> : <><WifiOff size={14} /> Working offline — changes will sync when connected</>}
            </motion.div>
        </AnimatePresence>
    );
}
