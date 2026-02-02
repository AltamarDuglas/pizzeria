import React from 'react';
import SketchContainer from '../../ui/SketchContainer';
import ActionButton from '../../ui/ActionButton';

const StarvationScreen = ({ onRestart, days }) => {
    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'black',
            color: '#8a0303',
            zIndex: 3000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column'
        }}>
            <h1 style={{
                fontSize: '5rem',
                fontFamily: 'var(--font-title)',
                marginBottom: '1rem',
                textShadow: '0 0 10px red'
            }}>
                HAS MUERTO
            </h1>
            <p style={{
                color: 'white',
                fontSize: '1.5rem',
                fontFamily: 'var(--font-hand)',
                marginBottom: '0.5rem'
            }}>
                El hambre te consumió.
            </p>
            <p style={{
                color: '#dda000',
                fontSize: '2rem',
                fontFamily: 'var(--font-title)',
                marginBottom: '2rem'
            }}>
                Sobreviviste {days} Días
            </p>
            <ActionButton variant="primary" onClick={onRestart}>
                Intentar de Nuevo
            </ActionButton>
        </div>
    );
};

export default StarvationScreen;
