import React from 'react';

const DiscountBadge = ({ label, percent }) => {
    if (percent <= 0) return null;

    return (
        <div style={{
            position: 'absolute',
            top: '-10px',
            right: '-10px',
            background: 'var(--color-accent-blood)',
            color: 'white',
            padding: '0.5rem',
            borderRadius: '50%',
            width: '60px',
            height: '60px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            fontSize: '0.8rem',
            fontFamily: 'var(--font-title)',
            transform: 'rotate(15deg)',
            boxShadow: '2px 2px 5px rgba(0,0,0,0.5)',
            zIndex: 10
        }}>
            -{percent * 100}%
        </div>
    );
};

export default DiscountBadge;
