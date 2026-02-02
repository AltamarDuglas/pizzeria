# Arquitectura del Sistema: El Foso (App Cliente)

Esta es la interfaz pública, diseñada con una estética de "Supervivencia Gótica" para gamificar la experiencia de compra.

## 1. Perfil del Usuario
- **Usuario**: El "Superviviente".
- **Objetivo**: Comprar comida para no morir (mantener su racha/nivel).
- **Dispositivo**: Móvil (principalmente) y Desktop.

## 2. Tecnologías y Estructura
- **Framework**: React (SPA).
- **Ruta Base**: `/` (Raíz).
- **Estética**: Animaciones CSS, Fondos oscuros, Tipografía "Handwritten", Gamificación (Barras de XP).

## 3. Comunicación con el Nexo (Backend)

### A. Lectura de Datos (REST)
- Al cargar, solicita `GET /pizzas` para renderizar el menú.
- El cliente **NO** sabe nada del inventario interno, solo ve "Disponible" o "Agotado".

### B. Ciclo de Pedido (Tiempo Real)
1.  **Inicio**: El usuario hace clic en "Pedir" -> `POST /orders`.
2.  **Espera Activa**: La App se suscribe al evento `ORDER_PROGRESS` mediante Socket.io.
3.  **Feedback Visual**:
    *   Si recibe `status: 'PREPARING'`, muestra animación de amasado.
    *   Si recibe `status: 'OVEN'`, muestra fuego/horno.
    *   Si recibe `status: 'READY'`, notifica "¡Suministros Listos!".

## 4. Diferenciación Clave
A diferencia de las apps de gestión, esta interfaz prioriza la **inmersión**.
- No muestra tablas ni IDs.
- Los errores no son "Error 500", son "La horda ha interceptado la señal".
- El estado del pedido es una "Misión de Rescate".
