# Protocolo de Comunicación en Tiempo Real

Este documento define el contrato de eventos WebSockets (Socket.io) que permite la "magia" de sincronización entre las tres aplicaciones.

## 1. Salas (Rooms)
El backend agrupa las conexiones en salas para enviar mensajes dirigidos:

- `kitchen_room`: Sala global para todo el personal de cocina. Recibe alertas de nuevos pedidos.
- `client_{orderId}`: Sala privada para un pedido específico. El cliente se une aquí para escuchar actualizaciones de SU pedido.
- `admin_monitor`: Sala para el dashboard de admin (feed de ventas).

## 2. Catálogo de Eventos

### A. Creación de Pedido
1. **Cliente** -> **Backend**: `POST /orders` (REST)
2. **Backend** -> `kitchen_room`:
   - Evento: `NEW_ORDER_ALERT`
   - Payload:
     ```json
     {
       "id": 123,
       "pizza": "Margarita Tóxica",
       "recipe": ["Masa", "Salsa", "Mozzarella"],
       "status": "PENDING",
       "timestamp": "2026-01-21T00:00:00Z"
     }
     ```

### B. Proceso de Cocina (Actualización de Pasos)
1. **Cocinero** (App Cocina) -> **Backend**:
   - Evento: `UPDATE_STEP`
   - Payload: `{ "orderId": 123, "step": "dough", "status": "COMPLETED" }`

2. **Backend**:
   - Valida el paso.
   - Guarda en DB.
   - Emite a `client_{orderId}` -> Evento: `ORDER_PROGRESS`
   - Payload:
     ```json
     {
       "step": "dough",
       "message": "La masa está siendo aplanada...",
       "progressPercent": 25
     }
     ```

### C. Finalización
1. **Cocinero** -> **Backend**: `COMPLETE_ORDER`
2. **Backend** -> `client_{orderId}`: `ORDER_READY` (¡A comer!)

## 3. Manejo de Desconexiones
- Si la App Cocina se desconecta, el Backend debe poner los pedidos en "Alerta Amarilla" en el Admin Dashboard ("Cocina Inalcanzable").
- El cliente tiene un mecanismo de *polling* de respaldo (consulta cada 10s) por si falla el WebSocket.
