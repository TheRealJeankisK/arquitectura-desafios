# Arquitectura y Desafíos Actuales

**Materia:** ISWZ2202 - Diseño y Arquitectura de Software  
**Facultad de Ingeniería y Ciencias Aplicadas — Ingeniería de Software**

## Objetivo

Construir, desplegar y comparar un servicio simple en dos arquitecturas diferentes:

1. **Microservicio con Docker** — API REST + RabbitMQ como gestor de colas
2. **Función Serverless** — Serverless Framework con ejecución local

## Estructura del Proyecto

```
arquitectura-desafios/
├── microservicio/          # API REST con Express + RabbitMQ + Docker
├── serverless/             # Función Serverless con Serverless Framework
└── informe/                # Análisis comparativo
```

## Requisitos

- **Docker Desktop** (para el microservicio)
- **Node.js 18+** (para serverless)
- **npm**

## Ejecución Rápida

### Microservicio (Docker)
```bash
cd microservicio
docker compose up --build
# Probar: curl "http://localhost:3000/messageQueue?msj=Ana"
```

### Serverless (Local)
```bash
cd serverless
npm install
npm run dev
# Probar: curl "http://localhost:3001/dev/hello?msj=Ana"
```

## Autor

Jean Carlos Gomez Mafla
