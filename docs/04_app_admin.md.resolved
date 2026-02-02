# Arquitectura del Sistema: El Trono (App Admin)

Esta es la torre de control. Desde aquí se gestiona el negocio, se definen las reglas del juego y se vigila la economía.

## 1. Perfil del Usuario
- **Usuario**: El Dueño / Gerente (Tú).
- **Objetivo**: Control total, análisis de datos y gestión de recursos.
- **Dispositivo**: Desktop / Laptop (Mouse y Teclado).

## 2. Tecnologías y Estructura
- **Ruta Base**: `/admin` (Protegida por `JwtAuthGuard` y Role `ADMIN`).
- **Diseño**:
    - **Dashboard Modular**: Layout tipo dashboard (Sidebar + Content).
    - **Data-Dense**: Tablas con paginación, filtros y ordenamiento.
    - **Gráficos**: Chart.js / Recharts para métricas de ventas.

## 3. Módulos Principales

### A. Gestión de Catalogo ("El Grimorio")
- CRUD de Pizzas.
- **Constructor de Recetas**: Aquí vinculas: "Pizza X" = "200g Masa" + "Tomate". Esto es vital para que la App Cocina sepa qué mostrar.

### B. Inventario ("El Almacén")
- Alta/Baja de Ingredientes.
- **Alertas de Stock**: El backend envía notificaciones si un ingrediente baja del mínimo.
- Cálculo de Costos vs Precio de Venta (Márgenes).

### C. Clientes ("Censo de Supervivientes")
- Ver lista de usuarios, sus niveles de supervivencia y hábitos de compra.
- Posibilidad de "banear" o premiar manualmente (enviar XP extra).

## 4. Comunicación
- Principalmente **REST API** para operaciones CRUD.
- **WebSockets Opcional**: Para ver un "Live Feed" de ventas en tiempo real (un ticker estilo bolsa de valores con los pedidos entrando).
