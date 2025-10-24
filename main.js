//inicializo variables
let suma = 0
let productos = ""
let carritoSeleccionados = [] // gaurda historial de prodcutos seleccionados
const carritoGuardado = JSON.parse(localStorage.getItem("carrito"))
if (carritoGuardado && carritoGuardado.length > 0) {
    carritoSeleccionados = carritoGuardado
    actualizarCarritoEnPantalla()  // muestra carrito actual en pantalla
}  // recupero carrito anterior

// clases individuales
class Mate {
    constructor(id, modelo, precio, marca, color) {
        this.id = id
        this.modelo = modelo
        this.precio = precio
        this.marca = marca
        this.color = color
    }

    mostrar_catalogo_mates() {
        return `#${this.id} - ${this.modelo} - ${this.marca} - ${this.color} - $${this.precio}`
    }

    getPrecio() {
        return this.precio
    }
}

class Vaso {
    constructor(id, modelo, precio, marca, color) {
        this.id = id
        this.modelo = modelo
        this.precio = precio
        this.marca = marca
        this.color = color
    }

    mostrar_catalogo_vasos() {
        return `#${this.id} - ${this.modelo} - ${this.marca} - ${this.color} - $${this.precio}`
    }

    getPrecio() {
        return this.precio
    }
}

class Termo {
    constructor(id, modelo, precio, marca, color) {
        this.id = id
        this.modelo = modelo
        this.precio = precio
        this.marca = marca
        this.color = color
    }

    mostrar_catalogo_termos() {
        return `#${this.id} - ${this.modelo} - ${this.marca} - ${this.color} - $${this.precio}`
    }

    getPrecio() {
        return this.precio
    }
}

// arreglos
let arreglo_mates = []
let arreglo_vasos = []
let arreglo_termos = []

//cargar de datos con asincronismo 
async function cargarProductos() {
    try {
        const resp = await fetch("productos.json")
        const datos = await resp.json()
        
// transforma datos en objetos de las clases correspondientes
        arreglo_mates = datos.mates.map(m => new Mate(m.id, m.modelo, m.precio, m.marca, m.color))
        arreglo_vasos = datos.vasos.map(v => new Vaso(v.id, v.modelo, v.precio, v.marca, v.color))
        arreglo_termos = datos.termos.map(t => new Termo(t.id, t.modelo, t.precio, t.marca, t.color))

        Swal.fire({
            icon: 'success',
            title: 'Productos cargados correctamente',
            showConfirmButton: false,
            timer: 1500
        });

        inicializarSelects()
    } catch (error) {
        Swal.fire({
            icon: 'error',
            title: 'Error al cargar productos',
            text: error.message
        });
    }
}

//mostrar catálogo
function mostrar_catalogo_mates() {
    return arreglo_mates.map(m => m.mostrar_catalogo_mates()).join("\n")
}
//Eventos y DOM
//botón Ver Mates, Ver Vasos, Ver Termos
document.getElementById("btnMates").addEventListener("click", () => {
    let catalogo = document.getElementById("catalogo")
    catalogo.innerText += "\n" + mostrar_catalogo_mates()
})
document.getElementById("btnVasos").addEventListener("click", () => {
    let catalogo = document.getElementById("catalogo")
    catalogo.innerText += "\n" + arreglo_vasos.map(v => v.mostrar_catalogo_vasos()).join("\n")
})

document.getElementById("btnTermos").addEventListener("click", () => {
    let catalogo = document.getElementById("catalogo")
    catalogo.innerText += "\n" + arreglo_termos.map(t => t.mostrar_catalogo_termos()).join("\n")
})


document.getElementById("btnVaciarCarrito").addEventListener("click", () => {
    vaciarCarrito()
})

//ordenamiento de productos
function ordenarProductos(array, orden){
    const copia = [...array]  // copia para no modificar original

    if (orden === "asc"){
        return copia.sort((a, b) => a.precio - b.precio) 
    }

    if (orden === "des"){
        return copia.sort((a, b) => b.precio - a.precio) 
    }
    else{
        return copia 
    }
}

//selects para elegir productos
function inicializarSelects() {
    crearSelect(arreglo_mates, "selec_mate", "Mate")
    crearSelect(arreglo_vasos, "selec_vaso", "Vaso")
    crearSelect(arreglo_termos, "selec_termo", "Termo")
}

function crearSelect(arreglo, idSelect, tipo) {
    const select = document.getElementById(idSelect)
    select.innerHTML = "";

    const opcionDefault = document.createElement("option")
    opcionDefault.text = `Seleccionar ${tipo}...`
    opcionDefault.disabled = true
    opcionDefault.selected = true
    select.appendChild(opcionDefault)

    // agregar opciones del arreglo
    arreglo.forEach(item => {
        let option = document.createElement("option")
        option.value = item.id
        option.text = `${item.modelo} - ${item.color}`
        select.appendChild(option)
    });

    manejarSeleccion(select, arreglo, tipo)
}

function vaciarCarrito() {
    carritoSeleccionados = [] //vacía el arreglo en memoria
    localStorage.removeItem("carrito") //borra el carrito guardado en localStorage
    catalogo.innerHTML += `<p><em>Carrito vaciado.</em></p>` //mensaje en pantalla
    console.log("Carrito vaciado")
}

function manejarSeleccion(select, arreglo, tipo) {
    select.addEventListener("change", () => {
        let seleccionado = arreglo.find(item => item.id == select.value)
        
        // agregar al carrito acumulativo
        carritoSeleccionados.push(seleccionado);  //agregar al arreglo del carrito
        console.log("Carrito actual:", carritoSeleccionados)

        // guardar en localStorage
        localStorage.setItem("carrito", JSON.stringify(carritoSeleccionados));

        // mostrar en pantalla y actualizar total
        actualizarCarritoEnPantalla();

        select.value = ""
    })
}

function mostrarCarritoFinal() { //muestra productos seleccionados y suma total
    let catalogo = document.getElementById("catalogo")
    catalogo.innerHTML = "" //limpiamos la pantalla antes de mostrar

    if(carritoSeleccionados.length === 0){
        catalogo.innerHTML = `<p><em>El carrito está vacío.</em></p>`
        return;
    }

    let listaProductos = carritoSeleccionados
        .map(p => `${p.modelo} - ${p.color} - $${p.precio}`)
        .join("<br>")

    let total = carritoSeleccionados.reduce((acum, p) => acum + p.precio, 0);

    catalogo.innerHTML = `<p><strong>Productos en el carrito:</strong><br>${listaProductos}<br><strong>Total: $${total}</strong></p>`
}

document.getElementById("btnFinalizar").addEventListener("click", () => {
    mostrarCarritoFinal();
})

function actualizarCarritoEnPantalla() {
    let catalogo = document.getElementById("catalogo")
    catalogo.innerHTML = "" // limpiar antes de mostrar
    if(carritoSeleccionados.length === 0){
        catalogo.innerHTML = `<p><em>El carrito está vacío.</em></p>`
        return;
    }

    let listaProductos = carritoSeleccionados
        .map(p => `${p.modelo} - ${p.color} - $${p.precio}`)
        .join("<br>")

    let total = carritoSeleccionados.reduce((acum, p) => acum + p.precio, 0)

    catalogo.innerHTML = `<p><strong>Carrito actual:</strong><br>${listaProductos}<br><strong>Total: $${total}</strong></p>`
}

//Inicio carga asincrónica
cargarProductos()
