import React, { useState } from 'react';
import { useSurvival } from '../../../context/SurvivalContext';
import PizzaManager from './pizzas/PizzaManager';
import IngredientsManager from './ingredients/IngredientsManager';
import UserManager from './users/UserManager';

const AdminDashboard = () => {
    const { survivor } = useSurvival();
    const [activeSection, setActiveSection] = useState('pizzas');

    if (!survivor || survivor.role !== 'ADMIN') {
        return (
            <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--color-accent-blood)' }}>
                <h1>ACCESO DENEGADO</h1>
                <p>No tienes permiso para estar aquí.</p>
                <a href="/" style={{ color: 'inherit', fontWeight: 'bold' }}>VOLVER AL FOSO</a>
            </div>
        );
    }

    return (
        <div style={{ padding: '2rem 1rem', maxWidth: '1200px', margin: '0 auto', paddingTop: '6rem' }}>
            <h1 style={{ textAlign: 'center', marginBottom: '3rem', fontSize: '3rem', textShadow: '3px 3px 0 rgba(0,0,0,0.5)' }}>
                PANEL DE CONTROL
            </h1>

            <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '2rem' }}>
                {/* --- SIDEBAR NAVIGATION --- */}
                <aside style={{
                    background: 'var(--color-bg-paper)',
                    padding: '1.5rem',
                    height: 'fit-content',
                    border: '2px solid #000',
                    boxShadow: '5px 5px 0 rgba(0,0,0,0.2)'
                }}>
                    <nav style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <button
                            onClick={() => setActiveSection('pizzas')}
                            style={{
                                textAlign: 'left',
                                background: activeSection === 'pizzas' ? 'var(--color-accent-blood)' : 'transparent',
                                color: activeSection === 'pizzas' ? 'white' : 'black',
                                border: 'none',
                                padding: '0.5rem',
                                fontFamily: 'var(--font-title)',
                                fontSize: '1.2rem',
                                cursor: 'pointer'
                            }}
                        >
                            🍕 GESTIÓN PIZZAS
                        </button>
                        <button
                            onClick={() => setActiveSection('ingredients')}
                            style={{
                                textAlign: 'left',
                                background: activeSection === 'ingredients' ? 'var(--color-accent-blood)' : 'transparent',
                                color: activeSection === 'ingredients' ? 'white' : 'black',
                                border: 'none',
                                padding: '0.5rem',
                                fontFamily: 'var(--font-title)',
                                fontSize: '1.2rem',
                                cursor: 'pointer'
                            }}
                        >
                            📦 INVENTARIO (REAL)
                        </button>
                        <button
                            onClick={() => setActiveSection('users')}
                            style={{
                                textAlign: 'left',
                                background: activeSection === 'users' ? 'var(--color-accent-blood)' : 'transparent',
                                color: activeSection === 'users' ? 'white' : 'black',
                                border: 'none',
                                padding: '0.5rem',
                                fontFamily: 'var(--font-title)',
                                fontSize: '1.2rem',
                                cursor: 'pointer'
                            }}
                        >
                            👥 GESTIÓN ROLES
                        </button>
                    </nav>
                </aside>

                {/* --- MAIN CONTENT AREA --- */}
                <main>
                    {activeSection === 'pizzas' && <PizzaManager />}
                    {activeSection === 'ingredients' && <IngredientsManager />}
                    {activeSection === 'users' && <UserManager />}
                </main>
            </div>
        </div>
    );
};

export default AdminDashboard;
