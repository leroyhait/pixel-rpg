interface Animation {
    src: string;
    frames: number;
    flip?: boolean;
}
export const enemyAnimations: Record<string, Record<string, { right: Animation, left: Animation }>> = {
    skeleton: {
        idle: {
            right: { src: "assets/enemies/skelet/idle.png", frames: 8 },
            left:  { src: "assets/enemies/skelet/idle.png", frames: 8, flip: true }
        },
        walk: {
            right: { src: "assets/enemies/skelet/walk.png", frames: 10 },
            left:  { src: "assets/enemies/skelet/walk.png", frames: 10, flip: true }
        },
        attack: {
            right: { src: "assets/enemies/skelet/attack.png", frames: 10 },
            left:  { src: "assets/enemies/skelet/attack.png", frames: 10, flip: true }
        },
        death: {
            right: { src: "assets/enemies/skelet/death.png", frames: 13 },
            left:  { src: "assets/enemies/skelet/death.png", frames: 13, flip: true }
        },
        hurt: {
            right: { src: "assets/enemies/skelet/hurt.png", frames: 5 },
            left:  { src: "assets/enemies/skelet/hurt.png", frames: 5, flip: true }
        }
    },
    demon: {
        idle: {
            right: { src: "assets/enemies/demon/idle.png", frames: 4, flip: true  },
            left:  { src: "assets/enemies/demon/idle.png", frames: 4}
        },
        walk: {
            right: { src: "assets/enemies/demon/walk.png", frames: 4, flip: true },
            left:  { src: "assets/enemies/demon/walk.png", frames: 4 }
        },
        attack: {
            right: { src: "assets/enemies/demon/attack.png", frames: 8, flip: true },
            left:  { src: "assets/enemies/demon/attack.png", frames: 8}
        },
        death: {
            right: { src: "assets/enemies/demon/death.png", frames: 6, flip: true },
            left:  { src: "assets/enemies/demon/death.png", frames: 6 }
        },
        hurt: {
            right: { src: "assets/enemies/demon/hurt.png", frames: 4, flip: true },
            left:  { src: "assets/enemies/demon/hurt.png", frames: 4 }
        }
    },
    boss: {
        idle: {
            right: { src: "assets/enemies/boss/idle.png", frames: 8  },
            left:  { src: "assets/enemies/boss/idle.png", frames: 8, flip: true}
        },
        walk: {
            right: { src: "assets/enemies/boss/walk.png", frames: 8},
            left:  { src: "assets/enemies/boss/walk.png", frames: 8, flip: true  }
        },
        attack: {
            right: { src: "assets/enemies/boss/attack.png", frames: 13},
            left:  { src: "assets/enemies/boss/attack.png", frames: 13, flip: true }
        },
        death: {
            right: { src: "assets/enemies/boss/death.png", frames: 9},
            left:  { src: "assets/enemies/boss/death.png", frames: 9, flip: true  }
        },
        hurt: {
            right: { src: "assets/enemies/boss/hurt.png", frames: 5},
            left:  { src: "assets/enemies/boss/hurt.png", frames: 5, flip: true  }
        }
    }
};
