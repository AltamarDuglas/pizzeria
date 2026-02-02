import React, { useState, useEffect } from 'react';
import SketchContainer from '../../../ui/SketchContainer';
import ActionButton from '../../../ui/ActionButton';
import { apiService } from '../../../../services/apiService';

const PizzaForm = ({ initialData, onSubmit, onCancel }) => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        xpValue: '1',
        bakingMinutes: '15', // Tiempo de horneado por defecto
        imageUrl: '',
        ingredients: [] // Array of { ingredientId, quantity }
    });
    const [availableIngredients, setAvailableIngredients] = useState([]);
    const [imageFile, setImageFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');

    useEffect(() => {
        loadAvailableIngredients();
        if (initialData) {
            setFormData({
                name: initialData.name,
                description: initialData.description,
                price: initialData.price,
                xpValue: initialData.xpValue,
                bakingMinutes: initialData.bakingMinutes || 15,
                imageUrl: initialData.imageUrl || '',
                ingredients: initialData.ingredients?.map(ri => ({
                    ingredientId: ri.ingredient.id,
                    quantity: ri.quantity
                })) || []
            });
            setPreviewUrl(initialData.imageUrl || '');
        }
    }, [initialData]);

    const loadAvailableIngredients = async () => {
        try {
            const data = await apiService.getIngredients();
            setAvailableIngredients(data);
        } catch (error) {
            console.error("Error loading ingredients for form:", error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            const objectUrl = URL.createObjectURL(file);
            setPreviewUrl(objectUrl);
        }
    };

    // --- RECIPE LOGIC ---
    const addIngredientToRecipe = () => {
        if (availableIngredients.length === 0) return;
        setFormData(prev => ({
            ...prev,
            ingredients: [...prev.ingredients, { ingredientId: availableIngredients[0].id, quantity: 0 }]
        }));
    };

    const removeIngredientFromRecipe = (index) => {
        setFormData(prev => ({
            ...prev,
            ingredients: prev.ingredients.filter((_, i) => i !== index)
        }));
    };

    const updateRecipeItem = (index, field, value) => {
        const newIngredients = [...formData.ingredients];
        newIngredients[index][field] = value;
        setFormData(prev => ({ ...prev, ingredients: newIngredients }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData, imageFile);
    };

    const inputStyle = {
        width: '100%',
        padding: '0.8rem',
        marginBottom: '1rem',
        background: 'rgba(255,255,255,0.9)',
        border: '2px solid #000',
        fontFamily: 'var(--font-hand)',
        fontSize: '1rem'
    };

    const labelStyle = {
        display: 'block',
        fontFamily: 'var(--font-title)',
        marginBottom: '0.5rem',
        fontSize: '1.2rem',
        textTransform: 'uppercase'
    };

    return (
        <SketchContainer style={{ padding: '2rem', background: '#e6d6ad' }}>
            <h2 style={{ marginBottom: '1.5rem', borderBottom: '2px solid #000', paddingBottom: '0.5rem' }}>
                {initialData ? 'EDITAR PIZZA / RECETA' : 'CREAR NUEVA PIZZA / RECETA'}
            </h2>

            <form onSubmit={handleSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                    {/* --- BASIC INFO --- */}
                    <div>
                        <label htmlFor="name" style={labelStyle}>Nombre de la Pizza</label>
                        <input type="text" id="name" name="name" value={formData.name} onChange={handleInputChange} style={inputStyle} required />

                        <label htmlFor="description" style={labelStyle}>Descripción</label>
                        <textarea id="description" name="description" value={formData.description} onChange={handleInputChange}
                            style={{ ...inputStyle, minHeight: '80px' }} required />

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label htmlFor="price" style={labelStyle}>Precio ($)</label>
                                <input type="number" id="price" name="price" value={formData.price} onChange={handleInputChange} style={inputStyle} step="0.01" required />
                            </div>
                            <div>
                                <label htmlFor="xpValue" style={labelStyle}>Valor de XP</label>
                                <input type="number" id="xpValue" name="xpValue" value={formData.xpValue} onChange={handleInputChange} style={inputStyle} required />
                            </div>
                            <div>
                                <label htmlFor="bakingMinutes" style={labelStyle}>Minutos Horno</label>
                                <input
                                    type="number"
                                    id="bakingMinutes"
                                    name="bakingMinutes"
                                    value={formData.bakingMinutes}
                                    onChange={handleInputChange}
                                    style={inputStyle}
                                    min="1"
                                    max="60"
                                    required
                                />
                            </div>
                        </div>

                        <label style={labelStyle}>Imagen</label>
                        {previewUrl && <img src={previewUrl} alt="Preview" style={{ width: '100px', marginBottom: '1rem', border: '2px solid #000' }} />}
                        <input type="file" onChange={handleFileChange} style={{ ...inputStyle, padding: '0.5rem' }} />
                        <input type="url" name="imageUrl" value={formData.imageUrl} onChange={handleInputChange} placeholder="O URL externa..." style={inputStyle} />
                    </div>

                    {/* --- RECIPE BUILDER (PROFESIONAL) --- */}
                    <div style={{ background: 'rgba(0,0,0,0.05)', padding: '1rem', border: '1px solid #000' }}>
                        <h3 style={{ fontFamily: 'var(--font-title)', marginTop: 0 }}>RECETA (INGREDIENTES)</h3>
                        <p style={{ fontSize: '0.8rem', color: '#666' }}>Define cuánto se gasta de cada insumo por unidad producida.</p>

                        <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '1rem' }}>
                            {formData.ingredients.map((item, index) => {
                                const selectedIng = availableIngredients.find(ai => ai.id === item.ingredientId);
                                return (
                                    <div key={index} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'center' }}>
                                        <select
                                            value={item.ingredientId}
                                            onChange={(e) => updateRecipeItem(index, 'ingredientId', e.target.value)}
                                            style={{ flex: 2, padding: '0.4rem' }}
                                        >
                                            {availableIngredients.map(ai => (
                                                <option key={ai.id} value={ai.id}>{ai.name} ({ai.unit})</option>
                                            ))}
                                        </select>
                                        <input
                                            type="number"
                                            value={item.quantity}
                                            onChange={(e) => updateRecipeItem(index, 'quantity', parseFloat(e.target.value))}
                                            placeholder="Cant."
                                            style={{ flex: 1, padding: '0.4rem' }}
                                        />
                                        <span style={{ fontSize: '0.8rem', width: '30px' }}>{selectedIng?.unit || '?'}</span>
                                        <button type="button" onClick={() => removeIngredientFromRecipe(index)} style={{ color: 'red' }}>×</button>
                                    </div>
                                );
                            })}
                        </div>

                        <button
                            type="button"
                            onClick={addIngredientToRecipe}
                            style={{ width: '100%', padding: '0.5rem', cursor: 'pointer', fontFamily: 'var(--font-title)' }}
                        >
                            + AÑADIR INGREDIENTE
                        </button>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                    <ActionButton variant="primary" type="submit" style={{ flex: 1 }}>
                        {initialData ? 'GUARDAR CAMBIOS' : 'CREAR PIZZA'}
                    </ActionButton>
                    {onCancel && <button type="button" onClick={onCancel} style={{ padding: '1rem', cursor: 'pointer' }}>CANCELAR</button>}
                </div>
            </form>
        </SketchContainer>
    );
};

export default PizzaForm;
