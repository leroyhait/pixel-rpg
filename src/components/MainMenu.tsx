import React, { useEffect } from 'react';
import SoundManager from '../sound/SoundManager';
import './MainMenu.css';

interface MainMenuProps {
    onNewGame: () => void;
    onLoadGame: () => void;
    onSettings: () => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ onNewGame, onLoadGame, onSettings }) => {
    useEffect(() => {
        SoundManager.playMusic('/music/menu.mp3', 0.4);
    }, []);

    return (
        <div style={{
            width: '100vw',
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#000',
            color: '#fff'
        }}>
            <div className="main-menu">
                <button onClick={onNewGame} style={{margin: '10px', padding: '10px 20px', fontSize: '20px'}}>
                    Новая игра
                </button>
                <button onClick={onLoadGame} style={{margin: '10px', padding: '10px 20px', fontSize: '20px'}}>
                    Загрузить
                </button>
                <button onClick={onSettings} style={{margin: '10px', padding: '10px 20px', fontSize: '20px'}}>
                    Настройки
                </button>
            </div>
        </div>
    );
};

export default MainMenu;