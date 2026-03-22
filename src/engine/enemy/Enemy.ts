import { Sprite } from "../sprites/Sprite";
import { enemyAnimations } from "./enemyAnimations";
import { GameMap } from "../GameMap";

type EnemyAction = "idle" | "walk" | "attack" | "hurt" | "death";
type Direction = "left" | "right";

interface SpriteEntry {
    sprite: Sprite;
    row?: number;
    flip?: boolean;
}

export const enemyConfigs = {
    skeleton: { hp: 50, speed: 3, damage: 10, colliderW: 62, colliderH: 62, width: 46, height: 46 },
    demon:    { hp: 100, speed: 3, damage: 15, colliderW: 70, colliderH: 70, width: 46, height: 46 },
    boss:     { hp: 500, speed: 2, damage: 25, colliderW: 75, colliderH: 75, width: 96, height: 96 }
};

export class Enemy {
    type: keyof typeof enemyConfigs;
    x: number;
    y: number;
    width: number;
    height: number;
    colliderW: number;
    colliderH: number;
    hp: number;
    speed: number;
    damage: number;
    attackHitDone = false;
    action: EnemyAction = "idle";
    direction: Direction = "right";
    currentFrame = 0;
    frameTimer = 0;
    frameInterval = 120;
    private sprites: Partial<Record<EnemyAction, Partial<Record<Direction, SpriteEntry>>>> = {};
    dead = false;
    finished = false;
    private hurtTimeoutMs = 300;
    private hurtTimer = 0;

    constructor(type: keyof typeof enemyConfigs, x: number, y: number) {
        this.type = type;
        this.x = x;
        this.y = y;

        const cfg = enemyConfigs[type];
        this.hp = cfg.hp;
        this.speed = cfg.speed;
        this.damage = cfg.damage;
        this.colliderW = cfg.colliderW;
        this.colliderH = cfg.colliderH;
        this.width = cfg.width ?? 46;
        this.height = cfg.height ?? 46;

        this.initSprites();
    }

    private initSprites() {
        const data = enemyAnimations[this.type];
        const actions: EnemyAction[] = ["idle", "walk", "attack", "hurt", "death"];

        for (const act of actions) {
            this.sprites[act] = {};
            const animRight = data[act].right;
            const animLeft  = data[act].left;

            const rightSprite = new Sprite(animRight.src, animRight.frames, 1);
            const leftSprite  = new Sprite(animLeft.src, animLeft.frames, 1);

            (this.sprites[act] as any)["right"] = {
                sprite: rightSprite,
                flip: animRight.flip ?? false
            };
            (this.sprites[act] as any)["left"] = {
                sprite: leftSprite,
                flip: animLeft.flip ?? false
            };
        }
    }

    private setAction(action: EnemyAction) {
        if (this.action === "attack" && action === "hurt") return;
        if (this.action === action) return;
        this.action = action;
        this.currentFrame = 0;
        this.frameTimer = 0;
        if (action === "hurt") this.hurtTimer = 0;
        if (action === "attack") this.attackHitDone = false;
    }

    takeDamage(amount: number) {
        if (this.dead || this.finished) return;
        this.hp -= amount;
        this.setAction("hurt");
        if (this.hp <= 0) {
            this.hp = 0;
            this.setAction("death");
        }
    }

    private aabbOverlap(ax: number, ay: number, aw: number, ah: number, bx: number, by: number, bw: number, bh: number) {
        return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
    }

    private wouldOverlapOther(nx: number, ny: number, other: Enemy) {
        const ax = nx - (this.colliderW - this.width) / 2;
        const ay = ny - (this.colliderH - this.height) / 2;
        const aw = this.colliderW;
        const ah = this.colliderH;

        const bx = other.x - (other.colliderW - other.width) / 2;
        const by = other.y - (other.colliderH - other.height) / 2;
        const bw = other.colliderW;
        const bh = other.colliderH;

        return this.aabbOverlap(ax, ay, aw, ah, bx, by, bw, bh);
    }

    private trySeparateFrom(other: Enemy) {
        const cx = this.x + this.width / 2;
        const cy = this.y + this.height / 2;
        const ox = other.x + other.width / 2;
        const oy = other.y + other.height / 2;
        let dx = cx - ox;
        let dy = cy - oy;
        const dist = Math.hypot(dx, dy) || 0.0001;
        const overlapX = (this.colliderW + other.colliderW) / 2 - Math.abs(dx);
        const overlapY = (this.colliderH + other.colliderH) / 2 - Math.abs(dy);

        if (overlapX > 0 && overlapY > 0) {
            if (overlapX < overlapY) {
                const push = overlapX / 2 + 1;
                dx = dx / dist;
                this.x += dx * push;
                other.x -= dx * push;
            } else {
                const push = overlapY / 2 + 1;
                dy = dy / dist;
                this.y += dy * push;
                other.y -= dy * push;
            }
        }
    }

