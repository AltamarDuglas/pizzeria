import React, { useState, useEffect } from 'react';
import { apiService } from '../../../services/apiService';
import { useSurvival } from '../../../context/SurvivalContext';
import PizzaCard from './PizzaCard';

const PizzaMenu = () => {
    const [pizzas, setPizzas] = useState([]);
    const [loading, setLoading] = useState(true);
    const { addOrder } = useSurvival();

    useEffect(() => {
        const fetchPizzas = async () => {
            try {
                const data = await apiService.getPizzas();
                setPizzas(data);
            } catch (error) {
                console.error("Error cargando menú:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchPizzas();
    }, []);

    const handleOrder = async (pizza) => {
        try {
            const order = await apiService.createOrder(pizza.id);
            addOrder(order); // Agregar a la lista de pedidos activos
        } catch (error) {
            console.error("Error al crear pedido:", error);
            throw error; // Re-lanzar para que PizzaCard pueda mostrar el alert
        }
    };

    return (
        <section id="menu" style={{ padding: '2rem 1rem' }}>
            <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>
                Recetas de Supervivencia
            </h2>

            {loading ? (
                <p style={{ textAlign: 'center', fontFamily: 'var(--font-hand)', fontSize: '1.5rem' }}>
                    Buscando suministros...
                </p>
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
                    gap: '1.5rem',
                    justifyItems: 'center',
                    width: '100%'
                }}>
                    {pizzas.length > 0 ? (
                        pizzas.map(pizza => (
                            <PizzaCard key={pizza.id} pizza={pizza} onOrder={handleOrder} />
                        ))
                    ) : (
                        <p style={{ gridColumn: '1/-1', textAlign: 'center', fontFamily: 'var(--font-hand)' }}>
                            No quedan suministros. Vuelve más tarde.
                        </p>
                    )}
                </div>
            )}
        </section>
    );
};


export default PizzaMenu;
