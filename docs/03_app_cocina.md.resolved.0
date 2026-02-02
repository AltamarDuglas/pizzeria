# Arquitectura del Sistema: La Forja (App Cocina)

Esta interfaz está optimizada para tablets en un entorno de alta presión (la cocina). Aquí la estética pasa a segundo plano frente a la **usabilidad y velocidad**.

## 1. Perfil del Usuario
- **Usuario**: El Cocinero / Jefe de Cocina.
- **Objetivo**: Preparar pedidos rápido y sin errores.
- **Dispositivo**: Tablet (iPad/Android) montada en pared. Interfaz Táctil Grande.

## 2. Tecnologías y Estructura
- **Ruta Base**: `/kitchen`
- **Diseño**:
    - **Alto Contraste**: Fondo blanco/gris claro, letras negras grandes.
    - **Botones Masivos**: Para ser pulsados con dedos sucios o rápido.
    - **Kanban**: Columnas visuales (Pendiente, En Proceso, Terminado).

## 3. Flujo de Trabajo (La Receta Digital)

### A. Llegada de Pedido (WebSockets)
1.  **Escucha Pasiva**: La app escucha el canal `kitchen_room`.
2.  **Alerta**: Al recibir `NEW_ORDER_ALERT`, emite un sonido distintivo (campana o alarma) y muestra una tarjeta parpadeante en "Pendientes".

### B. Preparación Interactiva (Checklist)
Cada tarjeta de pedido no es estática. Al tocarla, se expande mostrando la **Receta**:
- [ ] Masa (Click -> Envía `step: 'dough'` al Backend)
- [ ] Salsa (Click -> Envía `step: 'sauce'` al Backend)
- [ ] Ingredientes (Muestra foto de referencia para emplatado perfecto)
- [ ] Horno (Click -> Mueve tarjeta a columna "En Horno" y activa timer).

### C. Finalización
- Al marcar "Empaquetado", el pedido desaparece de la pantalla activa (o va al historial) y el Backend avisa al Repartidor/Cliente.

## 4. Comunicación Crítica
- **Latencia Cero**: Esta app depende 100% de WebSockets. Si se cae la conexión, debe mostrar un aviso gigante de "OFFLINE - REVISE CONEXIÓN".
