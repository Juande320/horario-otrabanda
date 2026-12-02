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
