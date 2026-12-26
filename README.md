# Joyería Pulido · vitrina de sortijas

Sitio de una página para Joyería Pulido (Lima). El scroll hace girar una vitrina con ocho sortijas en 3D y,
en «Hazla tuya», el visitante elige modelo, oro, piedra y talla, ve la foto de esa combinación y puede
girarla arrastrándola. Cada cotización sale por WhatsApp.

## Correrlo en tu computadora

```bash
npm install
npm run dev      # abre http://localhost:5173
npm run build    # deja el sitio listo en dist/
```

## Publicarlo en Vercel

Importa este repositorio en Vercel. Detecta Vite solo: comando `npm run build`, carpeta de salida `dist`.
No necesita variables de entorno.

## Qué hay en cada carpeta

- `src/App.jsx`: las secciones de la página y el formulario de «Hazla tuya».
- `src/Escena.jsx`: la vitrina 3D del fondo. `src/Giro.jsx`: la sortija que gira al arrastrar la foto.
- `src/joyas3d.js`: las sortijas, generadas por código. Es lo que se reemplaza cuando haya modelos 3D del taller.
- `src/data.js`: textos, catálogo, teléfono y dirección.
- `public/img/real`: una imagen por combinación (`modelo-oro-piedra-talla.webp`). Si falta alguna, se muestra el 3D.
- `public/img/catalogo`: imágenes de «Más joyas».

Las imágenes de `public/img/real` son de referencia, generadas por computadora a partir de los modelos 3D;
no son fotos de piezas fabricadas.
