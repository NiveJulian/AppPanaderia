# Sistema de Devoluciones - App Panadería

## Descripción
Se ha implementado un sistema completo de devoluciones que permite procesar devoluciones de productos y descontar automáticamente del pago semanal/mensual.

## Funcionalidades Implementadas

### Backend

#### 1. Modelo de Base de Datos
- **Nuevo modelo `Return`** en Prisma schema con las siguientes propiedades:
  - `id`: Identificador único
  - `saleId`: Referencia a la venta original
  - `productId`: Producto devuelto
  - `clientId`: Cliente que realiza la devolución
  - `quantity`: Cantidad devuelta
  - `amount`: Monto de la devolución
  - `reason`: Motivo de la devolución
  - `status`: Estado de la devolución
  - `userId`: Usuario que procesa la devolución

#### 2. Controlador de Devoluciones (`returnController.js`)
- `createReturn()`: Procesa una nueva devolución
- `getReturnsByClient()`: Obtiene devoluciones por cliente
- `getWeeklySalesWithReturns()`: Ventas semanales con devoluciones descontadas
- `getMonthlySalesWithReturns()`: Ventas mensuales con devoluciones descontadas
- `getAllReturns()`: Obtiene todas las devoluciones

#### 3. Rutas API (`/api/returns`)
- `POST /`: Crear nueva devolución
- `GET /`: Obtener todas las devoluciones
- `GET /client/:clientId`: Devoluciones por cliente
- `GET /weekly/client/:clientId`: Resumen semanal con devoluciones
- `GET /monthly/client/:clientId/:year/:month`: Resumen mensual con devoluciones

#### 4. Funciones Actualizadas
- `getWeeklyAllSalesByClient()`: Ahora incluye devoluciones y calcula monto neto
- `getMonthlySalesByClient()`: Ahora incluye devoluciones para todos los meses del año

### Frontend

#### 1. Componentes React
- **`ReturnForm.jsx`**: Formulario para procesar devoluciones
- **`ReturnsList.jsx`**: Lista de devoluciones registradas
- **`WeeklySalesWithReturns.jsx`**: Resumen semanal con ventas y devoluciones
- **`Returns.jsx`**: Página principal de gestión de devoluciones

#### 2. Componentes Actualizados
- **`SalesByClientList.jsx`**: Ahora muestra ventas, devoluciones y monto neto

#### 3. Acciones Redux (`returnActions.js`)
- Acciones para crear y obtener devoluciones
- Integración con el store de Redux

## Cómo Usar el Sistema

### 1. Procesar una Devolución
1. Ir a la página de "Devoluciones" o desde la lista de ventas por cliente
2. Seleccionar la venta a devolver
3. Especificar la cantidad a devolver (no puede exceder la cantidad vendida)
4. Agregar un motivo opcional
5. Confirmar la devolución

### 2. Ver Resumen con Devoluciones
- En la lista de ventas por cliente, hacer clic en "Ver Detalle Semanal"
- Se mostrará:
  - Total de ventas
  - Total de devoluciones
  - **Monto neto a cobrar** (ventas - devoluciones)

### 3. Efectos Automáticos
- Al procesar una devolución:
  - Se aumenta automáticamente el stock del producto
  - Se calcula el monto proporcional de la devolución
  - Se descuenta del total semanal/mensual del cliente

## Instalación y Configuración

### 1. Base de Datos
```bash
# Ejecutar migración de Prisma para crear la tabla de devoluciones
cd server
npx prisma migrate dev --name add-returns-table
npx prisma generate
```

### 2. Dependencias
No se requieren nuevas dependencias, se utilizan las existentes.

### 3. Rutas
Las nuevas rutas ya están integradas en el sistema de rutas existente.

## Estructura de Archivos Creados/Modificados

### Backend
```
server/
├── prisma/schema.prisma (modificado)
├── src/Controllers/returns/returnController.js (nuevo)
├── src/Routes/returnRoutes.js (nuevo)
├── src/Routes/indexRoutes.js (modificado)
└── src/Controllers/sheets/sheetsController.js (modificado)
```

### Frontend
```
client/
├── src/componentes/Dashboard/Returns/
│   ├── ReturnForm.jsx (nuevo)
│   ├── ReturnsList.jsx (nuevo)
│   └── WeeklySalesWithReturns.jsx (nuevo)
├── src/pages/dashboard/Returns.jsx (nuevo)
├── src/redux/actions/returnActions.js (nuevo)
└── src/componentes/Dashboard/Sales/SalesByClientList.jsx (modificado)
```

## Características Técnicas

### Validaciones
- No se puede devolver más cantidad de la vendida
- No se pueden devolver productos de ventas anuladas
- Validación de existencia de venta y producto

### Cálculos Automáticos
- Monto de devolución proporcional al precio unitario
- Descuento automático en totales semanales/mensuales
- Actualización automática de stock

### Seguridad
- Validación de permisos de usuario
- Verificación de integridad de datos
- Manejo de errores robusto

## Próximas Mejoras Sugeridas
1. Notificaciones por email de devoluciones
2. Reportes de devoluciones por período
3. Límites de tiempo para devoluciones
4. Estados adicionales de devolución (pendiente, aprobada, rechazada)
5. Integración con sistema de tickets/comprobantes