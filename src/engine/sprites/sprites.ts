import { Sprite } from "./Sprite";

export const floorSprite = new Sprite("./assets/tiles/floor.png", 1, 1);
export const floor2Sprite = new Sprite("./assets/tiles/floor2.png", 1, 1);
export const floor3Sprite = new Sprite("./assets/tiles/floor3.png", 1, 1);
export const wallSprite  = new Sprite("./assets/tiles/wall.png", 1, 1);
export const wall2Sprite  = new Sprite("./assets/tiles/wall2.png", 1, 1);
export const wall3Sprite  = new Sprite("./assets/tiles/wall3.png", 1, 1);
export const waterSprite = new Sprite("./assets/tiles/water.png", 1, 1);
export const grassSprite = new Sprite("./assets/tiles/grass.png", 1, 1);
export const darkSprite = new Sprite("./assets/tiles/dark.png", 1, 1);


export const sprites = {
    0: floorSprite,
    1: wallSprite,
    2: waterSprite,
    3: grassSprite,
    4: darkSprite,
    5:wall2Sprite,
    6: floor2Sprite,
    7: floor3Sprite,
    8: wall3Sprite,
};

