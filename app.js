import { db } from "./firebase.js";
import {
    collection,
    addDoc,
    getDocs,
    doc,
    updateDoc,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

let clientes = [];
let clienteActual = null;

// ── UTILS ──
const fmt = n => '$' + Number(n).toLocaleString('es-AR');
const ahora = () => new Date().toLocaleString('es-AR');

// ── LOGIN ──
document.getElementById("btnLogin").onclick = () => {
    const pass = document.getElementById("password").value;

    if (pass === "1234") {
        document.getElementById("login").style.display = "none";
        document.getElementById("app").style.display = "block";
        obtenerClientes();
    } else {
        Swal.fire("Error", "Clave incorrecta", "error");
    }
};

document.getElementById("btnLogout").onclick = () => {
    document.getElementById("login").style.display = "block";
    document.getElementById("app").style.display = "none";
};

// ── CREAR CLIENTE ──
function crearCliente(nombre, monto, interes, plan) {
    const total = monto + (monto * interes / 100);

    return {
        nombre,
        monto,
        interes,
        plan,
        total,
        pagado: 0,
        pagos: [],
        fecha: ahora()
    };
}

function restante(c) {
    return Math.max(0, c.total - c.pagado);
}

// ── FIREBASE ──
async function guardarCliente(cliente) {
    await addDoc(collection(db, "clientes"), cliente);
}

async function obtenerClientes() {
    const snapshot = await getDocs(collection(db, "clientes"));

    clientes = snapshot.docs.map(doc => {
        const data = doc.data();

        return {
            id: doc.id,
            nombre: data.nombre || "Sin nombre",
            monto: Number(data.monto) || 0,
            interes: Number(data.interes) || 0,
            total: Number(data.total) || 0,
            pagado: Number(data.pagado) || 0,
            pagos: data.pagos || [],
            plan: data.plan || "Sin plan",
            fecha: data.fecha || ""
        };
    });

    render();
}
async function actualizar(cliente) {
    await updateDoc(doc(db, "clientes", cliente.id), cliente);
}

async function eliminarCliente(id) {
    await deleteDoc(doc(db, "clientes", id));
    obtenerClientes();
}

window.eliminarCliente = eliminarCliente;

// ── WHATSAPP 🔥 ──
window.enviarWhatsApp = function (id) {
    const c = clientes.find(x => x.id === id);

    const mensaje = `📊 *Resumen de tu préstamo*

👤 Cliente: ${c.nombre}

💰 Total: ${fmt(c.total)}
✅ Pagado: ${fmt(c.pagado)}
⏳ Restante: ${restante(c) > 0 ? fmt(restante(c)) : '🎉 ¡Saldado!'}

Gracias 🙌`;

    const url = `https://wa.me/?text=${encodeURIComponent(mensaje)}`;
    window.open(url, '_blank');
};

// ── AGREGAR CLIENTE ──
document.getElementById("form-cliente").addEventListener("submit", async e => {
    e.preventDefault();

    const nombre = document.getElementById("inp-nombre").value.trim();
    const monto = parseFloat(document.getElementById("inp-monto").value);
    const interes = parseFloat(document.getElementById("inp-interes").value);
    const plan = document.getElementById("inp-tipo").value;

    if (!nombre || monto <= 0) {
        return Swal.fire("Error", "Datos inválidos", "error");
    }

    const nuevo = crearCliente(nombre, monto, interes, plan);

    await guardarCliente(nuevo);
    obtenerClientes();

    e.target.reset();
});

// ── PAGOS ──
window.abrirPago = function (id) {
    clienteActual = clientes.find(c => c.id === id);

    Swal.fire({
        title: `Pago de ${clienteActual.nombre}`,
        input: "number",
        confirmButtonText: "Registrar",
        preConfirm: val => {
            const monto = parseFloat(val);

            if (!val || isNaN(monto) || monto <= 0) {
                Swal.showValidationMessage("Monto inválido");
                return false;
            }

            if (monto > restante(clienteActual)) {
                Swal.showValidationMessage("Supera la deuda");
                return false;
            }

            return monto;
        }
    }).then(async res => {
        if (!res.isConfirmed) return;

        const monto = res.value;

        clienteActual.pagado += monto;

        clienteActual.pagos.push({
            fecha: ahora(),
            monto
        });

        await actualizar(clienteActual);
        obtenerClientes();

        Swal.fire("OK", "Pago registrado", "success");
    });
};

// ── RENDER PRO 🔥 ──
function renderCliente(c) {
    const div = document.createElement("div");
    div.className = "cliente-card";

    const porcentaje = (c.pagado / c.total) * 100;

    const estado =
        restante(c) <= 0 ? "ok" :
        restante(c) < c.total * 0.3 ? "casi" : "pend";

    const estadoTexto =
        estado === "ok" ? "Saldado" :
        estado === "casi" ? "Casi listo" : "Pendiente";

    div.innerHTML = `
        <div class="card-head">
            <div class="avatar-name">
                <div class="avatar">${c.nombre.charAt(0)}</div>
                <div>
                    <div class="cname">${c.nombre}</div>
                    <div class="csub">${c.plan} · ${c.fecha}</div>
                </div>
            </div>
            <div class="cbadge ${estado}">${estadoTexto}</div>
        </div>

        <div class="prog-bar">
            <div class="prog-fill" style="width:${porcentaje}%"></div>
        </div>

        <div class="prog-meta">
            <span>Progreso</span>
            <span>${Math.round(porcentaje)}%</span>
        </div>

        <div class="datos-grid">
            <div class="dato-mini">
                <div class="dato-mini-lbl">Total</div>
                <div class="dato-mini-val">${fmt(c.total)}</div>
            </div>

            <div class="dato-mini">
                <div class="dato-mini-lbl">Pagado</div>
                <div class="dato-mini-val verde">${fmt(c.pagado)}</div>
            </div>

            <div class="dato-mini">
                <div class="dato-mini-lbl">Restante</div>
                <div class="dato-mini-val rojo">${fmt(restante(c))}</div>
            </div>

            <div class="dato-mini">
                <div class="dato-mini-lbl">Interés</div>
                <div class="dato-mini-val dorado">${c.interes}%</div>
            </div>
        </div>

        <div class="restante-row">
            <span class="restante-lbl">Deuda</span>
            <span class="restante-val ${restante(c) <= 0 ? 'verde' : 'rojo'}">
                ${restante(c) <= 0 ? '✔️ Pagado' : fmt(restante(c))}
            </span>
        </div>

        <div class="acciones">
            <button class="btn-sm primary" onclick="abrirPago('${c.id}')">💳 Pagar</button>
            <button class="btn-sm" onclick="toggleHist('${c.id}')">📋 Ver</button>
            <button class="btn-sm" onclick="enviarWhatsApp('${c.id}')">📲</button>
            <button class="btn-sm danger" onclick="eliminarCliente('${c.id}')">🗑</button>
        </div>

        <div class="historial-wrap" id="hist-${c.id}">
            <div class="hist-titulo">Historial</div>
            ${
                c.pagos.length
                ? c.pagos.map(p => `
                    <div class="hist-item">
                        <span class="hist-fecha">${p.fecha}</span>
                        <span class="hist-monto">${fmt(p.monto)}</span>
                    </div>
                `).join("")
                : `<div class="hist-empty">Sin pagos</div>`
            }
        </div>
    `;

    return div;
}

// ── RENDER GENERAL ──
function render(filtro = "") {
    const cont = document.getElementById("lista-clientes");
    cont.innerHTML = "";

    const filtrados = clientes.filter(c =>
        c.nombre.toLowerCase().includes(filtro.toLowerCase())
    );

    filtrados.forEach(c => cont.appendChild(renderCliente(c)));

    document.getElementById("stat-total").textContent = clientes.length;
    document.getElementById("stat-cobrado").textContent = fmt(clientes.reduce((s, c) => s + c.pagado, 0));
    document.getElementById("stat-pendiente").textContent = fmt(clientes.reduce((s, c) => s + restante(c), 0));
}
// ── TOGGLE HISTORIAL 🔥 ──
window.toggleHist = function(id){
    const el = document.getElementById("hist-" + id);
    if (el) {
        el.classList.toggle("open");
    }
};
// ── BUSCADOR ──
document.getElementById("buscador").addEventListener("input", e => {
    render(e.target.value);
});