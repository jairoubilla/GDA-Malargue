/* =========================================================
   1. CONFIGURACION GENERAL
   Credenciales demo, teléfono de WhatsApp y contenido inicial.
   Para seguridad real, el login debe validarse en un servidor.
   ========================================================= */

// CORRECCIÓN: Quitamos "/rest/v1/" del final de la URL porque el script de fetch ya lo incluye automáticamente más abajo
const SUPABASE_URL = "https://uetikjqioptyabbcessy.supabase.co";

// CORRECCIÓN: Te faltaba un tramo del token final (las claves public de Supabase suelen ser bastante más largas)
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVldGlranFpb3B0eWFiYmNlc3N5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ0NDIxNTAsImV4cCI6MjEwMDAxODE1MH0.2-_nlu21SMfKLsgBtYowqvlt-ViQTejC1_aGpgQCgxM"; 

const ADMIN_DEMO = {
    usuario: "admin@gda.com",
    password: "GDA-admin-2026"
};

const WHATSAPP_GDA = "5492604313196";

const CONTENIDO_INICIAL = {
    avisoTitulo: "Reunión especial de oración",
    avisoTexto: "Este miércoles nos reunimos para orar por las familias, la ciudad y los proyectos de la iglesia.",
    eventoTitulo: "Congreso de Adoradores GDA",
    eventoTexto: "Un fin de semana entero dedicado a capacitarnos y buscar la presencia de Dios junto a invitados especiales."
};

/* =========================================================
   2. REFERENCIAS A ELEMENTOS DEL HTML
   Guardamos los elementos que usa JavaScript para manipular
   menú, login, formulario de contacto y contenido editable.
   ========================================================= */
const botonMenuMobile = document.querySelector("#boton-menu-mobile");
const menuPrincipal = document.querySelector("#menu-principal");
const enlacesMenu = document.querySelectorAll("#menu-principal a");

const formularioContacto = document.querySelector("#formulario-contacto");

const formularioAdmin = document.querySelector("#admin-login-form");
const mensajeLogin = document.querySelector("#mensaje-login");
const botonMenuAdmin = document.querySelector(".boton-login-menu");
const panelAdmin = document.querySelector("#panel-admin");
const botonCerrarSesion = document.querySelector("#cerrar-sesion-admin");
const botonDestacarEvento = document.querySelector("#marcar-evento-destacado");
const botonRestaurarContenido = document.querySelector("#restaurar-contenido");
const formularioAdminContenido = document.querySelector("#formulario-admin-contenido");
const eventoPrincipal = document.querySelector(".evento-item");
const textosEditables = document.querySelectorAll("[data-admin-text]");

/* =========================================================
   3. MENU MOBILE
   Abre y cierra el menú en pantallas chicas. Al tocar un enlace,
   el menú se cierra para dejar visible la sección elegida.
   ========================================================= */
if (botonMenuMobile && menuPrincipal) {
    botonMenuMobile.addEventListener("click", function () {
        const menuAbierto = menuPrincipal.classList.toggle("menu-abierto");
        botonMenuMobile.setAttribute("aria-expanded", menuAbierto);
        botonMenuMobile.innerHTML = menuAbierto
            ? '<i class="fas fa-xmark"></i>'
            : '<i class="fas fa-bars"></i>';
    });

    enlacesMenu.forEach(function (enlace) {
        enlace.addEventListener("click", function () {
            menuPrincipal.classList.remove("menu-abierto");
            botonMenuMobile.setAttribute("aria-expanded", "false");
            botonMenuMobile.innerHTML = '<i class="fas fa-bars"></i>';
        });
    });
}

/* =========================================================
   4. FORMULARIO DE CONTACTO A WHATSAPP
   Toma nombre, correo y mensaje. Luego arma una URL de WhatsApp
   para que la persona envíe el pedido desde su teléfono o PC.
   ========================================================= */
if (formularioContacto) {
    formularioContacto.addEventListener("submit", function (event) {
        event.preventDefault();

        const datos = new FormData(formularioContacto);
        const nombre = datos.get("nombre").trim();
        const email = datos.get("email").trim();
        const mensaje = datos.get("mensaje").trim();

        const textoWhatsApp = [
            "Hola GDA, quiero enviar una consulta o pedido de oración.",
            "",
            `👤 Nombre: ${nombre}`,
            `📧 Correo: ${email}`,
            `💬 Mensaje: ${mensaje}`
        ].join("%0A");

        const urlWhatsApp = `https://wa.me/${WHATSAPP_GDA}?text=${encodeURIComponent(textoWhatsApp).replace(/%250A/g, "%0A")}`;
        window.open(urlWhatsApp, "_blank");
        formularioContacto.reset();
    });
}

