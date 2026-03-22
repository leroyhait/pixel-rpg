import { Room } from "./Room";

export class GameMap {
    room: Room;

    constructor(room: Room) {
        this.room = room;
    }

    getWidth() {
        return this.room.width * this.room.tileSize;
    }

    getHeight() {
        return this.room.height * this.room.tileSize;
    }

    draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
        this.room.draw(ctx, cameraX, cameraY);
    }
}
