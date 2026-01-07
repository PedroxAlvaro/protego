const nameInput = document.getElementById("comment-name");
const textInput = document.getElementById("comment-input");
const btnAdd = document.getElementById("btn-add");
const commentList = document.getElementById("comment-list");
const counter = document.getElementById("counter");
const pagination = document.getElementById("pagination");

let comentarios = JSON.parse(localStorage.getItem("comentarios")) || [];

// Configuración de paginación
const porPagina = 5;
let paginaActual = 1;

btnAdd.addEventListener("click", () => {
    const nombre = nameInput.value.trim();
    const texto = textInput.value.trim();

    if (!nombre) return alert("Escribe tu nombre");
    if (!texto) return alert("La opinión no puede estar vacía");

    const fecha = new Date();

    const comentario = {
        id: Date.now(),
        nombre,
        texto,
        fecha: fecha.toLocaleDateString("es-ES"),
        hora: fecha.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })
    };

    comentarios.unshift(comentario);

    localStorage.setItem("comentarios", JSON.stringify(comentarios));

    nameInput.value = "";
    textInput.value = "";

    paginaActual = 1;
    renderComentarios();
});

function renderComentarios() {
    commentList.innerHTML = "";

    const inicio = (paginaActual - 1) * porPagina;
    const fin = inicio + porPagina;

    const pagina = comentarios.slice(inicio, fin);

    pagina.forEach(c => {
        const div = document.createElement("div");
        div.className = "comment-item fade-in";

        div.innerHTML = `
            <div class="comment-header">
                <span class="comment-name">${c.nombre}</span>
                <span class="comment-date">${c.fecha} • ${c.hora}</span>
            </div>

            <p class="comment-text">${c.texto}</p>

            <div class="comment-actions">
                <button class="btn-small btn-edit">✏️ Editar</button>
                <button class="btn-small btn-delete">🗑️ Eliminar</button>
            </div>
        `;

        div.querySelector(".btn-edit").addEventListener("click", () => editarComentario(c.id));
        div.querySelector(".btn-delete").addEventListener("click", () => eliminarComentario(c.id));

        commentList.appendChild(div);
    });

    counter.textContent = comentarios.length;

    renderPaginacion();
}

function renderPaginacion() {
    pagination.innerHTML = "";

    const totalPaginas = Math.ceil(comentarios.length / porPagina);
    if (totalPaginas <= 1) return;

    for (let i = 1; i <= totalPaginas; i++) {
        const btn = document.createElement("button");
        btn.className = "page-btn";
        if (i === paginaActual) btn.classList.add("active");

        btn.textContent = i;

        btn.addEventListener("click", () => {
            paginaActual = i;
            renderComentarios();
        });

        pagination.appendChild(btn);
    }
}

function editarComentario(id) {
    const comentario = comentarios.find(c => c.id === id);
    const nuevoTexto = prompt("Editar opinión:", comentario.texto);

    if (nuevoTexto !== null && nuevoTexto.trim() !== "") {
        comentario.texto = nuevoTexto.trim();
        localStorage.setItem("comentarios", JSON.stringify(comentarios));
        renderComentarios();
    }
}

function eliminarComentario(id) {
    if (!confirm("¿Seguro que deseas eliminar este comentario?")) return;

    comentarios = comentarios.filter(c => c.id !== id);
    localStorage.setItem("comentarios", JSON.stringify(comentarios));

    if ((paginaActual - 1) * porPagina >= comentarios.length) {
        paginaActual = Math.max(1, paginaActual - 1);
    }

    renderComentarios();
}

// Mostrar al cargar
renderComentarios();
