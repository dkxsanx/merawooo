CARTAS PERSONALIZADAS — versión oscura, 10 plantillas
======================================================

CÓMO ABRIRLO
 1. VS Code + extensión "Live Server".  2. Abre la carpeta cartas-web.
 3. Clic derecho en index.html > "Open with Live Server".
 (No funciona haciendo doble clic en el archivo: usa servidor local.)
 Necesita internet para las fuentes de Google (si no, usa fuentes de respaldo).

ESTRUCTURA
 index.html            pantallas: nombre > clave > carta
 css/styles.css        portada (pantallas 1 y 2) y elementos comunes
 css/cartas.css        base de la carta, apariciones de texto y fotos, efectos
 css/plantillas.css    diseño y animación de apertura de las 10 plantillas
 js/usuarios.js        TODOS los datos (único archivo que editas)
 js/animaciones.js     partículas, revelado al scroll, paralaje, efectos
 js/plantillas.js      las 10 plantillas (y dónde crear nuevas)
 js/main.js            flujo, verificación, lightbox, parser del mensaje
 imagenes/<usuario>/   fotos de cada persona (ahora son SVG de ejemplo)

USUARIOS DE EJEMPLO (nombre > clave > plantilla)
 Paula > Valentina > sobre        Daniel > 14/02/2020 > album
 Camila > Cartagena > recuerdos   Andrés > Secreto > expediente
 Sofía > Medianoche > cine        Mateo > Hackeo > terminal
 Valeria > Orion > constelacion   Santiago > Juramento > catedral
 Laura > Bohemian > vinilo        Nicolás > Apagon > vela
 (El nombre ignora mayúsculas, tildes y espacios extra.)

AÑADIR UNA PERSONA
 1. En js/usuarios.js copia un bloque completo y cambia la clave.
 2. Crea la carpeta imagenes/<clave>/ y pon sus fotos (jpg/png/webp).
 3. Rellena nombre, password, pista, titulo, mensaje, imagenes y diseno.
 El encabezado de usuarios.js documenta cada campo.

FOTOS QUE APARECEN AL BAJAR
 Por defecto se reparten solas entre los párrafos y se revelan con el scroll.
 Para elegir el sitio, escribe en el mensaje, en su propia línea:
   [foto]   [foto 3]   [foto 1,2]   [foto 2-4]
 Las que no coloques van a una galería final. diseno.fotos:"final" = todas al final.

CATÁLOGOS (en diseno)
 aparicionTexto: subir caida izquierda zoom desenfoque cortina
 aparicionFotos: subir cortina zoom lado giro enfoque revelado glitch
 decoracion (partículas): ceniza brasas lluvia niebla luciernagas nieve humo
   meteoros polvo estrellas luces corazones burbujas petalos destellos
 efectos: grano vineta linterna luz rayas
 Colores: usa hex (#rrggbb) en coloresParticulas.

FORMATO DEL MENSAJE
 # título   ## subtítulo   **destacado**   ==resaltado==   *cursiva*
 ||secreto|| (se revela al pasar el cursor o tocar)   > frase   ---   ~ firma

CREAR UNA PLANTILLA NUEVA
 En js/plantillas.js usa Plantillas.registrar("nombre", (d,u)=>{...}, defaults)
 devolviendo {puerta, contenido} y llamando u.abrir() al terminar la animación
 de entrada; añade su CSS en css/plantillas.css. Luego diseno.plantilla:"nombre".

SEGURIDAD (importante)
 Todo corre en el navegador: quien abra las herramientas de desarrollador puede
 leer usuarios.js, contraseñas y mensajes. Sirve para sorprender, no para
 proteger secretos. Para seguridad real, mueve los datos a un servidor:
 AuthService (js/main.js) es el único punto que habría que cambiar por
 llamadas a una API.
