import React, { useState, useEffect } from 'react';
import SoundManager from '../sound/SoundManager';

interface SettingsProps {
    onBack: () => void;
}

const Settings: React.FC<SettingsProps> = ({ onBack }) => {
    const [volume, setVolume] = useState(0.5);

    useEffect(() => {
        const saved = localStorage.getItem('masterVolume');
        if (saved) {
            const vol = parseFloat(saved);
            setVolume(vol);
            SoundManager.setMasterVolume(vol);
        } else {
            SoundManager.setMasterVolume(0.5);
        }
    }, []);

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseFloat(e.target.value);
        setVolume(val);
        SoundManager.setMasterVolume(val);
        localStorage.setItem('masterVolume', val.toString());
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundImage: 'url("/assets/menu-bg.jpg")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontFamily: 'monospace'
        }}>
            <h1>Настройки</h1>
            <div style={{ margin: '20px' }}>
                <label>Громкость: </label>
                <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={handleVolumeChange}
                />
                <span style={{ marginLeft: '10px' }}>{Math.round(volume * 100)}%</span>
            </div>
            <button onClick={onBack} style={{ marginTop: '20px', padding: '10px 20px' }}>
                Назад
            </button>
        </div>
    );
};

export default Settings;