export class Stats {
    inventory: string[] = [];
    level = 1;
    attack = 5;
    defense = 5;
    exp = 0;
    expToNextLevel = 100;
    maxInventorySize = 10;
    isInventoryOpen = false;
    selectedItemIndex = 0;
    hp = 100;
    maxHp = 100;

    constructor() {}

    draw(ctx: CanvasRenderingContext2D, canvasWidth: number, canvasHeight: number) {
        const hp = this.hp;
        const maxHp = this.maxHp;
        const drawPanel = (x: number, y: number, width: number, height: number, text: string, fontSize = 24) => {
            ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
            ctx.fillRect(x, y, width, height);
            ctx.strokeStyle = "white";
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, width, height);
            ctx.fillStyle = "white";
            ctx.font = `${fontSize}px monospace`;
            ctx.fillText(text, x + 10, y + height / 3 + fontSize / 3);
        };

        drawPanel(10, 9, 200, 70, `❤️ HP: ${hp}/${maxHp}\n`, 24);
        ctx.fillStyle = "white";
        ctx.font = "24px monospace";
        ctx.fillText(`🧠 Lv: ${this.level}`, 20, 65);
        const atkDefText = `⚔️ ${this.attack}  🛡️ ${this.defense}`;
        const expText = `⭐ EXP: ${this.exp}/${this.expToNextLevel}`;
        const spacing = 20;
        const atkDefWidth = ctx.measureText(atkDefText).width + 20;
        const expWidth = ctx.measureText(expText).width + 20;
        const totalWidth = atkDefWidth + expWidth + spacing;
        const bottomX = (canvasWidth - totalWidth) / 2;
        const bottomY = canvasHeight - 60;

        drawPanel(bottomX, bottomY, atkDefWidth, 50, atkDefText, 24);
        drawPanel(bottomX + atkDefWidth + spacing, bottomY, expWidth, 50, expText, 24);
        if (!this.isInventoryOpen) return;

        const invX = canvasWidth - 220;
        const invY = canvasHeight - 170;
        const invWidth = 200;
        const invHeight = 150;

        ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
        ctx.fillRect(invX, invY, invWidth, invHeight);
        ctx.strokeStyle = "white";
        ctx.lineWidth = 2;
        ctx.strokeRect(invX, invY, invWidth, invHeight);

        ctx.fillStyle = "white";
        ctx.font = "18px monospace";
        ctx.fillText("Инвентарь:", invX + 10, invY + 30);

        ctx.font = "16px monospace";
        const maxItemsToShow = 5;
        const items = this.inventory.slice(0, maxItemsToShow);

        if (items.length === 0) {
            ctx.fillText("~ empty ~", invX + 20, invY + 70);
        } else {
            items.forEach((item, i) => {
                const y = invY + 70 + i * 25;
                if (i === this.selectedItemIndex) {
                    ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
                    ctx.fillRect(invX + 5, y - 18, invWidth - 10, 25);
                    ctx.fillStyle = "white";
                }
                ctx.fillText(`- ${item}`, invX + 10, y);
            });
        }
    }

    moveSelection(direction: number) {
        if (!this.inventory.length) return;
        this.selectedItemIndex = (this.selectedItemIndex + direction + this.inventory.length) % this.inventory.length;
    }

    useSelectedItem() {
        if (!this.isInventoryOpen || this.inventory.length === 0) return;
        const item = this.inventory[this.selectedItemIndex];
        if (item === "Хилка") {
            this.heal(30);
            this.inventory.splice(this.selectedItemIndex, 1);
            this.selectedItemIndex = Math.min(this.selectedItemIndex, this.inventory.length - 1);
        }
    }

    dropSelectedItem() {
        if (!this.isInventoryOpen || this.inventory.length === 0) return;
        this.inventory.splice(this.selectedItemIndex, 1);
        this.selectedItemIndex = Math.min(this.selectedItemIndex, this.inventory.length - 1);
    }

    toggleInventory() {
        this.isInventoryOpen = !this.isInventoryOpen;
    }

    takeDamage(amount: number) {
        const damage = Math.floor(amount - this.defense);
        this.hp = Math.max(0, this.hp - damage);
    }

    isDead() {
        return this.hp <= 0;
    }

    heal(amount: number) {
        this.hp = Math.min(this.maxHp, this.hp + amount);
    }

    addItem(item: string) {
        if (this.inventory.length < this.maxInventorySize) {
            this.inventory.push(item);
        } else {
            console.log("Инвентарь полон");
        }
    }

    addExp(amount: number) {
        this.exp += amount;
        while (this.exp >= this.expToNextLevel) {
            this.exp -= this.expToNextLevel;
            this.levelUp();
        }
    }

    private levelUp() {
        this.level++;
        this.maxHp += 10;
        this.hp = this.maxHp;
        this.attack += 2;
        this.defense += 1;
        this.expToNextLevel = Math.floor(this.expToNextLevel * 1.25);
    }
}