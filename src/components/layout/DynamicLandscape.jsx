import React, { useState, useEffect } from 'react';
import dayImg from '../../assets/backgrounds/landscape_day.png';
import duskImg from '../../assets/backgrounds/landscape_dusk.png';
import nightImg from '../../assets/backgrounds/landscape_night.png';

const DynamicLandscape = () => {
    const [timeCycle, setTimeCycle] = useState('day');
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);

        const updateCycle = () => {
            const hour = new Date().getHours();
            if (hour >= 6 && hour < 18) {
                setTimeCycle('day');
            } else if (hour >= 18 && hour < 20) {
                setTimeCycle('dusk');
            } else {
                setTimeCycle('night');
            }
        };

        updateCycle();
        const interval = setInterval(updateCycle, 60000); // Check every minute
        return () => {
            clearInterval(interval);
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    const getBgImage = () => {
        switch (timeCycle) {
            case 'day': return dayImg;
            case 'dusk': return duskImg;
            case 'night': return nightImg;
            default: return dayImg;
        }
    };

    // Aplicar la imagen al fondo del documento en móvil de forma más limpia
    useEffect(() => {
        if (isMobile) {
            document.body.style.backgroundImage = `url(${getBgImage()})`;
            document.body.classList.add('mobile-bg');
        } else {
            document.body.style.backgroundImage = '';
            document.body.classList.remove('mobile-bg');
        }
    }, [timeCycle, isMobile]);

    const panelStyle = {
        position: 'fixed',
        top: 0,
        width: '300px',
        height: '100vh',
        backgroundImage: `url(${getBgImage()})`,
        backgroundSize: '115% 105%',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        zIndex: -1,
        transition: 'background-image 2s ease-in-out',
        pointerEvents: 'none',
        opacity: 0.95
    };

    if (isMobile) {
        return null; // El fondo se aplica al body directamente en el useEffect
    }

    return (
        <div className="dynamic-landscape">
            <div style={{ ...panelStyle, left: 0, borderRight: '4px solid var(--color-border-sketch)' }} />
            <div style={{ ...panelStyle, right: 0, borderLeft: '4px solid var(--color-border-sketch)' }} />

            <div style={{
                position: 'fixed',
                top: 0,
                left: '300px',
                right: '300px',
                bottom: 0,
                background: 'var(--color-bg-paper)',
                zIndex: -2
            }} />
        </div>
    );
};

export default DynamicLandscape;
