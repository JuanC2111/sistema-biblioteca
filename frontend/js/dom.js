// frontend/js/dom.js

// ── TOAST ──
const mostrarToast = (msg, tipo = 'exito') => {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.className   = `toast mostrar ${tipo}`;
    setTimeout(() => { toast.className = 'toast oculto'; }, 3000);
};

// ── MODAL ──
const abrirModal = (titulo, htmlBody) => {
    document.getElementById('modal-titulo').textContent = titulo;
    document.getElementById('modal-body').innerHTML     = htmlBody;
    document.getElementById('modal').classList.remove('oculto');
    document.getElementById('modal').classList.add('activo');
};
const cerrarModal = () => {
    document.getElementById('modal').classList.add('oculto');
    document.getElementById('modal').classList.remove('activo');
};

// ── TABLA LIBROS ──
const renderTablaLibros = (libros) => {
    if (!libros.length) {
    return `<div class="empty-state"><i class="fa-solid fa-books"></i><p>No hay libros registrados</p></div>`;
    }
    const filas = libros.map(l => `
    <tr>
        <td><strong>${escapeHtml(l.titulo)}</strong></td>
        <td>${escapeHtml(l.autor || '')}</td>
        <td>${escapeHtml(l.isbn)}</td>
        <td>${escapeHtml(l.categoria || '')}</td>
        <td>
        <span class="badge ${l.stock_disp > 0 ? 'badge-verde' : 'badge-rojo'}">
            ${l.stock_disp}/${l.stock_total}
        </span>
        </td>
        <td class="acciones">
        <button class="btn-edit"    onclick="editarLibro(${l.id})"><i class="fa-solid fa-pen"></i></button>
        <button class="btn-danger"  onclick="eliminarLibro(${l.id})"><i class="fa-solid fa-trash"></i></button>
        </td>
    </tr>
    `).join('');

    return `
    <table>
        <thead>
        <tr>
            <th>Título</th><th>Autor</th><th>ISBN</th>
            <th>Categoría</th><th>Stock</th><th>Acciones</th>
        </tr>
        </thead>
        <tbody>${filas}</tbody>
    </table>`;
};

// ── TABLA PRÉSTAMOS ──
const renderTablaPrestamos = (prestamos) => {
    if (!prestamos.length) {
    return `<div class="empty-state"><i class="fa-solid fa-hand-holding-heart"></i><p>No hay préstamos activos</p></div>`;
    }
    const filas = prestamos.map(p => {
    const vencido = new Date(p.fecha_devolucion) < new Date();
    return `
        <tr>
        <td>${escapeHtml(p.libro || '')}</td>
        <td>${escapeHtml(p.usuario || '')}</td>
        <td>${formatearFecha(p.fecha_prestamo)}</td>
        <td>${formatearFecha(p.fecha_devolucion)}</td>
        <td>
            <span class="badge ${vencido ? 'badge-rojo' : 'badge-verde'}">
            ${vencido ? 'Vencido' : 'Activo'}
            </span>
        </td>
        <td>
            <button class="btn-success" onclick="devolverLibro(${p.id})">
            <i class="fa-solid fa-check"></i> Devolver
            </button>
        </td>
        </tr>`;
    }).join('');

    return `
    <table>
        <thead>
        <tr>
            <th>Libro</th><th>Usuario</th><th>Prestado</th>
            <th>Devolver</th><th>Estado</th><th>Acción</th>
        </tr>
        </thead>
        <tbody>${filas}</tbody>
    </table>`;
};

// ── TABLA USUARIOS ──
const renderTablaUsuarios = (usuarios) => {
    if (!usuarios.length) {
    return `<div class="empty-state"><i class="fa-solid fa-users"></i><p>No hay usuarios</p></div>`;
    }
    const filas = usuarios.map(u => `
    <tr>
        <td>${escapeHtml(u.nombre)}</td>
        <td>${escapeHtml(u.email)}</td>
        <td><span class="badge badge-azul">${escapeHtml(u.rol)}</span></td>
        <td>
        <button class="btn-danger" onclick="eliminarUsuario(${u.id})">
            <i class="fa-solid fa-trash"></i>
        </button>
        </td>
    </tr>
    `).join('');

    return `
    <table>
    <thead><tr><th>Nombre</th><th>Email</th><th>Rol</th><th>Acción</th></tr></thead>
    <tbody>${filas}</tbody>
    </table>`;
};

