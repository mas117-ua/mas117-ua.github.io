# Portfolio de Mihai

Web personal con mis proyectos, cada uno con su demo interactiva, y un chat para preguntarle a una IA sobre mi experiencia.

**Web:** https://mas117-ua.github.io

## Cómo está hecha

- [Astro](https://astro.build) con TypeScript, salida estática y bilingüe (español en `/`, inglés en `/en/`).
- Los datos (experiencia, proyectos, stack) viven en `src/data/` y alimentan tanto la web como el contexto del chat.
- Demos en `src/demos/` y `src/components/demos/`:
  - **Reales:** A\* (port del algoritmo original, verificado contra el Python) y el juego de Game Boy (la ROM real en un emulador).
  - **Con datos reales:** rayos X, PIB y CIFAR-10.
  - **Simuladas:** el resto, que necesitan servidores, robots o claves de API.
- Chat: las preguntas habituales se responden en el navegador. Las preguntas libres van a un Cloudflare Worker (`worker/`) que llama a Gemma 4 o Gemini con el CV como contexto. Si la respuesta no está en el contexto, invita a escribirme en lugar de inventar.
- Se despliega con GitHub Actions en GitHub Pages en cada push a `main`.

## En local

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # comprueba tipos y compila en dist/
```
