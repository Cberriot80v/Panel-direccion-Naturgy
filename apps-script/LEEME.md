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

## Panel y dashboard para el equipo (opcional)

En el bot, opción **W** y luego **E**. Se cambia el código y se crea una tercera implementación con acceso **Cualquier usuario de tu empresa**. La dirección sola abre el panel completo, **con importes**, a cualquier cuenta del mismo dominio de empresa que el dueño, solo para ver. Con `?v=` abre el corte por hora de una campaña (`equipo.html`), sin importes. Al grupo llega un solo enlace, el del panel completo, con cada corte y con el aviso del ranking. Para dejar de compartirlo, archiva esa implementación.

## El RIC, sin descargas

El dueño escribe el RIC del día en la consuntiva del panel web. Se guarda en las propiedades del script y el bot lo recoge por el buzón en su siguiente vuelta, lo pasa a `RIC_DIARIO.xlsx` y lo borra de ahí. El servidor solo lo acepta del dueño y de los correos que él ponga en `quien_escribe_ric.txt`, en su PC (nunca en este repositorio); el resto de la empresa lo ve, pero no lo escribe.

Necesita el código nuevo en las **dos** implementaciones, la del equipo y el buzón, porque cada una se queda con la versión con la que se publicó. La opción **W > E > R** guía los dos pasos y lo comprueba (**W > B** repite solo el del buzón). Mientras el buzón siga con el código anterior, el panel baja un archivo como antes.

## Cambios

- **Diseño:** cambia `panel.html` en `main`. No hay que volver a implementar.
- **`Codigo.gs`:** cambia muy poco. Si cambia, usa la opción W, luego E y R: pone el código nuevo y conserva la clave.
- **Dejar entrar a alguien:** las cuentas de tu empresa ya entran con el enlace de equipo. `AUTORIZADOS` (Propiedades del script, correos separados por comas) admite otras cuentas, sin importes, solo si Google le dice al script quién entra.
- **Quitar los importes de la web:** Bot de Descargas, opción W, y luego I.
- **Si se filtra la clave:** opción W y luego C, y borra el proyecto anterior en script.google.com.
- **Si el repositorio pasa a privado:** crea en GitHub un token de solo lectura para este repositorio y guárdalo en las Propiedades del script como `GITHUB_TOKEN`.

## Si algo falla

| Qué ves | Qué pasa |
|---|---|
| "Esta cuenta de Google no tiene acceso" | El navegador tiene varias cuentas abiertas. Entra con la de la empresa, o usa una ventana de incógnito. |
| El bot dice "Google pide iniciar sesión" | El buzón no está en "Cualquier usuario". Si tu cuenta de empresa no ofrece esa opción, instálalo con otra cuenta. |
| "GitHub respondió 404" | `panel.html` todavía no está en la rama `main`. |
| La página se queda en blanco en la oficina | La red bloquea `googleusercontent.com`, donde Google muestra estas páginas. Hay que pedir a TI que lo permita. |
