export type ClassType = 'melee' | 'ranged';

export interface KeysState {
    ArrowUp: boolean;
    ArrowDown: boolean;
    ArrowLeft: boolean;
    ArrowRight: boolean;
}

export interface SavedGameState {
    version: number;
    player: {
        classType: ClassType;
        stats: {
            hp: number;
            maxHp: number;
            attack: number;
            defense: number;
            exp: number;
            level: number;
            inventory: string[];
        };
        x: number;
        y: number;
    };
    currentRoom: { x: number; y: number };
    roomStates: Record<string, { enemiesAlive: boolean[]; chestsOpened: boolean[] }>;
}