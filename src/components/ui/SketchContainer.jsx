import React from 'react';
import PropTypes from 'prop-types';

/**
 * SketchContainer Component
 * @description A container with a hand-drawn border effect typical of Don't Starve.
 * Follows SRP: Responsible only for containing content with a specific visual style.
 */
const SketchContainer = ({ children, className = '', style = {}, rotate = null }) => {
    // Si no se pasa rotación, generamos una sutil aleatoria
    const defaultRotate = Math.random() > 0.5 ? 0.5 : -0.5;
    const finalRotate = rotate !== null ? rotate : defaultRotate;

    const containerStyle = {
        padding: '1.5rem',
        transform: `rotate(${finalRotate}deg)`,
        ...style
    };

    return (
        <div className={`sketch-premium ${className}`} style={containerStyle}>
            <div className="sketch-inner-border"></div>
            <div style={{ position: 'relative', zIndex: 2 }}>
                {children}
            </div>
        </div>
    );
};

SketchContainer.propTypes = {
    children: PropTypes.node.isRequired,
    className: PropTypes.string,
    style: PropTypes.object,
    rotate: PropTypes.number
};

export default SketchContainer;
