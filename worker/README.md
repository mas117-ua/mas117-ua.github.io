# Chat del portfolio · Cloudflare Worker + Gemma 4 (API de Gemini)

Responde las preguntas libres del chat de la web. Los botones y las preguntas conocidas se responden en local, sin pasar por aquí.

## Puesta en marcha (una sola vez)

1. Crea una clave de Gemini en Google AI Studio (capa gratuita).
2. Crea una cuenta gratuita en Cloudflare.
3. Desde esta carpeta (`worker/`):

   ```sh
   npx wrangler login                     # abre el navegador para autorizar
   npx wrangler secret put GEMINI_API_KEY # pega la clave cuando la pida (no se guarda en el repo)
   npx wrangler deploy                    # devuelve la URL del worker
   ```

4. Pon esa URL en `PUBLIC_CHAT_ENDPOINT` (fichero `.env` en local y variable del workflow de GitHub Pages) y vuelve a compilar la web.

## Configuración (`wrangler.toml`)

- `GEMINI_MODEL`: modelo. Ahora `gemma-4-26b-a4b-it` (rápido); la alternativa es `gemma-4-31b-it`. Se cambia aquí y se hace `npx wrangler deploy`.
- `FALLBACK_MODEL`: respaldo (`gemini-3.5-flash-lite`). Se usa si Gemma está saturado (503), sin cuota (429), falla o tarda más de 10 s. Tiene su propia cuota gratuita.
- `ALLOWED_ORIGINS`: webs que pueden usar el chat. Añade el dominio propio cuando lo tengas.
- `[[ratelimits]]`: 8 preguntas por minuto por IP.

Si se acaba la cuota gratuita de Gemini (error 429), la web responde con la mejor respuesta local, así que el chat no se rompe.

El contexto que recibe el modelo se genera a partir de `src/data/` (los mismos datos que pinta la web). Si cambias el CV ahí, vuelve a hacer `npx wrangler deploy`.
