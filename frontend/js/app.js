// frontend/js/app.js

// ── Estado global de la app ──
let libroEditandoId = null;

// ── INICIALIZACIÓN ──
document.addEventListener('DOMContentLoaded', () => {
  // Mostrar fecha
    document.getElementById('fecha-hoy').textContent =
    new Date().toLocaleDateString('es-PE', { weekday:'long', day:'numeric', month:'long' });

  // Verificar sesión activa
    const token   = localStorage.getItem('token');
    const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');

    if (token && usuario) {
    mostrarApp(usuario);
    }

  // ── Eventos ──
    document.getElementById('form-login').addEventListener('submit', handleLogin);
    document.getElementById('btn-logout').addEventListener('click', handleLogout);
    document.getElementById('modal-cerrar').addEventListener('click', cerrarModal);
    document.getElementById('btn-menu').addEventListener('click', toggleSidebar);

  // Navegación entre secciones
    document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        navegarA(item.dataset.seccion);
        });
    });

  // Botones de acción
    document.getElementById('btn-nuevo-libro').addEventListener('click', () => {
    libroEditandoId = null;
    abrirModal('Nuevo libro', formLibro());
    });
    document.getElementById('btn-nuevo-prestamo').addEventListener('click', () => {
    abrirModal('Nuevo préstamo', formPrestamo());
    });
    document.getElementById('btn-nuevo-usuario').addEventListener('click', () => {
    abrirModal('Nuevo usuario', formUsuario());
    });

  // Buscador con debounce
    let debounce;
    document.getElementById('buscador-libros').addEventListener('input', (e) => {
    clearTimeout(debounce);
    debounce = setTimeout(() => buscarLibros(e.target.value), 400);
    });

  // Cerrar modal al hacer clic fuera
    document.getElementById('modal').addEventListener('click', (e) => {
    if (e.target.id === 'modal') cerrarModal();
    });
});

// ── LOGIN ──
const handleLogin = async (e) => {
    e.preventDefault();
    limpiarErrores();

    const email    = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    let valido = true;

  // Validación en el cliente (DOM)
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    document.getElementById('err-email').textContent = 'Ingresa un email válido';
    valido = false;
    }
    if (!password || password.length < 6) {
    document.getElementById('err-pass').textContent = 'La contraseña debe tener al menos 6 caracteres';
    valido = false;
    }
    if (!valido) return;

    const btn = document.getElementById('btn-login');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Ingresando...';

    try {
    const res = await Auth.login({ email, password });
    localStorage.setItem('token',   res.token);
    localStorage.setItem('usuario', JSON.stringify(res.usuario));
    mostrarApp(res.usuario);
    } catch (err) {
    const errDiv = document.getElementById('login-error');
    errDiv.textContent = err.message;
    errDiv.classList.remove('oculto');
    } finally {
    btn.disabled = false;
    btn.innerHTML = '<span>Ingresar</span><i class="fa-solid fa-arrow-right"></i>';
    }
};

// ── LOGOUT ──
const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    document.getElementById('pagina-app').classList.add('oculto');
    document.getElementById('pagina-login').classList.remove('oculto');
};

// ── MOSTRAR APP ──
const mostrarApp = (usuario) => {
    document.getElementById('pagina-login').classList.add('oculto');
    document.getElementById('pagina-app').classList.remove('oculto');
    document.getElementById('usuario-nombre').textContent = usuario.nombre;
    document.getElementById('usuario-rol').textContent    = usuario.rol;
    navegarA('dashboard');
};

// ── NAVEGACIÓN ──
const navegarA = (seccion) => {
    document.querySelectorAll('.seccion').forEach(s => {
    s.classList.add('oculto');
    s.classList.remove('activa');
    });
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('activo'));

    const sec = document.getElementById(`sec-${seccion}`);
    if (sec) { sec.classList.remove('oculto'); sec.classList.add('activa'); }

    const nav = document.querySelector(`[data-seccion="${seccion}"]`);
    if (nav) nav.classList.add('activo');

    document.getElementById('titulo-seccion').textContent =
    { dashboard: 'Dashboard', libros: 'Inventario de Libros',
        prestamos: 'Préstamos', usuarios: 'Usuarios' }[seccion] || seccion;

  // Cargar datos según sección
    const loaders = {
    dashboard: cargarDashboard,
    libros:    cargarLibros,
    prestamos: cargarPrestamos,
    usuarios:  cargarUsuarios,
    };
    if (loaders[seccion]) loaders[seccion]();
};

// ── DASHBOARD ──
const cargarDashboard = async () => {
    try {
    const [librosRes, prestamosRes, usuariosRes] = await Promise.all([
        Libros.getAll(),
        Prestamos.getActivos(),
        Usuarios.getAll(),
    ]);
    const libros    = librosRes.data    || [];
    const prestamos = prestamosRes.data || [];
    const usuarios  = usuariosRes.data  || [];

    document.getElementById('stat-libros').textContent      = libros.length;
    document.getElementById('stat-disponibles').textContent = libros.filter(l => l.stock_disp > 0).length;
    document.getElementById('stat-prestamos').textContent   = prestamos.length;
    document.getElementById('stat-usuarios').textContent    = usuarios.length;

    document.getElementById('tabla-prestamos-recientes').innerHTML =
        renderTablaPrestamos(prestamos.slice(0, 5));
    } catch (err) {
    mostrarToast(err.message, 'error');
    }
};

