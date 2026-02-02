import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useSurvival } from '../../../context/SurvivalContext';
import SketchContainer from '../../ui/SketchContainer';

const SurvivalHUD = () => {
    const { survivor, stats, levelInfo, nextLevel, logout, setAuthModalOpen, activeOrders, removeOrder, updateOrderInList } = useSurvival();
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const [orderStates, setOrderStates] = useState({}); // { orderId: { progress, accepted, showNotification } }
    const [ovenTimers, setOvenTimers] = useState({}); // { orderId: remainingSeconds }
    const [showOrdersModal, setShowOrdersModal] = useState(false);
    const socketRef = useRef(null); // Un solo socket para todos los pedidos

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Inicializar WebSocket una sola vez y manejar todos los pedidos
    useEffect(() => {
        if (!survivor) return;

        const token = localStorage.getItem('token');

        // Crear socket solo si no existe
        if (!socketRef.current) {
            console.log('🔌 Creando socket único para HUD');
            socketRef.current = io('http://localhost:3001', { auth: { token } });

            socketRef.current.on('connect', () => {
                console.log('✅ Socket conectado para HUD');
                // Unirse a las salas de todos los pedidos activos
                activeOrders.forEach(order => {
                    console.log(`📍 Uniéndose a sala del pedido: ${order.id}`);
                    socketRef.current.emit('join_order', order.id);
                });
            });

            socketRef.current.on('ORDER_ACCEPTED', (data) => {
                console.log('✅ Pedido aceptado:', data.orderId);
                setOrderStates(prev => ({
                    ...prev,
                    [data.orderId]: {
                        ...prev[data.orderId],
                        accepted: true,
                        showNotification: true
                    }
                }));
                setTimeout(() => {
                    setOrderStates(prev => ({
                        ...prev,
                        [data.orderId]: { ...prev[data.orderId], showNotification: false }
                    }));
                }, 3000);
            });

            socketRef.current.on('ORDER_PROGRESS', (data) => {
                console.log('📈 Progreso del pedido:', data);
                if (data.order) {
                    const steps = data.order.stepsProgress || {};
                    const total = Object.keys(steps).length;
                    const completed = Object.values(steps).filter(v => v).length;
                    const progress = (completed / total) * 100;

                    setOrderStates(prev => ({
                        ...prev,
                        [data.order.id]: { ...prev[data.order.id], progress }
                    }));

                    // Actualizar el pedido en la lista
                    updateOrderInList(data.order);
                }
            });

            socketRef.current.on('OVEN_TIMER_START', (data) => {
                console.log('🔥 Cronómetro de horno iniciado (cliente):', data);
                const endTime = new Date(data.ovenEndTime).getTime();
                const now = Date.now();
                const remainingSeconds = Math.max(0, Math.floor((endTime - now) / 1000));

                setOvenTimers(prev => ({
                    ...prev,
                    [data.orderId]: remainingSeconds
                }));
            });

            socketRef.current.on('ORDER_READY', (data) => {
                console.log('✅ Pedido listo:', data);
                const orderId = data.id;
                setOrderStates(prev => ({
                    ...prev,
                    [orderId]: { ...prev[orderId], progress: 100 }
                }));
                setTimeout(() => {
                    removeOrder(orderId);
                }, 5000);
            });

            socketRef.current.on('disconnect', () => {
                console.log('❌ Socket desconectado');
            });
        }

        // Inicializar estados para nuevos pedidos y unirse a sus salas
        activeOrders.forEach(order => {
            if (!orderStates[order.id]) {
                setOrderStates(prev => ({
                    ...prev,
                    [order.id]: {
                        progress: 0,
                        accepted: order.status !== 'PENDING',
                        showNotification: false
                    }
                }));

                // Unirse a la sala del pedido si el socket ya está conectado
                if (socketRef.current?.connected) {
                    console.log(`📍 Uniéndose a sala del pedido: ${order.id}`);
                    socketRef.current.emit('join_order', order.id);
                }
            }
        });

        return () => {
            // Solo desconectar cuando el componente se desmonta completamente
            // No cuando cambian los pedidos activos
            console.log('🔌 Limpiando socket del HUD');
            if (socketRef.current) {
                socketRef.current.disconnect();
                socketRef.current = null;
            }
        };
    }, []); // Dependencias vacías para que solo se ejecute al montar/desmontar

    // Actualizar cronómetros del horno cada segundo
    useEffect(() => {
        const interval = setInterval(() => {
            setOvenTimers(prev => {
                const updated = { ...prev };
                let hasChanges = false;

                Object.keys(updated).forEach(orderId => {
                    const remainingSeconds = Math.max(0, updated[orderId] - 1);
                    if (remainingSeconds !== updated[orderId]) {
                        updated[orderId] = remainingSeconds;
                        hasChanges = true;
                    }
                });

                return hasChanges ? updated : prev;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    // Función para obtener el mensaje del paso actual
    const getStepMessage = (order) => {
        const steps = order.stepsProgress || {};
        const stepOrder = ['dough', 'sauce', 'topping', 'oven', 'packaging'];
        const stepMessages = {
            dough: '🍞 Amasando la masa...',
            sauce: '🍅 Aplicando la salsa...',
            topping: '🧀 Agregando ingredientes frescos...',
            oven: '🔥 En el horno',
            packaging: '📦 Empacando tu pedido...'
        };

        // Si el pedido está READY, está listo
        if (order.status === 'READY') {
            return '✅ ¡Listo para recoger!';
        }

        // Si está PENDING, aún no ha sido aceptado
        if (order.status === 'PENDING') {
            return '⏳ Esperando confirmación...';
        }

        // Encontrar el último paso completado o el actual en progreso
        let currentStepMessage = '🍕 Preparando...';

        // Recorrer los pasos en orden y encontrar el último completado
        for (let i = stepOrder.length - 1; i >= 0; i--) {
            const step = stepOrder[i];
            if (steps[step]) {
                // Este paso está completado
                // Si es el último paso, verificar si hay un siguiente
                const nextStepIndex = i + 1;
                if (nextStepIndex < stepOrder.length && !steps[stepOrder[nextStepIndex]]) {
                    // Hay un siguiente paso que no está completado, mostrar ese
                    currentStepMessage = stepMessages[stepOrder[nextStepIndex]] || 'Preparando...';

                    // Si el siguiente es empaque pero el horno aún tiene tiempo, mostrar horno
                    if (stepOrder[nextStepIndex] === 'packaging' && ovenTimers[order.id] && ovenTimers[order.id] > 0) {
                        currentStepMessage = stepMessages['oven'];
                        const minutes = Math.floor(ovenTimers[order.id] / 60);
                        const seconds = ovenTimers[order.id] % 60;
                        currentStepMessage += ` (${minutes}:${String(seconds).padStart(2, '0')})`;
                    }
                    break;
                } else if (nextStepIndex >= stepOrder.length) {
                    // No hay más pasos, está listo
                    currentStepMessage = '✅ ¡Listo para recoger!';
                    break;
                }
            }
        }

        // Si ningún paso está completado, mostrar el primero
        if (currentStepMessage === '🍕 Preparando...') {
            currentStepMessage = stepMessages[stepOrder[0]];
        }

        return currentStepMessage;
    };

    // --- STYLES ---
    const containerStyle = isMobile ? {
        position: 'fixed',
        bottom: 0,
        left: 0,
        width: '100%',
        background: 'rgba(26, 26, 26, 0.95)',
        borderTop: '2px solid var(--color-accent-blood)',
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        padding: '0.5rem',
        zIndex: 2000,
        fontFamily: 'var(--font-hand)',
        boxShadow: '0 -4px 10px rgba(0,0,0,0.5)',
        backdropFilter: 'blur(10px)',
        letterSpacing: '1px'
    } : {
        position: 'fixed',
        top: '1.5rem',
        right: '1.5rem',
        zIndex: 1000,
        width: '280px'
    };

    // --- RENDER LOGIN BUTTON IF NO SURVIVOR ---
    if (!survivor) {
        return (
            <div style={{
                position: 'fixed',
                bottom: '20px',
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 2000
            }}>
                <button
                    onClick={() => setAuthModalOpen(true)}
                    style={{
                        background: 'var(--color-hud-accent)',
                        border: '3px solid #111',
                        padding: '0.8rem 2rem',
                        fontFamily: 'var(--font-title)',
                        fontSize: '1.2rem',
                        cursor: 'pointer',
                        boxShadow: '6px 6px 0px rgba(0,0,0,0.5)',
                        transform: 'rotate(-1deg)',
                        color: '#111'
                    }}
                >
                    IDENTIFICARSE
                </button>
            </div>
        );
    }

    // --- CALCULATIONS ---
    const currentLevelMinXp = levelInfo.minXp;
    const nextLevelTargetXp = nextLevel ? nextLevel.minXp : stats.xp;
    const xpInLevel = stats.xp - currentLevelMinXp;
    const xpNeededForLevel = nextLevelTargetXp - currentLevelMinXp;
    const progressPercent = (nextLevel && xpNeededForLevel > 0)
        ? Math.min(100, Math.max(0, (xpInLevel / xpNeededForLevel) * 100))
        : 100;

    // --- UNIFIED LAYOUT (INSIGNIA DE SUPERVIVIENTE) ---
    const hudContainerStyle = {
        position: 'fixed',
        bottom: isMobile ? '10px' : 'auto',
        top: isMobile ? 'auto' : '20px',
        left: isMobile ? '50%' : 'auto',
        right: isMobile ? 'auto' : '20px',
        transform: isMobile ? 'translateX(-50%)' : 'none',
        width: isMobile ? 'calc(100% - 20px)' : 'auto',
        minWidth: isMobile ? '0' : '450px',
        zIndex: 2000,
        pointerEvents: 'none'
    };

    return (
        <div style={hudContainerStyle}>
            {/* Botón Panel de Control para Admins */}
            {survivor && survivor.role === 'ADMIN' && (
                <div style={{
                    position: 'fixed',
                    top: '20px',
                    left: '20px',
                    zIndex: 2001,
                    pointerEvents: 'auto'
                }}>
                    <button
                        onClick={() => window.location.href = '/admin'} // Simulación de ruta
                        style={{
                            background: 'var(--color-hud-bg)',
                            color: 'var(--color-hud-accent)',
                            fontFamily: 'var(--font-title)',
                            fontSize: isMobile ? '0.8rem' : '1.1rem',
                            padding: '10px 20px',
                            border: '3px solid var(--color-hud-border-light)',
                            boxShadow: '8px 8px 0px rgba(0,0,0,0.8)',
                            cursor: 'pointer',
                            textTransform: 'uppercase',
                            letterSpacing: '2px',
                            transform: 'rotate(-1.5deg)',
                            transition: 'all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.transform = 'rotate(0deg) scale(1.05)';
                            e.target.style.color = '#fff';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.transform = 'rotate(-1.5deg) scale(1)';
                            e.target.style.color = 'var(--color-hud-accent)';
                        }}
                    >
                        ⚙️ PANEL DE CONTROL
                    </button>
                </div>
            )}

            <SketchContainer style={{
                padding: isMobile ? '0.6rem 1rem' : '0.8rem 1.5rem',
                background: 'var(--color-hud-bg)',
                border: '3px solid var(--color-hud-border-light)',
                boxShadow: '10px 10px 0 rgba(0,0,0,0.6)',
                transform: 'none',
                pointerEvents: 'auto'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '1rem' : '1.5rem' }}>
                    {/* Avatar/Rango Icon - Portrait style */}
                    <div style={{
                        width: isMobile ? '55px' : '75px',
                        height: isMobile ? '55px' : '85px',
                        border: '3px solid #111',
                        outline: '2px solid var(--color-hud-border-light)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'var(--color-hud-accent)',
                        color: '#111',
                        flexShrink: 0,
                        fontFamily: 'var(--font-title)',
                        boxShadow: 'inset 0 0 10px rgba(0,0,0,0.2)',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <img
                            src={levelInfo.image}
                            alt={levelInfo.name}
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'contain',
                                padding: '2px',
                                transform: 'scale(1.15)',
                                animation: `${levelInfo.animation} 2s infinite`,
                                mixBlendMode: 'multiply',
                                filter: 'contrast(1.1) brightness(1.1)'
                            }}
                        />
                    </div>

                    {/* Info Principal */}
                    <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '1rem' }}>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{
                                    fontSize: isMobile ? '1.1rem' : '1.5rem',
                                    color: 'var(--color-hud-border-light)',
                                    fontFamily: 'var(--font-title)',
                                    letterSpacing: '1px',
                                    textShadow: '2px 2px 0 #000'
                                }}>
                                    {survivor.name.toUpperCase()}
                                </span>
                            </div>

                            <div style={{ display: 'flex', gap: '8px' }}>
                                {isMobile && activeOrders.length > 0 && (
                                    <button
                                        onClick={() => setShowOrdersModal(true)}
                                        style={{
                                            background: '#f39c12',
                                            color: '#111',
                                            fontSize: '0.7rem',
                                            cursor: 'pointer',
                                            fontFamily: 'var(--font-hand)',
                                            fontWeight: 'bold',
                                            padding: '4px 12px',
                                            border: '2px solid #111',
                                            boxShadow: '3px 3px 0 rgba(0,0,0,0.5)',
                                            position: 'relative'
                                        }}
                                    >
                                        📦 PEDIDOS
                                        <div style={{
                                            position: 'absolute',
                                            top: '-8px',
                                            right: '-8px',
                                            background: 'var(--color-accent-blood)',
                                            color: '#fff',
                                            borderRadius: '50%',
                                            width: '18px',
                                            height: '18px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '0.6rem',
                                            border: '1px solid #111'
                                        }}>
                                            {activeOrders.length}
                                        </div>
                                    </button>
                                )}

                                <button
                                    onClick={logout}
                                    style={{
                                        background: 'var(--color-hud-accent)',
                                        color: '#111',
                                        fontSize: isMobile ? '0.7rem' : '0.8rem',
                                        cursor: 'pointer',
                                        fontFamily: 'var(--font-hand)',
                                        fontWeight: 'bold',
                                        padding: '4px 12px',
                                        border: '2px solid #111',
                                        boxShadow: '3px 3px 0 rgba(0,0,0,0.5)',
                                        transition: 'all 0.1s'
                                    }}
                                >
                                    {isMobile ? 'CERRAR' : 'ABANDONAR PARTIDA'}
                                </button>
                            </div>
                        </div>

                        {/* Etiqueta de Rango */}
                        <div style={{
                            position: 'relative',
                            marginTop: '4px',
                            marginBottom: '6px',
                            width: 'fit-content'
                        }}>
                            <div style={{
                                fontSize: isMobile ? '0.75rem' : '0.9rem',
                                color: '#fff',
                                background: levelInfo.color || '#8B4513',
                                padding: '3px 15px',
                                border: '2px solid #111',
                                fontFamily: 'var(--font-title)',
                                letterSpacing: '1px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                fontWeight: 'bold',
                                clipPath: 'polygon(5% 0%, 95% 2%, 100% 50%, 96% 95%, 4% 100%, 0% 45%)',
                                boxShadow: stats.level >= 4 ? `0 0 15px ${levelInfo.color}88` : 'none',
                                textShadow: '2px 2px 0 #000',
                                position: 'relative',
                                zIndex: 2,
                                transform: 'rotate(-1deg)'
                            }}>
                                <span style={{ fontSize: '1.1em', filter: 'drop-shadow(1px 1px 0 #000)' }}>{levelInfo.icon}</span>
                                <span>{levelInfo.name.toUpperCase()}</span>
                            </div>
                        </div>

                        {/* Barra XP */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{
                                flex: 1,
                                height: isMobile ? '10px' : '14px',
                                background: '#222',
                                border: '1px solid var(--color-hud-border-light)',
                                position: 'relative',
                                overflow: 'hidden'
                            }}>
                                <div style={{
                                    width: `${progressPercent}%`,
                                    height: '100%',
                                    background: 'var(--color-accent-blood)',
                                    transition: 'width 0.5s ease-out',
                                    boxShadow: 'inset 0 0 5px rgba(0,0,0,0.5)'
                                }}></div>
                            </div>
                            <span style={{
                                fontSize: isMobile ? '0.75rem' : '0.85rem',
                                color: 'var(--color-hud-accent)',
                                fontFamily: 'var(--font-hand)',
                                fontWeight: 'bold'
                            }}>
                                {xpInLevel}/{xpNeededForLevel} XP
                            </span>
                        </div>
                    </div>
                </div>

                {/* Sección de Pedidos Activos - Solo visible en Escritorio */}
                {!isMobile && activeOrders.length > 0 && (
                    <div style={{
                        marginTop: '0.6rem',
                        paddingTop: '0.6rem',
                        borderTop: '2px solid var(--color-hud-border-light)',
                        display: isMobile ? 'flex' : 'block',
                        flexDirection: isMobile ? 'row' : 'column',
                        overflowX: isMobile ? 'auto' : 'hidden',
                        overflowY: isMobile ? 'hidden' : 'auto',
                        gap: isMobile ? '0.8rem' : '0',
                        maxHeight: isMobile ? 'none' : '300px',
                        paddingBottom: isMobile ? '0.8rem' : '0',
                        WebkitOverflowScrolling: 'touch',
                        scrollbarWidth: 'none', // Ocultar scrollbar en Firefox
                        msOverflowStyle: 'none',   // Ocultar scrollbar en IE
                    }}>
                        {/* Ocultar scrollbar en Chrome/Safari */}
                        <style>{`
                            .dynamic-landscape::-webkit-scrollbar { display: none; }
                            .orders-row-mobile::-webkit-scrollbar { display: none; }
                        `}</style>

                        {isMobile && (
                            <div style={{
                                position: 'absolute',
                                left: '50%',
                                transform: 'translateX(-50%) translateY(-22px)',
                                fontSize: '0.55rem',
                                color: 'var(--color-hud-accent)',
                                opacity: 0.8,
                                background: 'var(--color-bg-paper)',
                                padding: '2px 8px',
                                border: '1px solid #111',
                                borderRadius: '10px',
                                fontFamily: 'var(--font-hand)',
                                whiteSpace: 'nowrap',
                                zIndex: 10,
                                boxShadow: '2px 2px 0 #000'
                            }}>
                                ◀ DESLIZA LOS PEDIDOS ▶
                            </div>
                        )}

                        {!isMobile && (
                            <div style={{
                                fontSize: '0.85rem',
                                color: 'var(--color-hud-accent)',
                                fontFamily: 'var(--font-title)',
                                letterSpacing: '1px',
                                marginBottom: '0.5rem'
                            }}>
                                🍕 PEDIDOS ACTIVOS ({activeOrders.length})
                            </div>
                        )}

                        {activeOrders.map(order => {
                            const state = orderStates[order.id] || { progress: 0, accepted: false };
                            const statusText = order.status === 'PENDING' ? 'PENDIENTE' :
                                order.status === 'PREPARING' ? 'EN COCO' :
                                    order.status === 'READY' ? '¡LISTO!' : order.status;
                            const statusColor = order.status === 'PENDING' ? '#f39c12' :
                                order.status === 'PREPARING' ? 'var(--color-accent-blood)' :
                                    order.status === 'READY' ? '#2ecc71' : '#fff';

                            return (
                                <div key={order.id} style={{
                                    marginBottom: isMobile ? '0' : '0.8rem',
                                    paddingBottom: isMobile ? '0' : '0.8rem',
                                    borderBottom: isMobile ? 'none' : '1px solid rgba(255,255,255,0.1)',
                                    minWidth: isMobile ? '145px' : 'auto',
                                    flexShrink: 0,
                                    background: isMobile ? 'var(--color-bg-paper)' : 'transparent',
                                    padding: isMobile ? '10px' : '0',
                                    border: isMobile ? '2px solid #111' : 'none',
                                    boxShadow: isMobile ? '4px 4px 0 rgba(0,0,0,0.8)' : 'none',
                                    borderRadius: isMobile ? '2px' : '0',
                                    position: 'relative',
                                    overflow: 'hidden'
                                }}>
                                    {/* Decoración tipo "Post-it" o bocata */}
                                    {isMobile && (
                                        <div style={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            width: '100%',
                                            height: '3px',
                                            background: statusColor,
                                            opacity: 0.8
                                        }} />
                                    )}

                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        marginBottom: '0.3rem'
                                    }}>
                                        <span style={{
                                            fontSize: isMobile ? '0.75rem' : '0.85rem',
                                            color: '#111', // Texto oscuro sobre papel
                                            fontFamily: 'var(--font-hand)',
                                            fontWeight: 'bold',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            maxWidth: '90px'
                                        }}>
                                            {order.pizza?.name || 'Pizza'}
                                        </span>
                                        <span style={{
                                            fontSize: isMobile ? '0.6rem' : '0.7rem',
                                            color: statusColor,
                                            fontFamily: 'var(--font-title)',
                                            fontWeight: 'bold',
                                            background: '#111',
                                            padding: '1px 4px',
                                            borderRadius: '2px'
                                        }}>
                                            x{order.quantity || 1}
                                        </span>
                                    </div>

                                    {/* Mensaje del paso actual */}
                                    <div style={{
                                        fontSize: '0.65rem',
                                        color: isMobile ? '#444' : 'var(--color-hud-accent)',
                                        fontFamily: 'var(--font-hand)',
                                        marginBottom: '0.4rem',
                                        fontStyle: 'italic',
                                        whiteSpace: isMobile ? 'nowrap' : 'normal',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        textAlign: isMobile ? 'center' : 'left'
                                    }}>
                                        {getStepMessage(order)}
                                    </div>

                                    {/* Barra de progreso */}
                                    <div style={{
                                        height: isMobile ? '6px' : '8px',
                                        background: isMobile ? '#ccc' : '#222',
                                        border: '1px solid #111',
                                        position: 'relative',
                                        overflow: 'hidden',
                                        boxShadow: isMobile ? 'none' : 'inset 0 0 5px rgba(0,0,0,0.5)'
                                    }}>
                                        <div style={{
                                            width: `${state.progress}%`,
                                            height: '100%',
                                            background: state.progress === 100 ? '#27ae60' : 'var(--color-accent-blood)',
                                            transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                                            boxShadow: isMobile ? 'none' : 'inset 0 0 5px rgba(0,0,0,0.5)'
                                        }}></div>
                                    </div>

                                    {state.progress === 100 && (
                                        <div style={{
                                            marginTop: '0.3rem',
                                            padding: '2px',
                                            background: '#27ae60',
                                            color: '#fff',
                                            textAlign: 'center',
                                            fontSize: '0.55rem',
                                            fontFamily: 'var(--font-title)',
                                            border: '1px solid #111',
                                            animation: 'pulse 1s infinite'
                                        }}>
                                            COMPLETADO
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Botón para abrir el modal de pedidos en móvil */}
                {isMobile && activeOrders.length > 0 && (
                    <button
                        onClick={() => setShowOrdersModal(true)}
                        style={{
                            position: 'absolute',
                            bottom: '10px',
                            right: '10px',
                            background: 'var(--color-accent-blood)',
                            color: '#fff',
                            border: '2px solid var(--color-hud-border-light)',
                            borderRadius: '5px',
                            padding: '8px 12px',
                            fontSize: '0.75rem',
                            fontFamily: 'var(--font-title)',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            boxShadow: '4px 4px 0 rgba(0,0,0,0.6)',
                            zIndex: 100,
                            whiteSpace: 'nowrap'
                        }}
                    >
                        🍕 VER PEDIDOS ({activeOrders.length})
                    </button>
                )}

                {/* Notificaciones de pedidos aceptados */}
                {Object.entries(orderStates).map(([orderId, state]) => (
                    state.showNotification && (
                        <div key={orderId} style={{
                            position: 'fixed',
                            top: isMobile ? '10px' : '100px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            background: '#2ecc71',
                            color: '#fff',
                            padding: '0.8rem 1.5rem',
                            border: '3px solid #111',
                            boxShadow: '6px 6px 0 rgba(0,0,0,0.6)',
                            fontFamily: 'var(--font-title)',
                            fontSize: '0.9rem',
                            zIndex: 3000,
                            animation: 'slideDown 0.3s ease-out'
                        }}>
                            ✓ ¡Pedido aceptado por la cocina!
                        </div>
                    )
                ))}
            </SketchContainer>

            {/* MODAL DE PEDIDOS MÓVIL (ESTILO PERGAMINO) */}
            {isMobile && showOrdersModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: '100vh',
                    background: 'rgba(0,0,0,0.85)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 5000,
                    padding: '20px',
                    pointerEvents: 'auto',
                    backdropFilter: 'blur(5px)'
                }}>
                    <div style={{
                        background: '#f1e7d0', // Color pergamino
                        width: '100%',
                        maxWidth: '400px',
                        maxHeight: '80vh',
                        padding: '30px 20px',
                        position: 'relative',
                        border: '8px double #5d4037',
                        boxShadow: '0 0 50px rgba(0,0,0,0.9), inset 0 0 40px rgba(93, 64, 55, 0.2)',
                        overflowY: 'auto',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '15px',
                        transform: 'rotate(-0.5deg)',
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3z' fill='%235d4037' fill-opacity='0.05' fill-rule='evenodd'/%3E%3Csvg%3E")`
                    }}>
                        <button
                            onClick={() => setShowOrdersModal(false)}
                            style={{
                                position: 'absolute',
                                top: '10px',
                                right: '10px',
                                background: '#5d4037',
                                color: '#f1e7d0',
                                border: 'none',
                                width: '30px',
                                height: '30px',
                                borderRadius: '50%',
                                cursor: 'pointer',
                                fontSize: '1.2rem',
                                fontWeight: 'bold'
                            }}
                        >
                            ×
                        </button>

                        <h2 style={{
                            fontFamily: 'var(--font-title)',
                            textAlign: 'center',
                            color: '#5d4037',
                            margin: '0 0 10px 0',
                            fontSize: '1.5rem',
                            borderBottom: '2px solid #5d4037',
                            paddingBottom: '5px'
                        }}>
                            📜 TUS PEDIDOS
                        </h2>

                        {activeOrders.map(order => {
                            const state = orderStates[order.id] || { progress: 0 };
                            const statusColor = order.status === 'PENDING' ? '#f39c12' :
                                order.status === 'PREPARING' ? 'var(--color-accent-blood)' :
                                    order.status === 'READY' ? '#27ae60' : '#111';

                            return (
                                <div key={order.id} style={{
                                    border: `2px solid #5d4037`,
                                    padding: '12px',
                                    borderRadius: '4px',
                                    background: 'rgba(255,255,255,0.3)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '8px',
                                    position: 'relative'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontFamily: 'var(--font-title)', fontSize: '1rem', color: '#111' }}>
                                            {order.pizza?.name || 'Pizza'}
                                        </span>
                                        <span style={{
                                            background: statusColor,
                                            color: '#fff',
                                            padding: '2px 8px',
                                            fontSize: '0.7rem',
                                            fontFamily: 'var(--font-title)',
                                            borderRadius: '10px'
                                        }}>
                                            {order.status === 'PENDING' ? 'PENDIENTE' :
                                                order.status === 'PREPARING' ? 'EN COCINA' : '¡LISTO!'}
                                        </span>
                                    </div>

                                    <div style={{ fontSize: '0.8rem', fontFamily: 'var(--font-hand)', color: '#555' }}>
                                        {getStepMessage(order)}
                                    </div>

                                    <div style={{
                                        height: '10px',
                                        background: '#dccab1',
                                        border: '1px solid #5d4037',
                                        borderRadius: '5px',
                                        overflow: 'hidden'
                                    }}>
                                        <div style={{
                                            width: `${state.progress}%`,
                                            height: '100%',
                                            background: statusColor,
                                            transition: 'width 0.5s ease-out'
                                        }} />
                                    </div>

                                    {order.status === 'READY' && (
                                        <div style={{
                                            textAlign: 'center',
                                            fontSize: '0.8rem',
                                            fontFamily: 'var(--font-title)',
                                            color: '#27ae60',
                                            fontWeight: 'bold',
                                            animation: 'pulse 1s infinite'
                                        }}>
                                            ✨ ¡YA PUEDES RECOGERLA! ✨
                                        </div>
                                    )}
                                </div>
                            );
                        })}

                        <div style={{
                            textAlign: 'center',
                            fontSize: '0.7rem',
                            color: '#5d4037',
                            opacity: 0.7,
                            fontFamily: 'var(--font-hand)',
                            fontStyle: 'italic',
                            marginTop: '10px'
                        }}>
                            "La paciencia es la madre de la mejor pizza..."
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SurvivalHUD;
