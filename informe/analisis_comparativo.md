# Análisis Comparativo: Microservicio con Docker vs Serverless

**Materia:** ISWZ2202 - Diseño y Arquitectura de Software  
**Facultad de Ingeniería y Ciencias Aplicadas — Ingeniería de Software**

---

## 1. ¿Qué complejidad encontraste en cada tecnología?

### Microservicio con Docker + RabbitMQ

| Aspecto | Complejidad | Descripción |
|---|---|---|
| **Configuración de infraestructura** | Alta | Se requiere configurar Docker Compose con múltiples servicios (API + RabbitMQ), definir redes internas, volúmenes y variables de entorno. |
| **Gestión de dependencias** | Media | Es necesario manejar la conexión asíncrona con RabbitMQ, incluyendo lógica de reintentos ya que el broker de mensajes tarda en inicializarse. |
| **Orquestación de contenedores** | Media-Alta | Coordinar el orden de inicio de los servicios (RabbitMQ debe estar listo antes de que la API intente conectarse) requiere estrategias como `depends_on` y reintentos programáticos. |
| **Debugging** | Media | Depurar problemas requiere revisar logs de múltiples contenedores simultáneamente (`docker compose logs`). |
| **Escalabilidad manual** | Alta | Para escalar, se debe configurar manualmente réplicas, balanceadores de carga y monitoreo. |

**Resumen:** La mayor complejidad del microservicio radica en la **configuración y orquestación de la infraestructura**. El desarrollador debe entender Docker, redes de contenedores, y el protocolo AMQP para interactuar con RabbitMQ. Sin embargo, esta complejidad ofrece **control total** sobre el entorno de ejecución.

### Función Serverless (Serverless Framework)

| Aspecto | Complejidad | Descripción |
|---|---|---|
| **Configuración inicial** | Baja | Solo se necesita un archivo `serverless.yml` y el handler. La configuración es declarativa y mínima. |
| **Implementación de lógica** | Baja | La función es pura: recibe un evento, procesa y retorna. No hay que gestionar servidores, conexiones o estado. |
| **Curva de aprendizaje** | Media | Requiere aprender el modelo de eventos de AWS Lambda (estructura del `event`, formato de respuesta con `statusCode` y `body`). |
| **Pruebas locales** | Media | El plugin `serverless-offline` simula el entorno, pero no es 100% idéntico a la nube. Algunas diferencias pueden causar sorpresas al desplegar. |
| **Limitaciones** | Media | Las funciones tienen límites de tiempo de ejecución (15 min máx en AWS), tamaño de payload, y no mantienen estado entre invocaciones. |

**Resumen:** La complejidad de serverless es significativamente **menor en configuración e infraestructura**, pero introduce una curva de aprendizaje en el **modelo de programación basado en eventos** y sus limitaciones inherentes.

### Comparativa Visual

```
Complejidad de Configuración:
  Microservicio + Docker  ████████████████████░░  (Alta)
  Serverless              ██████░░░░░░░░░░░░░░░░  (Baja)

Complejidad de Código:
  Microservicio + Docker  ████████████████░░░░░░  (Media-Alta)
  Serverless              ████████░░░░░░░░░░░░░░  (Baja)

Control sobre Infraestructura:
  Microservicio + Docker  ████████████████████░░  (Alto)
  Serverless              ██████░░░░░░░░░░░░░░░░  (Bajo)

Velocidad de Desarrollo:
  Microservicio + Docker  ██████████░░░░░░░░░░░░  (Media)
  Serverless              ██████████████████░░░░  (Alta)
```

---

## 2. ¿Recomendarías Serverless para una aplicación con picos de alto volumen de tráfico?

### Respuesta: **Sí, con reservas**

Serverless es una **excelente opción** para aplicaciones con picos de tráfico, pero no es una solución universal. A continuación se presenta un análisis detallado:

### Ventajas de Serverless para Alto Tráfico

| Ventaja | Explicación |
|---|---|
| **Auto-scaling automático** | Las plataformas serverless (AWS Lambda, Google Cloud Functions, Azure Functions) escalan automáticamente de 0 a miles de instancias concurrentes sin intervención manual. |
| **Pago por uso** | Solo se paga por las invocaciones reales. Durante períodos de bajo tráfico, el costo es mínimo o nulo. Esto es ideal para patrones con **picos irregulares**. |
| **Cero gestión de servidores** | No hay que provisionar, monitorear ni escalar servidores manualmente. El proveedor cloud se encarga de toda la infraestructura. |
| **Alta disponibilidad** | Los proveedores cloud garantizan disponibilidad multi-zona automáticamente. |

### Desventajas y Consideraciones

| Desventaja | Explicación |
|---|---|
| **Cold Starts** | Cuando una función no ha sido invocada recientemente, la primera ejecución tiene una latencia adicional (100ms - 2s) mientras se provisiona el contenedor. En picos repentinos, muchas funciones pueden experimentar cold starts simultáneamente. |
| **Límites de concurrencia** | AWS Lambda tiene un límite por defecto de 1,000 ejecuciones concurrentes por cuenta (configurable). Un pico extremo podría alcanzar este límite y causar throttling. |
| **Costo a alto volumen sostenido** | Si el tráfico alto es **constante** (no en picos), serverless puede resultar **más caro** que un servidor dedicado, ya que el cobro por millón de invocaciones se acumula. |
| **Timeout** | Las funciones tienen un tiempo máximo de ejecución (15 min en AWS Lambda). Para procesos largos, no es viable. |
| **Vendor Lock-in** | Dependencia del proveedor cloud específico. Migrar entre proveedores requiere reescribir configuraciones. |

### Escenarios de Recomendación

| Escenario | ¿Serverless? | Razón |
|---|---|---|
| E-commerce con Black Friday | ✅ **Sí** | Picos predecibles e irregulares. Auto-scaling maneja la demanda y solo se paga por lo consumido. |
| API con tráfico variable | ✅ **Sí** | Ideal para APIs que tienen horas pico y horas de baja actividad. |
| Streaming de video en tiempo real | ❌ **No** | Requiere conexiones persistentes y alto throughput sostenido. |
| Procesamiento batch de datos | ⚠️ **Depende** | Si cada tarea dura menos de 15 minutos, sí. Si requiere más tiempo, mejor usar contenedores. |
| Chat/WebSockets | ❌ **No** | Serverless no maneja bien conexiones persistentes de larga duración. |

### Conclusión

> **Serverless es altamente recomendable para aplicaciones con picos de alto tráfico intermitentes**, gracias a su capacidad de auto-scaling y modelo de pago por uso. Sin embargo, para tráfico alto **sostenido y constante**, un microservicio containerizado con orquestación (Docker + Kubernetes) puede ser más eficiente en costos y ofrecer mayor control. La decisión debe basarse en el **patrón de tráfico específico** de la aplicación.

---

## Tabla Resumen Final

| Criterio | Microservicio + Docker | Serverless |
|---|---|---|
| **Complejidad de setup** | Alta | Baja |
| **Tiempo de desarrollo** | Mayor | Menor |
| **Escalabilidad** | Manual (requiere orquestador) | Automática |
| **Costo en bajo tráfico** | Fijo (servidor siempre activo) | Casi nulo |
| **Costo en alto tráfico sostenido** | Predecible y menor | Puede ser elevado |
| **Control de infraestructura** | Total | Limitado |
| **Cold starts** | No aplica | Sí (100ms - 2s) |
| **Ideal para** | Servicios con estado, alto throughput constante | APIs stateless, tráfico variable |
