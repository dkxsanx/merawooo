/* ==========================================================
   usuarios.js — ÚNICO archivo que necesitas editar para
   agregar, modificar o eliminar personas.

   Para añadir a alguien: copia un bloque completo, cambia la
   clave (minúsculas, sin tildes) y rellena sus datos.
   No hay que tocar nada más del proyecto.

   ──────────────── CAMPOS DE CADA PERSONA ────────────────
   nombre        Nombre que se muestra ("Hola, Paula").
   password      Contraseña. No distingue mayúsculas, tildes, espacios
                 ni signos ("14/02/2020" = "14022020").
                 Para exigirla exacta: passwordExacta: true
   pista         Texto que verá la persona para adivinar la clave.
   titulo        Título grande de la carta.   subtitulo  (opcional)
   mensaje       Texto libre entre comillas invertidas ` `.
   tituloGaleria (opcional) título de la galería final.
   imagenes      Lista de rutas  "imagenes/ana/f1.jpg"
                 o de objetos    { src: "imagenes/ana/f1.jpg", pie: "Texto" }
   musica        (opcional) "audio/ana.mp3" o null.
   diseno        Apariencia (abajo).

   ───────────────── FORMATO DEL MENSAJE ───────────────────
   # Título grande           ## Subtítulo / pista numerada
   **destacado**             ==resaltado==         *cursiva*
   ||texto secreto||         (se oculta; se ve al pasar el cursor o tocar)
   > frase especial          ---  separador        ~ firma
   Línea en blanco = nuevo párrafo. Los emojis funcionan 💌

   ───────── FOTOS DENTRO DEL MENSAJE (nuevo) ──────────────
   · Sin marcas: las fotos se reparten solas entre los párrafos,
     y van apareciendo mientras la persona baja leyendo.
   · Con marcas, tú decides dónde (cada una en su propia línea):
         [foto]        → la siguiente foto sin usar
         [foto 3]      → la foto número 3 de la lista
         [foto 1,2]    → dos fotos juntas      [foto 2-4] → rango
     Las fotos que no coloques salen en una galería al final.
   · diseno.fotos: "final"  → todas al final (como antes).

   ─────────────────────── DISEÑO ──────────────────────────
   plantilla     Composición y animación de apertura:
                 "sobre"        sobre con sello de cera
                 "album"        libro de cuero con correa
                 "recuerdos"    esfera de luz + polaroids
                 "expediente"   carpeta confidencial con sello
                 "cine"         cuenta regresiva y pantalla ancha
                 "constelacion" estrellas que se unen
                 "catedral"     puertas de hierro + marcos en arco
                 "vinilo"       tocadiscos, pistas y fundas
                 "terminal"     arranque de consola y ventanas
                 "vela"         enciende la vela y lee a su luz
   fondo         color o gradiente CSS (oscuro).
   principal     acento oscuro (vinotinto, morado apagado…).
   secundario    acento claro apagado (brillos, partículas).
   realce        (opcional) color de títulos y destacados.
   texto         color del texto.   papel  color de la hoja/panel.
   decoracion    uno o varios: "ceniza" "brasas" "lluvia" "niebla"
                 "luciernagas" "nieve" "humo" "meteoros" "polvo"
                 "estrellas" "luces"  (y las clásicas: "corazones"
                 "burbujas" "petalos" "destellos")
   coloresParticulas  ["#hex", …]  (solo colores hexadecimales)
   efectos       ["grano","vineta","linterna","luz","rayas"]
   aparicionTexto  "subir" "caida" "izquierda" "zoom" "desenfoque" "cortina"
   aparicionFotos  "subir" "cortina" "zoom" "lado" "giro" "enfoque"
                   "revelado" "glitch"
   animacion     "ninguna" | "minima" | "suave" | "normal" | "intensa"
   fuenteTitulo / fuenteTexto   p. ej. "'Cinzel', serif"
   sello         (solo "sobre") símbolo del sello: "✦", "R", "☽"…
   intro         texto bajo la animación de apertura.
   fotos         "intercaladas" (por defecto) | "final"
   Si omites decoracion/efectos/aparicion*, la plantilla usa los suyos.
   ========================================================== */

