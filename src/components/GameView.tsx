import React, { useEffect, useRef } from 'react';
import { Player } from '../engine/Player/Player';
import { GameMap } from '../engine/GameMap';
import { Enemy } from '../engine/enemy/Enemy';
import { RoomSwap } from '../engine/RoomSwap';
import { Arrow } from '../engine/Player/arrow';
import { room1 } from '../rooms/room1';
import { room2 } from '../rooms/room2';
import { room3 } from '../rooms/room3';
import { room4 } from '../rooms/room4';
import { room5 } from '../rooms/room5';
import { room6 } from '../rooms/room6';
import { room7 } from '../rooms/room7';
import { room8 } from '../rooms/room8';
import { room9 } from '../rooms/room9';
import { room10 } from '../rooms/room10';
import { room11 } from '../rooms/room11';
import { room12 } from '../rooms/room12';
import { room13 } from '../rooms/room13';
import { CANVAS_WIDTH, CANVAS_HEIGHT, CLASS_RANGED, DAMAGE_SKELETON, DAMAGE_DEMON, DAMAGE_BOSS, TRANSITION_SPEED } from '../types/constants';
import { ClassType, KeysState, SavedGameState } from '../types';
import SoundManager from '../sound/SoundManager';

interface GameViewProps {
    classChoice: ClassType;
    initialStats: { hp: number; attack: number; defense: number };
    savedGame: SavedGameState | null;
    onGameOver?: () => void;
}

