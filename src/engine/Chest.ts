import { Sprite } from './sprites/Sprite';

export class Chest {
    x: number;
    y: number;
    width: number;
    height: number;
    opened: boolean;
    content: string;
    spriteClosed: Sprite;
    spriteOpened: Sprite;

    constructor(x: number, y: number, content: string = "Health Potion") {
        this.x = x;
        this.y = y;
        this.width = 64;
        this.height = 64;
        this.opened = false;
        this.content = content;
        this.spriteClosed = new Sprite('/assets/chest_closed.png', 1, 1);
        this.spriteOpened = new Sprite('/assets/chest_opened.png', 1, 1);
    }

    draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
        const sprite = this.opened ? this.spriteOpened : this.spriteClosed;
        const dx = this.x - cameraX;
        const dy = this.y - cameraY;
        sprite.draw(ctx, dx, dy, this.width, this.height);
    }

    open(player: any) {
        if (this.opened) return;
        this.opened = true;
        player.stats.addItem(this.content);
    }
}