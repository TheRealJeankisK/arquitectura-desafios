# Serverless - Función Hello

Proyecto con **Serverless Framework v3** y el plugin **serverless-offline** para ejecución local.

## Requisitos Previos

- [Node.js](https://nodejs.org/) v18 o superior
- npm (incluido con Node.js)

## Instalación

```bash
npm install
```

Esto instalará **serverless** y **serverless-offline** como dependencias de desarrollo.

## Ejecución Local

```bash
npm run dev
```

El servidor se iniciará en el puerto **3001** para evitar conflictos con otros servicios (por ejemplo, un microservicio en el puerto 3000).

Una vez en ejecución, verás un mensaje similar a:

```
Server ready: http://localhost:3001 🚀
```

## Probar el Endpoint

### Solicitud exitosa

```bash
curl "http://localhost:3001/dev/hello?msj=Ana"
```

**Respuesta esperada** (HTTP 200):

```json
{
  "message": "Hola Ana desde serverless"
}
```

### Solicitud sin parámetro

```bash
curl "http://localhost:3001/dev/hello"
```

**Respuesta esperada** (HTTP 400):

```json
{
  "error": "Missing required query parameter: msj"
}
```

## Estructura del Proyecto

```
serverless/
├── handler.js        # Función Lambda (hello)
├── package.json      # Dependencias y scripts
├── serverless.yml    # Configuración de Serverless Framework
└── README.md         # Este archivo
```

## Notas

- El provider está configurado como **AWS**, pero este proyecto se ejecuta **únicamente de forma local** con `serverless-offline`.
- El stage por defecto es `dev`, por lo que las rutas incluyen el prefijo `/dev/` (ej: `/dev/hello`).
- Los headers CORS están habilitados en las respuestas para permitir llamadas desde cualquier origen.