    update(playerX: number, playerY: number, gameMap: GameMap, deltaMs = 16, others: Enemy[] = [], player?: { takeDamage: (dmg: number) => void }) {
        if (this.finished) return;
        if (this.action !== "death" && this.hp <= 0) {
            this.setAction("death");
        }
        const dx = playerX - this.x;
        const dy = playerY - this.y;
        const dist = Math.hypot(dx, dy);
        if (this.action !== "hurt" && this.action !== "death") {
            if (this.action !== "attack") {
                if (dist > 40) {
                    this.setAction("walk");
                    this.direction = dx < 0 ? "left" : "right";

                    const stepX = (dx / dist) * this.speed;
                    const stepY = (dy / dist) * this.speed;
                    const tryX = this.x + stepX;
                    let canMoveX = gameMap.room.isWalkable(tryX, this.y, this.width, this.height);
                    if (canMoveX) {
                        for (const o of others) {
                            if (o !== this && this.wouldOverlapOther(tryX, this.y, o)) {
                                canMoveX = false;
                                break;
                            }
                        }
                    }
                    if (canMoveX) this.x = tryX;
                    const tryY = this.y + stepY;
                    let canMoveY = gameMap.room.isWalkable(this.x, tryY, this.width, this.height);
                    if (canMoveY) {
                        for (const o of others) {
                            if (o !== this && this.wouldOverlapOther(this.x, tryY, o)) {
                                canMoveY = false;
                                break;
                            }
                        }
                    }
                    if (canMoveY) this.y = tryY;

                } else {
                    this.setAction("attack");
                    this.direction = dx < 0 ? "left" : "right";
                    this.currentFrame = 0;
                    this.frameTimer = 0;
                }
            }
        }
        if (this.action === "hurt") {
            this.hurtTimer += deltaMs;
            if (this.hurtTimer >= this.hurtTimeoutMs) {
                if (this.hp > 0) this.setAction("idle");
                else this.setAction("death");
            }
        }
        this.frameTimer += deltaMs;
        const anim = (enemyAnimations as any)[this.type][this.action][this.direction];
        if (anim) {
            if (this.frameTimer >= this.frameInterval) {
                const steps = Math.floor(this.frameTimer / this.frameInterval);
                this.frameTimer -= steps * this.frameInterval;
                this.currentFrame += steps;
            }

            if (this.currentFrame >= anim.frames) {
                if (this.action === "death") {
                    this.currentFrame = anim.frames - 1;
                    this.dead = true;
                    this.finished = true;
                } else if (this.action === "attack") {
                    this.setAction("idle");
                } else if (this.action === "hurt") {
                    this.currentFrame = Math.min(anim.frames - 1, this.currentFrame);
                } else {
                    this.currentFrame = this.currentFrame % anim.frames;
                }
            }
            if (this.action === "attack" && player && !this.attackHitDone) {
                const hitFrame = Math.floor(anim.frames / 2);
                if (this.currentFrame >= hitFrame) {
                    if (dist < 50) {
                        player.takeDamage(this.damage);
                    }
                    this.attackHitDone = true;
                }
            }
        }
        for (const o of others) {
            if (o !== this && this.wouldOverlapOther(this.x, this.y, o)) {
                this.trySeparateFrom(o);
            }
        }
    }

    draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
        const entry = (this.sprites[this.action] && (this.sprites[this.action] as any)[this.direction]) as SpriteEntry | undefined;
        const anim = (enemyAnimations as any)[this.type][this.action][this.direction];
        if (!entry || !anim) {
            ctx.fillStyle = this.hp > 0 ? "lime" : "gray";
            ctx.fillRect(this.x - cameraX, this.y - cameraY, this.width, this.height);
            return;
        }

        const frameX = Math.max(0, Math.min(this.currentFrame, anim.frames - 1));
        const row = entry.row ?? 0;
        const flip = entry.flip ?? false;
        entry.sprite.drawFrame(ctx, frameX, row, Math.round(this.x - cameraX), Math.round(this.y - cameraY), flip, this.width, this.height);
    }
}