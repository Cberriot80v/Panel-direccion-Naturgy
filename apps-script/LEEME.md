# Panel Naturgy en Apps Script

El panel se abre en una página de Google (`script.google.com`), sin enlaces de GitHub ni de otras webs.

| Qué | De dónde sale | Cómo se actualiza |
|---|---|---|
| Diseño (`panel.html`) | Este repositorio, rama `main` | Solo, unos 10 minutos después de cada cambio en GitHub |
| Datos | El Bot de Descargas, desde tu PC | Solos, al terminar cada descarga o corte |

**Este repositorio es público: aquí solo va código.** Los datos y los importes van directos de tu PC a tu Google, dentro del script.

## Activarlo (una sola vez, unos 3 minutos)

En el PC, abre el Bot de Descargas y elige la opción **W**. El bot crea la clave, copia el código, abre Google y recoge las direcciones. Tú solo haces lo que Google exige al dueño de la cuenta:

1. Pegar el código en el editor que se abre: Ctrl+A, Ctrl+V, Ctrl+S.
2. **Implementar > Nueva implementación > rueda dentada > Aplicación web**, con acceso **Cualquier usuario**. Autoriza y pulsa **Copiar**. Es el **buzón**, por donde el bot entrega los datos.
3. Lo mismo otra vez, con acceso **Solo yo**, y **Copiar**. Es el **panel**, lo que abres tú.

El bot comprueba las dos direcciones, envía los datos y abre el panel. Desde ahí todo es automático.

El buzón es "Cualquier usuario" porque el bot no puede iniciar sesión en Google. Sin la clave no acepta nada, y nunca enseña datos: si alguien abre esa dirección solo ve "Esta cuenta de Google no tiene acceso".

## Dashboard del corte para los team leaders (opcional)

En el bot, opción **W** y luego **E**. Se cambia el código y se crea una tercera implementación con acceso **Cualquier usuario de tu empresa**. Cada campaña tiene su enlace y solo enseña su corte por hora (`equipo.html`), sin importes. El enlace llega al grupo con cada corte. Para dejar de compartirlo, archiva esa implementación.

## Cambios

- **Diseño:** cambia `panel.html` en `main`. No hay que volver a implementar.
- **`Codigo.gs`:** cambia muy poco. Si cambia, usa la opción W y luego C, que lo instala de nuevo.
- **Dejar entrar a alguien:** Configuración del proyecto > Propiedades del script > `AUTORIZADOS` = sus correos, separados por comas, y cambia el acceso del panel al de tu organización. Solo funciona con cuentas de tu mismo dominio de empresa. Los importes solo los ve el dueño.
- **Quitar los importes de la web:** Bot de Descargas, opción W, y luego I.
- **Si se filtra la clave:** opción W y luego C, y borra el proyecto anterior en script.google.com.
- **Si el repositorio pasa a privado:** crea en GitHub un token de solo lectura para este repositorio y guárdalo en las Propiedades del script como `GITHUB_TOKEN`.

## Si algo falla

| Qué ves | Qué pasa |
|---|---|
| "Esta cuenta de Google no tiene acceso" | El navegador tiene varias cuentas abiertas. Entra con la que instaló el script, o usa una ventana de incógnito. |
| El bot dice "Google pide iniciar sesión" | El buzón no está en "Cualquier usuario". Si tu cuenta de empresa no ofrece esa opción, instálalo con otra cuenta. |
| "GitHub respondió 404" | `panel.html` todavía no está en la rama `main`. |
| La página se queda en blanco en la oficina | La red bloquea `googleusercontent.com`, donde Google muestra estas páginas. Hay que pedir a TI que lo permita. |
