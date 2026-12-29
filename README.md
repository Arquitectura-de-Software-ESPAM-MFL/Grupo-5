# Grupo 5 — LaVaca API
*Integrantes:*
* Felix Sebastian Andrade Gomez
* Angelica Noemí Constante Sangurima

*Arquitectura:* Monolito modular con capas internas (Controller → Service → Repository → InMemoryStore).
*Framework:* NestJS
*Datos:* En memoria (InMemoryStore)

## Módulos trabajados
* Usuarios y autenticación (registro, login, consulta, actualización y bloqueo)
* Amigos (solicitudes, aceptar/rechazar, listar)
* Vacas/Metas (crear, listar, detalle, editar, invitar amigos, cerrar)
* Aportes (registrar, confirmar, rechazar, total recaudado)
* Notificaciones (listar y marcar leídas)
* Reportes (resumen mensual y totales)
* Administración (listar usuarios, bloquear y métricas)

## Ejecución
```bash
npm install
npm run start:dev
```

