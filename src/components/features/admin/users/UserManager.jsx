import React, { useState, useEffect } from 'react';
import { apiService } from '../../../../services/apiService';
import SketchContainer from '../../../ui/SketchContainer';

const UserManager = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            setLoading(true);
            const data = await apiService.getUsers();
            setUsers(data);
        } catch (error) {
            console.error("Error loading users:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleRoleChange = async (id, newRole) => {
        try {
            await apiService.updateUserRole(id, newRole);
            loadUsers(); // Refresh list
        } catch (error) {
            alert("Error al cambiar el rol: " + error.message);
        }
    };

    const handleToggleStatus = async (id) => {
        try {
            await apiService.toggleUserStatus(id);
            loadUsers();
        } catch (error) {
            alert("Error al cambiar estado: " + error.message);
        }
    };

    const handleDeleteUser = async (id, name) => {
        if (window.confirm(`¿Seguro que quieres borrar a ${name}? Esta acción es irreversible.`)) {
            try {
                await apiService.deleteUser(id);
                loadUsers();
            } catch (error) {
                alert("Error al borrar usuario: " + error.message);
            }
        }
    };

    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <SketchContainer style={{ padding: 'var(--container-padding, 1rem)', minHeight: 'fit-content' }}>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '2rem',
                borderBottom: '2px solid #000',
                paddingBottom: '0.5rem',
                flexWrap: 'wrap',
                gap: '1rem'
            }}>
                <h2 style={{ margin: 0, fontSize: 'clamp(1.2rem, 4vw, 2rem)' }}>GESTIÓN DE PERSONAL</h2>
                <input
                    type="text"
                    placeholder="Buscador..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                        padding: '0.5rem',
                        border: '2px solid #000',
                        fontFamily: 'var(--font-hand)',
                        flex: '1 1 200px',
                        maxWidth: '400px'
                    }}
                />
            </div>

            {loading ? (
                <p>Cargando censo del foso...</p>
            ) : (
                <div style={{
                    width: '100%',
                    overflowX: 'auto',
                    WebkitOverflowScrolling: 'touch',
                    border: '1px solid rgba(0,0,0,0.1)',
                    background: 'rgba(255,255,255,0.2)'
                }}>
                    <table style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        textAlign: 'left',
                        minWidth: '700px' // Asegura que la tabla no se colapse demasiado y use el scroll horizontal
                    }}>
                        <thead>
                            <tr style={{ borderBottom: '2px solid #000', background: 'rgba(0,0,0,0.05)' }}>
                                <th style={{ padding: '0.8rem' }}>Estado</th>
                                <th style={{ padding: '0.8rem' }}>Usuario</th>
                                <th style={{ padding: '0.8rem' }}>Email</th>
                                <th style={{ padding: '0.8rem' }}>Nivel / XP</th>
                                <th style={{ padding: '0.8rem' }}>Rol Actual</th>
                                <th style={{ padding: '0.8rem' }}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.map(user => (
                                <tr key={user.id} style={{
                                    borderBottom: '1px solid #333',
                                    opacity: user.isActive ? 1 : 0.5,
                                    background: user.isActive ? 'transparent' : 'rgba(0,0,0,0.05)'
                                }}>
                                    <td style={{ padding: '0.8rem' }}>
                                        <div style={{
                                            width: '12px',
                                            height: '12px',
                                            borderRadius: '50%',
                                            background: user.isActive ? '#2ecc71' : '#e74c3c',
                                            border: '1px solid #000'
                                        }}></div>
                                    </td>
                                    <td style={{ padding: '0.8rem', fontWeight: 'bold', fontSize: '0.9rem' }}>
                                        {user.name}
                                        {!user.isActive && <span style={{ fontSize: '0.7rem', color: '#e74c3c', marginLeft: '5px' }}>(OFF)</span>}
                                    </td>
                                    <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{user.email}</td>
                                    <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                            <span style={{ fontWeight: 'bold' }}>Lvl {user.level}</span>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                <input
                                                    type="number"
                                                    defaultValue={user.xp}
                                                    onBlur={async (e) => {
                                                        const newVal = e.target.value;
                                                        if (newVal !== user.xp.toString()) {
                                                            try {
                                                                await apiService.updateXp(user.id, newVal);
                                                                loadUsers();
                                                            } catch (err) {
                                                                alert("Error: " + err.message);
                                                            }
                                                        }
                                                    }}
                                                    style={{
                                                        width: '50px',
                                                        padding: '2px',
                                                        border: '1px solid #000',
                                                        fontSize: '0.8rem'
                                                    }}
                                                />
                                                <span>XP</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '0.8rem' }}>
                                        <select
                                            value={user.role}
                                            onChange={(e) => handleRoleChange(user.id, e.target.value)}
                                            style={{ padding: '0.3rem', border: '1px solid #000', cursor: 'pointer', fontSize: '0.8rem' }}
                                        >
                                            <option value="CUSTOMER">Superviviente</option>
                                            <option value="COOK">Cocinero</option>
                                            <option value="ADMIN">Administrador</option>
                                        </select>
                                    </td>
                                    <td style={{ padding: '0.8rem', display: 'flex', gap: '0.5rem' }}>
                                        <button
                                            onClick={() => handleToggleStatus(user.id)}
                                            style={{
                                                padding: '0.3rem 0.6rem',
                                                background: user.isActive ? '#f1c40f' : '#2ecc71',
                                                border: '1px solid #000',
                                                cursor: 'pointer',
                                                fontSize: '0.7rem',
                                                fontFamily: 'var(--font-title)'
                                            }}
                                        >
                                            {user.isActive ? 'DESC.' : 'ACT.'}
                                        </button>
                                        <button
                                            onClick={() => handleDeleteUser(user.id, user.name)}
                                            style={{
                                                padding: '0.3rem 0.6rem',
                                                background: '#ff6b6b',
                                                color: '#fff',
                                                border: '1px solid #000',
                                                cursor: 'pointer',
                                                fontSize: '0.7rem',
                                                fontFamily: 'var(--font-title)'
                                            }}
                                        >
                                            X
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </SketchContainer>
    );
};

export default UserManager;
