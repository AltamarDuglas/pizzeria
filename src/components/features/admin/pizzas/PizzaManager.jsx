import React, { useState, useEffect } from 'react';
import { apiService } from '../../../../services/apiService';
import SketchContainer from '../../../ui/SketchContainer';
import ActionButton from '../../../ui/ActionButton';
import PizzaForm from './PizzaForm';

const PizzaManager = () => {
    const [pizzas, setPizzas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingPizza, setEditingPizza] = useState(null);
    const [showForm, setShowForm] = useState(false);

    useEffect(() => {
        loadPizzas();
    }, []);

    const loadPizzas = async () => {
        try {
            setLoading(true);
            const data = await apiService.getPizzas();
            setPizzas(data);
        } catch (error) {
            console.error("Error cargando pizzas:", error);
            alert("No se pudieron cargar las pizzas");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("¿Seguro que quieres eliminar esta pizza? Esta acción no se puede deshacer.")) {
            try {
                console.log("Intentando eliminar pizza con ID:", id);
                await apiService.deletePizza(id);
                loadPizzas();
            } catch (error) {
                console.error("Error eliminando pizza:", error);
                alert(`Error al eliminar la pizza: ${error.message}`);
            }
        }
    };

    const handleEdit = (pizza) => {
        setEditingPizza(pizza);
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCreate = () => {
        setEditingPizza(null);
        setShowForm(true);
    };

    const handleSubmit = async (formData, imageFile) => {
        try {
            let finalData = { ...formData }; // Clone to avoid mutation

            // 1. Upload image if provided
            if (imageFile) {
                try {
                    const uploadResponse = await apiService.uploadImage(imageFile);
                    // Assuming backend returns { url: '/uploads/filename.ext' }
                    // We need to make sure the URL is full or handled correctly by frontend
                    // Let's assume frontend handles relative URL or we prepend domain if needed.
                    // For now, save what backend gives.
                    finalData.imageUrl = `http://localhost:3001${uploadResponse.url}`;
                } catch (uploadError) {
                    console.error("Error uploading image:", uploadError);
                    alert("Error subiendo la imagen, pero intentaré guardar la pizza.");
                }
            }

            // Numeric conversion
            finalData.price = parseFloat(finalData.price);
            finalData.xpValue = parseInt(finalData.xpValue);
            finalData.bakingMinutes = parseInt(finalData.bakingMinutes) || 15;

            // 2. Create or Update Pizza
            if (editingPizza) {
                await apiService.updatePizza(editingPizza.id, finalData);
                alert("Pizza actualizada correctamente");
            } else {
                await apiService.createPizza(finalData);
                alert("Pizza creada correctamente");
            }

            setShowForm(false);
            setEditingPizza(null);
            loadPizzas();
        } catch (error) {
            console.error("Error guardando pizza:", error);
            alert(error.message);
        }
    };

    if (showForm) {
        return (
            <PizzaForm
                initialData={editingPizza}
                onSubmit={handleSubmit}
                onCancel={() => setShowForm(false)}
            />
        );
    }

    return (
        <SketchContainer style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '2px solid #000', paddingBottom: '0.5rem' }}>
                <h2 style={{ margin: 0 }}>INVENTARIO ({pizzas.length})</h2>
                <ActionButton onClick={handleCreate}>+ NUEVA PIZZA</ActionButton>
            </div>

            {loading ? (
                <p>Cargando datos del foso...</p>
            ) : (
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {pizzas.map(pizza => (
                        <div key={pizza.id} style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '1rem',
                            background: 'rgba(255,255,255,0.5)',
                            border: '1px solid #333'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                {pizza.imageUrl && (
                                    <img src={pizza.imageUrl} alt={pizza.name} style={{ width: '50px', height: '50px', objectFit: 'cover', border: '1px solid #000' }} />
                                )}
                                <div>
                                    <h3 style={{ fontSize: '1.2rem', margin: 0 }}>{pizza.name}</h3>
                                    <p style={{ margin: 0, fontSize: '0.9rem' }}>${pizza.price} | {pizza.xpValue} XP</p>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button
                                    onClick={() => handleEdit(pizza)}
                                    style={{
                                        padding: '0.5rem 1rem',
                                        background: '#e6d6ad',
                                        border: '1px solid #000',
                                        cursor: 'pointer',
                                        fontFamily: 'var(--font-title)'
                                    }}
                                >
                                    EDITAR
                                </button>
                                <button
                                    onClick={() => handleDelete(pizza.id)}
                                    style={{
                                        padding: '0.5rem 1rem',
                                        background: '#ff6b6b',
                                        border: '1px solid #000',
                                        color: '#fff',
                                        cursor: 'pointer',
                                        fontFamily: 'var(--font-title)'
                                    }}
                                >
                                    X
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </SketchContainer>
    );
};

export default PizzaManager;
