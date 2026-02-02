import React, { useState } from 'react';
import SketchContainer from '../../ui/SketchContainer';
import ActionButton from '../../ui/ActionButton';
import { useSurvival } from '../../../context/SurvivalContext';

const SurvivorRegister = () => {
    const { survivor, registerSurvivor, loading } = useSurvival();
    const [name, setName] = useState('');

    if (loading) return null; // Or a shadowy spinner
    if (survivor) return null; // Already registered

    const handleSubmit = (e) => {
        e.preventDefault();
        if (name.trim()) {
            registerSurvivor(name);
        }
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0,0,0,0.9)',
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(5px)'
        }}>
            <SketchContainer style={{ maxWidth: '400px', width: '90%', textAlign: 'center' }}>
                <h2 style={{ fontSize: '2rem', marginBottom: '1rem', fontFamily: 'var(--font-title)' }}>
                    Firma el Contrato
                </h2>
                <p style={{ marginBottom: '2rem' }}>
                    Introduce tu nombre para sobrevivir. Las sombras observan.
                </p>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nombre de Superviviente..."
                        style={{
                            padding: '1rem',
                            fontFamily: 'var(--font-hand)',
                            fontSize: '1.5rem',
                            background: 'transparent',
                            border: 'none',
                            borderBottom: '2px solid black',
                            outline: 'none',
                            textAlign: 'center'
                        }}
                        autoFocus
                    />
                    <ActionButton variant="primary">
                        Acepto mi Destino
                    </ActionButton>
                </form>
            </SketchContainer>
        </div>
    );
};

export default SurvivorRegister;
