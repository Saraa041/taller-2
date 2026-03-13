// ============================================
// SISTEMA DE AUTENTICACIÓN Y USUARIOS
// ============================================

// Usuarios predefinidos en el sistema
const usuariosPredefinidos = [
    { usuario: 'admin', password: 'admin123', nombre: 'Administrador' },
    { usuario: 'usuario', password: '1234', nombre: 'Usuario Demo' },
    { usuario: 'demo', password: 'demo', nombre: 'Demo User' }
];

// Inicializar usuarios en localStorage si no existen
function inicializarUsuarios() {
    if (!localStorage.getItem('usuarios')) {
        localStorage.setItem('usuarios', JSON.stringify(usuariosPredefinidos));
    }
}

// Verificar si hay sesión activa al cargar la página
function verificarSesion() {
    const usuarioActivo = localStorage.getItem('usuarioActivo');
    if (usuarioActivo) {
        mostrarContenidoPrincipal();
    }
}

// Manejo del formulario de LOGIN
document.getElementById('formLogin').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const usuario = document.getElementById('inputUser').value;
    const password = document.getElementById('inputPassword').value;
    
    const usuarios = JSON.parse(localStorage.getItem('usuarios'));
    const usuarioEncontrado = usuarios.find(u => u.usuario === usuario && u.password === password);
    
    if (usuarioEncontrado) {
        localStorage.setItem('usuarioActivo', usuario);
        alert('¡Bienvenido ' + usuarioEncontrado.nombre + '!');
        mostrarContenidoPrincipal();
        document.getElementById('formLogin').reset();
    } else {
        alert('Usuario o contraseña incorrectos');
    }
});

// Manejo del formulario de REGISTRO
document.getElementById('formRegistro').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const nombre = document.getElementById('inputNombre').value;
    const email = document.getElementById('inputEmail').value;
    const usuario = document.getElementById('inputUserReg').value;
    const password = document.getElementById('inputPasswordReg').value;
    const confirmPassword = document.getElementById('inputConfirmPassword').value;
    
    // Validaciones
    if (usuario.length < 4) {
        alert('El usuario debe tener al menos 4 caracteres');
        return;
    }
    
    if (password.length < 6) {
        alert('La contraseña debe tener al menos 6 caracteres');
        return;
    }
    
    if (password !== confirmPassword) {
        alert('Las contraseñas no coinciden');
        return;
    }
    
    // Verificar si el usuario ya existe
    const usuarios = JSON.parse(localStorage.getItem('usuarios'));
    if (usuarios.find(u => u.usuario === usuario)) {
        alert('El usuario ya existe');
        return;
    }
    
    // Agregar nuevo usuario
    usuarios.push({ usuario, password, nombre, email });
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    
    alert('¡Cuenta creada exitosamente! Ya puedes iniciar sesión');
    document.getElementById('formRegistro').reset();
    document.getElementById('login-tab').click(); // Cambiar a tab de login
});

// Link para volver al login desde registro
document.getElementById('linkLogin').addEventListener('click', function(e) {
    e.preventDefault();
    document.getElementById('login-tab').click();
});

// Función para mostrar contenido principal después del login
function mostrarContenidoPrincipal() {
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('mainContent').style.display = 'block';
    document.getElementById('btnAgregar').style.display = 'block';
    document.getElementById('btnLogout').style.display = 'block';
    document.getElementById('btnLogin').style.display = 'none';
    cargarPeliculas();
}

// Botón de LOGOUT
document.getElementById('btnLogout').addEventListener('click', function() {
    localStorage.removeItem('usuarioActivo');
    document.getElementById('loginSection').style.display = 'flex';
    document.getElementById('mainContent').style.display = 'none';
    document.getElementById('btnAgregar').style.display = 'none';
    document.getElementById('btnLogout').style.display = 'none';
    document.getElementById('btnLogin').style.display = 'block';
});

// Botón de LOGIN en navbar (por si alguien cierra sesión)
document.getElementById('btnLogin').addEventListener('click', function() {
    document.getElementById('loginSection').style.display = 'flex';
});

// ============================================
// SISTEMA DE PELÍCULAS (CRUD)
// ============================================

