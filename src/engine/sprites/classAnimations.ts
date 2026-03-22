export interface AnimationSheet {
    src: string;
    frames: number;
    row?: number;
}
export type Direction = "down" | "up" | "left" | "right";

interface ClassAnimations {
    idle:   Record<Direction, AnimationSheet>;
    walk:   Record<Direction, AnimationSheet>;
    attack: Record<Direction, AnimationSheet>;
}

export const classAnimations: Record<"melee" | "ranged", ClassAnimations> = {
    melee: {
        idle: {
            down:  { src: "./assets/player/melee/player.png", frames: 1, row: 0 },
            left:  { src: "./assets/player/melee/player.png", frames: 1, row: 1 },
            up:    { src: "./assets/player/melee/player.png", frames: 1, row: 2 },
            right: { src: "./assets/player/melee/player.png", frames: 1, row: 1 },
        },
        walk: {
            down:  { src: "./assets/player/melee/player.png", frames: 6, row: 0 },
            left:  { src: "./assets/player/melee/player.png", frames: 6, row: 1 },
            up:    { src: "./assets/player/melee/player.png", frames: 6, row: 2 },
            right: { src: "./assets/player/melee/player.png", frames: 6, row: 1 },
        },
        attack: {
            down:  { src: "./assets/player/melee/player.png", frames: 5, row: 6 },
            left:  { src: "./assets/player/melee/player.png", frames: 5, row: 8 },
            up:    { src: "./assets/player/melee/player.png", frames: 5, row: 7 },
            right: { src: "./assets/player/melee/player.png", frames: 5, row: 8 },
        }
    },

    ranged: {
        idle: {
            down:  { src: "./assets/player/ranged/idle/down.png", frames: 1 },
            left:  { src: "./assets/player/ranged/idle/left.png", frames: 1 },
            up:    { src: "./assets/player/ranged/idle/up.png", frames: 1 },
            right: { src: "./assets/player/ranged/idle/right.png", frames: 1 },
        },
        walk: {
            down:  { src: "./assets/player/ranged/walk/down.png", frames: 4 },
            left:  { src: "./assets/player/ranged/walk/left.png", frames: 4 },
            up:    { src: "./assets/player/ranged/walk/up.png", frames: 4 },
            right: { src: "./assets/player/ranged/walk/right.png", frames: 4 },
        },
        attack: {
            down:  { src: "./assets/player/ranged/attack/down.png", frames: 7 },
            left:  { src: "./assets/player/ranged/attack/left.png", frames: 7 },
            up:    { src: "./assets/player/ranged/attack/up.png", frames: 7 },
            right: { src: "./assets/player/ranged/attack/right.png", frames: 7 },
        }
    }
};
