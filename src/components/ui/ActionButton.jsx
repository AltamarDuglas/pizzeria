import React from 'react';
import PropTypes from 'prop-types';

/**
 * ActionButton Component
 * @description Interactable button with 'nervous' hover animation.
 * Follows SRP: Handles user interaction and visual feedback for actions.
 */
const ActionButton = ({ onClick, children, variant = 'primary' }) => {
    const baseStyle = {
        fontFamily: 'var(--font-hand)',
        fontSize: '1.5rem',
        fontWeight: 'bold',
        padding: '0.5rem 1.5rem',
        border: '2px solid black',
        background: variant === 'primary' ? 'var(--color-accent-blood)' : 'transparent',
        color: variant === 'primary' ? 'white' : 'black',
        boxShadow: '2px 2px 0 black',
        transition: 'transform 0.1s ease',
        cursor: 'pointer'
    };

    const handleMouseEnter = (e) => {
        // Basic JS animation simulation for 'nervous' shaking
        e.target.style.transform = 'translate(-1px, 1px)';
    };

    const handleMouseLeave = (e) => {
        e.target.style.transform = 'none';
    };

    return (
        <button
            onClick={onClick}
            style={baseStyle}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            {children}
        </button>
    );
};

ActionButton.propTypes = {
    onClick: PropTypes.func,
    children: PropTypes.node.isRequired,
    variant: PropTypes.oneOf(['primary', 'secondary'])
};

export default ActionButton;
