let lastDeletedEmployee = null;
let saveTimeout = null;
let snowActive = true;

// Datos iniciales por defecto
const defaultEmployees = [
    { name: "Hamlet Enrique Julian Moni", shifts: ["T", "T", "M", "T", "M", "Libre", "T"] },
    { name: "Juan De Dios Lopez Santana", shifts: ["Libre", "Libre", "T", "M", "T", "M", "Libre"] },
    { name: "Sandy Mejía Ramírez", shifts: ["M", "M", "T", "M", "Libre", "T", "M"] },
    { name: "Hector Luis Ramirez Montas", shifts: ["T", "M", "Libre", "T", "M", "M", "T"] },
    { name: "Dionchiz Solano Mercedes", shifts: ["M", "T", "M", "Libre", "T", "T", "M"] }
];

document.addEventListener("DOMContentLoaded", () => {
    const startDateInput = document.getElementById("start-date");
    const btnAddRow = document.getElementById("btn-add-row");
    const btnPDF = document.getElementById("btn-pdf");
    const btnUndo = document.getElementById("btn-undo");
    const btnSnow = document.getElementById("btn-snow");
    const undoToast = document.getElementById("undo-toast");

    // 1. Iniciar efecto de nieve navideña
    createSnowflakes();

    btnSnow.addEventListener("click", () => {
        const snowContainer = document.getElementById("snow-container");
        snowActive = !snowActive;
        snowContainer.style.display = snowActive ? "block" : "none";
    });

    // 2. Cargar datos de la tabla (guardados o por defecto)
    loadTableData();

    // 3. Cargar y configurar fecha inicial
    const savedDate = localStorage.getItem("schedule-start-date");
    if (savedDate) {
        startDateInput.value = savedDate;
    }
    updateScheduleDates(startDateInput.value);

    startDateInput.addEventListener("change", (e) => {
        updateScheduleDates(e.target.value);
        localStorage.setItem("schedule-start-date", e.target.value);
        triggerSaveAnimation();
    });

    // 4. Botón para agregar nueva fila (+)
    btnAddRow.addEventListener("click", () => {
        addNewRow("", Array(7).fill("M"));
        saveTableData();
    });

    // 5. Botón para deshacer eliminación
    btnUndo.addEventListener("click", () => {
        if (lastDeletedEmployee) {
            addNewRow(lastDeletedEmployee.name, lastDeletedEmployee.shifts);
            saveTableData();
            lastDeletedEmployee = null;
            undoToast.classList.add("hidden");
        }
    });

    // 6. Botón para generar PDF
    btnPDF.addEventListener("click", () => {
        window.print();
    });
});

// Genera copos de nieve suaves en pantalla
function createSnowflakes() {
    const snowContainer = document.getElementById("snow-container");
    const flakes = ["❄", "❅", "❆", "•"];
    
    for (let i = 0; i < 35; i++) {
        const flake = document.createElement("div");
        flake.className = "snowflake";
        flake.textContent = flakes[Math.floor(Math.random() * flakes.length)];
        flake.style.left = Math.random() * 100 + "vw";
        flake.style.fontSize = (Math.random() * 12 + 10) + "px";
        flake.style.animationDuration = (Math.random() * 6 + 6) + "s";
        flake.style.animationDelay = (Math.random() * 5) + "s";
        snowContainer.appendChild(flake);
    }
}

// Construye e inserta una fila con todas las opciones incluyendo Medios Turnos
function addNewRow(name = "", shifts = []) {
    const tableBody = document.getElementById("table-body");
    const newRow = document.createElement("tr");
    const safeShifts = shifts.length === 7 ? shifts : Array(7).fill("M");

    newRow.innerHTML = `
        <td><input type="text" class="input-name" value="${name}" placeholder="Nombre del empleado" oninput="saveTableData()"></td>
        ${safeShifts.map(shift => `
            <td>
                <select class="shift-select" onchange="updateSelectColor(this); saveTableData();">
                    <optgroup label="Turnos Regulares">
                        <option value="M" title="Turno de la Mañana" ${shift === 'M' ? 'selected' : ''}>M</option>
                        <option value="T" title="Turno de la Tarde" ${shift === 'T' ? 'selected' : ''}>T</option>
                        <option value="Libre" title="Día de Descanso" ${shift === 'Libre' ? 'selected' : ''}>Libre</option>
                    </optgroup>
                    <optgroup label="Medios Turnos">
                        <option value="6am-10am" title="Medio Turno Mañana" ${shift === '6am-10am' ? 'selected' : ''}>6am-10am</option>
                        <option value="10am-2pm" title="Medio Turno Mediodía" ${shift === '10am-2pm' ? 'selected' : ''}>10am-2pm</option>
                    </optgroup>
                    <optgroup label="Novedades">
                        <option value="Vacaciones" title="Vacaciones" ${shift === 'Vacaciones' ? 'selected' : ''}>Vacaciones</option>
                        <option value="Licencia" title="Licencia" ${shift === 'Licencia' ? 'selected' : ''}>Licencia</option>
                    </optgroup>
                </select>
            </td>
        `).join('')}
        <td class="no-print"><button class="btn-delete" onclick="deleteRow(this)" title="Eliminar empleado">✕</button></td>
    `;
    
    tableBody.appendChild(newRow);
    
    newRow.querySelectorAll('.shift-select').forEach(select => {
        updateSelectColor(select);
    });
}

