import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import SketchContainer from '../../ui/SketchContainer';

const OrderTracking = ({ orderId, onComplete }) => {
    const [order, setOrder] = useState(null);
    const [progress, setProgress] = useState(0);
    const socketRef = useRef(null);

    useEffect(() => {
        initSocket();
        return () => {
            if (socketRef.current) socketRef.current.disconnect();
        };
    }, [orderId]);

    const initSocket = () => {
        const token = localStorage.getItem('token');
        socketRef.current = io('http://localhost:3001', {
            auth: { token }
        });

        socketRef.current.on('connect', () => {
            socketRef.current.emit('join_order', orderId);
        });

        socketRef.current.on('ORDER_PROGRESS', (data) => {
            if (data.order) {
                setOrder(data.order);
                calculateProgress(data.order.stepsProgress);
            }
        });

        socketRef.current.on('ORDER_READY', (finalOrder) => {
            setOrder(finalOrder);
            setProgress(100);
            setTimeout(() => {
                if (onComplete) onComplete();
            }, 3000);
        });
    };

    const calculateProgress = (steps) => {
        if (!steps) return;
        const total = Object.keys(steps).length;
        const completed = Object.values(steps).filter(v => v).length;
        setProgress((completed / total) * 100);
    };

    if (!order) return <div style={{ padding: '2rem', textAlign: 'center' }}>Sincronizando con la cocina...</div>;

    return (
        <SketchContainer style={{ padding: '2rem', background: '#e6d6ad', maxWidth: '500px', margin: '2rem auto' }}>
            <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>PREPARANDO TU SUPERVIVENCIA</h2>

            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <h3 style={{ margin: 0 }}>{order.pizza.name}</h3>
                <p style={{ opacity: 0.7 }}>Pedido #{order.id.slice(0, 6)}</p>
            </div>

            <div style={{
                height: '30px',
                background: 'rgba(0,0,0,0.1)',
                border: '2px solid #000',
                position: 'relative',
                marginBottom: '1rem'
            }}>
                <div style={{
                    height: '100%',
                    width: `${progress}%`,
                    background: 'var(--color-accent-blood)',
                    transition: 'width 0.5s ease-in-out'
                }}></div>
                <span style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    fontFamily: 'var(--font-title)',
                    color: progress > 50 ? '#fff' : '#000',
                    fontSize: '0.8rem'
                }}>
                    {Math.round(progress)}% COMPLETADO
                </span>
            </div>

            <div style={{ fontFamily: 'var(--font-hand)', fontSize: '1.1rem' }}>
                {Object.keys(order.stepsProgress || {}).map(step => (
                    <div key={step} style={{ display: 'flex', alignItems: 'center', gap: '1rem', opacity: order.stepsProgress[step] ? 1 : 0.4 }}>
                        <span>{order.stepsProgress[step] ? '✓' : '○'}</span>
                        <span>
                            {step === 'dough' ? 'Aplanando la masa...' :
                                step === 'sauce' ? 'Añadiendo salsa radiactiva...' :
                                    step === 'topping' ? 'Decorando con insumos frescos...' :
                                        step === 'oven' ? 'En el horno piroclástico...' : step}
                        </span>
                    </div>
                ))}
            </div>

            {progress === 100 && (
                <div style={{
                    marginTop: '2rem',
                    textAlign: 'center',
                    padding: '1rem',
                    background: 'var(--color-accent-blood)',
                    color: '#fff',
                    fontFamily: 'var(--font-title)',
                    animation: 'pulse 1s infinite'
                }}>
                    ¡TU PEDIDO ESTÁ LISTO PARA RECOGER!
                </div>
            )}
        </SketchContainer>
    );
};

export default OrderTracking;
