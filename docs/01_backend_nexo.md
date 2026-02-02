# Arquitectura del Sistema: El Nexo (Backend)

Este documento describe el "Cerebro Central" del sistema de pizzería. Este componente es único y sirve como la fuente de verdad para todas las interfaces (Cliente, Cocina, Admin).

## 1. Tecnologías Base
- **Framework**: NestJS (Node.js)
- **Base de Datos**: PostgreSQL (Gestión relacional de datos)
- **ORM**: TypeORM
- **Comunicación en Tiempo Real**: Socket.io (WebSockets)

## 2. Responsabilidades Principales
El Backend tiene tres tareas críticas:
1.  **Gestión de Datos (REST API)**: CRUD de Pizzas, Usuarios, Ingredientes y Pedidos.
2.  **Orquestación de Eventos (WebSockets)**: Sincronizar el estado entre la Cocina y el Cliente.
3.  **Seguridad (Guard)**: Validar quién hace qué (Roles: `SURVIVOR`, `COOK`, `ADMIN`).

## 3. Modelo de Roles Unificado
Aunque existen 3 interfaces, todas se conectan al mismo sistema de usuarios:

| Rol | Interfaz | Permisos |
| :--- | :--- | :--- |
| **SURVIVOR** (Cliente) | App Cliente (`/`) | Ver menú, Crear Pedido, Ver su estado. |
| **COOK** (Cocinero) | App Cocina (`/kitchen`) | Ver cola de pedidos, Marcar pasos (Preapración/Horno/Listo). |
| **ADMIN** (Dueño) | App Admin (`/admin`) | Gestión completa (Inventario, Finanzas, Usuarios). |

## 4. Comunicación con Otros Módulos

### Hacia App Cliente (El Foso)
- **Entrada (REST)**: Recibe `POST /orders` cuando el cliente compra.
- **Salida (WS)**: Emite `ORDER_UPDATE` cuando la cocina avanza un paso.

### Hacia App Cocina (La Forja)
- **Salida (WS)**: Emite `NEW_ORDER` instantáneamente cuando entra un pedido.
- **Entrada (WS)**: Recibe `UPDATE_STEP` cuando el cocinero marca una tarea completada.

### Hacia App Admin (El Trono)
- **Entrada (REST)**: Recibe actualizaciones de stock, creación de pizzas, reportes.

## 5. Flujo de Datos Crítico: "El Ciclo de la Pizza"
1.  **Backend** recibe `POST /orders` (Cliente).
2.  **Backend** guarda en DB status `PENDING`.
3.  **Backend** emite evento WS `NEW_ORDER_ALERT` a la sala `kitchen_room`.
4.  **Backend** recibe evento WS `STEP_COMPLETED` (Cocinero).
5.  **Backend** actualiza DB.
6.  **Backend** emite evento WS `ORDER_PROGRESS` a la sala `client_{orderId}`.
