/*
   GENERACIÓN DE CONTRASEÑAS
 */

function generarPassword() {
    const length = parseInt(document.getElementById('pwd-length').value);

    // Opciones
    const useMayus = document.getElementById('mayus').checked;
    const useMinus = document.getElementById('minus').checked;
    const useNums = document.getElementById('nums').checked;
    const useSymbols = document.getElementById('simbolos').checked;

    // Grupos de caracteres
    let chars = "";
    const mayus = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const minus = "abcdefghijklmnopqrstuvwxyz";
    const nums = "0123456789";
    const symbols = "!@#$%^&*(){}[]=<>/,.?";

    if (useMayus) chars += mayus;
    if (useMinus) chars += minus;
    if (useNums) chars += nums;
    if (useSymbols) chars += symbols;

    if (chars.length === 0) {
        alert("Debes seleccionar al menos un tipo de carácter.");
        return;
    }

    // Generar contraseña
    resultado.value = password;
    actualizarFortaleza(password);

    let pwd = "";
    for (let i = 0; i < length; i++) {
        const index = Math.floor(Math.random() * chars.length);
        pwd += chars[index];
    }

    document.getElementById('resultado').value = pwd;

    // Evaluar fortaleza
    evaluarFortaleza(pwd);
}

/*
   ACTUALIZAR TEXTO DEL SLIDER
    */
function updateLengthLabel() {
    const length = document.getElementById('pwd-length').value;
    document.getElementById('length-label').textContent = `${length} caracteres`;
}

/* 
   EVALUAR FORTALEZA DE CONTRASEÑA
  */