const usuarios = {

  
    "paula": {
        nombre: "Paula",
        password: "Marte",
        pista: "Como se llama el restaurante al que te lleve a desayunar de pumple? ",
        titulo: "Hola Pauuu",
        subtitulo: "",
        mensaje: `
            

            Mira q a través de este año conocí personas, pero ante todo aprendí que no importa la cantidad de tiempo o planes que se hagan

            ## Sino la calidad del tiempo que pasa con las personas

            Eso mismo me pasó contigo jajaja, tal vez hace mucho no hablamos y depronto se te haga raro que esto te esté llegando hoy pero aún así quiero que sepas que valoro mucho lo que tenemos y lo mucho que te quiero Pau. Ante todo lo que haya podido pasar no sabes cuanto valoro tu compañia y no tienes ni idea en que imagen tan buena te tengo.

            Recuerdo que cuando te hablé por primera vez nunca imaginé que tu y yo pudieramos llegar a hacer las cosas que ya hicimos, el solo hecho de pensar que eres la unica persona de la universidad con la que he salido ya me dice mucho y por eso no te imaginas el valor que te hallo a ti como persona en mi vida.

            > Fuiste de las pocas personas que merecen esta carta que es como un pedazo de mí y por eso te agradezco por haber sido parte de este año. 

            Soy algo malo pa escribir cartas, pero aun asi quiero hacer el intento contigo ya que de verdad siento que lo mereces y quiero tener este presente contigo ya para cerrar este añito jajaja

            > Sigue siendo asi de chimba, chistosa, amigable, bella y parchada

            ## Te quiero demasiado Pau y espero nos volvamos a ver pronto.

            ---

            ~ Con cariño, Daniel.
        `,
        tituloGaleria: "Momentos",
        imagenes: [
            { src: "imagenes/paula/foto1.jpeg", pie: "" },
            { src: "imagenes/paula/foto2.jpeg", pie: "" },
            { src: "imagenes/paula/foto3.jpeg", pie: "" }
        ],
        musica: "audio/paula.mp3",
        diseno: {
            plantilla: "sobre", sello: "P",
            fondo: "radial-gradient(ellipse at 50% 0%, #2b1119 0%, #140a0f 55%, #0b0608 100%)",
            principal: "#7a2e45", secundario: "#c9a0ad", realce: "#d9b4be",
            texto: "#d9d0d3", papel: "rgba(30, 16, 22, .84)",
            decoracion: ["brasas", "ceniza"], coloresParticulas: ["#a56376", "#c9a0ad", "#8f8a99"],
            efectos: ["grano", "vineta"],
            aparicionTexto: "desenfoque", aparicionFotos: "revelado",
            animacion: "suave", intro: "Rompe el sello para abrirlo"
        }
    },


    "Juanes": {
        nombre: "Juanes",
        password: "Zancudo",
        pista: "Que apodo le tengo yo piro'? ",
        titulo: "Misiones Secundarias?",
        subtitulo: "Todo lo que se ha vivido no cabe en estas páginas",
        mensaje: `
            # Buena perrito 

           Soy re peye escribiendo cartas o mensajes pero aún así quiero que sepa que agradezco mucho todo momento vivido con usted;

            ## Recordar es vivir dicen por ahí JAJAJAJA

            Cada salida, cada trago, cada chiste o cada anécdota contada.
            Usted aunque sea una migajeadera ni la hpta pa salir a veces pues siempre es una nota JAJAJAJA

            > Pura mision secundaria es lo que hay.

             Y pues ante todo siempre me ha gustado mucho la sinceridad que le he manejado y la confianza que siempre nos hemos dado JAJAJA.

            Gracias por toda experiencia y espero solo dos cosas: tener q rogarle menos el otro año y que sigamos teniendo ese parche que manejamos con mero relajo 

            ~ Lo quiero mucho Zancudo.
        `,
        imagenes: [
            { src: "imagenes/juanes/foto1.jpeg", pie: "" },
            { src: "imagenes/juanes/foto2.jpeg", pie: "" },
            { src: "imagenes/juanes/foto3.jpeg", pie: "" },
            { src: "imagenes/juanes/foto4.jpeg", pie: "" }
        ],
        musica: "audio/juanes.mp3",
        diseno: {
            plantilla: "album",
            fondo: "linear-gradient(180deg, #121214, #1b1b1f 60%, #0e0e10)",
            principal: "#5d5d66", secundario: "#a9a7b2", realce: "#cfccd6",
            texto: "#d6d3dc", papel: "rgba(26, 26, 30, .88)",
            decoracion: ["niebla", "polvo"], coloresParticulas: ["#8f8a99", "#bdb4c2", "#6f6a80"],
            efectos: ["grano", "vineta"],
            aparicionTexto: "subir", aparicionFotos: "enfoque",
            animacion: "normal", intro: "Desabrocha la correa"
        }
    },

   

    


    "mariana": {
        nombre: "mariana",
        password: "Medianoche",
        pista: "La hora en la que empezaban nuestras mejores historias.",
        titulo: "Una película sobre nosotras",
        subtitulo: "Protagonistas: tú y yo",
        mensaje: `
            # Escena uno

            Si alguien filmara nuestras historias, nadie creería que son reales.

            ## Reparto

            Tú, en el papel de la persona que **siempre dice sí** a los planes más raros.
            Yo, intentando seguirte el ritmo.

            > Las mejores escenas fueron las que no estaban en el guion.

            Este texto es solo un ejemplo para ver cómo se lee en pantalla ancha.

            ## Créditos finales

            Gracias por hacer que cada día tenga algo de película.

            ~ Dirigida con cariño
        `,
        imagenes: [
            { src: "imagenes/sofia/foto1.svg", pie: "" },
            { src: "imagenes/sofia/foto2.svg", pie: "" },
            { src: "imagenes/sofia/foto3.svg", pie: "" }
        ],
        musica: null,
        diseno: {
            plantilla: "cine",
            fondo: "#050506",
            principal: "#6f2a3c", secundario: "#b9b3bd", realce: "#e0dbe2",
            texto: "#cfcad3", papel: "rgba(10, 10, 12, .9)",
            decoracion: ["nieve", "polvo"], coloresParticulas: ["#8f8a99", "#bdb4c2"],
            efectos: ["grano", "vineta"],
            aparicionTexto: "desenfoque", aparicionFotos: "zoom",
            animacion: "suave", intro: "Pulsa para iniciar"
        }
    },

    /* ── 6) MATEO — terminal ── clave: Hackeo */
    

    /* ── 7) VALERIA — constelación ── clave: Orión */
    "Luna": {
        nombre: "Luna",
        password: "transicion",
        pista: "Que curso del colegio nosotros pensabamos que habiamos cursado juntos de chiquitos?",
        titulo: "Bajo el mismo cielo",
        subtitulo: "Pero solo una estrella brilla como tu energia",
        mensaje: `
            # Lunitaaaa

            Quería tener un último detalle contigo este año y será esta cartica ya que representas un pedazo muy bonito de mi entorno

            siempre salir contigo es como un alivio y charlar contigo o nada mas escucharte la mayoria de veces transmite mucha paz y tranquilidad

            ## Constelación de recuerdos

           tu energía es lo máximo y por más que no seamos los más unidos o no estemos tan presentes el uno para el otro considero que eres una amiga muy especial para mí

            > Como tu sabras no sere el mas expresivo de todos, aun asi siempre dire que tu contrarestas eso de mi y eso se me hace lo mejor de ti, ese carisma que te cargas nunca lo dejes ir.

            Gracias por tu alegría, risas, anécdotas y gracias por ser como eres.

            Sé que esto no es la gran cosa pero aun asi que sepas que si ves y lees esto es porque eres una de las poquitas personas a las que me nace escribirles un mensaje como un ultimo detallito mio este año

            Espero seguir compartiendo momentos asi de lindos contigo y espero que sigas avanzando como persona y la gran mujer que eres


            >  Gracias por ser una de mis estrellas favoritas, Tqm lunita y gracias por toooo’.

            
        `,
        imagenes: [
            { src: "imagenes/luna/foto1.jpeg", pie: "" },
            { src: "imagenes/luna/foto2.jpeg", pie: "" },
            { src: "imagenes/luna/foto3.jpeg", pie: "" },
            { src: "imagenes/luna/foto4.jpeg", pie: "" }
        ],
        musica: "audio/luna2.mp3",
        diseno: {
            plantilla: "constelacion",
            fondo: "radial-gradient(ellipse at 50% 120%, #1e1730 0%, #0b0913 55%, #050409 100%)",
            principal: "#5b4a82", secundario: "#a99bc8", realce: "#cfc6e6",
            texto: "#d3cde2", papel: "rgba(12, 10, 20, .8)",
            decoracion: ["estrellas", "meteoros"], coloresParticulas: ["#cfc6e6", "#a99bc8", "#ffffff"],
            efectos: ["luz"],
            aparicionTexto: "subir", aparicionFotos: "zoom",
            animacion: "suave", intro: "Toca la estrella más brillante"
        }
    },

  

    /* ── 9) Julian  — vinilo ── clave: Bohemian */
    "Julian": {
        nombre: "Julian",
        password: "La santa ",
        pista: "La canción que usted escuchaba a toda hora en servicio.",
        titulo: "La cancion de 7 años",
        subtitulo: "",
        mensaje: `
            

            Broel estás viendo esto porque solo me queda una palabra pa ti y es gracias, sé que tal vez suene repetitivo pero aún así siempre agradeceré su trato, su amistad, su comprensión y amabilidad con todo lo que soy yo.
            Este año pasó y tal vez no seamos ya los más unidos pero siempre confiaré en usted y siempre podrá confiar en mí.

            ## Track #1

            Las palabras no me alcanzan en esta carta para decirle todo lo que pienso de usted pero pues creo que resumiéndolo en pocas palabras sería que espero seguir estando en su vida así como usted en la mía

            ## Track #2
            
            Aprendi muchas cosas con usted pero aun así, destacare siempre el mensaje que me ha dado con su buena amistad desde siempre




            > cuente usted y su familia conmigo para lo que yo pueda brindarles y siempre le desearé todo lo mejor.

            

            ## Pista final

            Ha sido la unica persona que me ha visto en muchas facetas de mi vida, incluyendpo logros, alegrias y al mismo tiempo tristezas y tragedias pero aun asi usted sigue aca manteniendose como el mayor pilar en mi entorno social y por eso no se imagina el aprecio que le tengo y el valor que le hallo a usted como persona, como amigo y hasta como familia si le digo.

            Este puede no ser el mejor mensaje o la mayor cantidad que le haya dicho yo a usted pero vale la pena recordarle lo importante e influyente que es usted en mi entorno, por eso pues este detalle tomelo como un recordatorio mas q todo bo

            Gracias por estos 7 años y que sepa q lo quiero mucho broel.

            ~ 
        `,
        imagenes: [
            { src: "imagenes/julian/foto4.jpeg", pie: "Pista 01" },
            { src: "imagenes/julian/foto2.jpeg", pie: "Pista 02" },
            { src: "imagenes/julian/foto3.jpeg", pie: "Pista 03" }
        ],
        musica: "audio/julian.mp3",
        diseno: {
            plantilla: "vinilo",
            fondo: "linear-gradient(160deg, #101820, #142735 60%, #090e14)",
principal: "#356b91",
secundario: "#8aafc5",
realce: "#c5e2f2",
texto: "#d0dce5",
papel: "rgba(16, 27, 37, .88)",
decoracion: ["humo", "polvo"],
coloresParticulas: ["#668ba5", "#8aafc5", "#b5cbd9"],
efectos: ["grano"],
aparicionTexto: "izquierda",
aparicionFotos: "lado",
animacion: "suave",
intro: "Pon el disco"
        }
    },

    /* ── 10) NICOLÁS — vela ── clave: Apagón */
    "Sofia": {
        nombre: "Sofia",
        password: "Pipelon",
        pista: "Yo te digo ojos de sapo, y tu me dices?",
        titulo: "Pocas personas con esa candela q te cargas",
        subtitulo: "Espero nunca se apague",
        mensaje: `
            # Buena ojos de sapooo 

            Me pasa algo chistoso haciéndote esta carta peeero me nace mucho escribírtela

            > Aunque no seamos los que más parchamos ni nada de verdad me caes muy bien Heidy jajaja

            ## Y pues pocas veces parchamos pero yo soy partidario que calidad es más que cantidad y eso me pasa contigo.

            Y sí estás viendo esta cartica es porque considero que fuiste una persona que aportó, influyó y con la que me gusto compartir e interactuar este año y por eso gracias

            > gracias por ese relajo q siempre haces y ante todo gracias por esa persona tan noble, real y amigable en todo momento.

            ## Entonces ya terminando

            Esto que estas viendo puede no ser gran cosa pero que sepas que es algo que me nace, me gusta darlo a muy pocas personas y pues entre ellas estas tu Heidyy

            Gracias por ser de las personas que se quedan, gracias por ser tan Sofia JAJAJA 

            ~ Tqm Sofía y gracias por todo esoooo
        `,
        imagenes: [
            { src: "imagenes/sofiaa/foto1.jpeg", pie: "" },
            { src: "imagenes/sofiaa/foto2.jpeg", pie: "" },
        ],
        musica: "audio/sofia.mp3",
        diseno: {
            plantilla: "vela",
            fondo: "#0a0807",
            principal: "#7d4a35", secundario: "#b69a82", realce: "#dcc3a8",
            texto: "#cdbfb0", papel: "rgba(18, 13, 11, .8)",
            decoracion: ["brasas", "polvo"], coloresParticulas: ["#c9905a", "#b69a82", "#8a5a40"],
            efectos: ["linterna", "grano"],
            aparicionTexto: "desenfoque", aparicionFotos: "revelado",
            animacion: "suave", intro: "Enciende la vela"
        }
    }

    /* ← Pega aquí un nuevo bloque (recuerda la coma después del anterior) */
};
