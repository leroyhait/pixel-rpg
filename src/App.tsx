import React, { useState } from 'react';
import MainMenu from './components/MainMenu';
import Settings from './components/Settings';
import GameView from './components/GameView';
import ClassSelection from './components/ClassSelection';
import SoundManager from './sound/SoundManager';
import { ClassType, SavedGameState } from './types';

type View = 'menu' | 'classSelect' | 'game' | 'settings';

const App: React.FC = () => {
    const [view, setView] = useState<View>('menu');
    const [savedGame, setSavedGame] = useState<SavedGameState | null>(null);
    const [playerConfig, setPlayerConfig] = useState<{ classType: ClassType; stats: { hp: number; attack: number; defense: number } } | null>(null);

    React.useEffect(() => {
        const savedVolume = localStorage.getItem('masterVolume');
        if (savedVolume) {
            const vol = parseFloat(savedVolume);
            SoundManager.setMasterVolume(vol);
        }
        SoundManager.playMusic('/music/menu.mp3', 0.4);
    }, []);

    const handleNewGame = () => {
        setView('classSelect');
        setSavedGame(null);
    };

    const handleClassSelect = (classType: ClassType, stats: { hp: number; attack: number; defense: number }) => {
        setPlayerConfig({ classType, stats });
        localStorage.setItem('gameClass', classType);
        localStorage.setItem('gameStats', JSON.stringify(stats));
        setSavedGame(null);
        setView('game');
    };

    const handleLoadGame = () => {
        const raw = localStorage.getItem('pixelRpgSave');
        if (!raw) {
            alert('Сохранений нет. Начните новую игру.');
            return;
        }
        try {
            const saved = JSON.parse(raw) as SavedGameState;
            if (saved.version !== 1) throw new Error('Неизвестная версия сохранения');
            setSavedGame(saved);
            setView('game');
        } catch (e) {
            console.error('Ошибка загрузки', e);
            alert('Ошибка загрузки. Начните новую игру.');
        }
    };

    const handleSettings = () => setView('settings');
    const handleBackFromSettings = () => setView('menu');
    const handleGameOver = () => {
        setView('menu');
        setPlayerConfig(null);
        setSavedGame(null);
    };

    return (
        <div>
            {view === 'menu' && (
                <MainMenu
                    onNewGame={handleNewGame}
                    onLoadGame={handleLoadGame}
                    onSettings={handleSettings}
                />
            )}
            {view === 'classSelect' && (
                <ClassSelection onSelect={handleClassSelect} />
            )}
            {view === 'settings' && (
                <Settings onBack={handleBackFromSettings} />
            )}
            {view === 'game' && (playerConfig || savedGame) && (
                <GameView
                    classChoice={savedGame ? savedGame.player.classType : playerConfig!.classType}
                    initialStats={savedGame ? {
                        hp: savedGame.player.stats.hp,
                        attack: savedGame.player.stats.attack,
                        defense: savedGame.player.stats.defense,
                    } : playerConfig!.stats}
                    savedGame={savedGame}
                    onGameOver={handleGameOver}
                />
            )}
        </div>
    );
};

export default App;