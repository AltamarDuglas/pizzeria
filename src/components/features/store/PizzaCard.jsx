import React from 'react';
import PropTypes from 'prop-types';
import SketchContainer from '../../ui/SketchContainer';
import ActionButton from '../../ui/ActionButton';
import DiscountBadge from './DiscountBadge';
import { useSurvival } from '../../../context/SurvivalContext';

const PizzaCard = ({ pizza, onOrder }) => {
    const { getDiscountData, purchasePizza } = useSurvival();
    const discount = getDiscountData();

    const price = Number(pizza.price) || 0;
    const finalPrice = discount.hasDiscount
        ? (price * (1 - discount.percent)).toFixed(2)
        : price.toFixed(2);

    const handleCraft = async () => {
        try {
            // Notificar al padre para que gestione el seguimiento si es necesario
            if (onOrder) {
                await onOrder(pizza);
            }
            purchasePizza();
        } catch (error) {
            alert("No se pudo procesar el pedido: " + error.message);
        }
    };

    return (
        <SketchContainer style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxWidth: '300px', position: 'relative' }}>
            {discount.hasDiscount && (
                <DiscountBadge label={discount.label} percent={discount.percent} />
            )}

            <div style={{
                height: '150px',
                background: '#333',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontFamily: 'var(--font-hand)',
                overflow: 'hidden'
            }}>
                {pizza.imageUrl ? (
                    <img
                        src={pizza.imageUrl}
                        alt={pizza.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e) => { e.target.style.display = 'none'; }}
                    />
                ) : (
                    <span>[IMG: {pizza.name}]</span>
                )}
            </div>

            <h3 style={{ fontSize: '1.4rem', borderBottom: '1px dashed black' }}>{pizza.name}</h3>

            <div style={{ display: 'flex', gap: '1rem', fontSize: '1rem', fontWeight: 'bold', justifyContent: 'center', marginTop: '0.8rem' }}>
                <span style={{ color: '#dda000', background: '#222', padding: '0.3rem 0.6rem', borderRadius: '4px', border: '1px solid #555' }}>🍕 +1 XP</span>
            </div>

            <p style={{ fontSize: '1rem', flexGrow: 1 }}>{pizza.description}</p>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 'auto' }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {discount.hasDiscount && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ textDecoration: 'line-through', fontSize: '1rem', color: '#666' }}>
                                ${price.toFixed(2)}
                            </span>
                            <span style={{
                                fontSize: '0.8rem',
                                color: 'var(--color-accent-blood)',
                                fontFamily: 'var(--font-hand)',
                                fontWeight: 'bold',
                                animation: 'pulse 2s infinite'
                            }}>
                                (▼{discount.percent * 100}% {discount.label})
                            </span>
                        </div>
                    )}
                    <span style={{
                        fontSize: '1.8rem',
                        fontFamily: 'var(--font-title)',
                        color: discount.hasDiscount ? 'var(--color-accent-blood)' : 'black',
                        textShadow: discount.hasDiscount ? '1px 1px 0px yellow' : 'none'
                    }}>
                        ${finalPrice}
                    </span>
                </div>
                <ActionButton onClick={handleCraft}>Pedir</ActionButton>
            </div>
        </SketchContainer>
    );
};

PizzaCard.propTypes = {
    pizza: PropTypes.shape({
        id: PropTypes.number.isRequired,
        name: PropTypes.string.isRequired,
        description: PropTypes.string.isRequired,
        price: PropTypes.number.isRequired,
        image: PropTypes.string
    }).isRequired,
    onOrder: PropTypes.func.isRequired
};

export default PizzaCard;
