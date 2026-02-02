import React from 'react';
import SketchContainer from '../../ui/SketchContainer';
import ActionButton from '../../ui/ActionButton';
import HeroImage from '../../../assets/hero/gothic_pizza_hero.png';

const Hero = () => {
    return (
        <section style={{
            marginBottom: 'clamp(3rem, 10vw, 8rem)',
            marginTop: '1rem'
        }}>
            <SketchContainer
                rotate={0}
                className="hero-container-premium"
                style={{ padding: 'clamp(1rem, 4vw, 3rem)' }}
            >
                <div className="hero-inner">
                    {/* Columna de Texto */}
                    <div className="hero-text">
                        <h1 style={{
                            fontSize: 'clamp(3rem, 8vw, 5.5rem)',
                            marginBottom: '1rem',
                            lineHeight: '0.85',
                            color: 'var(--color-accent-blood)',
                            textShadow: '4px 4px 0px rgba(0,0,0,0.8)',
                            transform: 'rotate(-2deg)'
                        }}>
                            El Foso <br /> de la Pizza
                        </h1>
                        <p style={{
                            fontSize: 'clamp(1.2rem, 3vw, 2rem)',
                            marginBottom: '3rem',
                            color: 'rgba(0,0,0,0.8)',
                            lineHeight: '1.2'
                        }}>
                            No mueran de hambre juntos... <br />
                            <span style={{ color: 'var(--color-accent-blood)', fontWeight: 'bold' }}>
                                Coman Pizza por siempre.
                            </span>
                        </p>

                        <div style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            justifyContent: 'inherit', /* Hereda de .hero-text */
                            gap: '1.5rem'
                        }}>
                            <ActionButton
                                variant="primary"
                                style={{ transform: 'rotate(1deg)', fontSize: '1.3rem', padding: '1.2rem 2.5rem' }}
                                onClick={() => document.getElementById('menu').scrollIntoView({ behavior: 'smooth' })}
                            >
                                PEDIR PIZZA
                            </ActionButton>
                            <ActionButton
                                variant="secondary"
                                style={{ transform: 'rotate(-1deg)', fontSize: '1.3rem', padding: '1.2rem 2.5rem' }}
                                onClick={() => document.getElementById('menu').scrollIntoView({ behavior: 'smooth' })}
                            >
                                ÚNETE AL FESTÍN
                            </ActionButton>
                        </div>
                    </div>

                    {/* Columna de Imagen */}
                    <div className="hero-image-container">
                        <div className="hero-image-wrapper">
                            <img
                                src={HeroImage}
                                alt="Gothic Pizza Illustration"
                                style={{
                                    width: '100%',
                                    height: 'auto',
                                    display: 'block',
                                    filter: 'contrast(1.1) brightness(0.9) sepia(0.2)'
                                }}
                            />
                            {/* Overlay de textura sutil */}
                            <div style={{
                                position: 'absolute',
                                top: 0, left: 0, right: 0, bottom: 0,
                                background: 'radial-gradient(circle, transparent 40%, rgba(0,0,0,0.4) 100%)',
                                pointerEvents: 'none'
                            }}></div>
                        </div>

                        {/* Elemento decorativo flotante */}
                        <div className="hero-badge">
                            ¡RECIÉN SALIDA!
                        </div>
                    </div>
                </div>
            </SketchContainer>
        </section>
    );
};

export default Hero;
