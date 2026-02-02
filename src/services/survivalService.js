/**
 * SurvivalService
 * @description Handles data persistence and business logic simulations.
 * Acts as an adapter: The app calls these methods, unaware if it's LocalStorage or an API.
 */

const STORAGE_KEYS = {
    USER: 'survivor_data',
    STATS: 'survivor_stats'
};

const DEFAULT_STATS = {
    xp: 0,
    level: 1
};

export const LEVELS = {
    1: {
        name: "Pizza-Amigo",
        minXp: 0,
        discount: 0,
        icon: "🍕",
        image: "/assets/ranks/1.webp",
        color: "#8B4513", // Marrón rústico
        animation: "pulse"
    },
    2: {
        name: "Pizza-Lover",
        minXp: 3,
        discount: 0.05,
        icon: "📦",
        image: "/assets/ranks/2.webp",
        color: "#CD853F", // Cardboard tan
        animation: "shimmer"
    },
    3: {
        name: "Pizza-VIP",
        minXp: 7,
        discount: 0.10,
        icon: "🥈",
        image: "/assets/ranks/3.webp",
        color: "#A9A9A9", // Plata gastada
        animation: "glow"
    },
    4: {
        name: "Pizza-Star",
        minXp: 11,
        discount: 0.15,
        icon: "🌟",
        image: "/assets/ranks/4.webp",
        color: "#4682B4", // Steel blue glow
        animation: "rotate"
    },
    5: {
        name: "Pizza-Legend",
        minXp: 15,
        discount: 0.20,
        icon: "👑",
        image: "/assets/ranks/5.webp",
        color: "#D4AF37", // Oro real
        animation: "sparkle"
    }
};

export const survivalService = {
    // --- User Management ---
    getSurvivor: async () => {
        // Simulate API delay
        return new Promise(resolve => {
            const data = localStorage.getItem(STORAGE_KEYS.USER);
            resolve(data ? JSON.parse(data) : null);
        });
    },

    registerSurvivor: async (name) => {
        const user = { name, joinDate: new Date().toISOString() };
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
        localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(DEFAULT_STATS));
        return user;
    },

    // --- Stats Management ---
    getStats: async () => {
        const data = localStorage.getItem(STORAGE_KEYS.STATS);
        return data ? JSON.parse(data) : { ...DEFAULT_STATS, lastFed: Date.now() };
    },

    updateStats: async (newStats) => {
        // Here we handle Level Up Logic
        let finalStats = { ...newStats };

        // Determine Level based on XP (5 niveles)
        if (finalStats.xp >= LEVELS[5].minXp) finalStats.level = 5;
        else if (finalStats.xp >= LEVELS[4].minXp) finalStats.level = 4;
        else if (finalStats.xp >= LEVELS[3].minXp) finalStats.level = 3;
        else if (finalStats.xp >= LEVELS[2].minXp) finalStats.level = 2;
        else finalStats.level = 1;

        localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(finalStats));
        return finalStats;
    },

    // --- Business Logic ---
    calculateDiscount: (stats) => {
        const currentLevel = LEVELS[stats.level] || LEVELS[1];
        return currentLevel.discount;
    },

    getLevelInfo: (level) => LEVELS[level] || LEVELS[1],

    getNextLevelInfo: (currentLevel) => {
        const nextLevelNum = currentLevel + 1;
        const nextLevel = LEVELS[nextLevelNum];

        if (!nextLevel) return null; // Max level reached

        return {
            name: nextLevel.name,
            minXp: nextLevel.minXp
        };
    }
};
