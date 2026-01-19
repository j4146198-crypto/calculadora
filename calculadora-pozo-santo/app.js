// Datos EXACTOS de la tabla (Imagen 2)
const DATA = {
    clasico: {
        120: {
            label: "LOTE CLÁSICO 120 m²",
            listPrice: 84870,
            contadoPrice: 70870,
            totalPrice: 80800,
            inicial: 5900,
            cuotas: {
                1: { normal: 6242, doble: 5350 },
                2: { normal: 3121, doble: 2675 },
                3: { normal: 2081, doble: 1783 },
                4: { normal: 1560, doble: 1338 },
                5: { normal: 1248, doble: 1070 },
            },
        },
        140: {
            label: "LOTE CLÁSICO 140 m²",
            listPrice: 99015,
            contadoPrice: 85015,
            totalPrice: 94915,
            inicial: 5900,
            cuotas: {
                1: { normal: 7418, doble: 6358 },
                2: { normal: 3709, doble: 3179 },
                3: { normal: 2473, doble: 2119 },
                4: { normal: 1854, doble: 1590 },
                5: { normal: 1484, doble: 1272 },
            },
        },
        200: {
            label: "LOTE CLÁSICO 200 m²",
            listPrice: 141450,
            contadoPrice: 127450,
            totalPrice: 137350,
            inicial: 5900,
            cuotas: {
                1: { normal: 10954, doble: 9389 },
                2: { normal: 5477, doble: 4695 },
                3: { normal: 3651, doble: 3130 },
                4: { normal: 2739, doble: 2347 },
                5: { normal: 2191, doble: 1878 },
            },
        },
    },
    premium: {
        120: {
            label: "LOTE PREMIUM 120 m² (Esquina Club House, Comercial)",
            listPrice: 95280,
            contadoPrice: 81280,
            totalPrice: 91180,
            inicial: 5900,
            cuotas: {
                1: { normal: 7107, doble: 6091 },
                2: { normal: 3533, doble: 3036 },
                3: { normal: 2369, doble: 2030 },
                4: { normal: 1777, doble: 1523 },
                5: { normal: 1421, doble: 1218 },
            },
        },
        140: {
            label: "LOTE PREMIUM 140 m² (Esquina Club House, Comercial)",
            listPrice: 111160,
            contadoPrice: 97160,
            totalPrice: 107060, // (precio total financiado en la tabla)
            inicial: 5900,
            cuotas: {
                // La tabla muestra meses: 12, 24, 36, 48, 60
                1: { normal: 8430, doble: 7226 },  // 12 meses
                2: { normal: 4215, doble: 3613 },  // 24 meses
                3: { normal: 2810, doble: 2409 },  // 36 meses
                4: { normal: 2108, doble: 1806 },  // 48 meses
                5: { normal: 1686, doble: 1445 },  // 60 meses
            },
            customPlazosLabel: {
                1: "12 meses",
                2: "24 meses",
                3: "36 meses",
                4: "48 meses",
                5: "60 meses",
            }
        },
        200: {
            label: "LOTE PREMIUM 200 m² (Esquina Club House, Comercial)",
            listPrice: 158800,
            contadoPrice: 144800,
            totalPrice: 154700,
            inicial: 5900,
            cuotas: {
                1: { normal: 12400, doble: 10629 },
                2: { normal: 6200, doble: 5314 },
                3: { normal: 4133, doble: 3543 },
                4: { normal: 3100, doble: 2657 },
                5: { normal: 2480, doble: 2126 },
            },
        },
    }
};

const fmt = new Intl.NumberFormat("es-PE");
const money = (n) => `S/ ${fmt.format(n)}`;

let tipo = "clasico";

// UI refs
const btnClasico = document.getElementById("btnClasico");
const btnPremium = document.getElementById("btnPremium");
const selMetraje = document.getElementById("selMetraje");
const inInicial = document.getElementById("inInicial");
const btnCalcular = document.getElementById("btnCalcular");

const msgInicial = document.getElementById("msgInicial");
const msgGeneral = document.getElementById("msgGeneral");

const badgeTipo = document.getElementById("badgeTipo");
const badgeMetraje = document.getElementById("badgeMetraje");

const kpiLista = document.getElementById("kpiLista");
const kpiContado = document.getElementById("kpiContado");
const kpiTotal = document.getElementById("kpiTotal");
const kpiInicial = document.getElementById("kpiInicial");

const tbodyCuotas = document.getElementById("tbodyCuotas");
const bigContado = document.getElementById("bigContado");

function setTipo(next) {
    tipo = next;
    btnClasico.classList.toggle("is-active", tipo === "clasico");
    btnPremium.classList.toggle("is-active", tipo === "premium");
    badgeTipo.textContent = (tipo === "clasico") ? "CLÁSICO" : "PREMIUM";
    hideMsg(msgGeneral);
    calcular(); // recalcula al cambiar tipo
}

function showMsg(el, text) {
    el.textContent = text;
    el.hidden = false;
}

function hideMsg(el) {
    el.hidden = true;
    el.textContent = "";
}

function validarInicial(tablaInicial) {
    const val = Number(inInicial.value || 0);
    if (!Number.isFinite(val) || val <= 0) {
        showMsg(msgInicial, "Ingresa una inicial válida.");
        return false;
    }
    if (val !== tablaInicial) {
        showMsg(msgInicial, `Aviso: La tabla vigente usa inicial ${money(tablaInicial)}. Tus cuotas exactas corresponden a esa inicial.`);
        return true; // no bloqueamos, solo avisamos
    }
    hideMsg(msgInicial);
    return true;
}

function calcular() {
    hideMsg(msgGeneral);

    const m2 = Number(selMetraje.value);
    badgeMetraje.textContent = `${m2} m²`;

    const pack = DATA[tipo]?.[m2];
    if (!pack) {
        showMsg(msgGeneral, "No hay datos para esa combinación (tipo/metraje).");
        return;
    }

    validarInicial(pack.inicial);

    // KPIs
    kpiLista.textContent = money(pack.listPrice);
    kpiContado.textContent = money(pack.contadoPrice);
    kpiTotal.textContent = money(pack.totalPrice);
    kpiInicial.textContent = money(pack.inicial);

    // Cuotas
    tbodyCuotas.innerHTML = "";

    for (let year = 1; year <= 5; year++) {
        const q = pack.cuotas[year];
        if (!q) continue;

        const tr = document.createElement("tr");

        const labelPlazo = pack.customPlazosLabel?.[year] || `${year} año${year > 1 ? "s" : ""}`;

        const tdPlazo = document.createElement("td");
        tdPlazo.textContent = labelPlazo;

        const tdNormal = document.createElement("td");
        tdNormal.textContent = money(q.normal);

        const tdDoble = document.createElement("td");
        tdDoble.textContent = money(q.doble);

        tr.appendChild(tdPlazo);
        tr.appendChild(tdNormal);
        tr.appendChild(tdDoble);

        tbodyCuotas.appendChild(tr);
    }

    bigContado.textContent = money(pack.contadoPrice);
}

// Events
btnClasico.addEventListener("click", () => setTipo("clasico"));
btnPremium.addEventListener("click", () => setTipo("premium"));

selMetraje.addEventListener("change", calcular);
inInicial.addEventListener("input", () => {
    const m2 = Number(selMetraje.value);
    const pack = DATA[tipo]?.[m2];
    if (pack) validarInicial(pack.inicial);
});

btnCalcular.addEventListener("click", calcular);

// Init
calcular();
