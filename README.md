# Demo Juventudes GTO: chat web con Amazon Connect

Página de prueba con el widget de chat de Amazon Connect (Touchpoint). El chat entra por un contact flow de Connect y lo atiende el agente de Agentic CX `demo-becas-agente`.

## Estructura

```
DemoJuventudes/
├── .gitignore
├── web/                 ← lo que publica Amplify
│   ├── index.html       ← página y widget de chat
│   └── config.js        ← endpoint, instancia y contact flow
├── backend/             ← puente de chat (SAM). Se despliega aparte, no con Amplify
│   ├── template.yaml
│   ├── samconfig.toml
│   └── lambdas/demojuventudes/index.mjs
└── docs/
    ├── demo-juventudes-gto-amazon-connect.md
    └── formato-respuestas-por-canal.md
```

## Cómo funciona

```
web/index.html (widget Touchpoint, modo texto)
  → API Gateway (stack SAM demojuventudes-dev)
  → Lambda demojuventudes-dev → StartChatContact
  → Amazon Connect: Juventudes-Inbound-Flow
  → Agentic CX: demo-becas-agente / FlujoAIBecas
```

El navegador nunca recibe credenciales de AWS, solo el token del contacto de chat. `config.js` contiene solo identificadores públicos (endpoint, instancia y contact flow).

## Recursos en AWS

| Recurso | Valor |
|---|---|
| Cuenta y región | 882540909658, us-east-1 |
| Instancia de Connect | `mexitory-connect-prod` (`37795669-1f0e-4e56-8f8b-7b1523bdff60`) |
| Contact flow | `Juventudes-Inbound-Flow` (`ecd11d35-4652-403b-99bf-dc3a1aa5bb0b`) |
| Stack SAM | `demojuventudes-dev` |
| Lambda | `demojuventudes-dev` (nodejs22.x, arm64, 256 MB, 20 s) |
| Endpoint de chat | Output `ChatEndpoint` del stack |
| Agente | Agentic CX `demo-becas-agente` |

## Backend (SAM)

Se despliega primero, porque la página necesita su endpoint.

```
cd backend
sam build
sam deploy --config-env dev
```

`sam deploy` muestra el changeset y pide confirmación antes de crear o cambiar algo. El output `ChatEndpoint` va en `web/config.js`.

Si cambia el contact flow, actualice `ContactFlowId` en `backend/samconfig.toml` y `contactFlowId` en `web/config.js`, y vuelva a desplegar. La política IAM de la Lambda solo permite iniciar chats en ese flow.

## Frontend (Amplify Hosting)

### Con Git (recomendado)

1. Suba el repositorio a GitHub, GitLab, Bitbucket o CodeCommit.
2. En la consola de Amplify: **Crear app → Desplegar una app web → su proveedor de Git**, y elija el repositorio y la rama.
3. En **Configuración de compilación**, edite la especificación para que publique solo `web/`. Sin esto, Amplify publica la raíz del repositorio, incluidos `backend/` y `docs/`:
   ```yaml
   version: 1
   frontend:
     phases:
       build:
         commands:
           - echo "Sitio estático, sin build"
     artifacts:
       baseDirectory: web
       files:
         - "**/*"
   ```
4. Cada `git push` a esa rama vuelve a publicar la página.

La especificación vive en la consola de Amplify, igual que en Mexitory. Si después se quiere versionar, se guarda en un `amplify.yml` en la raíz y Amplify lo usa en lugar de la de la consola.

### Sin Git

Haga un zip con el contenido de `web/` (`index.html` y `config.js`, sin la carpeta) y súbalo en **Crear app → Desplegar sin Git**.

## Probar en local

```
cd web
python -m http.server 8777
```

Abra `http://localhost:8777/`. No funciona con `file://`, porque el widget se importa como módulo ESM remoto.

## Pendientes antes de mostrarlo

- **CORS:** la Lambda responde con `Access-Control-Allow-Origin: *`. Cuando exista el dominio de Amplify, restringirlo a ese dominio.
- **Grabación en chat:** en `Juventudes-Inbound-Flow`, el bloque de grabación y analítica falla en chat con `Media Channel Mismatch Error`. El flow continúa, pero conviene configurarlo para chat.
- **Escalamiento:** la transferencia a persona (`Transfer`) termina en error. Revisar la cola o el destino en el flow.
- **Formato de respuestas por canal:** ver `docs/formato-respuestas-por-canal.md`.
