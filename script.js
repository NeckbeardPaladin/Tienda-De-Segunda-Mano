document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('#year').forEach(function(el) {
        el.textContent = new Date().getFullYear();
    });

    const searchInputs = document.querySelectorAll('.busqueda input');
    const searchButtons = document.querySelectorAll('.busqueda button');

    searchInputs.forEach(function(input, index) {
        const button = searchButtons[index];
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') realizarBusqueda(input.value);
        });
        if (button) {
            button.addEventListener('click', function() {
                realizarBusqueda(input.value);
            });
        }
    });

    inicializarModal();
    inicializarCategorias();

    const params = new URLSearchParams(window.location.search);
    const consulta = params.get('q') || params.get('categoria') || '';
    if (consulta) {
        searchInputs.forEach(function(input) {
            input.value = consulta;
        });
    }

    if (document.querySelector('.productos .grid-productos')) {
        cargarProductos(consulta);
    }
    if (document.querySelector('.perfil-listados .grid-productos')) {
        cargarPerfil();
    }
});

function realizarBusqueda(termino) {
    if (!termino || termino.trim() === '') {
        alert('Por favor ingresa un término de búsqueda');
        return;
    }
    if (document.querySelector('.productos .grid-productos')) {
        cargarProductos(termino.trim());
        return;
    }
    window.location.href = 'index.html?q=' + encodeURIComponent(termino.trim());
}

function imagenProducto(producto) {
    return producto.imagen_url || 'imagenes/producto1.jpg';
}

function precioProducto(producto) {
    const valor = Number(producto.precio);
    return Number.isFinite(valor) ? '$' + valor.toFixed(2) : String(producto.precio || '');
}

function escapeHtml(texto) {
    return String(texto || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/"/g, '&quot;');
}

async function cargarProductos(filtro) {
    const grid = document.querySelector('.productos .grid-productos');
    if (!grid) return;

    const params = new URLSearchParams();
    const valor = (filtro || '').trim();
    if (valor) {
        if (['Electrónica', 'Ropa y Accesorios', 'Hogar y Cocina', 'Libros y Música', 'Juguetes y Videojuegos', 'Deportes', 'Automotriz', 'Arte y Antigüedades'].indexOf(valor) >= 0) {
            params.set('categoria', valor);
        } else {
            params.set('q', valor);
        }
    }

    try {
        const respuesta = await fetch('/api/productos?' + params.toString());
        const data = await respuesta.json();
        if (!data.success) throw new Error(data.message);
        renderProductos(grid, data.productos || [], valor);
    } catch (error) {
        console.error(error);
        grid.innerHTML = '<p class="busqueda-vacia">No se pudieron cargar los productos. Revisa la conexión a Neon.</p>';
    }
}

function renderProductos(grid, productos, filtro) {
    if (!productos.length) {
        grid.innerHTML = '<p class="busqueda-vacia">No se encontraron productos' + (filtro ? ' para "' + escapeHtml(filtro) + '"' : '') + '.</p>';
        return;
    }

    grid.innerHTML = productos.map(function(producto) {
        return '<article class="producto">' +
            '<img src="' + escapeHtml(imagenProducto(producto)) + '" alt="' + escapeHtml(producto.nombre) + '">' +
            '<div class="producto-info">' +
            '<h3>' + escapeHtml(producto.nombre) + '</h3>' +
            '<p class="producto-precio">' + escapeHtml(precioProducto(producto)) + '</p>' +
            '<p class="producto-estado">Estado: ' + escapeHtml(producto.estado) + '</p>' +
            '<p class="producto-categoria">' + escapeHtml(producto.categoria) + '</p>' +
            '</div>' +
            '<button type="button" class="btn-detalles" data-id="' + producto.id + '">Ver Detalles</button>' +
            '</article>';
    }).join('');
}

async function cargarPerfil() {
    try {
        const respuesta = await fetch('/api/perfil');
        const data = await respuesta.json();
        if (!data.success) throw new Error(data.message);

        const usuario = data.usuario || {};
        const stats = data.estadisticas || {};
        const nombreEl = document.querySelector('.perfil-datos h3');
        const emailEl = document.querySelector('.perfil-email');
        const fechaEl = document.querySelector('.perfil-fecha');
        const avatarEl = document.querySelector('.avatar-placeholder');
        const statNums = document.querySelectorAll('.stat-numero');

        if (nombreEl) nombreEl.textContent = usuario.nombre || 'Usuario';
        if (emailEl) emailEl.textContent = usuario.email || '';
        if (fechaEl && usuario.fecha_registro) {
            const fecha = new Date(usuario.fecha_registro);
            fechaEl.textContent = 'Miembro desde: ' + fecha.toLocaleDateString('es-PR', { month: 'long', year: 'numeric' });
        }
        if (avatarEl) {
            avatarEl.textContent = (usuario.nombre || 'U').split(' ').map(function(p) { return p[0]; }).join('').slice(0, 2).toUpperCase();
        }
        if (statNums[0]) statNums[0].textContent = stats.publicados || 0;
        if (statNums[1]) statNums[1].textContent = stats.vendidos || 0;
        if (statNums[2]) statNums[2].textContent = stats.calificacion || '4.8';

        const grid = document.querySelector('.perfil-listados .grid-productos');
        if (!grid) return;
        const productos = data.productos || [];
        if (!productos.length) {
            grid.innerHTML = '<p class="busqueda-vacia">Aún no has publicado artículos.</p>';
            return;
        }

        grid.innerHTML = productos.map(function(producto) {
            const badge = producto.vendido
                ? '<p class="producto-estado-badge vendido">Vendido</p>'
                : '<p class="producto-estado-badge">En Venta</p>';
            const acciones = producto.vendido
                ? '<div class="producto-acciones"><button type="button" class="btn-accion btn-ver" data-id="' + producto.id + '">Ver</button></div>'
                : '<div class="producto-acciones"><button type="button" class="btn-accion btn-ver" data-id="' + producto.id + '">Ver</button>' +
                  '<button type="button" class="btn-accion btn-eliminar" data-id="' + producto.id + '">Eliminar</button></div>';
            return '<article class="producto">' +
                '<img src="' + escapeHtml(imagenProducto(producto)) + '" alt="' + escapeHtml(producto.nombre) + '">' +
                '<div class="producto-info">' +
                '<h4>' + escapeHtml(producto.nombre) + '</h4>' +
                '<p class="producto-precio">' + escapeHtml(precioProducto(producto)) + '</p>' +
                badge +
                '</div>' + acciones + '</article>';
        }).join('');

        grid.querySelectorAll('.btn-eliminar').forEach(function(boton) {
            boton.addEventListener('click', async function() {
                if (!confirm('¿Eliminar este artículo?')) return;
                const del = await fetch('/api/productos/' + boton.dataset.id, { method: 'DELETE' });
                const result = await del.json();
                if (result.success) cargarPerfil();
                else alert(result.message || 'No se pudo eliminar');
            });
        });
        grid.querySelectorAll('.btn-ver').forEach(function(boton) {
            boton.addEventListener('click', function() {
                mostrarDetalle(boton.dataset.id);
            });
        });
    } catch (error) {
        console.error(error);
        const grid = document.querySelector('.perfil-listados .grid-productos');
        if (grid) grid.innerHTML = '<p class="busqueda-vacia">No se pudo cargar el perfil.</p>';
    }
}

function inicializarModal() {
    if (document.querySelector('.modal-overlay')) return;
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = '<div class="modal-contenido" role="dialog" aria-modal="true">' +
        '<img id="modal-imagen" alt="">' +
        '<h3 id="modal-titulo"></h3>' +
        '<p class="producto-precio" id="modal-precio"></p>' +
        '<p class="modal-meta" id="modal-meta"></p>' +
        '<p id="modal-descripcion"></p>' +
        '<div class="modal-acciones">' +
        '<button type="button" class="btn-publicar" id="modal-contactar">Contactar vendedor</button>' +
        '<button type="button" class="btn-cancelar" id="modal-cerrar">Cerrar</button>' +
        '</div></div>';
    document.body.appendChild(overlay);

    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) overlay.classList.remove('visible');
    });
    overlay.querySelector('#modal-cerrar').addEventListener('click', function() {
        overlay.classList.remove('visible');
    });
    overlay.querySelector('#modal-contactar').addEventListener('click', function() {
        alert('Mensaje enviado al vendedor. (Simulación)');
        overlay.classList.remove('visible');
    });

    document.addEventListener('click', function(e) {
        const boton = e.target.closest('.btn-detalles');
        if (!boton) return;
        if (boton.dataset.id) {
            mostrarDetalle(boton.dataset.id);
            return;
        }
        document.getElementById('modal-imagen').style.display = 'none';
        document.getElementById('modal-titulo').textContent = boton.dataset.nombre || 'Producto';
        document.getElementById('modal-precio').textContent = boton.dataset.precio || '';
        document.getElementById('modal-meta').textContent =
            (boton.dataset.estado ? 'Estado: ' + boton.dataset.estado : '') +
            (boton.dataset.categoria ? ' · ' + boton.dataset.categoria : '');
        document.getElementById('modal-descripcion').textContent = boton.dataset.descripcion || '';
        overlay.classList.add('visible');
    });
}

