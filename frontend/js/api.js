// frontend/js/api.js

const API_URL = 'http://localhost:3000/api';

// ── Obtener token del localStorage ──
const getToken = () => localStorage.getItem('token');

// ── Función base para todas las peticiones ──
const request = async (endpoint, options = {}) => {
    const headers = { 'Content-Type': 'application/json' };
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const config = { ...options, headers };

    try {
    const res  = await fetch(`${API_URL}${endpoint}`, config);
    const data = await res.json();

    if (!res.ok) throw new Error(data.mensaje || 'Error en la petición');
    return data;
    } catch (err) {
    throw err;
    }
};

// ── AUTH ──
const Auth = {
    login:   (body) => request('/auth/login',    { method: 'POST', body: JSON.stringify(body) }),
    registro:(body) => request('/auth/registro', { method: 'POST', body: JSON.stringify(body) }),
};

// ── LIBROS ──
const Libros = {
    getAll:  ()       => request('/libros'),
    getById: (id)     => request(`/libros/${id}`),
    buscar:  (q)      => request(`/libros/buscar?q=${encodeURIComponent(q)}`),
    create:  (body)   => request('/libros',    { method: 'POST',   body: JSON.stringify(body) }),
    update:  (id, b)  => request(`/libros/${id}`, { method: 'PUT', body: JSON.stringify(b) }),
    delete:  (id)     => request(`/libros/${id}`, { method: 'DELETE' }),
};

// ── PRESTAMOS ──
const Prestamos = {
    getAll:    ()   => request('/prestamos'),
    getActivos:()   => request('/prestamos/activos'),
    create:    (b)  => request('/prestamos',           { method: 'POST', body: JSON.stringify(b) }),
    devolver:  (id) => request(`/prestamos/${id}/devolver`, { method: 'PUT' }),
    };

// ── USUARIOS ──
const Usuarios = {
    getAll:  ()      => request('/usuarios'),
    getById: (id)    => request(`/usuarios/${id}`),
    delete:  (id)    => request(`/usuarios/${id}`, { method: 'DELETE' }),
};