// Aplica los colores correspondientes según la opción elegida
function updateSelectColor(selectElement) {
    const value = selectElement.value;
    selectElement.classList.remove('color-default', 'color-libre', 'color-vacaciones', 'color-licencia', 'color-medio');
    
    if (value === 'Libre') {
        selectElement.classList.add('color-libre');
    } else if (value === 'Vacaciones') {
        selectElement.classList.add('color-vacaciones');
    } else if (value === 'Licencia') {
        selectElement.classList.add('color-licencia');
    } else if (value === '6am-10am' || value === '10am-2pm') {
        selectElement.classList.add('color-medio');
    } else {
        selectElement.classList.add('color-default');
    }
}

// Elimina la fila y activa la notificación de Deshacer
function deleteRow(button) {
    const row = button.closest('tr');
    const nameInput = row.querySelector(".input-name");
    const shifts = [];
    row.querySelectorAll(".shift-select").forEach(select => shifts.push(select.value));
    
    lastDeletedEmployee = {
        name: nameInput ? nameInput.value : "",
        shifts: shifts
    };

    row.remove();
    saveTableData();

    const toast = document.getElementById("undo-toast");
    toast.classList.remove("hidden");

    setTimeout(() => {
        toast.classList.add("hidden");
    }, 6000);
}

// Guarda el estado completo de la tabla en el navegador
function saveTableData() {
    const rows = document.querySelectorAll("#table-body tr");
    const dataToSave = [];

    rows.forEach(row => {
        const nameInput = row.querySelector(".input-name");
        if (!nameInput) return;

        const name = nameInput.value;
        const shifts = [];
        row.querySelectorAll(".shift-select").forEach(select => shifts.push(select.value));
        dataToSave.push({ name: name, shifts: shifts });
    });

    localStorage.setItem("schedule-data", JSON.stringify(dataToSave));
    triggerSaveAnimation();
}

// Enciende brevemente el indicador verde de guardado
function triggerSaveAnimation() {
    const indicator = document.getElementById("save-indicator");
    indicator.classList.add("saving");
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
        indicator.classList.remove("saving");
    }, 800);
}

// Carga los datos guardados o inicializa la plantilla con los empleados base
function loadTableData() {
    const savedDataText = localStorage.getItem("schedule-data");
    const tableBody = document.getElementById("table-body");
    tableBody.innerHTML = "";

    if (savedDataText) {
        const parsedData = JSON.parse(savedDataText);
        parsedData.forEach(employee => {
            addNewRow(employee.name, employee.shifts);
        });
    } else {
        defaultEmployees.forEach(employee => {
            addNewRow(employee.name, employee.shifts);
        });
        saveTableData();
    }
}

// Actualiza las fechas de las columnas a partir del lunes seleccionado
function updateScheduleDates(startDateString) {
    if (!startDateString) return;
    const parts = startDateString.split('-');
    let currentData = new Date(parts[0], parts[1] - 1, parts[2]);
    const opcionesFormat = { day: '2-digit', month: 'short', year: '2-digit' };
    const opcionesHeader = { weekday: 'short', day: 'numeric', month: 'short' };

    document.getElementById("lbl-start-date").textContent = currentData.toLocaleDateString('es-DO', opcionesFormat).replace('.','');

    const headers = document.querySelectorAll(".day-header");
    headers.forEach((th, index) => {
        let loopDate = new Date(currentData);
        loopDate.setDate(currentData.getDate() + index);
        let formatString = loopDate.toLocaleDateString('es-DO', opcionesHeader).replace('.','');
        th.textContent = formatString;
        if (index === 6) {
            document.getElementById("lbl-end-date").textContent = loopDate.toLocaleDateString('es-DO', opcionesFormat).replace('.','');
        }
    });
}
