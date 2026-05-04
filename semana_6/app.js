let carrito = JSON.parse(sessionStorage.getItem("carrito")) || [];
let auth0Client;

// ---------------- AUTH0 ----------------

const configureAuth0 = async () => {
    try {
        console.log("Cargando Auth0...");
        console.log("window.auth0 =", window.auth0);

        if (!window.auth0 || !window.auth0.Auth0Client) {
            console.error("Auth0 no cargó correctamente ❌");
            return;
        }

        auth0Client = new window.auth0.Auth0Client({
            domain: "dev-fkufyuxcoz72tbrn.us.auth0.com",
            clientId: "w8M9L2vtt0lnpLkZLUncRAu8pW7yhSkh",
            authorizationParams: {
                redirect_uri: window.location.origin + "/semana_6/index.html"
            }
        });

        console.log("Auth0 inicializado ✔");

    } catch (error) {
        console.error("Error Auth0:", error);
    }
};

// ---------------- LOGIN ----------------

async function login() {
    if (!auth0Client) return;
    await auth0Client.loginWithRedirect();
}

// ---------------- LOGOUT ----------------

async function logout() {
    if (!auth0Client) return;

    await auth0Client.logout({
        logoutParams: {
            returnTo: window.location.origin + "/semana_6/index.html"
        }
    });
}

// ---------------- USUARIO ----------------

async function mostrarUsuario() {
    if (!auth0Client) return;

    const isAuthenticated = await auth0Client.isAuthenticated();

    if (isAuthenticated) {
        const user = await auth0Client.getUser();

        document.getElementById("usuario").innerHTML =
            `<h3>Bienvenido, ${user.name} </h3>`;

        document.getElementById("loginBtn").style.display = "none";
        document.getElementById("logoutBtn").style.display = "inline";

    } else {
        document.getElementById("usuario").innerHTML =
            `<h3>No has iniciado sesión</h3>`;

        document.getElementById("loginBtn").style.display = "inline";
        document.getElementById("logoutBtn").style.display = "none";
    }
}

// ---------------- CARRITO ----------------

async function agregarCarrito(nombre, precio) {

    if (!auth0Client) return;

    const isAuthenticated = await auth0Client.isAuthenticated();

    if (!isAuthenticated) {
        alert(" Debes iniciar sesión para agregar productos");
        return;
    }

    let producto = carrito.find(p => p.nombre === nombre);

    if (producto) {
        producto.cantidad++;
    } else {
        carrito.push({ nombre, precio, cantidad: 1 });
    }

    sessionStorage.setItem("carrito", JSON.stringify(carrito));
    mostrarCarrito();
}

// ---------------- ELIMINAR PRODUCTO ----------------

function eliminarProducto(index) {
    carrito.splice(index, 1);
    sessionStorage.setItem("carrito", JSON.stringify(carrito));
    mostrarCarrito();
}

// ---------------- MOSTRAR CARRITO ----------------

function mostrarCarrito() {
    let contenedor = document.getElementById("carrito");
    contenedor.innerHTML = "";

    let total = 0;

    carrito.forEach((p, index) => {
        contenedor.innerHTML += `
            <p>
                ${p.nombre} x${p.cantidad} - $${p.precio * p.cantidad}
                <button onclick="eliminarProducto(${index})">❌</button>
            </p>
        `;
        total += p.precio * p.cantidad;
    });

    contenedor.innerHTML += `<h3>Total: $${total}</h3>`;
}

// ---------------- COMPRA ----------------

function finalizarCompra(event) {
    event.preventDefault();

    let nombre = document.getElementById("nombre").value;
    let direccion = document.getElementById("direccion").value;

    let total = 0;
    let resumen = "";

    carrito.forEach(p => {
        resumen += `<p>${p.nombre} x${p.cantidad}</p>`;
        total += p.precio * p.cantidad;
    });

    document.getElementById("mensaje").innerHTML = `
        <h2>Compra realizada</h2>
        <p>${nombre} - ${direccion}</p>
        ${resumen}
        <h3>Total: $${total}</h3>
    `;

    carrito = [];
    sessionStorage.clear();
    mostrarCarrito();
}

// ---------------- INICIO ----------------

window.onload = async function () {
    console.log("INICIANDO APP...");

    await configureAuth0();

    if (window.location.search.includes("code=")) {
        await auth0Client.handleRedirectCallback();
        window.history.replaceState({}, document.title, "/semana_6/index.html");
    }

    mostrarCarrito();
    await mostrarUsuario();
};