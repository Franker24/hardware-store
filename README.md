<p align="center">
  <img src="public/assets/aistudio/image_20538ad2.png" alt="Ferretería PUNTO FIRME" width="420" />
</p>

<h1 align="center">Ferretería PUNTO FIRME</h1>

<p align="center">
  <strong>Catálogo digital, cotizador múltiple por WhatsApp y panel de gestión para ferreterías industriales y casas de herramientas.</strong>
</p>

---

## Resumen del proyecto

**PUNTO FIRME** es una plataforma web comercial diseñada para ferreterías que buscan exhibir su catálogo de productos, destacar ofertas por tiempo limitado, orientar a sus clientes por rubro y recibir pedidos de presupuesto ordenados directamente por WhatsApp.

Además de la tienda online orientada al cliente final, incluye un **panel administrativo en vivo** que permite editar productos, categorías, marcas, promociones, consultas recibidas y datos del local desde el navegador.

---

## Galería visual

<table>
  <tr>
    <td align="center" width="33%">
      <img src="public/assets/aistudio/fa158aaf-3469-41c3-a5b5-e793839a22f4_9123856e.webp" alt="Herramientas eléctricas y rotomartillos" width="100%" />
      <br />
      <sub><strong>Hero comercial · Herramientas eléctricas</strong></sub>
    </td>
    <td align="center" width="33%">
      <img src="public/assets/aistudio/c9cdb111-f81f-45ed-b7a8-9e0cc6b9a412_f7105396.webp" alt="Salón comercial y stock de ferretería" width="100%" />
      <br />
      <sub><strong>Salón comercial · Stock por rubro</strong></sub>
    </td>
    <td align="center" width="33%">
      <img src="public/assets/aistudio/pexels-trudinphotography-20744242_5c884e24.jpg" alt="Tablero de herramientas manuales de taller" width="100%" />
      <br />
      <sub><strong>Taller · Herramientas manuales</strong></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="src/assets/images/studio_power_drill_1795808684977.jpg" alt="Taladro percutor inalámbrico" width="100%" />
      <br />
      <sub><strong>Catálogo · Perforación y torque</strong></sub>
    </td>
    <td align="center" width="33%">
      <img src="src/assets/images/studio_angle_grinder_1795808685494.jpg" alt="Amoladora angular industrial" width="100%" />
      <br />
      <sub><strong>Catálogo · Corte y desbaste</strong></sub>
    </td>
    <td align="center" width="33%">
      <img src="src/assets/images/studio_hand_tools_1795808685360.jpg" alt="Set de herramientas manuales de precisión" width="100%" />
      <br />
      <sub><strong>Catálogo · Llaves y ajuste</strong></sub>
    </td>
  </tr>
</table>

---

## Qué incluye la aplicación

### Tienda online (`/demo`)
- **Inicio comercial de alto impacto:** slider a pantalla completa con máscara de revelado sobre el titular, zoom progresivo con scroll y llamados directos al catálogo y presupuestos.
- **Cinta informativa interactiva:** barra continua con métodos de envío (Andreani / envíos express), medios de pago y consultas por WhatsApp, con pausa al pasar el cursor y arrastre libre con el mouse.
- **Ofertas y campaña destacada:** sección promocional con cálculo automático de descuentos, cuotas sin interés y bloque fijo de producto protagonista con complementos.
- **Rubros con inicio propio:** grilla Bento de categorías principales y páginas por rubro (`/demo/categoria/:slug`) con portada dedicada, filtros rápidos por aplicación y productos destacados.
- **Tira de marcas y guía de presupuesto:** galería horizontal de marcas navegable por arrastre y recorrido paso a paso sincronizado con el scroll (`Cómo pedir presupuesto`).
- **Catálogo completo y buscador:** filtros por categoría, marca, disponibilidad y promociones, con barra lateral fija y ficha detallada por producto (`/demo/producto/:slug`).
- **Constructor de presupuesto por WhatsApp:** lista editable de artículos y cantidades que genera automáticamente un mensaje estructurado listo para enviar (`/demo/presupuesto`).
- **Dónde estamos:** mapa interactivo con Google Maps, horarios de atención, dirección e indicaciones (`/demo/ubicacion`).

### Panel administrativo (`/demo/admin`)
- Tablero resumen con acceso rápido a la gestión del comercio.
- CRUD completo de **productos**, **categorías**, **marcas** y **promociones**.
- Bandeja de **consultas y presupuestos** recibidos.
- **Configuración del local**: nombre comercial, WhatsApp, dirección, horarios, medios de pago y modalidades de envío/retiro.

---

## Stack tecnológico

- **Frontend:** React 19, TypeScript y Vite
- **Estilos:** Tailwind CSS v4 (paleta blanco `#FFFFFF`, negro `#111111` y amarillo `#FFC900`)
- **Navegación y estado:** React Router DOM, Zustand, React Hook Form + Zod
- **Animaciones e interacción:** GSAP + ScrollTrigger, Framer Motion, Lenis Smooth Scroll, Anime.js
- **Iconografía y mapas:** React Icons y `@vis.gl/react-google-maps`

---

## Instalación y desarrollo local

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno (opcional para el mapa interactivo):**
   Creá un archivo `.env` a partir de `.env.example`:
   ```env
   VITE_GOOGLE_MAPS_API_KEY="TU_GOOGLE_MAPS_API_KEY"
   ```

3. **Ejecutar en modo desarrollo:**
   ```bash
   npm run dev
   ```
   La aplicación quedará disponible en `http://localhost:3000`.

4. **Verificar tipado y generar build de producción:**
   ```bash
   npm run lint
   npm run build
   ```

---

## Despliegue en Vercel

El proyecto ya incluye `vercel.json` con la configuración para **Vite** y las reglas de redirección (`rewrites`) necesarias para que todas las rutas de **React Router** funcionen correctamente al recargar la página.

### Opción 1: Desde el panel web de Vercel
1. Subí este repositorio a GitHub, GitLab o Bitbucket.
2. En [vercel.com](https://vercel.com), hacé clic en **Add New → Project** e importá el repositorio.
3. Verificá que la configuración detectada sea:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. En **Environment Variables**, agregá (opcional):
   - `VITE_GOOGLE_MAPS_API_KEY` con tu clave pública de Google Maps JavaScript API.
5. Hacé clic en **Deploy**.

### Opción 2: Con Vercel CLI
```bash
npm i -g vercel
vercel --prod
```
