<<<<<<< HEAD
import { db } from "./firebase.js";
import {
    collection,
    addDoc,
    getDocs,
    doc,
    updateDoc,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

=======
// ── Estado ──
>>>>>>> b678614 (primera version)
let clientes = [];
let clienteActual = null;

<<<<<<< HEAD
// LOGIN
document.getElementById("btnLogin").addEventListener("click", login);

function login() {
    const pass = document.getElementById("password").value;

    if (pass === "1234") {
        document.getElementById("login").style.display = "none";
        document.getElementById("app").style.display = "block";
        obtenerClientes();
    } else {
        Swal.fire("Error", "Clave incorrecta", "error");
    }
}

// LOGOUT
document.getElementById("btnLogout").addEventListener("click", () => {
    document.getElementById("login").style.display = "block";
    document.getElementById("app").style.display = "none";
});

// CREAR CLIENTE
function crearCliente(nombre, monto, interes, plan) {
    const total = monto + (monto * interes / 100);

    return {
        nombre,
        monto,
        interes,
        total,
        plan,
        pagado: 0,
        restante: total,
        pagos: []
    };
}

// FIREBASE
async function guardarCliente(cliente) {
    await addDoc(collection(db, "clientes"), cliente);
}

async function obtenerClientes() {
    const snapshot = await getDocs(collection(db, "clientes"));

    clientes = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    }));

    renderizar();
}

async function actualizar(cliente) {
    await updateDoc(doc(db, "clientes", cliente.id), cliente);
}

async function eliminarCliente(id) {
    await deleteDoc(doc(db, "clientes", id));
    obtenerClientes();
}

window.eliminarCliente = eliminarCliente;

// AGREGAR CLIENTE
document.getElementById("btnAgregar").addEventListener("click", async () => {
    const nombre = document.getElementById("nombre").value;
    const monto = parseFloat(document.getElementById("monto").value);
    const interes = parseFloat(document.getElementById("interes").value);
    const plan = document.getElementById("plan").value;

    if (!nombre || !monto || !interes) {
        Swal.fire("Error", "Completa los campos", "error");
        return;
    }

    const nuevo = crearCliente(nombre, monto, interes, plan);

    await guardarCliente(nuevo);
    obtenerClientes();

    document.getElementById("nombre").value = "";
    document.getElementById("monto").value = "";
    document.getElementById("interes").value = "";
});

// PAGOS
window.agregarPago = function (id) {
    const cliente = clientes.find(c => c.id === id);

    Swal.fire({
        title: "Registrar pago",
        input: "number"
    }).then(async res => {
        if (res.isConfirmed) {
            const monto = parseFloat(res.value);

            cliente.pagado += monto;
            cliente.restante = cliente.total - cliente.pagado;

            cliente.pagos.push({
                monto,
                fecha: new Date().toLocaleDateString()
            });

            await actualizar(cliente);
            obtenerClientes();
        }
    });
};

// RENDER
function renderizar(filtro = "") {
    const cont = document.getElementById("clientes");
    cont.innerHTML = "";

    clientes
        .filter(c => c.nombre.toLowerCase().includes(filtro.toLowerCase()))
        .forEach(c => {
            const div = document.createElement("div");
            div.className = "cliente";

            div.innerHTML = `
        <h3>${c.nombre}</h3>
        <p>Total: $${c.total}</p>
        <p class="pagado">Pagado: $${c.pagado}</p>
        <p class="restante">Restante: $${c.restante}</p>

        <button class="btn-pago" onclick="agregarPago('${c.id}')">Pago</button>
        <button class="btn-eliminar" onclick="eliminarCliente('${c.id}')">Eliminar</button>

        <div class="historial">
          ${c.pagos.map(p => `<div>${p.fecha} - $${p.monto}</div>`).join("")}
        </div>
      `;

            cont.appendChild(div);
        });
}

// BUSCADOR
document.getElementById("buscador").addEventListener("input", e => {
    renderizar(e.target.value);
});
=======
// ── Utils ──
const fmt = n => '$' + Number(n).toLocaleString('es-AR');
const ahora = () => new Date().toLocaleString('es-AR');
const uid = () => 'c_' + Date.now();

// ── Storage ──
const guardar = () => localStorage.setItem('pf_clientes', JSON.stringify(clientes));
const cargar = () => JSON.parse(localStorage.getItem('pf_clientes') || '[]');

// ── Lógica ──
const calcularTotal = (m,i) => m + (m*i/100);

function crearCliente(nombre,monto,interes,tipo){
    return {
        id: uid(),
        nombre,
        monto,
        interes,
        tipoPago: tipo,
        totalDevolver: calcularTotal(monto,interes),
        totalPagado: 0,
        historial: [],
        fecha: ahora()
    }
}

function restante(c){
    return c.totalDevolver - c.totalPagado;
}

