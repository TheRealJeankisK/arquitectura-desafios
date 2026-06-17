# Microservicio Node.js con RabbitMQ y Docker

## Descripción

Microservicio construido con **Node.js** y **Express** que utiliza **RabbitMQ** como gestor de colas de mensajes. Todo el entorno está orquestado con **Docker Compose**.

### Flujo de la aplicación

1. El cliente envía una petición `GET /messageQueue?msj=Ana`
2. La API publica el mensaje en una cola de RabbitMQ
3. La API consume el mensaje de vuelta desde la cola
4. La API responde al cliente con: `{"message": "Hola Ana desde gestor de colas"}`

## Estructura del proyecto

```
microservicio/
├── src/
│   ├── server.js        # Servidor Express con el endpoint /messageQueue
│   └── queue.js         # Lógica de conexión, publicación y consumo de RabbitMQ
├── package.json         # Dependencias del proyecto
├── Dockerfile           # Imagen Docker basada en Node 18 Alpine
├── .dockerignore        # Archivos excluidos del build de Docker
├── docker-compose.yml   # Orquestación de servicios (RabbitMQ + API)
└── README.md            # Este archivo
```

## Requisitos previos

- [Docker](https://www.docker.com/) instalado
- [Docker Compose](https://docs.docker.com/compose/) instalado

## Cómo ejecutar

### 1. Construir e iniciar los servicios

```bash
docker compose up --build
```

Esto levantará dos contenedores:

| Servicio   | Puerto | Descripción                          |
|------------|--------|--------------------------------------|
| RabbitMQ   | 5672   | Puerto de conexión AMQP              |
| RabbitMQ   | 15672  | Panel de administración web          |
| API        | 3000   | Servidor Express con el endpoint     |

> **Nota:** RabbitMQ tarda unos segundos en estar listo. La API tiene lógica de reintentos (hasta 10 intentos con 3 segundos de espera entre cada uno).

### 2. Probar el endpoint

Una vez que los servicios estén corriendo, ejecuta:

```bash
curl "http://localhost:3000/messageQueue?msj=Ana"
```

**Respuesta esperada:**

```json
{
  "message": "Hola Ana desde gestor de colas"
}
```

### 3. Probar con otros nombres

```bash
curl "http://localhost:3000/messageQueue?msj=Carlos"
```

```json
{
  "message": "Hola Carlos desde gestor de colas"
}
```

### 4. Probar sin parámetro (error 400)

```bash
curl "http://localhost:3000/messageQueue"
```

```json
{
  "error": "Missing required query parameter: msj"
}
```

## Panel de administración de RabbitMQ

Accede al panel de administración web de RabbitMQ en:

- **URL:** [http://localhost:15672](http://localhost:15672)
- **Usuario:** `guest`
- **Contraseña:** `guest`

## Detener los servicios

```bash
docker compose down
```

Para eliminar también los volúmenes:

```bash
docker compose down -v
```
