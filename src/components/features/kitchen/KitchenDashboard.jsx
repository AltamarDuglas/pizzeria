import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { apiService } from '../../../services/apiService';
import SketchContainer from '../../ui/SketchContainer';
import ActionButton from '../../ui/ActionButton';

const KitchenDashboard = () => {
    const [activeOrders, setActiveOrders] = useState([]);
    const [historyOrders, setHistoryOrders] = useState([]);
    const [focusedOrderId, setFocusedOrderId] = useState(null);
    const [activeTab, setActiveTab] = useState('active');
    const [period, setPeriod] = useState('day');
    const [connected, setConnected] = useState(false);
    const [ovenTimers, setOvenTimers] = useState({}); // { orderId: { endTime, remainingSeconds } }
    const [cancelModal, setCancelModal] = useState({ show: false, orderId: null }); // Modal de confirmación
    const socketRef = useRef(null);

    useEffect(() => {
        loadActiveOrders();
        loadHistoryOrders();
        initSocket();
        return () => { if (socketRef.current) socketRef.current.disconnect(); };
    }, []);

    useEffect(() => {
        if (activeTab === 'history') loadHistoryOrders();
    }, [period, activeTab]);

    const initSocket = () => {
        const token = localStorage.getItem('token');
        socketRef.current = io('http://localhost:3001', { auth: { token } });

        socketRef.current.on('connect', () => {
            setConnected(true);
            socketRef.current.emit('join_kitchen');
        });

        socketRef.current.on('disconnect', () => setConnected(false));

        socketRef.current.on('NEW_ORDER_ALERT', (newOrder) => {
            setActiveOrders(prev => [newOrder, ...prev]);
            new Audio('/assets/sounds/bell.mp3').play().catch(() => { });
        });

        socketRef.current.on('ORDER_UPDATED', (updatedOrder) => {
            setActiveOrders(prev => {
                const list = prev.map(o => o.id === updatedOrder.id ? updatedOrder : o);
                return list.filter(o => o.status !== 'READY' && o.status !== 'DELIVERED');
            });

            if (updatedOrder.status === 'READY' || updatedOrder.status === 'DELIVERED') {
                setHistoryOrders(prev => [updatedOrder, ...prev.filter(o => o.id !== updatedOrder.id)]);
                if (focusedOrderId === updatedOrder.id) setFocusedOrderId(null);
            }
        });

        socketRef.current.on('OVEN_TIMER_START', (data) => {
            console.log('🔥 Cronómetro de horno iniciado:', data);
            const endTime = new Date(data.ovenEndTime).getTime();
            const now = Date.now();
            const remainingSeconds = Math.max(0, Math.floor((endTime - now) / 1000));

            setOvenTimers(prev => ({
                ...prev,
                [data.orderId]: { endTime, remainingSeconds }
            }));
        });
    };

    const loadActiveOrders = async () => {
        try {
            const data = await apiService.getOrders();
            setActiveOrders(data.filter(o => o.status === 'PENDING' || o.status === 'PREPARING'));
        } catch (error) { console.error(error); }
    };

    // Actualizar cronómetros cada segundo
    useEffect(() => {
        const interval = setInterval(() => {
            setOvenTimers(prev => {
                const updated = { ...prev };
                let hasChanges = false;

                Object.keys(updated).forEach(orderId => {
                    const timer = updated[orderId];
                    const now = Date.now();
                    const remainingSeconds = Math.max(0, Math.floor((timer.endTime - now) / 1000));

                    if (remainingSeconds !== timer.remainingSeconds) {
                        updated[orderId] = { ...timer, remainingSeconds };
                        hasChanges = true;

                        // Reproducir sonido cuando llega a 0
                        if (remainingSeconds === 0 && timer.remainingSeconds > 0) {
                            new Audio('/assets/sounds/bell.mp3').play().catch(() => { });
                        }
                    }
                });

                return hasChanges ? updated : prev;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    const loadHistoryOrders = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3001/orders?period=${period}&status=READY&status=DELIVERED`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            setHistoryOrders(data);
        } catch (error) { console.error(error); }
    };

    const handleUpdateStep = (orderId, step, isCompleted) => {
        socketRef.current.emit('UPDATE_STEP', {
            orderId,
            step,
            status: isCompleted ? 'COMPLETED' : 'PENDING'
        });
    };

    const handleConfirmOrder = (orderId) => {
        setFocusedOrderId(orderId);
    };

    const handleCancelOrder = async (orderId) => {
        try {
            await fetch(`http://localhost:3001/orders/${orderId}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ status: 'CANCELLED' })
            });

            setActiveOrders(prev => prev.filter(o => o.id !== orderId));
            setFocusedOrderId(null);
            setCancelModal({ show: false, orderId: null });
        } catch (error) {
            console.error('Error cancelando pedido:', error);
            alert('Error al cancelar el pedido');
        }
    };

    const handleAcceptOrder = (orderId) => {
        console.log('🔥 Aceptando pedido:', orderId);
        console.log('🔌 Socket conectado:', socketRef.current?.connected);

        if (!socketRef.current || !socketRef.current.connected) {
            console.error('❌ Socket no conectado');
            alert('Error: No hay conexión con el servidor. Recarga la página.');
            return;
        }

        // Emitir evento para aceptar el pedido (cambia de PENDING a PREPARING)
        socketRef.current.emit('ACCEPT_ORDER', { orderId });
        console.log('✅ Evento ACCEPT_ORDER emitido');

        // Reproducir sonido de confirmación
        new Audio('/assets/sounds/bell.mp3').play().catch(() => { });
    };


    const focusedOrder = activeOrders.find(o => o.id === focusedOrderId);

    // VISTA DE ENFOQUE (Paso a paso sin scroll)
    if (focusedOrder) {
        const steps = ['dough', 'sauce', 'topping', 'oven', 'packaging'];
        const stepNames = {
            dough: 'MASA',
            sauce: 'SALSA',
            topping: 'INGREDIENTES',
            oven: 'HORNO',
            packaging: 'EMPACAR'
        };
        const currentStepIndex = steps.findIndex(s => !focusedOrder.stepsProgress[s]);

        return (
            <div className="mobile-focus-view" style={{
                position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                backgroundColor: 'var(--color-bg-paper)', zIndex: 1000,
                display: 'flex', flexDirection: 'column', padding: '0.5rem',
                height: '100dvh', overflow: 'hidden' // 100dvh para móviles modernos
            }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexShrink: 0 }}>
                    <ActionButton onClick={() => setFocusedOrderId(null)} style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>← VOLVER</ActionButton>
                    <h2 style={{ margin: 0, fontSize: '1rem' }}>ORDEN #{focusedOrder.id.slice(0, 4)}</h2>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <span style={{ color: 'var(--color-accent-blood)', fontWeight: 'bold', fontSize: '0.9rem' }}>{focusedOrder.status}</span>
                        <button
                            onClick={() => handleCancelOrder(focusedOrder.id)}
                            style={{
                                background: '#e74c3c',
                                color: '#fff',
                                border: '2px solid #000',
                                padding: '0.3rem 0.6rem',
                                fontSize: '0.7rem',
                                cursor: 'pointer',
                                fontFamily: 'var(--font-title)',
                                fontWeight: 'bold'
                            }}
                            title="Cancelar pedido"
                        >
                            ✕
                        </button>
                    </div>
                </header>

                <SketchContainer style={{
                    padding: '0.8rem', flex: 1, display: 'flex', flexDirection: 'column',
                    gap: '0.5rem', overflow: 'hidden', backgroundColor: '#fff'
                }}>
                    <div style={{ textAlign: 'center', flexShrink: 0 }}>
                        <h1 style={{ margin: 0, fontSize: '1.4rem', borderBottom: '2px solid #000' }}>{focusedOrder.pizza.name}</h1>
                        <p style={{ margin: '0.2rem 0', opacity: 0.7, fontSize: '0.8rem' }}>
                            Cant: {focusedOrder.quantity} | {focusedOrder.client.name}
                        </p>
                    </div>

                    <div style={{
                        display: 'flex', flexDirection: 'column', gap: '0.5rem',
                        flex: 1, justifyContent: 'space-evenly'
                    }}>
                        {steps.map((step, idx) => {
                            const isCompleted = focusedOrder.stepsProgress[step];
                            const isCurrent = idx === currentStepIndex;
                            let isLocked = idx > currentStepIndex;

                            // Bloquear empaque si el horno está completado pero el cronómetro no ha llegado a 0
                            if (step === 'packaging' && focusedOrder.stepsProgress['oven']) {
                                const ovenTimer = ovenTimers[focusedOrder.id];
                                if (ovenTimer && ovenTimer.remainingSeconds > 0) {
                                    isLocked = true;
                                }
                            }

                            return (
                                <button
                                    key={step}
                                    disabled={isLocked || isCompleted}
                                    onClick={() => handleUpdateStep(focusedOrder.id, step, true)}
                                    style={{
                                        flex: 1,
                                        minHeight: '60px',
                                        maxHeight: '100px',
                                        fontSize: '1.1rem',
                                        fontWeight: 'bold',
                                        border: '3px solid #000',
                                        backgroundColor: isCompleted ? '#2ecc71' : (isCurrent ? 'var(--color-accent-blood)' : '#eee'),
                                        color: (isCurrent || isCompleted) ? '#fff' : '#888',
                                        fontFamily: 'var(--font-title)',
                                        opacity: isLocked ? 0.3 : 1,
                                        transform: isCurrent ? 'scale(1.02)' : 'none',
                                        boxShadow: isCurrent ? '3px 3px 0px #000' : 'none',
                                        cursor: isLocked ? 'not-allowed' : 'pointer',
                                        transition: 'all 0.2s',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        padding: '0.5rem 1rem',
                                        gap: '0.3rem'
                                    }}
                                >
                                    <div>
                                        {isCompleted ? '✓ ' : ''}
                                        {stepNames[step]}
                                    </div>

                                    {/* Cronómetro visual para el horno - mostrar mientras esté activo O completado pero con tiempo restante */}
                                    {step === 'oven' && ovenTimers[focusedOrder.id] && (
                                        (isCurrent || (isCompleted && ovenTimers[focusedOrder.id].remainingSeconds > 0)) && (
                                            <div style={{
                                                fontSize: '1.5rem',
                                                fontFamily: 'monospace',
                                                color: ovenTimers[focusedOrder.id].remainingSeconds === 0 ? '#2ecc71' : '#fff',
                                                fontWeight: 'bold'
                                            }}>
                                                {Math.floor(ovenTimers[focusedOrder.id].remainingSeconds / 60)}:{String(ovenTimers[focusedOrder.id].remainingSeconds % 60).padStart(2, '0')}
                                            </div>
                                        )
                                    )}

                                    {/* Mensaje de espera para empaque si el horno no ha terminado */}
                                    {step === 'packaging' && isCurrent && focusedOrder.stepsProgress['oven'] && ovenTimers[focusedOrder.id]?.remainingSeconds > 0 && (
                                        <div style={{ fontSize: '0.7rem', opacity: 0.8, color: '#f39c12' }}>
                                            Esperando horno...
                                        </div>
                                    )}

                                    {/* Botón especial para empaque cuando está disponible */}
                                    {step === 'packaging' && isCurrent && (!ovenTimers[focusedOrder.id] || ovenTimers[focusedOrder.id].remainingSeconds === 0) && (
                                        <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>
                                            Marcar como listo
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </SketchContainer>
            </div>
        );
    }

    // VISTA PRINCIPAL (Mobile Friendly Grid)
    return (
        <div style={{ padding: '0.5rem', height: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f0f0f0', overflow: 'hidden' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem', flexShrink: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h1 style={{ margin: 0, fontFamily: 'var(--font-title)', fontSize: '1.6rem' }}>LA FORJA</h1>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: connected ? '#2ecc71' : '#e74c3c', border: '1px solid #000' }}></div>
                        <span style={{ fontSize: '0.6rem', fontWeight: 'bold' }}>{connected ? 'ON' : 'OFF'}</span>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                        onClick={() => setActiveTab('active')}
                        style={{ flex: 1, padding: '0.6rem', background: activeTab === 'active' ? '#000' : '#fff', color: activeTab === 'active' ? '#fff' : '#000', border: '2px solid #000', fontWeight: 'bold', fontSize: '0.8rem' }}
                    > ACTIVOS ({activeOrders.length}) </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        style={{ flex: 1, padding: '0.6rem', background: activeTab === 'history' ? '#000' : '#fff', color: activeTab === 'history' ? '#fff' : '#000', border: '2px solid #000', fontWeight: 'bold', fontSize: '0.8rem' }}
                    > HISTORIAL </button>
                </div>
            </div>

            {activeTab === 'history' && (
                <div style={{ marginBottom: '0.5rem', display: 'flex', overflowX: 'auto', gap: '0.4rem', paddingBottom: '0.4rem', flexShrink: 0 }}>
                    {['day', 'week', 'month', 'year'].map(p => (
                        <button key={p} onClick={() => setPeriod(p)} style={{ padding: '0.3rem 0.6rem', background: period === p ? '#000' : '#fff', color: period === p ? '#fff' : '#000', border: '1px solid #000', fontSize: '0.7rem', whiteSpace: 'nowrap' }}>
                            {p === 'day' ? 'Hoy' : p === 'week' ? 'Semana' : p === 'month' ? 'Mes' : 'Año'}
                        </button>
                    ))}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.8rem', overflowY: 'auto', flex: 1, paddingRight: '2px' }}>
                {(activeTab === 'active' ? activeOrders : historyOrders).map(order => (
                    <SketchContainer key={order.id} style={{ padding: '0.8rem', background: '#fff' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #eee', marginBottom: '0.4rem' }}>
                            <span style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>#{order.id.slice(0, 4)} - {order.pizza.name}</span>
                            <span style={{ color: 'var(--color-accent-blood)', fontWeight: 'bold', fontSize: '0.75rem' }}>{order.status}</span>
                        </div>
                        <p style={{ margin: '0.3rem 0', fontSize: '0.75rem' }}>Cli: {order.client.name} | x{order.quantity}</p>

                        {/* Lista de ingredientes */}
                        {order.pizza.ingredients && order.pizza.ingredients.length > 0 && (
                            <div style={{
                                margin: '0.5rem 0',
                                padding: '0.4rem',
                                background: 'rgba(0,0,0,0.03)',
                                border: '1px dashed #ccc',
                                fontSize: '0.7rem'
                            }}>
                                <div style={{ fontWeight: 'bold', marginBottom: '0.2rem', fontSize: '0.65rem', textTransform: 'uppercase' }}>
                                    Ingredientes:
                                </div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                                    {order.pizza.ingredients.map((ing, idx) => (
                                        <span key={idx} style={{
                                            background: '#fff',
                                            padding: '0.2rem 0.4rem',
                                            border: '1px solid #ddd',
                                            borderRadius: '2px'
                                        }}>
                                            {ing.ingredient.name} ({ing.quantity}{ing.ingredient.unit})
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'active' ? (
                            order.status === 'PENDING' ? (
                                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.3rem' }}>
                                    <button
                                        onClick={() => handleAcceptOrder(order.id)}
                                        style={{
                                            flex: 1, padding: '0.8rem', background: '#2ecc71', color: '#fff',
                                            border: '2px solid #000', fontWeight: 'bold', fontSize: '0.9rem', cursor: 'pointer',
                                            fontFamily: 'var(--font-title)', boxShadow: '3px 3px 0px #000'
                                        }}
                                    >
                                        ✓ ACEPTAR
                                    </button>
                                    <button
                                        onClick={() => setCancelModal({ show: true, orderId: order.id })}
                                        style={{
                                            padding: '0.8rem', background: '#e74c3c', color: '#fff',
                                            border: '2px solid #000', fontWeight: 'bold', fontSize: '0.8rem', cursor: 'pointer',
                                            fontFamily: 'var(--font-title)', boxShadow: '3px 3px 0px #000',
                                            minWidth: '50px'
                                        }}
                                        title="Cancelar pedido"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => handleConfirmOrder(order.id)}
                                    style={{
                                        width: '100%', padding: '0.8rem', background: 'var(--color-accent-blood)', color: '#fff',
                                        border: '2px solid #000', fontWeight: 'bold', fontSize: '0.9rem', cursor: 'pointer',
                                        marginTop: '0.3rem', fontFamily: 'var(--font-title)', boxShadow: '3px 3px 0px #000'
                                    }}
                                >
                                    CONTINUAR
                                </button>
                            )
                        ) : (
                            <div style={{ fontSize: '0.65rem', opacity: 0.6 }}>Finalizado: {new Date(order.createdAt).toLocaleString()}</div>
                        )}
                    </SketchContainer>

                ))}
            </div>

            {/* Modal de confirmación para cancelar pedido */}
            {cancelModal.show && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.7)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 9999
                }}>
                    <SketchContainer style={{
                        padding: '2rem',
                        background: '#fff',
                        maxWidth: '400px',
                        margin: '1rem'
                    }}>
                        <h2 style={{ margin: '0 0 1rem 0', fontFamily: 'var(--font-title)', fontSize: '1.5rem' }}>
                            ⚠️ CANCELAR PEDIDO
                        </h2>
                        <p style={{ margin: '0 0 1.5rem 0', fontSize: '1rem' }}>
                            ¿Estás seguro que quieres cancelar este pedido?
                            <br />
                            <strong>Esta acción no se puede deshacer.</strong>
                        </p>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                onClick={() => setCancelModal({ show: false, orderId: null })}
                                style={{
                                    flex: 1,
                                    padding: '0.8rem',
                                    background: '#95a5a6',
                                    color: '#fff',
                                    border: '2px solid #000',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    fontFamily: 'var(--font-title)'
                                }}
                            >
                                NO, VOLVER
                            </button>
                            <button
                                onClick={() => handleCancelOrder(cancelModal.orderId)}
                                style={{
                                    flex: 1,
                                    padding: '0.8rem',
                                    background: '#e74c3c',
                                    color: '#fff',
                                    border: '2px solid #000',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    fontFamily: 'var(--font-title)'
                                }}
                            >
                                SÍ, CANCELAR
                            </button>
                        </div>
                    </SketchContainer>
                </div>
            )}
        </div>
    );
};

export default KitchenDashboard;