// Películas iniciales
const peliculasIniciales = [
    {
        id: 1,
        titulo: 'Inception',
        genero: 'Ciencia Ficción',
        director: 'Christopher Nolan',
        ano: 2010,
        calificacion: 8.8,
        descripcion: 'Un ladrón que roba secretos corporativos a través del uso de tecnología de sueños compartidos.',
        imagen: 'https://m.media-amazon.com/images/I/81p+xe8cbnL._AC_SY679_.jpg'
    },
    {
        id: 2,
        titulo: 'The Dark Knight',
        genero: 'Acción',
        director: 'Christopher Nolan',
        ano: 2008,
        calificacion: 9.0,
        descripcion: 'Batman debe enfrentarse al caos desatado por el Joker en Gotham City.',
        imagen: 'https://m.media-amazon.com/images/I/91KkWf50SoL._AC_SY679_.jpg'
    },
    {
        id: 3,
        titulo: 'Interstellar',
        genero: 'Ciencia Ficción',
        director: 'Christopher Nolan',
        ano: 2014,
        calificacion: 8.6,
        descripcion: 'Un grupo de exploradores viaja a través de un agujero de gusano en el espacio.',
        imagen: 'https://m.media-amazon.com/images/I/91obuWzA3XL._AC_SY679_.jpg'
    },
    {
        id: 4,
        titulo: 'Parasite',
        genero: 'Drama',
        director: 'Bong Joon-ho',
        ano: 2019,
        calificacion: 8.5,
        descripcion: 'Una familia pobre se infiltra en la vida de una familia rica con consecuencias inesperadas.',
        imagen: 'https://m.media-amazon.com/images/I/91sustZfOPL._AC_SY679_.jpg'
    },
    {
        id: 5,
        titulo: 'The Shawshank Redemption',
        genero: 'Drama',
        director: 'Frank Darabont',
        ano: 1994,
        calificacion: 9.3,
        descripcion: 'Dos hombres encarcelados forjan una amistad a lo largo de varios años.',
        imagen: 'https://m.media-amazon.com/images/I/51NiGlapXlL._AC_.jpg'
    },
    {
        id: 6,
        titulo: 'Pulp Fiction',
        genero: 'Drama',
        director: 'Quentin Tarantino',
        ano: 1994,
        calificacion: 8.9,
        descripcion: 'Las vidas de dos sicarios, un boxeador y una pareja de bandidos se entrelazan.',
        imagen: 'https://m.media-amazon.com/images/I/71c05lTE03L._AC_SY679_.jpg'
    }
];

// Inicializar películas en localStorage
function inicializarPeliculas() {
    if (!localStorage.getItem('peliculas')) {
        localStorage.setItem('peliculas', JSON.stringify(peliculasIniciales));
    }
}

// Variable global para edición
let peliculaEditando = null;

// Cargar y mostrar películas
function cargarPeliculas() {
    const peliculas = JSON.parse(localStorage.getItem('peliculas')) || [];
    const busqueda = document.getElementById('inputBuscar').value.toLowerCase();
    const generoFiltro = document.getElementById('selectGenero').value;
    
    // FILTRAR películas según búsqueda y género
    const peliculasFiltradas = peliculas.filter(pelicula => {
        const coincideBusqueda = pelicula.titulo.toLowerCase().includes(busqueda) ||
                                 pelicula.director.toLowerCase().includes(busqueda) ||
                                 pelicula.descripcion.toLowerCase().includes(busqueda);
        
        const coincedeGenero = generoFiltro === '' || pelicula.genero === generoFiltro;
        
        return coincideBusqueda && coincedeGenero;
    });
    
    // Mostrar en grid principal
    mostrarPeliculasGrid(peliculasFiltradas);
    
    // Mostrar en slider (solo las más recientes - últimas 10)
    const peliculasRecientes = [...peliculas].sort((a, b) => b.ano - a.ano).slice(0, 10);
    mostrarPeliculasSlider(peliculasRecientes);
}

