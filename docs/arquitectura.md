# Arquitectura: monolito modular

Una sola aplicacion NestJS dividida en modulos por funcionalidad (users, friends, metas, aportes, notifications, reports, admin).

Cada modulo tiene capas internas: Controller (HTTP) -> Service (reglas) -> Repository (datos) -> InMemoryStore.

Un modulo solo usa de otro los servicios que este exporta, nunca su repositorio.
