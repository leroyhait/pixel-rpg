import { Enemy } from "./enemy/Enemy";
import { Sprite } from "./sprites/Sprite";
import { Chest } from "./Chest";
import { DEFAULT_NON_WALKABLE } from "../types/constants";

export class Room {
    tiles: number[][];
    sprites: Record<number, Sprite>;
    enemies: Enemy[];
    chests: Chest[];
    width: number;
    height: number;
    tileSize: number;
    nonWalkableTiles: number[];

    constructor(
        tiles: number[][],
        sprites: Record<number, Sprite>,
        enemies: Enemy[] = [],
        tileSize = 64,
        nonWalkableTiles: number[] = DEFAULT_NON_WALKABLE,
        chests: Chest[] = []
    ) {
        this.tiles = tiles;
        this.sprites = sprites || {};
        this.enemies = enemies || [];
        this.chests = chests || [];
        this.tileSize = tileSize;
        this.height = tiles.length;
        this.width = tiles[0].length;
        this.nonWalkableTiles = nonWalkableTiles;
    }

    getTile(tx: number, ty: number): number {
        if (tx < 0 || ty < 0 || ty >= this.height || tx >= this.width) return 1;
        return this.tiles[ty][tx];
    }

    isWalkable(
        x: number,
        y: number,
        width: number,
        height: number,
        padding = 0,
        overrideBlocked?: number[]
    ): boolean {
        const blocked = Array.isArray(overrideBlocked) ? overrideBlocked : this.nonWalkableTiles;

        const left = Math.floor((x + padding) / this.tileSize);
        const right = Math.floor((x + width - 1 - padding) / this.tileSize);
        const top = Math.floor((y + padding) / this.tileSize);
        const bottom = Math.floor((y + height - 1 - padding) / this.tileSize);

        for (let ty = top; ty <= bottom; ty++) {
            for (let tx = left; tx <= right; tx++) {
                if (blocked.includes(this.getTile(tx, ty))) return false;
            }
        }
        return true;
    }

    draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
        for (let row = 0; row < this.height; row++) {
            for (let col = 0; col < this.width; col++) {
                const code = this.tiles[row][col];
                const sprite = this.sprites[code];
                const dx = col * this.tileSize - cameraX;
                const dy = row * this.tileSize - cameraY;
                if (sprite && sprite.image) {
                    sprite.draw(ctx, dx, dy, this.tileSize, this.tileSize);
                } else {
                    ctx.fillStyle = "red";
                    ctx.fillRect(dx, dy, this.tileSize, this.tileSize);
                }
            }
        }
        for (const chest of this.chests) {
            chest.draw(ctx, cameraX, cameraY);
        }
    }
}