// Mostrar películas en el GRID principal
function mostrarPeliculasGrid(peliculas) {
    const grid = document.getElementById('gridPeliculas');
    const sinResultados = document.getElementById('sinResultados');
    
    if (peliculas.length === 0) {
        grid.innerHTML = '';
        sinResultados.style.display = 'block';
        return;
    }
    
    sinResultados.style.display = 'none';
    grid.innerHTML = peliculas.map(pelicula => `
        <div class="col-md-6 col-lg-4 col-xl-3">
            <div class="movie-card">
                <img src="${pelicula.imagen}" alt="${pelicula.titulo}" class="movie-image" onerror="this.src='https://via.placeholder.com/300x450?text=Sin+Imagen'">
                <div class="movie-content">
                    <h5 class="movie-title">${pelicula.titulo}</h5>
                    <span class="movie-genre">${pelicula.genero}</span>
                    <p class="movie-meta">
                        <i class="bi bi-person-fill"></i> ${pelicula.director}<br>
                        <i class="bi bi-calendar-fill"></i> ${pelicula.ano}
                    </p>
                    <div class="movie-rating">
                        <i class="bi bi-star-fill"></i> ${pelicula.calificacion}/10
                    </div>
                    <p class="movie-description">${pelicula.descripcion}</p>
                    <div class="movie-actions">
                        <button class="btn btn-info btn-sm" onclick="verDetalles(${pelicula.id})">
                            <i class="bi bi-eye"></i> Ver
                        </button>
                        <button class="btn btn-warning btn-sm" onclick="editarPelicula(${pelicula.id})">
                            <i class="bi bi-pencil"></i> Editar
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="eliminarPelicula(${pelicula.id})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// Mostrar películas en el SLIDER
function mostrarPeliculasSlider(peliculas) {
    const carousel = document.getElementById('carouselMovies');
    
    carousel.innerHTML = peliculas.map(pelicula => `
        <div class="slider-movie-card" onclick="verDetalles(${pelicula.id})">
            <img src="${pelicula.imagen}" alt="${pelicula.titulo}" onerror="this.src='https://via.placeholder.com/180x250?text=Sin+Imagen'">
            <div class="slider-movie-info">
                <h6>${pelicula.titulo}</h6>
                <small class="text-muted">${pelicula.ano}</small>
            </div>
        </div>
    `).join('');
}

// Función para scroll del slider
function scrollSlider(direccion) {
    const carousel = document.getElementById('carouselMovies');
    const scrollAmount = 200;
    carousel.scrollBy({
        left: direccion * scrollAmount,
        behavior: 'smooth'
    });
}

// AGREGAR nueva película
document.getElementById('btnAgregar').addEventListener('click', function() {
    peliculaEditando = null;
    document.getElementById('modalTitulo').textContent = 'Agregar Película';
    document.getElementById('formPelicula').reset();
});

// GUARDAR película (agregar o editar)
document.getElementById('btnGuardarPelicula').addEventListener('click', function() {
    const titulo = document.getElementById('inputTitulo').value;
    const genero = document.getElementById('inputGenero').value;
    const director = document.getElementById('inputDirector').value;
    const ano = parseInt(document.getElementById('inputAno').value);
    const calificacion = parseFloat(document.getElementById('inputCalificacion').value);
    const descripcion = document.getElementById('inputDescripcion').value;
    const imagen = document.getElementById('inputImagen').value;
    
    // Validar que todos los campos estén llenos
    if (!titulo || !genero || !director || !ano || !calificacion || !descripcion || !imagen) {
        alert('Por favor completa todos los campos');
        return;
    }
    
    const peliculas = JSON.parse(localStorage.getItem('peliculas')) || [];
    
    if (peliculaEditando) {
        // EDITAR película existente
        const index = peliculas.findIndex(p => p.id === peliculaEditando);
        peliculas[index] = {
            id: peliculaEditando,
            titulo,
            genero,
            director,
            ano,
            calificacion,
            descripcion,
            imagen
        };
        alert('Película actualizada exitosamente');
    } else {
        // AGREGAR nueva película
        const nuevaPelicula = {
            id: Date.now(), // ID único basado en timestamp
            titulo,
            genero,
            director,
            ano,
            calificacion,
            descripcion,
            imagen
        };
        peliculas.push(nuevaPelicula);
        alert('Película agregada exitosamente');
    }
    
    localStorage.setItem('peliculas', JSON.stringify(peliculas));
    cargarPeliculas();
    
    // Cerrar modal
    bootstrap.Modal.getInstance(document.getElementById('modalPelicula')).hide();
});

// EDITAR película
function editarPelicula(id) {
    const peliculas = JSON.parse(localStorage.getItem('peliculas'));
    const pelicula = peliculas.find(p => p.id === id);
    
    if (pelicula) {
        peliculaEditando = id;
        document.getElementById('modalTitulo').textContent = 'Editar Película';
        document.getElementById('inputTitulo').value = pelicula.titulo;
        document.getElementById('inputGenero').value = pelicula.genero;
        document.getElementById('inputDirector').value = pelicula.director;
        document.getElementById('inputAno').value = pelicula.ano;
        document.getElementById('inputCalificacion').value = pelicula.calificacion;
        document.getElementById('inputDescripcion').value = pelicula.descripcion;
        document.getElementById('inputImagen').value = pelicula.imagen;
        
        // Abrir modal
        new bootstrap.Modal(document.getElementById('modalPelicula')).show();
    }
}

// ELIMINAR película
function eliminarPelicula(id) {
    if (confirm('¿Estás seguro de eliminar esta película?')) {
        let peliculas = JSON.parse(localStorage.getItem('peliculas'));
        peliculas = peliculas.filter(p => p.id !== id);
        localStorage.setItem('peliculas', JSON.stringify(peliculas));
        cargarPeliculas();
        alert('Película eliminada');
    }
}

// VER DETALLES de película
function verDetalles(id) {
    const peliculas = JSON.parse(localStorage.getItem('peliculas'));
    const pelicula = peliculas.find(p => p.id === id);
    
    if (pelicula) {
        document.getElementById('detallesTitulo').textContent = pelicula.titulo;
        document.getElementById('detallesImagen').src = pelicula.imagen;
        document.getElementById('detallesGenero').textContent = pelicula.genero;
        document.getElementById('detallesDirector').textContent = pelicula.director;
        document.getElementById('detallesAno').textContent = pelicula.ano;
        document.getElementById('detallesCalificacion').textContent = pelicula.calificacion;
        document.getElementById('detallesDescripcion').textContent = pelicula.descripcion;
        
        new bootstrap.Modal(document.getElementById('modalDetalles')).show();
    }
}

// ============================================
// BUSCADOR Y FILTRO (Nota 4.5 y 5.0)
// ============================================

// Event listener para el BUSCADOR
document.getElementById('inputBuscar').addEventListener('input', function() {
    cargarPeliculas();
});

// Event listener para el FILTRO de género
document.getElementById('selectGenero').addEventListener('change', function() {
    cargarPeliculas();
});

// ============================================
// INICIALIZACIÓN
// ============================================

// Ejecutar al cargar la página
window.addEventListener('DOMContentLoaded', function() {
    inicializarUsuarios();
    inicializarPeliculas();
    verificarSesion();
});