/* =========================================================
   5. FUNCIONES DEL LOGIN ADMIN
   Muestran mensajes, activan el panel y permiten cerrar sesión.
   ========================================================= */
function showMensajeLogin(texto, tipo) {
    if (!mensajeLogin) {
        return;
    }

    mensajeLogin.textContent = texto;
    mensajeLogin.className = `mensaje-login ${tipo}`;
}

function limpiarLogin() {
    if (!mensajeLogin) {
        return;
    }

    mensajeLogin.textContent = "";
    mensajeLogin.className = "mensaje-login";
}

function activarPanelAdmin() {
    sessionStorage.setItem("gdaAdminAutorizado", "true");

    if (formularioAdmin) {
        formularioAdmin.classList.add("oculto");
    }

    if (panelAdmin) {
        panelAdmin.classList.remove("oculto");
    }

    if (botonMenuAdmin) {
        botonMenuAdmin.textContent = "Admin activo";
    }

    cargarFormularioAdmin();
}

function cerrarSesionAdmin() {
    sessionStorage.removeItem("gdaAdminAutorizado");
    sessionStorage.removeItem("gdaEventoDestacado");

    if (formularioAdmin) {
        formularioAdmin.classList.remove("oculto");
        formularioAdmin.reset();
    }

    if (panelAdmin) {
        panelAdmin.classList.add("oculto");
    }

    if (botonMenuAdmin) {
        botonMenuAdmin.textContent = "Administradores";
    }

    if (eventoPrincipal) {
        eventoPrincipal.classList.remove("evento-destacado-admin");
    }

    limpiarLogin();
    window.location.hash = "";
}

/* =========================================================
   6. CONTENIDO EDITABLE CON LOCALSTORAGE
   Guarda avisos y evento en el navegador. Es una demo útil
   para practicar administración sin backend.
   ========================================================= */
function obtenerContenidoGuardado() {
    const contenidoGuardado = localStorage.getItem("gdaContenidoAdmin");

    if (!contenidoGuardado) {
        return { ...CONTENIDO_INICIAL };
    }

    try {
        return {
            ...CONTENIDO_INICIAL,
            ...JSON.parse(contenidoGuardado)
        };
    } catch (error) {
        localStorage.removeItem("gdaContenidoAdmin");
        return { ...CONTENIDO_INICIAL };
    }
}

function aplicarContenido(contenido) {
    textosEditables.forEach(function (elemento) {
        const clave = elemento.dataset.adminText;

        if (contenido[clave]) {
            elemento.textContent = contenido[clave];
        }
    });
}

function guardarContenido(contenido) {
    localStorage.setItem("gdaContenidoAdmin", JSON.stringify(contenido));
    aplicarContenido(contenido);
}

function cargarFormularioAdmin() {
    if (!formularioAdminContenido) {
        return;
    }

    const contenido = obtenerContenidoGuardado();
    formularioAdminContenido.elements.avisoTitulo.value = contenido.avisoTitulo;
    formularioAdminContenido.elements.avisoTexto.value = contenido.avisoTexto;
    formularioAdminContenido.elements.eventoTitulo.value = contenido.eventoTitulo;
    formularioAdminContenido.elements.eventoTexto.value = contenido.eventoTexto;
}

aplicarContenido(obtenerContenidoGuardado());

if (formularioAdminContenido) {
    formularioAdminContenido.addEventListener("submit", function (event) {
        event.preventDefault();

        const datos = new FormData(formularioAdminContenido);
        const nuevoContenido = {
            avisoTitulo: datos.get("avisoTitulo").trim(),
            avisoTexto: datos.get("avisoTexto").trim(),
            eventoTitulo: datos.get("eventoTitulo").trim(),
            eventoTexto: datos.get("eventoTexto").trim()
        };

        guardarContenido(nuevoContenido);
        showMensajeLogin("Cambios guardados en este navegador.", "exito");
    });
}

