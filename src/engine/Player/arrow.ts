import { Sprite } from "../sprites/Sprite";
import { Direction } from "../sprites/classAnimations";
import { Enemy } from "../enemy/Enemy";
import { GameMap } from "../GameMap";

export class Arrow {
    x: number;
    y: number;
    vx: number;
    vy: number;
    speed = 12;
    width = 24;
    height = 24;
    sprite: Sprite;
    alive = true;
    damage: number;

    constructor(x: number, y: number, direction: Direction, damage: number) {
        this.damage = damage;
        this.x = x - this.width / 2;
        this.y = y - this.height / 2;
        if (direction === "up")    { this.vx = 0; this.vy = -this.speed; }
        else if (direction === "down")  { this.vx = 0; this.vy =  this.speed; }
        else if (direction === "left")  { this.vx = -this.speed; this.vy = 0; }
        else { this.vx = this.speed; this.vy = 0; }
        this.sprite = new Sprite(`./assets/player/ranged/arrow/${direction}.png`, 1, 1, 1);
    }

    update(gameMap: GameMap, enemies: Enemy[]) {
        if (!this.alive) return;
        this.x += this.vx;
        this.y += this.vy;
        const rw = gameMap.getWidth();
        const rh = gameMap.getHeight();
        if (this.x + this.width < 0 || this.x > rw || this.y + this.height < 0 || this.y > rh) {
            this.alive = false;
            return;
        }
        for (const e of enemies) {
            if (!e || e.hp <= 0) continue;
            const ew = (e as any).colliderW ?? e.width;
            const eh = (e as any).colliderH ?? e.height;
            const ex = e.x - ((ew - e.width) / 2);
            const ey = e.y - ((eh - e.height) / 2);
            const hit = this.x < ex + ew &&
                this.x + this.width > ex &&
                this.y < ey + eh &&
                this.y + this.height > ey;
            if (hit) {
                e.takeDamage?.(this.damage);
                this.alive = false;
                break;
            }
        }
    }

    draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
        if (!this.alive) return;
        this.sprite.drawFrame(ctx, 0, 0, Math.round(this.x - cameraX), Math.round(this.y - cameraY), false, this.width, this.height);
    }
}