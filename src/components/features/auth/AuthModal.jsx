import React, { useState, useEffect } from 'react';
import SketchContainer from '../../ui/SketchContainer';
import ActionButton from '../../ui/ActionButton';
import { useSurvival } from '../../../context/SurvivalContext';

const AuthModal = ({ isOpen, onClose }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [mouseDownTarget, setMouseDownTarget] = useState(null);

    const { login, registerCustomer } = useSurvival();

    const initialFormState = {
        name: '',
        email: '',
        phone: '',
        password: ''
    };

    // Resetear formulario al abrir/cerrar
    useEffect(() => {
        if (isOpen) {
            setFormData(initialFormState);
            setError('');
        }
    }, [isOpen]);

    // Lógica de cierre seguro (evitar cierres accidentales al seleccionar texto)
    const handleBackdropClick = (e) => {
        if (mouseDownTarget === e.currentTarget && e.target === e.currentTarget) {
            onClose();
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isLogin) {
                await login(formData.email, formData.password);
            } else {
                await registerCustomer(formData);
                alert('¡Registro exitoso! Ya puedes iniciar sesión.');
                setIsLogin(true);
            }
            onClose();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    if (!isOpen) return null;

    // --- STYLES ---
    const modalOverlayStyle = {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2000,
        backdropFilter: 'blur(4px)',
        padding: '1rem'
    };

    const formGroupStyle = {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.2rem',
        marginBottom: '1rem'
    };

    const inputStyle = {
        padding: '0.6rem',
        border: '2px solid var(--color-border-sketch)',
        background: 'rgba(255, 255, 255, 0.9)',
        fontFamily: 'var(--font-hand)',
        fontSize: '1.1rem',
        outline: 'none'
    };

    return (
        <div
            style={modalOverlayStyle}
            onMouseDown={(e) => setMouseDownTarget(e.target)}
            onMouseUp={handleBackdropClick}
        >
            <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: '400px', padding: '1rem' }}>
                <SketchContainer style={{ padding: '2rem', background: 'var(--color-bg-paper)' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                        <button
                            onClick={() => setIsLogin(true)}
                            style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                fontFamily: 'var(--font-title)',
                                fontSize: '1.5rem',
                                color: isLogin ? 'var(--color-accent-blood)' : '#666',
                                borderBottom: isLogin ? '2px solid var(--color-accent-blood)' : 'none'
                            }}
                        >
                            ENTRAR
                        </button>
                        <button
                            onClick={() => setIsLogin(false)}
                            style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                fontFamily: 'var(--font-title)',
                                fontSize: '1.5rem',
                                color: !isLogin ? 'var(--color-accent-blood)' : '#666',
                                borderBottom: !isLogin ? '2px solid var(--color-accent-blood)' : 'none'
                            }}
                        >
                            UNIRSE
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {!isLogin && (
                            <>
                                <div style={formGroupStyle}>
                                    <label style={{ fontFamily: 'var(--font-title)' }}>NOMBRE</label>
                                    <input
                                        type="text"
                                        name="name"
                                        placeholder="Tu apodo de superviviente"
                                        style={inputStyle}
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div style={formGroupStyle}>
                                    <label style={{ fontFamily: 'var(--font-title)' }}>TELÉFONO</label>
                                    <input
                                        type="text"
                                        name="phone"
                                        placeholder="Para avisarte de la pizza"
                                        style={inputStyle}
                                        value={formData.phone}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </>
                        )}
                        <div style={formGroupStyle}>
                            <label style={{ fontFamily: 'var(--font-title)' }}>CORREO</label>
                            <input
                                type="email"
                                name="email"
                                placeholder="superviviente@bosque.com"
                                style={inputStyle}
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div style={formGroupStyle}>
                            <label style={{ fontFamily: 'var(--font-title)' }}>CONTRASEÑA</label>
                            <input
                                type="password"
                                name="password"
                                placeholder="******"
                                style={inputStyle}
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {error && (
                            <p style={{
                                color: 'var(--color-accent-blood)',
                                fontFamily: 'var(--font-hand)',
                                textAlign: 'center',
                                fontWeight: 'bold'
                            }}>
                                × {error} ×
                            </p>
                        )}

                        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1.5rem' }}>
                            <ActionButton type="submit" disabled={loading}>
                                {loading ? 'PROCESANDO...' : (isLogin ? 'INICIAR SESIÓN' : 'REGISTRARSE')}
                            </ActionButton>
                        </div>
                    </form>

                    <button
                        onClick={onClose}
                        style={{
                            position: 'absolute',
                            top: '10px',
                            right: '10px',
                            background: 'none',
                            border: 'none',
                            fontSize: '1.5rem',
                            cursor: 'pointer'
                        }}
                    >
                        ✕
                    </button>
                </SketchContainer>
            </div>
        </div>
    );
};

export default AuthModal;