// ── Render ──
function renderCliente(c){
    const div = document.createElement('div');
    div.className = 'cliente-card';

    div.innerHTML = `
        <div class="cliente-nombre">${c.nombre}</div>
        <div class="cliente-sub">
            <span class="tag-plan">${c.tipoPago}</span>
            <span class="tag-fecha">${c.fecha}</span>
        </div>

        <div class="card-datos">
            <div class="dato">Prestado: ${fmt(c.monto)}</div>
            <div class="dato">Total: ${fmt(c.totalDevolver)}</div>
            <div class="dato">Pagado: <span class="verde">${fmt(c.totalPagado)}</span></div>
            <div class="dato">Restante: <span class="rojo">${fmt(restante(c))}</span></div>
        </div>

        <div class="card-acciones">
            <button class="btn-pago" onclick="abrirPago('${c.id}')">Pagar</button>
            <button class="btn-hist" onclick="toggleHist('${c.id}')">Ver pagos</button>
            <button class="btn-del" onclick="abrirEliminar('${c.id}')">Eliminar</button>
        </div>

        <div class="historial-wrap" id="hist-${c.id}">
            ${renderHistorial(c)}
        </div>
    `;

    return div;
}

function renderHistorial(c){
    if(!c.historial.length) return `<p class="hist-empty">Sin pagos</p>`;

    return c.historial.map(p => `
        <div class="hist-item">
            <span>${p.fecha}</span>
            <span class="hist-monto">${fmt(p.monto)}</span>
        </div>
    `).join('');
}

function render(){
    const cont = document.getElementById('lista-clientes');
    cont.innerHTML = '';
    clientes.forEach(c => cont.appendChild(renderCliente(c)));

    document.getElementById('stat-total').textContent = clientes.length;
    document.getElementById('stat-cobrado').textContent = fmt(clientes.reduce((s,c)=>s+c.totalPagado,0));
    document.getElementById('stat-pendiente').textContent = fmt(clientes.reduce((s,c)=>s+restante(c),0));
}

// ── FORM ──
document.getElementById('btn-agregar').onclick = () => {

    const nombre = inpNombre.value.trim();
    const monto = parseFloat(inpMonto.value);
    const interes = parseFloat(inpInteres.value);
    const tipo = inpTipo.value;

    if(!nombre || monto<=0) return toast('Datos inválidos');

    const c = crearCliente(nombre,monto,interes,tipo);
    clientes.push(c);
    guardar();
    render();

    inpNombre.value='';
    inpMonto.value='';
    inpInteres.value='';

    toast('Cliente agregado');
}

// ── INPUTS ──
const inpNombre = document.getElementById('inp-nombre');
const inpMonto = document.getElementById('inp-monto');
const inpInteres = document.getElementById('inp-interes');
const inpTipo = document.getElementById('inp-tipo');

// ── BUSCADOR ──
document.getElementById('buscador').oninput = e => {
    const val = e.target.value.toLowerCase();
    const filtrados = clientes.filter(c => c.nombre.toLowerCase().includes(val));

    const cont = document.getElementById('lista-clientes');
    cont.innerHTML = '';
    filtrados.forEach(c => cont.appendChild(renderCliente(c)));
}

// ── PAGOS ──
function abrirPago(id){
    clienteActual = clientes.find(c=>c.id===id);
    document.getElementById('modal-pago').classList.add('active');
    document.getElementById('mpago-sub').innerText = clienteActual.nombre;
}

document.getElementById('mpago-cancel').onclick = cerrarPago;

function cerrarPago(){
    document.getElementById('modal-pago').classList.remove('active');
}

document.getElementById('mpago-confirm').onclick = () => {
    const monto = parseFloat(document.getElementById('mpago-monto').value);

    if(!monto || monto<=0) return;

    clienteActual.totalPagado += monto;
    clienteActual.historial.push({fecha: ahora(), monto});

    guardar();
    render();
    cerrarPago();
}

// ── ELIMINAR ──
function abrirEliminar(id){
    clienteActual = id;
    document.getElementById('modal-del').classList.add('active');
}

document.getElementById('mdel-cancel').onclick = ()=> {
    document.getElementById('modal-del').classList.remove('active');
}

document.getElementById('mdel-confirm').onclick = ()=> {
    clientes = clientes.filter(c=>c.id!==clienteActual);
    guardar();
    render();
    document.getElementById('modal-del').classList.remove('active');
}

// ── HISTORIAL ──
function toggleHist(id){
    document.getElementById('hist-'+id).classList.toggle('open');
}

// ── TOAST ──
function toast(msg){
    const t = document.getElementById('toast');
    t.innerText = msg;
    t.classList.add('show');
    setTimeout(()=>t.classList.remove('show'),2000);
}
function enviarWhatsApp(id) {
    const c = clientes.find(x => x.id === id);
    if (!c) return;

    const deuda = restante(c);

    const mensaje = `📊 *Resumen de tu préstamo*

👤 Cliente: ${c.nombre}

💰 Total: ${fmt(c.totalDevolver)}
✅ Pagado: ${fmt(c.totalPagado)}
⏳ Restante: ${deuda > 0 ? fmt(deuda) : '🎉 ¡Saldado!'}

Gracias por mantenerte al día 🙌`;

    const url = `https://wa.me/?text=${encodeURIComponent(mensaje)}`;

    window.open(url, "_blank");
}
// ── INIT ──
clientes = cargar();
render();
>>>>>>> b678614 (primera version)
