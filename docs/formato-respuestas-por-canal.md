# Formato de respuestas por canal (chat y voz)

Demo Juventudes GTO. Agente `demo-becas-agente`, flow `FlujoAIBecas` (ACXD). Contact flow `Juventudes-Inbound-Flow` (Connect).

## Objetivo

En el chat web, el agente debe escribir:

- Números con cifras: `$4,500.00`, `15 de noviembre de 2026`, `800 670 0822`.
- Documentos, requisitos y pasos en viñetas o listas numeradas.
- El programa, el monto y la fecha de cierre en **negritas**.

En la llamada telefónica no debe usar símbolos: la voz leería los asteriscos o diría mal las cifras.

## Por qué hace falta una variable de canal

El agente no sabe por sí mismo si la conversación es de chat o de voz. Connect sí lo sabe: cada contacto trae su canal en `$.Channel` (`CHAT` o `VOICE`). Se le pasa ese dato al agente como variable de contexto, igual que en Mexitory se pasan `mexitoryName` o `contactId`.

Un solo agente atiende los dos canales, con una sola base de conocimiento.

## Flujo del dato

```
Widget (chat web) o teléfono
  → Amazon Connect: Juventudes-Inbound-Flow
      $.Channel = CHAT | VOICE
  → bloque ConnectParticipantWithAgenticCX
      ContextVariables: { canal: $.Channel }
  → ACXD: demo-becas-agente / FlujoAIBecas
      prompt lee {canal:NLX.Context}
  → respuesta con formato de chat o de voz
```

## Cambios

| Dónde | Cambio |
|---|---|
| Connect, `Juventudes-Inbound-Flow` | Agregar `canal` a `ContextVariables` en el bloque de Agentic CX |
| ACXD, workspace | Crear la variable de contexto `canal` |
| ACXD, `FlujoAIBecas` | Agregar la sección `formato` al prompt del nodo de IA |
| ACXD, `demo-becas-agente` | Nuevo build y actualizar el deployment existente (se conserva el alias) |

No cambian la Lambda `demojuventudes-dev`, la API ni la página.

### 1. Connect: pasar el canal al agente

En el bloque **Agentic CX** de `Juventudes-Inbound-Flow`, en las variables de contexto:

```json
"ContextVariables": {
  "canal": "$.Channel"
}
```

Pendiente de confirmar: que `$.Channel` funcione directo en `ContextVariables`. Los flows de Mexitory solo usan `$.Attributes.*`. Si no funciona, agregar antes del bloque de Agentic CX un bloque **Establecer atributos de contacto** (`UpdateContactAttributes`):

```json
"Attributes": { "canal": "$.Channel" }
```

y en el bloque de Agentic CX usar:

```json
"ContextVariables": {
  "canal": "$.Attributes.canal"
}
```

Antes de publicar, respaldar el contenido actual del flow.

### 2. ACXD: crear la variable de contexto

| Campo | Valor |
|---|---|
| Nombre | `canal` |
| Tipo | string |
| Descripción | Canal del contacto en Amazon Connect: CHAT o VOICE. Solo define el formato de las respuestas. |
| Sensible | No |

### 3. ACXD: sección `formato` del prompt

Agregar al prompt del nodo de IA de `FlujoAIBecas`:

```text
formato: |
El canal de esta conversación es {canal:NLX.Context}.
Si es CHAT:
- Escribe los números con cifras: montos con signo y separador de miles ($4,500.00), fechas como 15 de noviembre de 2026 y teléfonos como 800 670 0822.
- Cuando enumeres documentos, requisitos o pasos, usa una lista con viñetas (- ) o numerada (1. ).
- Resalta en **negritas** el nombre del programa, el monto y la fecha de cierre.
- Usa párrafos cortos. No uses tablas ni títulos grandes.
Si es VOICE:
- No uses símbolos, viñetas, asteriscos ni listas.
- Di montos y fechas como se dicen en voz, un dato por frase.
- Máximo 5 líneas por respuesta.
Si el canal viene vacío, responde como en CHAT.
```

Antes de agregarla, revisar el prompt actual (unos 9,100 caracteres). Hay que eliminar o ajustar las reglas que choquen con esta sección, por ejemplo una que pida escribir los números con letra o prohíba las listas en todos los canales.

### 4. ACXD: build y deployment

Crear un build nuevo de `demo-becas-agente` y actualizar el deployment existente (`d0aa9117…`, entorno `production`) para que lo use. Así se conservan el alias `qfYZ…` y el contact flow sigue funcionando sin cambios.

Rollback: volver a poner el build `0f82a0f7-59d3-4de0-ac47-220e26fb38da` en el deployment.

## Requisitos que ya cumple el puente

- La Lambda `demojuventudes-dev` declara `SupportedMessagingContentTypes: ["text/plain", "text/markdown"]`.
- Responde `featurePermissions.MESSAGING_MARKDOWN: true` al widget.

Sin esto, el widget mostraría los `**` y `- ` como texto. Todavía no se ha confirmado en una prueba que el widget dibuje bien las listas y las negritas.

## Pruebas

| Canal | Pregunta | Resultado esperado |
|---|---|---|
| Chat | ¿Qué documentos necesito para Futuro en Marcha? | Lista con viñetas; montos y fechas con cifras |
| Chat | ¿Cuánto es la beca de Educación Superior? | **$4,500.00** en negritas, con cifras |
| Chat | ¿Cuál es el teléfono? | 800 670 0822 con cifras |
| Voz | ¿Qué documentos necesito? | Sin símbolos; frases cortas; máximo 5 líneas |
| Voz | ¿Cuánto es la beca? | Monto dicho de forma natural, sin "asterisco" |

## Riesgos

- **Variable vacía:** si `canal` no llega, el agente responde como chat, y en voz podría leer símbolos. Revisarlo en la primera llamada de prueba.
- **Reglas en conflicto:** si el prompt actual tiene reglas de voz generales, el modelo puede mezclar los dos formatos. Por eso hay que revisar el prompt completo antes del cambio.
- **Cambios en el flow de Connect:** `Juventudes-Inbound-Flow` es el flow que arma el equipo. Coordinar quién lo edita para no pisar cambios.

## Siguiente fase (opcional): cards

Con la misma variable `canal` se podrían mandar cards solo en chat, con el componente `CustomCard` de Touchpoint registrado en `modalityComponents` de `index.html`. Falta confirmar que el nodo de IA (`generative_journey`) pueda generar modalidades.