const GameView: React.FC<GameViewProps> = ({ classChoice, initialStats, savedGame, onGameOver }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const canvasElement = canvas;
        const canvasCtx = ctx;

        canvasElement.width = CANVAS_WIDTH;
        canvasElement.height = CANVAS_HEIGHT;

        SoundManager.loadSound('sword', '/sounds/sword.mp3', false, 0.6);
        SoundManager.loadSound('shoot', '/sounds/shoot.mp3', false, 0.6);
        SoundManager.playMusic('/music/dungeon.mp3', 0.4);

        const roomManager = new RoomSwap([
            [null, null, null, null, room9, null],
            [null, null, null, null, room12, null],
            [null, null, room6, room7, room8, room11],
            [null, null, room5, null, room10, null],
            [room1, room2, room3, room4, room13, null]
        ]);

        if (savedGame) {
            roomManager.currentX = savedGame.currentRoom.x;
            roomManager.currentY = savedGame.currentRoom.y;
            roomManager.deserializeStates(savedGame.roomStates);
        } else {
            roomManager.currentX = 0;
            roomManager.currentY = 4;
        }

        const arrows: Arrow[] = [];
        let gameMap = new GameMap(roomManager.getCurrentRoom());
        let lastTs = performance.now();

        const player = new Player(300, 350, classChoice, {
            hp: initialStats.hp,
            attack: initialStats.attack,
            defense: initialStats.defense,
        });

        if (savedGame) {
            player.stats.hp = savedGame.player.stats.hp;
            player.stats.maxHp = savedGame.player.stats.maxHp;
            player.stats.attack = savedGame.player.stats.attack;
            player.stats.defense = savedGame.player.stats.defense;
            player.stats.exp = savedGame.player.stats.exp;
            player.stats.level = savedGame.player.stats.level;
            player.stats.inventory = savedGame.player.stats.inventory;
            player.x = savedGame.player.x;
            player.y = savedGame.player.y;
        }

        const keys: KeysState = {
            ArrowUp: false,
            ArrowDown: false,
            ArrowLeft: false,
            ArrowRight: false,
        };

        const keyMap: Record<string, string> = {
            w: "ArrowUp", s: "ArrowDown", a: "ArrowLeft", d: "ArrowRight",
            W: "ArrowUp", S: "ArrowDown", A: "ArrowLeft", D: "ArrowRight",
            ц: "ArrowUp", ы: "ArrowDown", ф: "ArrowLeft", в: "ArrowRight",
            Ц: "ArrowUp", Ы: "ArrowDown", Ф: "ArrowLeft", В: "ArrowRight",
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            const k = keyMap[e.key] || e.key;
            if (k in keys) keys[k as keyof KeysState] = true;
            if (["i","I",'Ш',"ш"].includes(e.key)) player.stats.toggleInventory();
            if (player.stats.isInventoryOpen) {
                if (e.key === "ArrowUp") player.stats.moveSelection(-1);
                if (e.key === "ArrowDown") player.stats.moveSelection(1);
                if (e.key === "Enter") {
                    e.preventDefault();
                    player.stats.useSelectedItem();
                    saveGameToLocalStorage();
                }
                if (e.key === "Delete") {
                    player.stats.dropSelectedItem();
                    saveGameToLocalStorage();
                }
            }
        };

        const handleKeyDownSpace = (e: KeyboardEvent) => {
            if (e.key === " ") e.preventDefault();
            const k = keyMap[e.key] || e.key;
            if (k in keys) keys[k as keyof KeysState] = true;

            if (e.key === " ") {
                const now = performance.now();
                if (player.classType === CLASS_RANGED) {
                    if (player.tryShoot(arrows, now)) {
                        SoundManager.playSound('shoot');
                        saveGameToLocalStorage();
                    }
                } else {
                    if (player.attack()) {
                        SoundManager.playSound('sword');
                        saveGameToLocalStorage();
                    }
                }
            }
        };

        const handleKeyUp = (e: KeyboardEvent) => {
            const k = keyMap[e.key] || e.key;
            if (k in keys) keys[k as keyof KeysState] = false;
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keydown', handleKeyDownSpace);
        window.addEventListener('keyup', handleKeyUp);

        function setupEnemyDamage(enemies: Enemy[]) {
            enemies.forEach(enemy => {
                if (enemy.type === "skeleton") enemy.damage = DAMAGE_SKELETON;
                if (enemy.type === "demon") enemy.damage = DAMAGE_DEMON;
                if (enemy.type === "boss") enemy.damage = DAMAGE_BOSS;
            });
        }

        const initialState = roomManager.getCurrentRoomState();
        const initialEnemies = initialState.getAliveEnemies(gameMap.room.enemies);
        setupEnemyDamage(initialEnemies);
        const enemies: Enemy[] = [...initialEnemies];

        let transitioning = false;
        let transitionAlpha = 0;
        let nextRoomDir: [number, number] = [0, 0];
        let victory = false;

        const saveGameToLocalStorage = () => {
            const saveData: SavedGameState = {
                version: 1,
                player: {
                    classType: player.classType,
                    stats: {
                        hp: player.stats.hp,
                        maxHp: player.stats.maxHp,
                        attack: player.stats.attack,
                        defense: player.stats.defense,
                        exp: player.stats.exp,
                        level: player.stats.level,
                        inventory: [...player.stats.inventory],
                    },
                    x: player.x,
                    y: player.y,
                },
                currentRoom: { x: roomManager.currentX, y: roomManager.currentY },
                roomStates: roomManager.serializeStates(),
            };
            localStorage.setItem('pixelRpgSave', JSON.stringify(saveData));
        };

        function startRoomTransition(dx: number, dy: number) {
            if (transitioning) return;
            transitioning = true;
            transitionAlpha = 0;
            nextRoomDir = [dx, dy];
            SoundManager.playSound('door');
        }

        function getCameraPosition(px: number, py: number) {
            const room = roomManager.getCurrentRoom();
            const roomW = room.width * room.tileSize;
            const roomH = room.height * room.tileSize;
            let cx = px - canvasElement.width / 2 + player.width / 2;
            let cy = py - canvasElement.height / 2 + player.height / 2;
            cx = Math.max(0, Math.min(cx, roomW - canvasElement.width));
            cy = Math.max(0, Math.min(cy, roomH - canvasElement.height));
            return { cameraX: cx, cameraY: cy };
        }

        function applyTransitionFinish() {
            roomManager.moveTo(nextRoomDir[0], nextRoomDir[1]);
            gameMap = new GameMap(roomManager.getCurrentRoom());

            const state = roomManager.getCurrentRoomState();
            const aliveEnemies = state.getAliveEnemies(gameMap.room.enemies);
            enemies.length = 0;
            enemies.push(...aliveEnemies);
            setupEnemyDamage(enemies);

            let newX = player.x;
            let newY = player.y;
            const tileSize = gameMap.room.tileSize;
            const width = player.width;
            const height = player.height;

            if (nextRoomDir[0] === 1) {
                newX = 1;
            } else if (nextRoomDir[0] === -1) {
                newX = gameMap.getWidth() - width - 1;
            } else if (nextRoomDir[1] === 1) {
                newY = 1;
            } else if (nextRoomDir[1] === -1) {
                newY = gameMap.getHeight() - height - 1;
            }

            if (!gameMap.room.isWalkable(newX, newY, width, height, 2)) {
                let offset = tileSize;
                let found = false;
                while (offset <= tileSize * 5 && !found) {
                    let testX = newX, testY = newY;
                    if (nextRoomDir[0] === 1) testX = newX + offset;
                    else if (nextRoomDir[0] === -1) testX = newX - offset;
                    else if (nextRoomDir[1] === 1) testY = newY + offset;
                    else if (nextRoomDir[1] === -1) testY = newY - offset;

                    if (gameMap.room.isWalkable(testX, testY, width, height, 2)) {
                        newX = testX;
                        newY = testY;
                        found = true;
                        break;
                    }
                    offset += tileSize;
                }
                if (!found) {
                    for (let y = 0; y < gameMap.room.height; y++) {
                        for (let x = 0; x < gameMap.room.width; x++) {
                            const testX = x * tileSize;
                            const testY = y * tileSize;
                            if (gameMap.room.isWalkable(testX, testY, width, height, 2)) {
                                newX = testX;
                                newY = testY;
                                found = true;
                                break;
                            }
                        }
                        if (found) break;
                    }
                }
            }
            player.x = newX;
            player.y = newY;

            nextRoomDir = [0, 0];
            transitioning = false;
            transitionAlpha = 0;

            const newRoom = roomManager.getCurrentRoom();
            const hasBoss = newRoom.enemies.some(e => e.type === 'boss');
            if (hasBoss) {
                SoundManager.playMusic('/music/boss.mp3', 0.5);
            } else {
                SoundManager.playMusic('/music/dungeon.mp3', 0.4);
            }

            saveGameToLocalStorage();
        }

        let frameId: number;

        function gameLoop(ts?: number) {
            canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
            if (!ts) ts = performance.now();
            const delta = ts - lastTs;
            lastTs = ts;
            if (!transitioning) {
                player.update(keys as any, gameMap, delta, enemies);

                const speed = player.speed;

                if (keys.ArrowLeft) {
                    const leftRoomExists = roomManager.currentX > 0 && roomManager.rooms[roomManager.currentY][roomManager.currentX - 1] !== null;
                    if (player.x <= 0 || (player.x < speed && leftRoomExists)) {
                        startRoomTransition(-1, 0);
                    }
                }
                if (keys.ArrowRight) {
                    const rightRoomExists = roomManager.currentX < roomManager.rooms[0].length - 1 && roomManager.rooms[roomManager.currentY][roomManager.currentX + 1] !== null;
                    if (player.x + player.width >= gameMap.getWidth() || (player.x + player.width > gameMap.getWidth() - speed && rightRoomExists)) {
                        startRoomTransition(1, 0);
                    }
                }
                if (keys.ArrowUp) {
                    const upRoomExists = roomManager.currentY > 0 && roomManager.rooms[roomManager.currentY - 1][roomManager.currentX] !== null;
                    if (player.y <= 0 || (player.y < speed && upRoomExists)) {
                        startRoomTransition(0, -1);
                    }
                }
                if (keys.ArrowDown) {
                    const downRoomExists = roomManager.currentY < roomManager.rooms.length - 1 && roomManager.rooms[roomManager.currentY + 1][roomManager.currentX] !== null;
                    if (player.y + player.height >= gameMap.getHeight() || (player.y + player.height > gameMap.getHeight() - speed && downRoomExists)) {
                        startRoomTransition(0, 1);
                    }
                }
            }

            const { cameraX, cameraY } = getCameraPosition(player.x, player.y);
            gameMap.draw(canvasCtx, cameraX, cameraY);
            player.draw(canvasCtx, cameraX, cameraY);

            for (let i = arrows.length - 1; i >= 0; i--) {
                const a = arrows[i];
                a.update(gameMap, enemies);
                if (!a.alive) arrows.splice(i, 1);
            }
            for (const a of arrows) a.draw(canvasCtx, cameraX, cameraY);

            const chests = gameMap.room.chests;
            const chestState = roomManager.getCurrentRoomState();
            for (let i = 0; i < chests.length; i++) {
                const chest = chests[i];
                if (!chestState.isChestOpened(i) &&
                    player.x < chest.x + chest.width &&
                    player.x + player.width > chest.x &&
                    player.y < chest.y + chest.height &&
                    player.y + player.height > chest.y) {
                    chest.open(player);
                    chestState.openChest(i);
                    SoundManager.playSound('chest');
                    saveGameToLocalStorage();
                }
            }

            if (transitioning) {
                transitionAlpha = Math.min(1, transitionAlpha + TRANSITION_SPEED);
                canvasCtx.fillStyle = `rgba(0,0,0,${transitionAlpha})`;
                canvasCtx.fillRect(0, 0, canvasElement.width, canvasElement.height);
                if (transitionAlpha >= 1) applyTransitionFinish();
            }

            for (let i = enemies.length - 1; i >= 0; i--) {
                const e = enemies[i];
                e.update(player.x, player.y, gameMap, delta, enemies, player);
                e.draw(canvasCtx, cameraX, cameraY);
                if ((e as any).finished) {
                    let expReward = 0;
                    switch (e.type) {
                        case 'skeleton':
                            expReward = 20;
                            break;
                        case 'demon':
                            expReward = 30;
                            break;
                        case 'boss':
                            expReward = 100;
                            break;
                        default:
                            expReward = 20;
                    }
                    player.stats.addExp(expReward);

                    const originalIndex = (e as any).originalIndex;
                    if (originalIndex !== undefined) {
                        roomManager.updateEnemyState(originalIndex);
                    }
                    enemies.splice(i, 1);
                    saveGameToLocalStorage();
                }
            }

            const originalEnemies = gameMap.room.enemies;
            const hasBoss = originalEnemies.some((e: { type: string; }) => e.type === 'boss');
            if (hasBoss && enemies.length === 0 && !victory) {
                victory = true;
                cancelAnimationFrame(frameId);
                canvasCtx.fillStyle = "rgba(0,0,0,0.7)";
                canvasCtx.fillRect(0, 0, canvasElement.width, canvasElement.height);
                canvasCtx.fillStyle = "gold";
                canvasCtx.font = "bold 120px monospace";
                canvasCtx.textAlign = "center";
                canvasCtx.textBaseline = "middle";
                canvasCtx.fillText("YOU WIN!", canvasElement.width / 2, canvasElement.height / 2);
                setTimeout(() => {
                    if (onGameOver) onGameOver();
                }, 3000);
                return;
            }

            player.stats.draw(canvasCtx, canvasElement.width, canvasElement.height);
            if (player.stats.isDead()) {
                canvasCtx.fillStyle = "rgba(0,0,0,0.7)";
                canvasCtx.fillRect(0, 0, canvasElement.width, canvasElement.height);
                canvasCtx.fillStyle = "red";
                canvasCtx.font = "bold 120px monospace";
                canvasCtx.textAlign = "center";
                canvasCtx.textBaseline = "middle";
                canvasCtx.fillText("YOU DIED", canvasElement.width / 2, canvasElement.height / 2);
                cancelAnimationFrame(frameId);
                if (onGameOver) onGameOver();
                return;
            }
            canvasCtx.imageSmoothingEnabled = false;
            frameId = requestAnimationFrame(gameLoop);
        }

        frameId = requestAnimationFrame(gameLoop);

        return () => {
            cancelAnimationFrame(frameId);
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keydown', handleKeyDownSpace);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [classChoice, initialStats, savedGame, onGameOver]);

    return <canvas ref={canvasRef} id="game" width={CANVAS_WIDTH} height={CANVAS_HEIGHT} style={{ display: 'block' }} />;
};

export default GameView;