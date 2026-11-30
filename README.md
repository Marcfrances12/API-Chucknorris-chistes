# Chistes de Chuck Norris

Web en **React** que muestra chistes de Chuck Norris **traducidos al catalán** en un carrusel.
Cada chiste se convierte en un **meme** relacionado con su tema.

## Funcionalidades

- Carrusel con flechas, puntos, teclado (← →) y deslizamiento en el móvil.
- Traducción automática del inglés al catalán, con botón para ver el **original en inglés**.
- Filtro por **categoría**.
- Botón **Més acudits** para cargar 5 chistes más sin repetir.

## APIs

| API | Para qué |
| --- | --- |
| [chucknorris.io](https://api.chucknorris.io/) | Chistes y categorías |
| [MyMemory](https://mymemory.translated.net/) | Traducción inglés → catalán |
| [memegen.link](https://memegen.link/) | Generar el meme con el texto del chiste |

La plantilla del meme se elige según la categoría o las palabras clave del chiste
(por ejemplo, un chiste de programación usa una plantilla «informática»).

## Cómo ejecutarlo

```bash
npm install
cp .env.example .env   # opcional: pon tu email
npm run dev
```

Abre http://localhost:5173

### Variable de entorno

```
VITE_MYMEMORY_EMAIL=tu@email.com
```

Con un email, MyMemory permite unos **50.000 caracteres/día** en lugar de 5.000.
Sin email la web también funciona, pero con menos margen.
Para ahorrar cuota, solo se traduce el chiste visible y el siguiente, y las traducciones se guardan en `localStorage`.

## Estructura

```
src/
├── components/   # CategoryFilter, Carousel, JokeCard
├── hooks/        # useJokes: carga y traduce los chistes
├── services/     # Llamadas a las APIs (chistes, traducción, memes)
├── App.jsx
└── index.css
```

## Nota

En desarrollo, las llamadas a chucknorris.io y memegen pasan por un proxy de Vite
(`vite.config.js`), porque algunas redes bloquean la conexión directa desde el navegador.
