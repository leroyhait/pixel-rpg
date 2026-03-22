import { Enemy } from './enemy/Enemy';
import { Chest } from './Chest';

export class RoomState {
    enemiesAlive: boolean[];
    chestsOpened: boolean[];

    constructor(originalEnemies: Enemy[], originalChests: Chest[] = []) {
        this.enemiesAlive = originalEnemies.map(() => true);
        this.chestsOpened = originalChests.map(() => false);
    }

    getAliveEnemies(originalEnemies: Enemy[]): Enemy[] {
        const alive: Enemy[] = [];
        for (let i = 0; i < originalEnemies.length; i++) {
            if (this.enemiesAlive[i]) {
                const e = new Enemy(originalEnemies[i].type, originalEnemies[i].x, originalEnemies[i].y);
                (e as any).originalIndex = i;
                alive.push(e);
            }
        }
        return alive;
    }

    killEnemy(index: number): void {
        if (this.enemiesAlive[index]) this.enemiesAlive[index] = false;
    }

    isChestOpened(index: number): boolean {
        return this.chestsOpened[index];
    }

    openChest(index: number): void {
        if (!this.chestsOpened[index]) this.chestsOpened[index] = true;
    }

    toJSON() {
        return {
            enemiesAlive: this.enemiesAlive,
            chestsOpened: this.chestsOpened,
        };
    }

    static fromJSON(data: { enemiesAlive: boolean[]; chestsOpened: boolean[] }, originalEnemies: Enemy[], originalChests: Chest[]): RoomState {
        const state = new RoomState(originalEnemies, originalChests);
        state.enemiesAlive = data.enemiesAlive.slice();
        state.chestsOpened = data.chestsOpened.slice();
        return state;
    }
}