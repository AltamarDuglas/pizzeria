import React, { createContext, useContext, useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { survivalService } from '../services/survivalService';
import { apiService } from '../services/apiService';

const SurvivalContext = createContext();

export const useSurvival = () => {
    const context = useContext(SurvivalContext);
    if (!context) {
        throw new Error('useSurvival must be used within a SurvivalProvider');
    }
    return context;
};

export const SurvivalProvider = ({ children }) => {
    const [survivor, setSurvivor] = useState(null);
    const [stats, setStats] = useState({ xp: 0, level: 1 });
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [isAuthModalOpen, setAuthModalOpen] = useState(false);
    const [activeOrders, setActiveOrders] = useState([]); // Pedidos activos del usuario

    // Carga inicial: Si hay un token, cargamos el perfil del usuario
    useEffect(() => {
        const initAuth = async () => {
            if (token) {
                try {
                    const profile = await apiService.getProfile();
                    setSurvivor(profile);
                    setStats({ xp: profile.xp, level: profile.level });

                    // Cargar pedidos activos del usuario
                    try {
                        const activeOrders = await apiService.getMyActiveOrders();
                        setActiveOrders(activeOrders);
                    } catch (err) {
                        console.error("Error al cargar pedidos activos:", err);
                    }
                } catch (err) {
                    console.error("Token inválido o expirado", err);
                    logout();
                }
            }
            setLoading(false);
        };
        initAuth();
    }, [token]);

    const login = async (email, password) => {
        const data = await apiService.login(email, password);
        localStorage.setItem('token', data.access_token);
        setToken(data.access_token);
        setSurvivor(data.user);
        setStats({ xp: data.user.xp, level: data.user.level });

        // Cargar pedidos activos del usuario
        try {
            const activeOrders = await apiService.getMyActiveOrders();
            setActiveOrders(activeOrders);
        } catch (err) {
            console.error("Error al cargar pedidos activos:", err);
        }

        return data.user;
    };

    const registerCustomer = async (userData) => {
        const user = await apiService.register(userData);
        // Opcionalmente podemos loguear automáticamente o pedir login
        return user;
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setSurvivor(null);
        setStats({ xp: 0, level: 1 });
        setActiveOrders([]); // Limpiar pedidos activos al cerrar sesión
    };

    const purchasePizza = async () => {
        // En un sistema real, el backend debería manejar esto.
        // Aquí simulamos el flujo: sumamos 1 XP en el backend y actualizamos localmente.
        try {
            const updatedUser = await apiService.addXP(1);

            if (updatedUser.level > stats.level) {
                alert(`¡NIVEL ASCENDIDO! Ahora eres ${survivalService.getLevelInfo(updatedUser.level).name}`);
            }

            setSurvivor(updatedUser);
            setStats({ xp: updatedUser.xp, level: updatedUser.level });
        } catch (err) {
            console.error("Error al comprar pizza:", err);
            // Fallback local por si el backend falla (opcional)
        }
    };

    const getDiscountData = () => {
        const discountPercent = survivalService.calculateDiscount(stats);
        const levelInfo = survivalService.getLevelInfo(stats.level);
        return {
            hasDiscount: discountPercent > 0,
            percent: discountPercent,
            label: `${levelInfo.name.toUpperCase()}`
        };
    };

    const addOrder = (order) => {
        setActiveOrders(prev => [...prev, order]);
    };

    const removeOrder = (orderId) => {
        setActiveOrders(prev => prev.filter(o => o.id !== orderId));
    };

    const updateOrderInList = (updatedOrder) => {
        setActiveOrders(prev => prev.map(o => o.id === updatedOrder.id ? updatedOrder : o));
    };

    return (
        <SurvivalContext.Provider value={{
            survivor,
            stats,
            login,
            logout,
            registerCustomer,
            purchasePizza,
            getDiscountData,
            loading,
            isAuthModalOpen,
            setAuthModalOpen,
            levelInfo: survivalService.getLevelInfo(stats.level),
            nextLevel: survivalService.getNextLevelInfo(stats.level),
            activeOrders,
            addOrder,
            removeOrder,
            updateOrderInList
        }}>
            {children}
        </SurvivalContext.Provider>
    );
};

SurvivalProvider.propTypes = {
    children: PropTypes.node.isRequired
};
