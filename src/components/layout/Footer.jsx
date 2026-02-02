import React from 'react';

const Footer = () => {
    return (
        <footer style={{
            marginTop: '4rem',
            textAlign: 'center',
            padding: '2rem',
            borderTop: '2px solid var(--color-border-sketch)',
            fontFamily: 'var(--font-hand)'
        }}>
            <p>Día 1 - Estación: Verano</p>
            <p style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>
                &copy; El Foso de la Pizza. Cuidado con Charlie en la oscuridad.
            </p>
        </footer>
    );
};

export default Footer;
