import React from 'react';

interface ClassInfo {
    name: string;
    hp: number;
    attack: number;
    defense: number;
    sprite: string;
}

const classes: Record<'melee' | 'ranged', ClassInfo> = {
    melee: {
        name: 'Мечник',
        hp: 100,
        attack: 10,
        defense: 10,
        sprite: '/assets/player/melee/idle.png',
    },
    ranged: {
        name: 'Лучник',
        hp: 50,
        attack: 20,
        defense: 5,
        sprite: '/assets/player/ranged/idle/down.png',
    },
};

interface ClassSelectionProps {
    onSelect: (classType: 'melee' | 'ranged', stats: { hp: number; attack: number; defense: number }) => void;
}

const ClassSelection: React.FC<ClassSelectionProps> = ({ onSelect }) => {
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
            fontFamily: 'monospace',
        }}>
            <h1>Выберите класс</h1>
            <div style={{ display: 'flex', gap: '2rem', marginTop: '2rem' }}>
                {Object.entries(classes).map(([key, cls]) => (
                    <div
                        key={key}
                        onClick={() => onSelect(key as 'melee' | 'ranged', {
                            hp: cls.hp,
                            attack: cls.attack,
                            defense: cls.defense,
                        })}
                        style={{
                            background: 'rgba(0,0,0,0.7)',
                            border: '2px solid gold',
                            borderRadius: '12px',
                            padding: '1.5rem',
                            textAlign: 'center',
                            cursor: 'pointer',
                            transition: 'transform 0.2s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                        onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                    >
                        <img src={cls.sprite} alt={cls.name} style={{ width: '100px', height: '100px' }} />
                        <h2>{cls.name}</h2>
                        <p>❤️ Здоровье: {cls.hp}</p>
                        <p>⚔️ Урон: {cls.attack}</p>
                        <p>🛡️ Броня: {cls.defense}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ClassSelection;