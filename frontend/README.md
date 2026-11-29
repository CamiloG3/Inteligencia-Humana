# Inteligencia Humana — Frontend web (React)

Front de la plataforma de tutorías entre estudiantes de la Universidad Nacional de Colombia.
React 18 + TypeScript + Vite + React Router. Sin librerías de UI: CSS Modules sobre tokens propios.

## Cómo correrlo

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # chequeo de tipos + build de producción
```

Sin `VITE_API_URL` el front usa un **repositorio en memoria** con datos de ejemplo (persisten en
`localStorage`). En la pantalla de ingreso hay un botón "Entrar como Valeria (demo)".
Para reiniciar los datos: borra la clave `ih-mock-db-v1` del localStorage.

Cuando el backend Django esté listo, copia `.env.example` a `.env` y define
`VITE_API_URL=http://localhost:8000/api`.

## Versión publicada

https://camilog3.github.io/Inteligencia-Humana/ — se actualiza sola con cada push que toque
`frontend/` (flujo `.github/workflows/deploy-pages.yml`). Usa los datos de ejemplo: cada visitante
tiene su propia copia en su navegador.

## Flujo funcional

Se toma el modelo relacional del Workshop 2, que unifica las dos ideas del proyecto:

| Publicación | Quién la crea | Quién responde | Qué pasa al responder |
|---|---|---|---|
| **Solicitud** (`REQUEST`) | Cualquier estudiante | Estudiantes con perfil de tutor activo (BR-06) | Queda *pendiente*; el autor elige una postulación, se agenda la tutoría y las demás se rechazan (BR-09) |
| **Oferta** (`OFFER`) | Tutor | Cualquier estudiante | Toma un cupo al instante mientras haya cupo |

En ambos casos se verifica que nadie tenga otra tutoría en esa franja (BR-10).
Una sola cuenta institucional; el perfil de tutor se activa sobre la misma cuenta (BR-01, BR-02).
El selector **Aprendo / Enseño** del encabezado corresponde a `account.active_role`.

## Arquitectura (capas limpias)

```
src/
├── domain/            Reglas puras. No conoce React ni HTTP.
│   ├── types.ts       Entidades (espejo del modelo relacional, en camelCase)
│   ├── rules.ts       BR-03/04/05 (validación), BR-06/08 (canRespond), BR-10 (overlaps)
│   └── ports.ts       Interfaces de repositorios que la UI consume
├── application/       Casos de uso para React: contextos e hooks
│   ├── RepositoriesContext.tsx   Inyección de dependencias
│   ├── SessionContext.tsx        Cuenta actual, login, registro
│   └── useAsync.ts / useCatalog.ts
├── infrastructure/    Implementaciones de los puertos
│   ├── mock/          En memoria + datos semilla (desarrollo sin backend)
│   ├── http/          Cliente REST para Django (JWT, snake_case ↔ camelCase)
│   └── container.ts   Raíz de composición: elige mock o http
└── ui/                Presentación
    ├── styles/        tokens.css (color, tipo, espacio) + global.css
    ├── components/    Flyer, TearTabs, controles de formulario
    ├── layout/        AppLayout, RequireAuth
    └── pages/         Una carpeta lógica por pantalla
```

Regla de dependencias: `ui → application → domain ← infrastructure`.
Las páginas nunca llaman a `fetch` ni a `localStorage`; piden un puerto con `useRepositories()`.
Cambiar de mock a Django no toca ningún componente.

## Contrato de API propuesto para el backend

Implementado en `src/infrastructure/http/HttpRepositories.ts`. Errores: `{ "code": "...", "detail": "mensaje para el usuario" }`.

| Método | Ruta | Uso |
|---|---|---|
| POST | `/auth/token/`, `/auth/token/refresh/` | Login JWT (SimpleJWT) |
| POST | `/accounts/register/` | Registro (devuelve tokens) |
| GET/PATCH | `/accounts/me/` | Cuenta actual, cambiar `active_role` |
| PUT | `/accounts/me/tutor-profile/` | Activar/editar perfil de tutor |
| GET | `/accounts/:id/` | Perfil público |
| GET | `/categories/`, `/subjects/` | Catálogo |
| GET/POST | `/posts/` | Listar (filtros `type`, `category_id`, `subject_id`, `modality`, `text`, `author_id`) y crear |
| GET | `/posts/:id/` | Detalle |
| POST | `/posts/:id/cancel/` | Retirar publicación |
| GET/POST | `/posts/:id/responses/` | Ver / crear postulación o inscripción |
| POST | `/responses/:id/accept/`, `/responses/:id/withdraw/` | Elegir / retirar |
| GET | `/responses/mine/` | Mis postulaciones |
| GET | `/sessions/mine/`, POST `/sessions/:id/cancel/` | Agenda |

El backend debe aplicar las mismas reglas que `domain/rules.ts`; el front valida para dar
retroalimentación inmediata, no como garantía.

## Dirección visual

"La cartelera del pasillo": las publicaciones son volantes clavados en una pared.
Las solicitudes van en hoja de cuaderno cuadriculado; las ofertas, en volante impreso.
Las tiras de abajo codifican datos reales: en una oferta, cada tira arrancada es un cupo tomado;
en una solicitud, cada tira es un tutor que se postuló. Postularse arranca una tira.

- Color: pared `#ECEEF1`, papel `#FFFFFF`, tinta `#151A4D`, bolígrafo `#2430D6`, resaltador `#FFE15A` (un uso por pantalla), alerta `#C8372D`.
- Tipografía: Archivo (variable). Títulos al 62–68 % de ancho y peso 850–900; texto al 100 %.
- Movimiento: solo la entrada del hero y la tira que se arranca. Se respeta `prefers-reduced-motion`.

## Pendiente

- Modo oscuro (los tokens ya están centralizados en `tokens.css`).
- Pruebas unitarias de `domain/rules.ts` (Vitest) y de componentes.
- Reseñas, notificaciones y recomendación con IA (Releases 2 y 3).