if (botonRestaurarContenido) {
    botonRestaurarContenido.addEventListener("click", function () {
        localStorage.removeItem("gdaContenidoAdmin");
        guardarContenido(CONTENIDO_INICIAL);
        cargarFormularioAdmin();
        showMensajeLogin("Textos restaurados.", "exito");
    });
}

/* =========================================================
   7. VALIDACION DEL FORMULARIO ADMIN
   Comprueba las credenciales demo y muestra el panel privado.
   ========================================================= */
if (formularioAdmin) {
    formularioAdmin.addEventListener("submit", function (event) {
        event.preventDefault();

        const datos = new FormData(formularioAdmin);
        const usuario = datos.get("usuario").trim();
        const password = datos.get("password").trim();

        const esAdministrador =
            usuario === ADMIN_DEMO.usuario && password === ADMIN_DEMO.password;

        if (!esAdministrador) {
            showMensajeLogin("Acceso denegado. Solo administradores autorizados.", "error");
            return;
        }

        showMensajeLogin("Acceso concedido. Bienvenido, administrador.", "exito");
        activarPanelAdmin();
        formularioAdmin.reset();
    });
}

/* =========================================================
   8. ESTADO DE SESION Y EVENTO DESTACADO
   sessionStorage recuerda el acceso solo mientras está abierta
   la pestaña actual del navegador.
   ========================================================= */
if (sessionStorage.getItem("gdaAdminAutorizado") === "true") {
    activarPanelAdmin();
}

if (sessionStorage.getItem("gdaEventoDestacado") === "true" && eventoPrincipal) {
    eventoPrincipal.classList.add("evento-destacado-admin");
}

if (botonDestacarEvento && eventoPrincipal) {
    botonDestacarEvento.addEventListener("click", function () {
        eventoPrincipal.classList.toggle("evento-destacado-admin");

        const estaDestacado = eventoPrincipal.classList.contains("evento-destacado-admin");
        sessionStorage.setItem("gdaEventoDestacado", estaDestacado);
    });
}

if (botonCerrarSesion) {
    botonCerrarSesion.addEventListener("click", cerrarSesionAdmin);
}

/* =========================================================
   9. CIERRE RAPIDO DEL MODAL
   Permite cerrar el modal con la tecla Escape y limpia los
   mensajes cuando el usuario sale de la ventana.
   ========================================================= */
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && window.location.hash === "#login-modal") {
        window.location.hash = "";
        limpiarLogin();
    }
});

document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("modal-ministerio");
    const botonesVerMas = document.querySelectorAll(".boton-ver-mas");
    const botonCerrar = document.querySelector(".cerrar-modal");

    const modalTitulo = document.getElementById("modal-titulo");
    const modalDescripcion = document.getElementById("modal-descripcion");
    const modalTiempo = document.getElementById("modal-tiempo");

    // Verificar que los elementos existan en la página antes de activar los eventos
    if (modal && botonesVerMas.length > 0 && botonCerrar) {

        // 1. Abrir el modal e inyectar los datos correctos
        botonesVerMas.forEach(boton => {
            boton.addEventListener("click", () => {
                const titulo = boton.getAttribute("data-titulo");
                const descripcion = boton.getAttribute("data-descripcion");
                const horario = boton.getAttribute("data-horario");

                modalTitulo.textContent = titulo;
                modalDescripcion.textContent = descripcion;
                modalTiempo.textContent = horario;

                modal.style.display = "flex"; // Muestra la ventana flotante
            });
        });

        // 2. Cerrar la ventana al hacer clic en la (X)
        botonCerrar.addEventListener("click", () => {
            modal.style.display = "none";
        });

        // 3. Cerrar la ventana si hacen clic afuera de la caja oscura
        window.addEventListener("click", (e) => {
            if (e.target === modal) {
                modal.style.display = "none";
            }
        });
    }
});

