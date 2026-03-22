export class Sprite {
    image: HTMLImageElement;
    frame = 0;
    frameDelay = 8;
    frameCounter = 0;
    framesPerRow: number;
    rows: number;

    width = 0;
    height = 0;
    scale: number;

    directionMap: Record<number, number>;

    constructor(src: string, framesPerRow: number, rows: number, scale = 1) {
        this.image = new Image();
        this.image.src = src;
        this.framesPerRow = framesPerRow;
        this.rows = rows;
        this.scale = scale;
        this.directionMap = {};
        for (let i = 0; i < rows; i++) this.directionMap[i] = i;

        this.image.onload = () => {
            this.width = this.image.naturalWidth / this.framesPerRow;
            this.height = this.image.naturalHeight / this.rows;
        };
        this.image.onerror
    }

    draw(ctx: CanvasRenderingContext2D, x: number, y: number, w?: number, h?: number, direction: number = 0) {
        if (this.image && this.image.naturalWidth > 0) {
            const row = this.directionMap[direction] ?? 0;
            const drawW = typeof w === "number" ? w : this.width * this.scale;
            const drawH = typeof h === "number" ? h : this.height * this.scale;
            ctx.drawImage(
                this.image,
                this.frame * this.width,
                row * this.height,
                this.width,
                this.height,
                Math.round(x),
                Math.round(y),
                Math.round(drawW),
                Math.round(drawH)
            );
        } else {
            // Временная заливка, чтобы видеть тайлы
            ctx.fillStyle = 'cyan';
            ctx.fillRect(x, y, w || 64, h || 64);
        }
    }
    drawFrame(
        ctx: CanvasRenderingContext2D,
        frameX: number,
        frameY: number,
        x: number,
        y: number,
        flipX = false,
        w?: number,
        h?: number
    ) {
        if (!this.image || this.image.naturalWidth === 0) return;

        const drawW = w ?? this.width * this.scale;
        const drawH = h ?? this.height * this.scale;

        ctx.save();
        ctx.translate(x + drawW / 2, y + drawH / 2);
        ctx.scale(flipX ? -3.5 : 3.5, 3.5);
        ctx.drawImage(
            this.image,
            frameX * this.width,
            frameY * this.height,
            this.width,
            this.height,
            -drawW / 2,
            -drawH / 2,
            drawW,
            drawH
        );
        ctx.restore();
    }
}
