import { Room } from "./Room";
import { RoomState } from "./RoomState";

export class RoomSwap {
    rooms: (Room | null)[][];
    currentX = 0;
    currentY = 0;
    private roomStates: Map<string, RoomState> = new Map();

    constructor(rooms: (Room | null)[][]) {
        this.rooms = rooms;
    }

    getCurrentRoom(): Room {
        const room = this.rooms[this.currentY][this.currentX];
        if (!room) {
            throw new Error(`Комната по координатам [${this.currentY}, ${this.currentX}] не существует`);
        }
        return room;
    }

    getCurrentRoomState(): RoomState {
        const key = `${this.currentX},${this.currentY}`;
        if (!this.roomStates.has(key)) {
            const room = this.getCurrentRoom();
            this.roomStates.set(key, new RoomState(room.enemies, room.chests));
        }
        return this.roomStates.get(key)!;
    }

    updateEnemyState(enemyIndex: number): void {
        const state = this.getCurrentRoomState();
        state.killEnemy(enemyIndex);
    }

    moveTo(dx: number, dy: number): boolean {
        const newX = this.currentX + dx;
        const newY = this.currentY + dy;

        if (
            newY >= 0 &&
            newY < this.rooms.length &&
            newX >= 0 &&
            newX < this.rooms[newY].length &&
            this.rooms[newY][newX] !== null
        ) {
            this.currentX = newX;
            this.currentY = newY;
            return true;
        }
        return false;
    }

    serializeStates(): Record<string, { enemiesAlive: boolean[]; chestsOpened: boolean[] }> {
        const obj: Record<string, any> = {};
        for (const [key, state] of this.roomStates.entries()) {
            obj[key] = state.toJSON();
        }
        return obj;
    }

    deserializeStates(data: Record<string, { enemiesAlive: boolean[]; chestsOpened: boolean[] }>) {
        this.roomStates.clear();
        for (const [key, stateData] of Object.entries(data)) {
            const [x, y] = key.split(',').map(Number);
            const room = this.rooms[y]?.[x];
            if (room) {
                const state = RoomState.fromJSON(stateData, room.enemies, room.chests);
                this.roomStates.set(key, state);
            }
        }
    }
}