document.addEventListener("DOMContentLoaded", () => {
    // 1. TU BANCO DE DEVOCIONALES
    const listaDevocionales = [
        {
            titulo: "Renovando la Mente",
            pasaje: "Romanos 12:2",
            texto: "El mundo ruge con fuerza intentando moldear nuestros pensamientos, miedos y prioridades. Pero la palabra nos invita a no amoldarnos, sino a transformarnos mediante la renovación de nuestra mente. Dedicá los primeros 5 minutos de tu día a enfocar tu mirada en lo eterno, no en lo pasajero.",
            oracion: "Señor, te entrego mis pensamientos hoy. Limpiá mi mente de ansiedades y ayudame a mirar cada situación con los ojos de la fe. Amén."
        },
        {
            titulo: "Fuerzas en la Tormenta",
            pasaje: "Isaías 40:29",
            texto: "Caminar en tus propias fuerzas te va a cansar tarde o temprano. Dios no nos pide que seamos superhéroes, nos pide que dependamos de Él. Él da esfuerzo al cansado y multiplica las fuerzas al que no tiene ningunas. Si hoy te despertaste sin ganas, este es el momento de decirle: 'Dios, voy con tus fuerzas, no con las mías'.",
            oracion: "Padre, reconozco que estoy cansado. Dejo mis cargas en tu altar y me levanto creyendo que tus fuerzas me sostienen hoy. Amén."
        }
    ];

    // 2. FUNCIÓN PARA OBTENER EL DÍA DEL AÑO (Del 1 al 365)
    const obtenerDiaDelAnio = () => {
        const ahora = new Date();
        const inicio = new Date(ahora.getFullYear(), 0, 0);
        const dif = ahora - inicio;
        const unDia = 1000 * 60 * 60 * 24;
        return Math.floor(dif / unDia);
    };

    // 3. CAPTURAR ELEMENTOS DEL HTML
    const contenedorFecha = document.getElementById("devo-fecha");
    const contenedorTitulo = document.getElementById("devo-titulo");
    const contenedorPasaje = document.getElementById("devo-pasaje");
    const contenedorTexto = document.getElementById("devo-texto");
    const contenedorOracion = document.getElementById("devo-oracion");

    // 4. INYECTAR CONTENIDO AUTOMÁTICO
    if (contenedorTitulo && contenedorTexto) {
        const diaDelAnio = obtenerDiaDelAnio();

        // El operador % hace que rote de manera infinita entre los que tengas cargados
        const indiceSeleccionado = diaDelAnio % listaDevocionales.length;
        const devoHoy = listaDevocionales[indiceSeleccionado];

        // Cambiar textos en pantalla
        contenedorTitulo.textContent = devoHoy.titulo;
        contenedorPasaje.textContent = devoHoy.pasaje;
        contenedorTexto.textContent = devoHoy.texto;
        contenedorOracion.innerHTML = `<strong>Oración:</strong> ${devoHoy.oracion}`;

        // Poner la fecha de hoy estilizada (Ej: "Hoy") o usar la fecha de Argentina
        const opcionesFecha = { month: 'short', day: 'numeric' };
        contenedorFecha.textContent = new Date().toLocaleDateString('es-AR', opcionesFecha);
    }
});

// =========================================================
// 10. CARGA DE GALERÍA DESDE SUPABASE
// =========================================================
const cargarGaleria = async () => {
    const contenedor = document.getElementById("galeria-contenedor");
    if (!contenedor) {
        console.error("No se encontró el elemento #galeria-contenedor en el HTML");
        return;
    }

    try {
        // Pedimos todas las fotos ordenadas de la más reciente a la más vieja
        const url = `${SUPABASE_URL}/rest/v1/galeria?select=*&order=creado_en.desc`;
        const respuesta = await fetch(url, {
            headers: {
                'apikey': SUPABASE_KEY,
                'Authorization': `Bearer ${SUPABASE_KEY}`
            }
        });

        if (!respuesta.ok) {
            throw new Error(`Error en la consulta: ${respuesta.statusText}`);
        }

        const fotos = await respuesta.json();

        // Limpiamos el contenedor
        contenedor.innerHTML = "";

        if (fotos.length === 0) {
            contenedor.innerHTML = "<p>No hay fotos cargadas aún.</p>";
            return;
        }

        // Generamos el HTML para cada foto
        fotos.forEach(foto => {
            const fotoCard = document.createElement("div");
            fotoCard.classList.add("foto-card");
            fotoCard.innerHTML = `
                <img src="${foto.url_imagen}" alt="${foto.titulo || 'Foto de la iglesia'}" loading="lazy">
                ${foto.titulo ? `<p class="foto-titulo">${foto.titulo}</p>` : ''}
            `;
            contenedor.appendChild(fotoCard);
        });

    } catch (error) {
        console.error("Error cargando la galería:", error);
    }
};

// Lo llamamos dentro del DOMContentLoaded
document.addEventListener("DOMContentLoaded", () => {
    // ... tus otras funciones (devocionales, etc.)
    cargarGaleria();
});