import { GameMap } from "../GameMap";
import { Sprite } from "../sprites/Sprite";
import { Enemy } from "../enemy/Enemy";
import { classAnimations, Direction } from "../sprites/classAnimations";
import { Arrow } from "./arrow";
import { Stats } from "../Stats";

type Action = "idle" | "walk" | "attack";

export class Player {
    x: number;
    y: number;
    width = 64;
    height = 64;
    speed = 4;
    stats: Stats;
    direction: Direction = "down";
    action: Action = "idle";
    classType: "melee" | "ranged";
    sprite: Sprite;
    private spriteCache: Partial<Record<Action, Partial<Record<Direction, Sprite>>>> = {};
    currentFrame = 0;
    frameTimer = 0;
    frameInterval = 120;
    attacking = false;
    hitFrame = 2;
    hitDone = false;
    shootCooldown = 1000;
    _lastShotAt = 0;
    lastHitTime = 0;
    hitCooldown = 500;

    constructor(x: number, y: number, classType: "melee" | "ranged" = "melee", initialStats?: { hp?: number; attack?: number; defense?: number }) {
        this.x = x;
        this.y = y;
        this.classType = classType;
        this.stats = new Stats();

        if (initialStats) {
            if (initialStats.hp !== undefined) {
                this.stats.maxHp = initialStats.hp;
                this.stats.hp = initialStats.hp;
            }
            if (initialStats.attack !== undefined) this.stats.attack = initialStats.attack;
            if (initialStats.defense !== undefined) this.stats.defense = initialStats.defense;
        }

        if (classType === "melee") {
            const sheet = classAnimations.melee.walk.down.src;
            this.sprite = new Sprite(sheet, 6, 9, 1);
        } else {
            for (const act of ["idle", "walk", "attack"] as Action[]) {
                this.spriteCache[act] = {};
                for (const dir of ["down","left","up","right"] as Direction[]) {
                    const anim = classAnimations.ranged[act][dir];
                    (this.spriteCache[act] as any)[dir] = new Sprite(anim.src, anim.frames, 1, 1);
                }
            }
            this.sprite = (this.spriteCache.idle as any).down;
        }
    }

    private setAction(action: Action) {
        if (this.action === action) return;
        this.action = action;
        this.currentFrame = 0;
        this.frameTimer = 0;
        this.hitDone = false;

        if (this.classType === "ranged") {
            const s = (this.spriteCache[action] as any)[this.direction] as Sprite;
            if (s) this.sprite = s;
        }
    }

    private updateDirectionFromKeys(keys: Record<string, boolean>) {
        if (keys.ArrowRight && !keys.ArrowLeft) this.direction = "right";
        else if (keys.ArrowLeft && !keys.ArrowRight) this.direction = "left";
        else if (keys.ArrowUp && !keys.ArrowDown) this.direction = "up";
        else if (keys.ArrowDown && !keys.ArrowUp) this.direction = "down";
    }

    tryShoot(arrows: Arrow[], now: number) {
        if (this.classType !== "ranged") return false;
        if (now - this._lastShotAt < this.shootCooldown) return false;

        this._lastShotAt = now;
        const cx = this.x + this.width / 2;
        const cy = this.y + this.height / 2;
        arrows.push(new Arrow(cx, cy, this.direction, this.stats.attack));
        this.attack();
        return true;
    }

    attack(): boolean {
        if (this.attacking) return false;
        this.attacking = true;
        this.setAction("attack");
        return true;
    }

    update(keys: Record<string, boolean>, gameMap: GameMap, deltaMs: number, enemies: Enemy[] = []) {
        if (!deltaMs || isNaN(deltaMs)) deltaMs = 0;

        this.updateDirectionFromKeys(keys);

        let vx = 0, vy = 0;
        if (!this.attacking) {
            if (keys.ArrowRight) vx += this.speed;
            if (keys.ArrowLeft)  vx -= this.speed;
            if (keys.ArrowDown)  vy += this.speed;
            if (keys.ArrowUp)    vy -= this.speed;
        }

        const roomW = gameMap.getWidth();
        const roomH = gameMap.getHeight();
        const tryX = this.x + vx;
        const tryY = this.y + vy;

        if (gameMap.room.isWalkable(tryX, tryY, this.width, this.height, 2)) {
            this.x = tryX;
            this.y = tryY;
        }

        if (this.attacking) this.setAction("attack");
        else if (vx !== 0 || vy !== 0) this.setAction("walk");
        else this.setAction("idle");

        const anim = classAnimations[this.classType][this.action][this.direction];

        this.frameTimer += deltaMs;
        if (this.frameTimer >= this.frameInterval) {
            const steps = Math.floor(this.frameTimer / this.frameInterval);
            this.frameTimer -= steps * this.frameInterval;
            this.currentFrame += steps;
        }

        if (this.action === "attack" && !this.hitDone) {
            if (this.currentFrame >= this.hitFrame) {
                this.hitDone = true;
                if (this.classType === "melee") {
                    const damage = this.stats.attack;
                    const attackRange = 140;
                    for (const enemy of enemies) {
                        if (enemy.hp <= 0) continue;
                        const dx = (enemy.x + enemy.width/2) - (this.x + this.width/2);
                        const dy = (enemy.y + enemy.height/2) - (this.y + this.height/2);
                        const dist = Math.hypot(dx, dy);
                        if (dist < attackRange) {
                            enemy.takeDamage(damage);
                        }
                    }
                }
            }
        }
        if (this.currentFrame >= anim.frames) {
            this.currentFrame = 0;
            if (this.action === "attack") {
                this.attacking = false;
                this.setAction("idle");
            }
        }

        if (this.classType === "ranged") {
            const s = (this.spriteCache[this.action as Action] as any)[this.direction] as Sprite;
            if (s && s !== this.sprite) this.sprite = s;
        }

        this.x = Math.min(Math.max(0, this.x), roomW - this.width);
        this.y = Math.min(Math.max(0, this.y), roomH - this.height);
    }

    takeDamage(amount: number) {
        this.stats.takeDamage(amount);
    }

    draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
        if (!this.sprite) return;
        const anim = classAnimations[this.classType][this.action][this.direction];
        const frameX = Math.max(0, Math.min(this.currentFrame, anim.frames - 1));
        const row = (anim as any).row ?? 0;
        const flipX = (this.classType === "melee" && this.direction === "right");
        this.sprite.drawFrame(ctx, frameX, row, Math.round(this.x - cameraX), Math.round(this.y - cameraY), flipX);
    }
}