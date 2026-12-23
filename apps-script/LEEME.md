# Panel Naturgy en Apps Script

El panel se abre en una página de Google (`script.google.com`), sin enlaces de GitHub ni de otras webs.

| Qué | De dónde sale | Cómo se actualiza |
|---|---|---|
| Diseño (`panel.html`) | Este repositorio, rama `main` | Solo, unos 10 minutos después de cada cambio en GitHub |
| Datos | El Bot de Descargas, desde tu PC | Solos, al terminar cada descarga o corte |

**Este repositorio es público: aquí solo va código.** Los datos y los importes van directos de tu PC a una hoja privada de tu Google.

## Activarlo (una sola vez, unos 10 minutos)

Usa siempre la misma cuenta de Google.

1. Abre <https://sheets.new> y ponle de nombre `Panel Naturgy - Datos`. No la compartas con nadie.
2. En esa hoja: **Extensiones > Apps Script**.
3. Borra lo que haya, pega todo el contenido de [`Codigo.gs`](Codigo.gs) y guarda (Ctrl+S).
4. Arriba, elige la función **configurar** y pulsa **Ejecutar**. Acepta los permisos. Si Google avisa de que la app no está verificada: **Configuración avanzada > Ir a…** (es tu propio script).
5. En el registro de abajo sale la **CLAVE DEL BOT**. Cópiala. No la mandes por chat ni la subas a GitHub.
6. **Implementar > Nueva implementación > engranaje > Aplicación web**. Esta es el **buzón**, por donde el bot entrega los datos:
   - Descripción: `BUZON`
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario** (no "Cualquier usuario con cuenta de Google")
   - Implementar y copia la dirección que termina en `/exec`.
7. Otra vez **Implementar > Nueva implementación > Aplicación web**. Este es el **panel**, lo que abres tú:
   - Descripción: `PANEL`
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Solo yo**
   - Implementar y guarda esta dirección en tus favoritos.
8. En el PC, abre el Bot de Descargas, opción **W**, y pega la dirección del **buzón** y la clave. Envía los datos en ese momento y, desde ahí, siempre solo.

El buzón es "Cualquier usuario" porque el bot no puede iniciar sesión en Google. Sin la clave no acepta nada, y nunca enseña datos: si alguien abre esa dirección solo ve "Esta cuenta de Google no tiene acceso".

## Cambios

- **Diseño:** cambia `panel.html` en `main`. No hay que volver a implementar.
- **`Codigo.gs`:** cambia muy poco. Si cambia, pégalo de nuevo y, en **Implementar > Gestionar implementaciones**, edita BUZON y PANEL con **Versión: Nueva versión**. Las direcciones no cambian.
- **Dejar entrar a alguien:** Configuración del proyecto > Propiedades del script > `AUTORIZADOS` = sus correos, separados por comas, y cambia el acceso de PANEL al de tu organización. Solo funciona con cuentas de tu mismo dominio de empresa. Los importes solo los ve el dueño.
- **Quitar los importes de la web:** Bot de Descargas, opción W, y luego I.
- **Si se filtra la clave:** ejecuta `cambiarClave` y pon la nueva con la opción W.
- **Si el repositorio pasa a privado:** crea en GitHub un token de solo lectura para este repositorio y guárdalo en las Propiedades del script como `GITHUB_TOKEN`.

## Si algo falla

| Qué ves | Qué pasa |
|---|---|
| "Esta cuenta de Google no tiene acceso" | El navegador tiene varias cuentas abiertas. Entra con la que instaló el script, o usa una ventana de incógnito. |
| El bot dice "Google pide iniciar sesión" | El buzón no está en "Cualquier usuario". Si tu cuenta de empresa no ofrece esa opción, instálalo con otra cuenta. |
| "GitHub respondió 404" | `panel.html` todavía no está en la rama `main`. |
| La página se queda en blanco en la oficina | La red bloquea `googleusercontent.com`, donde Google muestra estas páginas. Hay que pedir a TI que lo permita. |
