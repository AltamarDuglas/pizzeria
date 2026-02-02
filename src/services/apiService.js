const API_URL = 'http://localhost:3001';

const getHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
};

export const apiService = {
    async register(userData) {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData),
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error en el registro');
        }
        return response.json();
    },

    async login(email, pass) {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, pass }),
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Credenciales incorrectas');
        }
        return response.json();
    },

    async getPizzas() {
        const response = await fetch(`${API_URL}/pizzas`, {
            headers: getHeaders(),
        });
        return response.json();
    },

    async getProfile() {
        const response = await fetch(`${API_URL}/users/profile`, {
            headers: getHeaders(),
        });
        if (!response.ok) throw new Error('No se pudo cargar el perfil');
        return response.json();
    },

    async addXP(amount) {
        const response = await fetch(`${API_URL}/users/add-xp`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ amount }),
        });
        if (!response.ok) throw new Error('Error al sincronizar XP');
        return response.json();
    },

    // --- ADMIN PIZZAS ---
    async createPizza(pizzaData) {
        const response = await fetch(`${API_URL}/pizzas`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(pizzaData),
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error al crear pizza');
        }
        return response.json();
    },

    async updatePizza(id, pizzaData) {
        const response = await fetch(`${API_URL}/pizzas/${id}`, {
            method: 'PATCH', // NestJS usa PATCH por defecto para partial updates
            headers: getHeaders(),
            body: JSON.stringify(pizzaData),
        });
        if (!response.ok) throw new Error('Error al actualizar pizza');
        return response.json();
    },

    async deletePizza(id) {
        const response = await fetch(`${API_URL}/pizzas/${id}`, {
            method: 'DELETE',
            headers: getHeaders(),
        });
        if (!response.ok) throw new Error('Error al eliminar pizza');
        // No intentamos parsear JSON si la respuesta es 200/204 y está vacía
        return true;
    },

    async uploadImage(file) {
        const formData = new FormData();
        formData.append('file', file);

        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/pizzas/upload`, {
            method: 'POST',
            headers: {
                // No poner Content-Type manualmente, fetch lo hace con el boundary correcto para FormData
                ...(token ? { 'Authorization': `Bearer ${token}` } : {})
            },
            body: formData,
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Upload failed:', response.status, errorText);
            throw new Error(`Error al subir imagen: ${response.status} ${errorText}`);
        }
        return response.json();
    },

    // --- INGREDIENTES ---
    async getIngredients() {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/ingredients`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Error al obtener ingredientes');
        return response.json();
    },

    async createIngredient(data) {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/ingredients`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error('Error al crear ingrediente');
        return response.json();
    },

    async updateIngredient(id, data) {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/ingredients/${id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error('Error al actualizar ingrediente');
        return response.json();
    },

    async deleteIngredient(id) {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/ingredients/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Error al eliminar ingrediente');
        return true;
    },

    // --- GESTIÓN DE USUARIOS (ADMIN) ---
    async getUsers() {
        const response = await fetch(`${API_URL}/users`, {
            headers: getHeaders(),
        });
        if (!response.ok) throw new Error('Error al obtener lista de usuarios');
        return response.json();
    },

    async updateUserRole(id, role) {
        const response = await fetch(`${API_URL}/users/${id}/role`, {
            method: 'PATCH',
            headers: getHeaders(),
            body: JSON.stringify({ role }),
        });
        if (!response.ok) throw new Error('Error al cambiar el rol');
        return response.json();
    },

    async toggleUserStatus(id) {
        const response = await fetch(`${API_URL}/users/${id}/status`, {
            method: 'PATCH',
            headers: getHeaders(),
        });
        if (!response.ok) throw new Error('Error al cambiar estado del usuario');
        return response.json();
    },

    async deleteUser(id) {
        const response = await fetch(`${API_URL}/users/${id}`, {
            method: 'DELETE',
            headers: getHeaders(),
        });
        if (!response.ok) throw new Error('Error al eliminar usuario');
        return true;
    },

    async updateXp(id, xp) {
        const response = await fetch(`${API_URL}/users/${id}/xp`, {
            method: 'PATCH',
            headers: getHeaders(),
            body: JSON.stringify({ xp: Number(xp) }),
        });
        if (!response.ok) throw new Error('Error al actualizar XP');
        return response.json();
    },

    // --- PEDIDOS (ORDERS) ---

    async getOrders() {
        const response = await fetch(`${API_URL}/orders`, {
            headers: getHeaders(),
        });
        if (!response.ok) throw new Error('No se pudieron cargar los pedidos');
        return response.json();
    },

    async getOrder(id) {
        const response = await fetch(`${API_URL}/orders/${id}`, {
            headers: getHeaders(),
        });
        if (!response.ok) throw new Error('No se pudo cargar el pedido');
        return response.json();
    },

    async createOrder(pizzaId, quantity = 1) {
        const response = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ pizzaId, quantity }),
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error al crear el pedido');
        }
        return response.json();
    },

    async getMyActiveOrders() {
        const response = await fetch(`${API_URL}/orders/my-active`, {
            headers: getHeaders(),
        });
        if (!response.ok) throw new Error('No se pudieron cargar los pedidos activos');
        return response.json();
    }
};
