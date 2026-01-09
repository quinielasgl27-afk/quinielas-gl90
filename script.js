// 🔗 URL DE TU GOOGLE APPS SCRIPT
const SHEET_URL = "https://script.google.com/macros/s/AKfycbyXNzrO_XgZJPfphx1jls6MvEAkghVza3_7BtmV4CACnfjiMC6BzkL2QPMUUlOKE0Cv/exec";

// ==============================
// DATOS DE PARTIDOS
// ==============================
const partidosData = [
  "Milan vs Florentina",
  "Inter de Milán vs Napoli",
  "Heerenveen vs Feyenoord",
  "SC Telstar vs Ajax",
  "Bayern de Múnich vs Wolfsburgo",
  "Pumas vs Querétaro",
  "Atl. San Luis vs Tigres"
];

let quinielas = [];
let seleccionActual = [];

const cont = document.getElementById("partidos");

// ==============================
// PINTAR PARTIDOS
// ==============================
partidosData.forEach((p, i) => {
  cont.innerHTML += `
    <div class="partido">
      <span>${p.split(" vs ")[0]}</span>
      <div>
        <button onclick="sel(${i},'L',this)">L</button>
        <button onclick="sel(${i},'E',this)">E</button>
        <button onclick="sel(${i},'V',this)">V</button>
      </div>
      <span>${p.split(" vs ")[1]}</span>
    </div>
  `;
});

// ==============================
// SELECCIONAR L - E - V
// ==============================
function sel(i, v, btn) {
  seleccionActual[i] = v;
  btn.parentNode.querySelectorAll("button")
    .forEach(b => b.classList.remove("seleccionado"));
  btn.classList.add("seleccionado");
}

// ==============================
// AGREGAR QUINIELA (GUARDA EN SHEETS)
// ==============================
function agregar() {
  const nombre = document.getElementById("nombre").value;
  if (!nombre) return alert("Ingresa tu nombre");

  quinielas.push({ nombre, seleccionActual: [...seleccionActual] });

  guardarEnSheet(nombre); // 👈 GUARDA EN GOOGLE SHEETS

  actualizar();
  mostrarRegistros();
  limpiar();
  document.getElementById("nombre").value = "";
}

// ==============================
// CALCULAR TOTAL
// ==============================
function calcularTotal(cantidad) {
  if (cantidad >= 6) {
    return Math.floor(cantidad / 6) * 100 +
      Math.floor((cantidad % 6) / 3) * 50 +
      (cantidad % 3) * 10;
  } else if (cantidad >= 3) {
    return Math.floor(cantidad / 3) * 50 +
      (cantidad % 3) * 10;
  }
  return cantidad * 10;
}

// ==============================
// ACTUALIZAR TOTALES Y WHATSAPP
// ==============================
function actualizar() {
  document.getElementById("totalQ").innerText = quinielas.length;
  document.getElementById("totalP").innerText = calcularTotal(quinielas.length);

  let texto = "Quiniela Quinielas GL\n\n";
  quinielas.forEach(q => {
    texto += `${q.nombre}: ${q.seleccionActual.join("-")}\n`;
  });

  document.getElementById("whatsapp").href =
    "https://wa.me/522731180394?text=" + encodeURIComponent(texto);
}

// ==============================
function mostrarRegistros() {
  const r = document.getElementById("registros");
  r.innerHTML = "";
  quinielas.forEach((q, i) => {
    r.innerHTML += `<p>${i + 1}. <b>${q.nombre}</b> → ${q.seleccionActual.join(" - ")}</p>`;
  });
}

// ==============================
function limpiar() {
  seleccionActual = [];
  document.querySelectorAll(".partido button")
    .forEach(b => b.classList.remove("seleccionado"));
}

// ==============================
function aleatorio() {
  seleccionActual = [];
  document.querySelectorAll(".partido").forEach((p, i) => {
    const r = Math.floor(Math.random() * 3);
    const botones = p.querySelectorAll("button");
    botones.forEach(b => b.classList.remove("seleccionado"));
    botones[r].classList.add("seleccionado");
    seleccionActual[i] = ["L", "E", "V"][r];
  });
}

// ==============================
function reiniciar() {
  quinielas = [];
  seleccionActual = [];
  document.getElementById("registros").innerHTML = "";
  actualizar();
  limpiar();
}

// ==============================
// CONTADOR
// ==============================
function contador() {
  const cierre = new Date("2026-01-09T20:00:00");
  setInterval(() => {
    const diff = cierre - new Date();
    const h = Math.floor(diff / 3600000);
    document.getElementById("contador").innerText = "Faltan: " + h + " hrs";
  }, 1000);
}

// ==============================
// GUARDAR EN GOOGLE SHEETS
// ==============================
function guardarEnSheet(nombre) {
  const data = {
    nombre: nombre,
    pronosticos: seleccionActual.join("-"),
    totalQ: quinielas.length,
    totalP: calcularTotal(quinielas.length)
  };

  fetch(SHEET_URL, {
    method: "POST",
    body: JSON.stringify(data)
  })
  .then(res => res.json())
  .then(() => console.log("Guardado en Sheets"))
  .catch(err => console.error("Error:", err));
}

// ==============================
contador();
actualizar();
mostrarRegistros();
