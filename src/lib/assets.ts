import fs from 'node:fs';
import path from 'node:path';

/**
 * Avatar. Se comprueba al compilar si existen los ficheros:
 *  - memoji.png: estático (sobre mí, tarjeta de perfil, favicon).
 *  - me-anim.webp: animado escribiendo y tomando café (portada y cabecera del chat).
 *  - me-typing.webp: animado escribiendo (mientras la IA prepara la respuesta).
 * Si falta el estático, se muestran las iniciales.
 */
const img = (file: string) => (fs.existsSync(path.join(process.cwd(), 'public', 'img', file)) ? `/img/${file}` : null);

export const memojiSrc = img('memoji.png');
export const memojiAnimSrc = img('me-anim.webp') ?? memojiSrc;
export const memojiTypingSrc = img('me-typing.webp') ?? memojiSrc;
export const INITIALS = 'M';