function evaluarFortaleza(pwd) {
    let score = 0;

    // Criterios de fortaleza
    if (pwd.length >= 8) score++;
    if (pwd.length >= 12) score++;
    if (pwd.length >= 16) score++;

    if (/[A-Z]/.test(pwd)) score++;
    if (/[a-z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    // El máximo es 7
    actualizarBarra(score);
}


/* 
   ACTUALIZAR BARRA DE FORTALEZA
  */

function actualizarFortaleza(pwd) {
    const strengthBar = document.getElementById("strength-bar");
    const strengthText = document.getElementById("strength-text");

    let score = 0;

    if (pwd.length >= 8) score++;
    if (pwd.length >= 12) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    // Aplicar cambios visuales según la puntuación
    switch (score) {
        case 0:
        case 1:
            strengthBar.style.width = "20%";
            strengthBar.style.background = "linear-gradient(90deg, #d64545, #a83232)";
            strengthText.textContent = "Muy débil";
            break;

        case 2:
            strengthBar.style.width = "40%";
            strengthBar.style.background = "linear-gradient(90deg, #e67e22, #d35400)";
            strengthText.textContent = "Débil";
            break;

        case 3:
            strengthBar.style.width = "60%";
            strengthBar.style.background = "linear-gradient(90deg, #f1c40f, #d4ac0d)";
            strengthText.textContent = "Media";
            break;

        case 4:
            strengthBar.style.width = "80%";
            strengthBar.style.background = "linear-gradient(90deg, #2ecc71, #27ae60)";
            strengthText.textContent = "Fuerte";
            break;

        case 5:
            strengthBar.style.width = "100%";
            strengthBar.style.background = "linear-gradient(90deg, #00ff95, #00d779)";
            strengthText.textContent = "Muy fuerte";
            break;
    }
}


/* 
   COPIAR CONTRASEÑA
  */

function copiarPassword() {
    const pwd = document.getElementById("resultado");

    if (pwd.value.trim() === "") {
        alert("No hay ninguna contraseña generada.");
        return;
    }

    pwd.select();
    document.execCommand("copy");

    alert("Contraseña copiada al portapapeles ✅");
}

// Mostrar / ocultar contraseña
document.getElementById('btn-show')?.addEventListener('click', () => {
    const campo = document.getElementById('resultado');

    if (campo.type === "password") {
        campo.type = "text";
        document.getElementById('btn-show').textContent = "🙈 Ocultar";
    } else {
        campo.type = "password";
        document.getElementById('btn-show').textContent = "👁️ Mostrar";
    }
}
);


/* 
   SISTEMA DE COMENTARIOS 
   - Agregar / Editar inline / Guardar / Cancelar / Eliminar
   - Persistencia en localStorage
   - Escape para mostrar (protección básica XSS)
   */

const COMMENTS_KEY = 'fd_comments_v2';

// util: escape básico para mostrar texto seguro
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Cargar / Guardar
function loadCommentsFromStorage() {
  try {
    return JSON.parse(localStorage.getItem(COMMENTS_KEY) || '[]');
  } catch (e) {
    return [];
  }
}
function saveCommentsToStorage(arr) {
  localStorage.setItem(COMMENTS_KEY, JSON.stringify(arr));
}

// Estado local
let comments = loadCommentsFromStorage();
let currentlyEditingId = null;

// Renderiza la lista de comentarios
function renderComments() {
  const container = document.getElementById('lista-comentarios');
  if (!container) return;

  container.innerHTML = ''; // limpio

  if (comments.length === 0) {
    container.innerHTML = '<div class="muted">Aún no hay opiniones.</div>';
    return;
  }

  // iterar (orden cronológico = más reciente abajo)
  comments.slice().reverse().forEach(item => {
    const wrap = document.createElement('div');
    wrap.className = 'comentario';
    wrap.dataset.id = item.id;

    // Si este comentario está en edición, mostrar textarea + botones Guardar/Cancelar
    if (currentlyEditingId === item.id) {
      wrap.classList.add('editing');

      const textarea = document.createElement('textarea');
      textarea.className = 'edit-textarea';
      textarea.value = item.text;

      const controls = document.createElement('div');
      controls.className = 'comment-controls';

      const saveBtn = document.createElement('button');
      saveBtn.className = 'btn-edit';
      saveBtn.textContent = 'Guardar';
      saveBtn.onclick = () => {
        const nuevo = textarea.value.trim();
        if (!nuevo) return alert('El comentario no puede quedar vacío.');
        // actualizar
        comments = comments.map(c => c.id === item.id ? { ...c, text: nuevo } : c);
        saveCommentsToStorage(comments);
        currentlyEditingId = null;
        renderComments();
      };

      const cancelBtn = document.createElement('button');
      cancelBtn.className = 'btn-delete';
      cancelBtn.textContent = 'Cancelar';
      cancelBtn.onclick = () => {
        currentlyEditingId = null;
        renderComments();
      };

      controls.appendChild(saveBtn);
      controls.appendChild(cancelBtn);

      const left = document.createElement('div');
      left.style.flex = '1';
      left.appendChild(textarea);

      wrap.appendChild(left);
      wrap.appendChild(controls);
      container.appendChild(wrap);
      return;
    }

    // Visual normal (no edit)
    const left = document.createElement('div');
    left.style.flex = '1';
    const p = document.createElement('p');
    p.innerHTML = escapeHtml(item.text);
    left.appendChild(p);

    const controls = document.createElement('div');
    controls.className = 'comment-controls';

    const editBtn = document.createElement('button');
    editBtn.className = 'btn-edit';
    editBtn.textContent = '✏ Editar';
    editBtn.onclick = () => {
      currentlyEditingId = item.id;
      renderComments();
    };

    const delBtn = document.createElement('button');
    delBtn.className = 'btn-delete';
    delBtn.textContent = '🗑 Eliminar';
    delBtn.onclick = () => {
      if (!confirm('¿Eliminar este comentario?')) return;
      comments = comments.filter(c => c.id !== item.id);
      saveCommentsToStorage(comments);
      if (currentlyEditingId === item.id) currentlyEditingId = null;
      renderComments();
    };

    controls.appendChild(editBtn);
    controls.appendChild(delBtn);

    wrap.appendChild(left);
    wrap.appendChild(controls);

    container.appendChild(wrap);
  });
}

// Añadir nuevo comentario (o si hay edición en curso, guardar mediante botón aparte)
function addNewCommentFromInput() {
  const input = document.getElementById('comment-input');
  if (!input) return;

  const text = input.value.trim();
  if (!text) return alert('Escribe una opinión antes de guardar.');

  const nuevo = {
    id: Date.now().toString(36),
    text,
    ts: new Date().toISOString()
  };

  comments.push(nuevo);
  saveCommentsToStorage(comments);
  input.value = '';
  renderComments();
}

// Borrar todo
function clearAllComments() {
  if (!confirm('¿Eliminar todas las opiniones?')) return;
  comments = [];
  saveCommentsToStorage(comments);
  renderComments();
}

// Inicializar: adjuntar eventos a botones si existen
function initCommentsModule() {
  const addBtn = document.getElementById('btn-agregar');
  const saveBtn = document.getElementById('btn-guardar'); // opcional (compatibilidad)
  const cancelBtn = document.getElementById('btn-cancel');
  const clearBtn = document.getElementById('btn-borrar-todo');

  if (addBtn) addBtn.addEventListener('click', addNewCommentFromInput);
  if (saveBtn) saveBtn.addEventListener('click', () => {
    // Guardar edición global (no usado si edit inline)
    const input = document.getElementById('comment-input');
    if (!input) return;
    if (!currentlyEditingId) return alert('No hay edición en curso.');
    const nuevoTexto = input.value.trim();
    if (!nuevoTexto) return alert('Escribe algo para guardar.');
    comments = comments.map(c => c.id === currentlyEditingId ? { ...c, text: nuevoTexto } : c);
    saveCommentsToStorage(comments);
    currentlyEditingId = null;
    renderComments();
  });
  if (cancelBtn) cancelBtn.addEventListener('click', () => {
    currentlyEditingId = null;
    renderComments();
  });
  if (clearBtn) clearBtn.addEventListener('click', clearAllComments);

  // Mostrar lista inicial
  renderComments();
}

// Auto-init (cuando el DOM esté listo)
document.addEventListener('DOMContentLoaded', function () {
  initCommentsModule();
});
