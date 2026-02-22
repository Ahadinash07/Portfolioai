// useXP Hook — XP tracking and achievement checking
'use client';
import { useState, useCallback } from 'react';
import { useAuth } from './useAuth';
import { awardXP, checkAchievements, getXPProgress, getRank, type XPAction } from '@/lib/xp-engine';
import { toast } from 'sonner';

export function useXP() {
    const { user } = useAuth();
    const xp = user?.xp || 0;

    const addXP = useCallback(async (action: XPAction) => {
        if (!user?.id) return;
        const result = awardXP(xp, action);
        try {
            await fetch(`/api/users/${user.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ xp: result.newXP }),
            });
            toast.success(`+${result.xpGained} XP!`);
            if (result.leveledUp) {
                toast.success(`🎉 Ranked up to ${result.newRank}!`);
            }
        } catch { /* silent */ }
    }, [user?.id, xp]);

    const checkBadges = useCallback(() => {
        if (!user) return [];
        return checkAchievements(user);
    }, [user]);

    return {
        xp,
        rank: getRank(xp),
        progress: getXPProgress(xp),
        addXP,
        checkBadges,
    };
}
