# Customer Manager · Gestor de clientes

Aplicación web para consultar, crear, editar y eliminar clientes. La interfaz en React consume una API REST en Express con persistencia en SQLite.

## Requisitos

- Node.js 24 y npm.
- Dos terminales de PowerShell o Bash abiertas en la raíz del proyecto, donde se encuentran `backend` y `frontend`.

SQLite funciona sin instalar servicios adicionales.

## 1. Preparar la base de datos e iniciar la API

En la primera terminal, ejecutar los siguientes comandos.

```sh
cd backend
cp .env.example .env
npm ci
npm run generate
npm run migrate
npm run seed
npm run dev
```

La migración crea la base de datos en `backend/prisma/dev.db`. El comando `npm run seed` carga 12 clientes de ejemplo. **Para comenzar con la base vacía, omitir ese comando.**

La API estará disponible en [http://127.0.0.1:3000/api/clientes](http://127.0.0.1:3000/api/clientes).

## 2. Iniciar la interfaz

En la segunda terminal, ejecutar los siguientes comandos.

```sh
cd frontend
npm ci
npm run dev
```

Abrir [http://localhost:5173](http://localhost:5173) o la dirección que indique Vite. Mantener ambas terminales abiertas mientras se utiliza la aplicación.

La interfaz se conecta a la API por el puerto `3000`. Si se modifica `PORT` en `backend/.env`, actualizar también el puerto en `frontend/vite.config.ts`.

## 3. Ejecutar las pruebas automatizadas

Después de instalar las dependencias y generar Prisma Client, ejecutar desde la raíz del proyecto en otra terminal.

```sh
cd backend
npm test
```

Las pruebas verifican los cinco endpoints del CRUD, la validación de campos, la normalización de correos y el manejo de duplicados y registros inexistentes. Utilizan una base SQLite temporal que se elimina al finalizar.

## Ejecuciones posteriores

Desde las carpetas `backend` y `frontend`, ejecutar `npm run dev` en terminales separadas. Para detener cada servidor, presionar `Ctrl+C`.
