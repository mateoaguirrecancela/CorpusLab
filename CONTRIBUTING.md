# Contribuir a CorpusLab

Gracias por el interés. CorpusLab nació como Trabajo de Fin de Grado y lo mantiene
una sola persona, así que el proceso es deliberadamente ligero: incidencias
concretas y _pull requests_ pequeñas y enfocadas.

## Antes de escribir código

- **Errores.** Cuenta qué esperabas, qué ocurrió y cómo reproducirlo. Añade la
  versión de Docker, Java o Node si es relevante.
- **Ideas y funcionalidades.** Describe primero el caso de uso y después la
  solución propuesta. Para cambios grandes —módulos nuevos, cambios de
  arquitectura— abre una incidencia para poder discutirlo: una _pull request_
  extensa sin acuerdo previo es difícil de aceptar.
- **Vulnerabilidades.** No las publiques en una incidencia; sigue el
  [procedimiento de seguridad](#seguridad).

## Seguridad

Si encuentras una vulnerabilidad, **no abras una incidencia pública**. Repórtala
de forma privada desde la pestaña _Security_ del repositorio, con _Report a
vulnerability_. El procedimiento completo está en [SECURITY.md](SECURITY.md).

Los puntos recogidos en la [hoja de ruta](README.md#hoja-de-ruta) son alcance
asumido de la versión actual, no vulnerabilidades.

## Entorno

Los requisitos, la configuración y los comandos para arrancar el proyecto en
local están documentados en el [README](README.md#puesta-en-marcha).

## Flujo de trabajo

El repositorio sigue el modelo de ramificación
[Git Flow](https://nvie.com/posts/a-successful-git-branching-model/). Hay dos
ramas permanentes: `main`, que contiene las versiones publicadas, y `develop`,
la rama de integración sobre la que converge el trabajo en curso. Todas las
demás son efímeras: se crean para una tarea y se borran al fusionarlas.

Cada una se nombra `tipo/nombre-tarea` —por ejemplo,
`fix/kappa-fleiss-clases-vacias`—, donde el tipo declara su propósito:

| Tipo       | Para qué                                       | Sale de   | Vuelve a           |
| ---------- | ---------------------------------------------- | --------- | ------------------ |
| `feature`  | Funcionalidad nueva                            | `develop` | `develop`          |
| `fix`      | Corrección de un error                         | `develop` | `develop`          |
| `refactor` | Reestructuración sin cambiar el comportamiento | `develop` | `develop`          |
| `test`     | Añadir o mejorar pruebas                       | `develop` | `develop`          |
| `chore`    | Configuración, dependencias, mantenimiento     | `develop` | `develop`          |
| `release`  | Preparar y estabilizar una versión             | `develop` | `main` y `develop` |
| `hotfix`   | Corregir con urgencia un fallo ya publicado    | `main`    | `main` y `develop` |

Las dos últimas son de gestión de versiones y las lleva quien mantiene el
proyecto. **Una contribución externa parte siempre de `develop` y vuelve a
`develop`**, nunca a `main`.

1. Haz un _fork_ y crea tu rama a partir de `develop`, siguiendo la convención
   de nombres de la tabla.
2. Escribe el cambio respetando las
   [decisiones de arquitectura](#decisiones-de-arquitectura).
3. Añade o actualiza las pruebas de lo que toques.
4. Si cambias algún texto de la interfaz, actualiza la clave en los **tres**
   idiomas (`es`, `en`, `gl`). Los ficheros viven en los directorios `locales/`
   de cada módulo del frontend y en `src/shared/locales/`.
5. Comprueba en local antes de abrir la _pull request_:

   ```bash
   cd backend && ./mvnw test
   cd ../frontend && npm run lint && npm run test && npm run build
   ```

6. Abre la _pull request_ **contra `develop`**.

La integración continua (GitHub Actions) repite estas comprobaciones en cada
_pull request_ y además construye las imágenes Docker; ejecutarlas antes en
local te ahorra esperar a que falle.

## Mensajes de _commit_

El formato de los mensajes de _commit_ es `[tipo] #incidencia Título:
descripción`, donde `tipo` puede ser `feature`, `fix`, `refactor`, `test` o
`chore`:

```
[fix] #42 Cálculo IAA: corregir Kappa de Fleiss con clases vacías
```

El número de incidencia es obligatorio salvo en cambios triviales que no tengan
una asociada; en ese caso omítelo, no inventes uno.

## Estilo

- **Backend.** Java 25. No hay formateador automático configurado,
  mantén el estilo del fichero y del módulo en los que trabajes.
- **Frontend.** TypeScript con Prettier y ESLint. Ejecuta `npm run format` antes
  de hacer _commit_; `npm run lint` comprueba las dos cosas.
- **Componentes de interfaz.** Los de `frontend/src/components/ui` son los de shadcn
  casi sin cambios, para poder actualizarlos. Si algo no encaja, sigue este orden:
  1. **Tema** (`index.css`): los colores, incluidos los de estado (`success`,
     `warning`, `info`, `destructive`), con su versión oscura. No uses colores
     sueltos de Tailwind ni `dark:` en las pantallas.
  2. **Componente:** elige una `variant` o un `size` y cambia el fichero solo si lo
     necesita toda la aplicación.
  3. **Pantalla:** deja `className` para colocar el componente (márgenes, ancho,
     posición). Una excepción puntual se justifica en la _pull request_.
- **Tamaños.** Usa la escala de Tailwind y no valores a mano (`text-[13px]`,
  `rounded-[24px]`) ni anchos sueltos (`max-w-105`):
  - Texto: `text-xs` para datos cortos, `text-sm` para lo que se lee y `text-base`
    para textos largos.
  - Anchos de contenido con nombre (`max-w-md`) y espacios con números (`gap-3`).
  - Esquinas con `rounded-*`. Su escala parte de `--radius`, así que `rounded-lg`
    son 14 px y no los 8 de Tailwind.
  - A mano, solo lo que depende de otra medida: el alto de la pantalla, el
    `safe-area`, las columnas de una cuadrícula o las esquinas dentro de otras.

## Pruebas

El backend usa JUnit 5, con Testcontainers para las pruebas de integración; el
frontend, Vitest con Testing Library.

Al añadir código nuevo, escribe la prueba al nivel más barato que cubra el
cambio: aísla la lógica siempre que puedas y reserva las pruebas que levantan
infraestructura para los flujos que de verdad la necesitan. Prueba el
comportamiento observable, no los detalles internos, y cubre también el caso de
error, no solo el camino feliz.

## Cambios en la base de datos

El esquema lo gestiona Flyway; Hibernate solo comprueba al arrancar que las
entidades encajan con él. Si cambias una entidad, acompáñala de una migración
en `backend/src/main/resources/db/migration`:

- Nómbrala `V<número>__<descripcion>.sql`, con el número siguiente al último;
  por ejemplo, `V2__add_project_deadline.sql`.
- **No modifiques una migración ya integrada en `develop`**: Flyway detecta el
  cambio y el backend no arranca. Corrígela con una migración nueva.
- Al añadir un valor a un `enum` persistido, actualiza también su restricción
  `CHECK`. Hibernate no comprueba ni las restricciones ni los índices.

Las pruebas de integración crean la base de datos con estas mismas migraciones.

## Decisiones de arquitectura

Estas decisiones son deliberadas. Si crees que alguna debería cambiar, ábrelo
como incidencia para discutirlo antes de crear la _pull request_.

- **`project/iaa` usa arquitectura hexagonal** (`adapter`, `application`,
  `domain`, `port`), mientras que el resto de módulos del backend siguen el patrón
  plano: Controller → Service → ServiceImpl → Repository → DTO/Entity. La
  asimetría es intencionada: aísla el cálculo estadístico del CRUD y permite
  probarlo sin infraestructura. No se homogeneiza.
- **Los módulos del backend se comunican solo a través de `api/`, y sin ciclos.**
  Un módulo puede usar las interfaces, los DTO y los eventos de
  `modules/<módulo>/api` de otro, nunca sus servicios, repositorios, enumerados
  ni `api/impl`. Cada `package-info.java` declara de qué módulos depende el suyo;
  `common` no depende de ninguno. `ModularityTest` lo verifica con
  [Spring Modulith](https://docs.spring.io/spring-modulith/reference/). Un módulo
  nuevo necesita su `@ApplicationModule` y figurar en ese test, que también impide
  los ciclos entre los subpaquetes de `project`.
- **Si dos módulos se necesitan mutuamente, se invierte una de las dependencias.**
  `project` depende de `researchgroup`, no al revés: `researchgroup` publica
  eventos (`ResearchGroupDeletionStarted`, `ResearchGroupMemberRemoved`) y define
  la interfaz `ResearchGroupProjectCounter`, que implementa `project`. Los
  _listeners_ son síncronos y comparten la transacción de quien publica, para que
  todo se confirme o se deshaga a la vez. No los hagas asíncronos.
- **Los efectos externos esperan al _commit_.** Los correos, los avisos en tiempo
  real y la invalidación de la caché de Redis se aplican solo si la transacción
  se confirma. Si Redis falla justo después, la operación se conserva y el correo
  se pierde, con un error en el log. No se usa una tabla _outbox_ porque el
  correo solo avisa: las invitaciones y asignaciones se ven también en la
  aplicación, y el restablecimiento de contraseña se puede volver a pedir.
- **Los trabajos de las colas pueden llegar dos veces.** Redis Streams entrega
  cada trabajo al menos una vez, así que repetirlo no debe duplicar datos. Las
  importaciones lo resuelven con `dataset_items.upload_job_id`.
- **Las relaciones JPA entre módulos son la única excepción a la regla de `api/`.**
  Las entidades de `notification`, `project` y `researchgroup` apuntan a `User`
  (`auth`), y `Project` apunta a `ResearchGroup`. Comparten una sola base de
  datos, y así se conservan las claves foráneas y las consultas con _join_. Se
  declara con la dependencia `<módulo>::entities` y cubre definir la relación,
  navegarla, consultarla y asignarla con `EntityManager.getReference`; para
  cualquier otra cosa, usa la `api/` del otro módulo.
- **La autorización se aplica en la capa de servicio**, no con `@PreAuthorize`
  declarativo sobre los controladores.
- **Toda subida de ficheros pasa por `FileSecurityUtil`**, que valida el tipo
  real mediante Apache Tika y sanea los CSV frente a inyección de fórmulas. No
  añadas validaciones paralelas por tu cuenta.
- **Los cálculos de acuerdo entre anotadores no devuelven `NaN` ni lanzan
  excepciones** cuando los datos no dan para calcular: devuelven un estado
  explicativo (`INSUFFICIENT_ANNOTATORS`, `NO_SHARED_ITEMS`, `UNDEFINED`…) que
  la interfaz muestra al usuario. Mantén ese contrato.

## Idioma

El código, los _commits_ y la documentación están en castellano, que es el idioma
de trabajo del proyecto. Aun así, puedes abrir incidencias y _pull requests_ en
inglés si te resulta más cómodo: se responderá en el idioma en el que se abran.

## Licencia

Al enviar una _pull request_ aceptas que tu contribución se distribuya bajo la
[licencia Apache 2.0](LICENSE) del proyecto, conforme a su sección 5.