// ── FORMULARIO LIBRO ──
const formLibro = (libro = {}) => `
    <div class="form-grid">
    <div class="form-group">
      <label>ISBN *</label>
        <input type="text" id="f-isbn" value="${escapeHtml(libro.isbn || '')}" placeholder="978-xxxxxxxxxx" maxlength="20"/>
    </div>
    <div class="form-group">
      <label>Título *</label>
        <input type="text" id="f-titulo" value="${escapeHtml(libro.titulo || '')}" placeholder="Título del libro" maxlength="255"/>
    </div>
    <div class="form-group">
      <label>ID Autor *</label>
        <input type="number" id="f-autor" value="${libro.autor_id || ''}" placeholder="1" min="1"/>
    </div>
    <div class="form-group">
      <label>ID Categoría *</label>
        <input type="number" id="f-categoria" value="${libro.categoria_id || ''}" placeholder="1" min="1"/>
    </div>
    <div class="form-group">
        <label>Editorial</label>
        <input type="text" id="f-editorial" value="${escapeHtml(libro.editorial || '')}" placeholder="Editorial"/>
    </div>
    <div class="form-group">
        <label>Año de publicación</label>
        <input type="number" id="f-anio" value="${libro.anio_pub || ''}" min="1000" max="2099"/>
    </div>
    <div class="form-group">
        <label>Stock total</label>
        <input type="number" id="f-stock" value="${libro.stock_total || 1}" min="1"/>
    </div>
    <div class="form-group">
        <label>Ubicación (ej: A-3)</label>
        <input type="text" id="f-ubicacion" value="${escapeHtml(libro.ubicacion || '')}" placeholder="A-1"/>
    </div>
    </div>
    <div class="form-acciones">
    <button class="btn-secondary" onclick="cerrarModal()">Cancelar</button>
    <button class="btn-primary" onclick="guardarLibro(${libro.id || 0})">
        <i class="fa-solid fa-save"></i> Guardar
    </button>
    </div>`;

// ── FORMULARIO PRÉSTAMO ──
const formPrestamo = () => `
    <div class="form-grid">
    <div class="form-group">
      <label>ID del Libro *</label>
        <input type="number" id="f-libro-id" placeholder="ID del libro" min="1"/>
    </div>
    <div class="form-group">
      <label>ID del Usuario *</label>
        <input type="number" id="f-usuario-id" placeholder="ID del usuario" min="1"/>
    </div>
    <div class="form-group">
      <label>Fecha límite de devolución *</label>
        <input type="date" id="f-fecha-dev" min="${new Date().toISOString().split('T')[0]}"/>
    </div>
    </div>
    <div class="form-acciones">
    <button class="btn-secondary" onclick="cerrarModal()">Cancelar</button>
    <button class="btn-primary" onclick="guardarPrestamo()">
        <i class="fa-solid fa-save"></i> Registrar
    </button>
    </div>`;

// ── FORMULARIO USUARIO ──
const formUsuario = () => `
    <div class="form-grid">
    <div class="form-group">
      <label>Nombre *</label>
        <input type="text" id="f-nombre" placeholder="Nombre completo" maxlength="100"/>
    </div>
    <div class="form-group">
      <label>Email *</label>
        <input type="email" id="f-email-u" placeholder="correo@ejemplo.com"/>
    </div>
    <div class="form-group">
      <label>Contraseña *</label>
        <input type="password" id="f-pass-u" placeholder="Mínimo 6 caracteres"/>
    </div>
    <div class="form-group">
        <label>Rol</label>
        <select id="f-rol">
        <option value="3">Lector</option>
        <option value="2">Bibliotecario</option>
        <option value="1">Admin</option>
        </select>
    </div>
    </div>
    <div class="form-acciones">
    <button class="btn-secondary" onclick="cerrarModal()">Cancelar</button>
    <button class="btn-primary" onclick="guardarUsuario()">
        <i class="fa-solid fa-save"></i> Registrar
    </button>
    </div>`;

// ── UTILIDADES ──
const escapeHtml = (str) => {
  // SEGURIDAD: prevenir XSS en el DOM
    const d = document.createElement('div');
    d.appendChild(document.createTextNode(String(str)));
    return d.innerHTML;
};

const formatearFecha = (fecha) => {
    if (!fecha) return '—';
    return new Date(fecha).toLocaleDateString('es-PE', { day:'2-digit', month:'short', year:'numeric' });
};