async function mostrarDetalle(id) {
    try {
        const respuesta = await fetch('/api/productos/' + id);
        const data = await respuesta.json();
        if (!data.success) throw new Error(data.message);
        const producto = data.producto;
        const imagenEl = document.getElementById('modal-imagen');
        imagenEl.src = imagenProducto(producto);
        imagenEl.alt = producto.nombre;
        imagenEl.style.display = 'block';
        document.getElementById('modal-titulo').textContent = producto.nombre;
        document.getElementById('modal-precio').textContent = precioProducto(producto);
        document.getElementById('modal-meta').textContent =
            'Estado: ' + producto.estado + ' · ' + producto.categoria +
            (producto.ubicacion ? ' · ' + producto.ubicacion : '') +
            (producto.vendedor ? ' · ' + producto.vendedor : '');
        document.getElementById('modal-descripcion').textContent = producto.descripcion;
        document.querySelector('.modal-overlay').classList.add('visible');
    } catch (error) {
        alert('No se pudo cargar el detalle del producto');
    }
}

function inicializarCategorias() {
    document.querySelectorAll('.btn-explorar').forEach(function(boton) {
        boton.addEventListener('click', function() {
            const card = boton.closest('.categoria-card');
            const nombre = card ? card.querySelector('h3').textContent : '';
            window.location.href = 'index.html?categoria=' + encodeURIComponent(nombre);
        });
    });
    document.querySelectorAll('.popular-badge').forEach(function(badge) {
        badge.addEventListener('click', function() {
            window.location.href = 'index.html?categoria=' + encodeURIComponent(badge.textContent.trim());
        });
    });
}

function prevenirDobleEnvio(formulario) {
    const botonSubmit = formulario.querySelector('button[type="submit"]');
    if (botonSubmit) {
        botonSubmit.disabled = true;
        const original = botonSubmit.textContent;
        botonSubmit.textContent = 'Enviando...';
        setTimeout(function() {
            botonSubmit.disabled = false;
            botonSubmit.textContent = original;
        }, 3000);
    }
}

function validarEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