// ── LIBROS ──
const cargarLibros = async () => {
    try {
    const res = await Libros.getAll();
    document.getElementById('tabla-libros').innerHTML = renderTablaLibros(res.data || []);
    } catch (err) {
    mostrarToast(err.message, 'error');
    }
};

const buscarLibros = async (termino) => {
    try {
    if (termino.length < 2) return cargarLibros();
    const res = await Libros.buscar(termino);
    document.getElementById('tabla-libros').innerHTML = renderTablaLibros(res.data || []);
    } catch (err) {
    mostrarToast(err.message, 'error');
    }
};

const editarLibro = async (id) => {
    try {
    const res = await Libros.getById(id);
    libroEditandoId = id;
    abrirModal('Editar libro', formLibro(res.data));
    } catch (err) {
    mostrarToast(err.message, 'error');
    }
};

const guardarLibro = async (id) => {
    const datos = {
    isbn:         document.getElementById('f-isbn').value.trim(),
    titulo:       document.getElementById('f-titulo').value.trim(),
    autor_id:     parseInt(document.getElementById('f-autor').value),
    categoria_id: parseInt(document.getElementById('f-categoria').value),
    editorial:    document.getElementById('f-editorial').value.trim(),
    anio_pub:     document.getElementById('f-anio').value || null,
    stock_total:  parseInt(document.getElementById('f-stock').value) || 1,
    ubicacion:    document.getElementById('f-ubicacion').value.trim(),
    };

    if (!datos.isbn || !datos.titulo || !datos.autor_id || !datos.categoria_id) {
    mostrarToast('Completa los campos obligatorios', 'error');
    return;
    }

    try {
    if (id) {
        await Libros.update(id, datos);
        mostrarToast('Libro actualizado correctamente');
    } else {
        datos.stock_disp = datos.stock_total;
        await Libros.create(datos);
        mostrarToast('Libro creado correctamente');
    }
    cerrarModal();
    cargarLibros();
    } catch (err) {
        mostrarToast(err.message, 'error');
    }
};

const eliminarLibro = async (id) => {
    if (!confirm('¿Eliminar este libro?')) return;
    try {
    await Libros.delete(id);
    mostrarToast('Libro eliminado');
    cargarLibros();
    } catch (err) {
        mostrarToast(err.message, 'error');
    }
};

// ── PRÉSTAMOS ──
const cargarPrestamos = async () => {
    try {
    const res = await Prestamos.getActivos();
    document.getElementById('tabla-prestamos').innerHTML = renderTablaPrestamos(res.data || []);
    } catch (err) {
    mostrarToast(err.message, 'error');
    }
};

const guardarPrestamo = async () => {
    const datos = {
    libro_id:         parseInt(document.getElementById('f-libro-id').value),
    usuario_id:       parseInt(document.getElementById('f-usuario-id').value),
    fecha_devolucion: document.getElementById('f-fecha-dev').value,
    };
    if (!datos.libro_id || !datos.usuario_id || !datos.fecha_devolucion) {
    mostrarToast('Completa todos los campos', 'error');
    return;
    }
    try {
    await Prestamos.create(datos);
    mostrarToast('Préstamo registrado correctamente');
    cerrarModal();
    cargarPrestamos();
    } catch (err) {
    mostrarToast(err.message, 'error');
    }
};

const devolverLibro = async (id) => {
    if (!confirm('¿Confirmar devolución?')) return;
    try {
    await Prestamos.devolver(id);
    mostrarToast('Libro devuelto correctamente');
    cargarPrestamos();
    } catch (err) {
    mostrarToast(err.message, 'error');
    }
};

// ── USUARIOS ──
const cargarUsuarios = async () => {
    try {
    const res = await Usuarios.getAll();
    document.getElementById('tabla-usuarios').innerHTML = renderTablaUsuarios(res.data || []);
    } catch (err) {
    mostrarToast(err.message, 'error');
    }
};

const guardarUsuario = async () => {
    const datos = {
    nombre:   document.getElementById('f-nombre').value.trim(),
    email:    document.getElementById('f-email-u').value.trim(),
    password: document.getElementById('f-pass-u').value,
    rol_id:   parseInt(document.getElementById('f-rol').value),
    };
    if (!datos.nombre || !datos.email || !datos.password) {
    mostrarToast('Completa todos los campos', 'error');
    return;
    }
    try {
    await Auth.registro(datos);
    mostrarToast('Usuario registrado correctamente');
    cerrarModal();
    cargarUsuarios();
    } catch (err) {
    mostrarToast(err.message, 'error');
    }
};

const eliminarUsuario = async (id) => {
    if (!confirm('¿Eliminar este usuario?')) return;
    try {
    await Usuarios.delete(id);
    mostrarToast('Usuario eliminado');
    cargarUsuarios();
    } catch (err) {
    mostrarToast(err.message, 'error');
    }
};

// ── UTILIDADES ──
const toggleSidebar = () => {
    document.getElementById('sidebar').classList.toggle('abierto');
};

const limpiarErrores = () => {
    document.getElementById('err-email').textContent = '';
    document.getElementById('err-pass').textContent  = '';
    document.getElementById('login-error').classList.add('oculto');
};

// ── TOGGLE PASSWORD ──
document.getElementById('toggle-pass')?.addEventListener('click', () => {
    const input = document.getElementById('login-password');
    input.type  = input.type === 'password' ? 'text' : 'password';
});