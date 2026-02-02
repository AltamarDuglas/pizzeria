import React, { useState, useEffect } from 'react';
import { apiService } from '../../../../services/apiService';
import SketchContainer from '../../../ui/SketchContainer';
import ActionButton from '../../../ui/ActionButton';

const IngredientsManager = () => {
    const [ingredients, setIngredients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingIngredient, setEditingIngredient] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        unit: 'g',
        cost: 0,
        stock: 0,
        minStock: 0
    });

    useEffect(() => {
        loadIngredients();
    }, []);

    const loadIngredients = async () => {
        try {
            // Necesitaremos añadir estos métodos a apiService
            const data = await apiService.getIngredients();
            setIngredients(data);
        } catch (error) {
            console.error("Error cargando ingredientes:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingIngredient) {
                await apiService.updateIngredient(editingIngredient.id, formData);
            } else {
                await apiService.createIngredient(formData);
            }
            resetForm();
            loadIngredients();
        } catch (error) {
            alert("Error al guardar ingrediente");
        }
    };

    const handleEdit = (ing) => {
        setEditingIngredient(ing);
        setFormData({
            name: ing.name,
            unit: ing.unit,
            cost: ing.cost,
            stock: ing.stock,
            minStock: ing.minStock
        });
    };

    const handleDelete = async (id) => {
        if (window.confirm("¿Eliminar ingrediente?")) {
            await apiService.deleteIngredient(id);
            loadIngredients();
        }
    };

    const resetForm = () => {
        setEditingIngredient(null);
        setFormData({ name: '', unit: 'g', cost: 0, stock: 0, minStock: 0 });
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
            {/* --- LISTADO --- */}
            <SketchContainer style={{ padding: '1.5rem' }}>
                <h2 style={{ marginBottom: '1rem', borderBottom: '2px solid #000' }}>INVENTARIO REAL</h2>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid #333' }}>
                                <th style={{ padding: '0.5rem' }}>Nombre</th>
                                <th style={{ padding: '0.5rem' }}>Stock</th>
                                <th style={{ padding: '0.5rem' }}>Alerta</th>
                                <th style={{ padding: '0.5rem' }}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {ingredients.map(ing => (
                                <tr key={ing.id} style={{
                                    borderBottom: '1px solid #eee',
                                    background: ing.stock <= ing.minStock ? 'rgba(255,0,0,0.1)' : 'transparent'
                                }}>
                                    <td style={{ padding: '0.5rem' }}>{ing.name} ({ing.unit})</td>
                                    <td style={{ padding: '0.5rem', fontWeight: 'bold' }}>{ing.stock}</td>
                                    <td style={{ padding: '0.5rem' }}>
                                        {ing.stock <= ing.minStock ? (
                                            <span style={{ color: 'red', fontSize: '0.8rem', fontWeight: 'bold' }}>⚠️ BAJO</span>
                                        ) : 'OK'}
                                    </td>
                                    <td style={{ padding: '0.5rem', display: 'flex', gap: '0.5rem' }}>
                                        <button onClick={() => handleEdit(ing)} style={{ fontSize: '0.8rem' }}>E</button>
                                        <button onClick={() => handleDelete(ing.id)} style={{ fontSize: '0.8rem', color: 'red' }}>X</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </SketchContainer>

            {/* --- FORMULARIO --- */}
            <SketchContainer style={{ padding: '1.5rem', height: 'fit-content' }}>
                <h3>{editingIngredient ? 'EDITAR' : 'NUEVO'} INGREDIENTE</h3>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.9rem' }}>Nombre</label>
                        <input name="name" value={formData.name} onChange={handleInputChange} required style={{ width: '100%' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.9rem' }}>Unidad (kg, g, l, u)</label>
                        <input name="unit" value={formData.unit} onChange={handleInputChange} required style={{ width: '100%' }} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.9rem' }}>Stock Actual</label>
                            <input type="number" step="0.01" name="stock" value={formData.stock} onChange={handleInputChange} style={{ width: '100%' }} />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.9rem' }}>Stock Mínimo</label>
                            <input type="number" step="0.01" name="minStock" value={formData.minStock} onChange={handleInputChange} style={{ width: '100%' }} />
                        </div>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.9rem' }}>Costo por Unidad ($)</label>
                        <input type="number" step="0.01" name="cost" value={formData.cost} onChange={handleInputChange} style={{ width: '100%' }} />
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                        <ActionButton type="submit" style={{ flex: 1 }}>GUARDAR</ActionButton>
                        {editingIngredient && <button type="button" onClick={resetForm}>Cancelar</button>}
                    </div>
                </form>
            </SketchContainer>
        </div>
    );
};

export default IngredientsManager;
