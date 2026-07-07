document.addEventListener("DOMContentLoaded", () => {
    const startDateInput = document.getElementById("start-date");
    const btnAddRow = document.getElementById("btn-add-row");
    const btnPDF = document.getElementById("btn-pdf");
    const tableBody = document.getElementById("table-body");

    // 1. Inicializar fechas y colores de selects existentes
    updateScheduleDates(startDateInput.value);
    document.querySelectorAll('.shift-select').forEach(select => {
        updateSelectColor(select);
    });

    // Listener para cambio de fecha manual o automático
    startDateInput.addEventListener("change", (e) => {
        updateScheduleDates(e.target.value);
    });

    // 2. Función para agregar una fila idéntica nueva (+)
    btnAddRow.addEventListener("click", () => {
        const newRow = document.createElement("tr");
        
        // Estructura interna de celdas con selects limpios por defecto en "M"
        newRow.innerHTML = `
            <td><input type="text" class="input-name" placeholder="Nombre del empleado"></td>
            ${Array(7).fill(0).map(() => `
                <td>
                    <select class="shift-select" onchange="updateSelectColor(this)">
                        <option value="M" title="Turno de la Mañana" selected>M</option>
                        <option value="T" title="Turno de la Tarde">T</option>
                        <option value="Libre" title="Día de Descanso">Libre</option>
                        <option value="Vacaciones" title="Vacaciones">Vacaciones</option>
                        <option value="Licencia" title="Licencia Médica">Licencia</option>
                    </select>
                </td>
            `).join('')}
            <td class="no-print"><button class="btn-delete" onclick="deleteRow(this)">✕</button></td>
        `;
        
        tableBody.appendChild(newRow);
        
        // Aplicar colores iniciales a los nuevos selects creados
        newRow.querySelectorAll('.shift-select').forEach(select => {
            updateSelectColor(select);
        });
    });

    // 3. Manejador para la exportación limpia a PDF
    btnPDF.addEventListener("click", () => {
        window.print();
    });
});

// Función global para actualizar el color de las letras del menú dinámicamente
function updateSelectColor(selectElement) {
    const value = selectElement.value;
    
    // Remover clases anteriores
    selectElement.classList.remove('color-default', 'color-libre', 'color-vacaciones', 'color-licencia');
    
    // Aplicar la correspondiente
    if (value === 'Libre') {
        selectElement.classList.add('color-libre');
    } else if (value === 'Vacaciones') {
        selectElement.classList.add('color-vacaciones');
    } else if (value === 'Licencia') {
        selectElement.classList.add('color-licencia');
    } else {
        selectElement.classList.add('color-default');
    }
}

// Eliminar una fila determinada
function deleteRow(button) {
    const row = button.closest('tr');
    if (document.querySelectorAll('#table-body tr').length > 1) {
        row.remove();
    } else {
        alert("La tabla debe tener al menos un empleado.");
    }
}

// Función encargada del cálculo dinámico de las fechas
function updateScheduleDates(startDateString) {
    if (!startDateString) return;

    // Convertir string "YYYY-MM-DD" de forma segura local
    const parts = startDateString.split('-');
    let currentData = new Date(parts[0], parts[1] - 1, parts[2]);

    const opcionesFormat = { day: '2-digit', month: 'short', year: '2-digit' };
    const opcionesHeader = { weekday: 'short', day: 'numeric', month: 'short' };

    // Setear etiqueta de inicio (Lunes)
    document.getElementById("lbl-start-date").textContent = currentData.toLocaleDateString('es-DO', opcionesFormat).replace('.','');

    // Actualizar dinámicamente las cabeceras de la tabla
    const headers = document.querySelectorAll(".day-header");
    headers.forEach((th, index) => {
        let loopDate = new Date(currentData);
        loopDate.setDate(currentData.getDate() + index);
        
        // Dar formato abreviado (ej: lun, 06 jul)
        let formatString = loopDate.toLocaleDateString('es-DO', opcionesHeader).replace('.','');
        th.textContent = formatString;

        // Si es el último ciclo (Domingo), guardar fecha final
        if (index === 6) {
            document.getElementById("lbl-end-date").textContent = loopDate.toLocaleDateString('es-DO', opcionesFormat).replace('.','');
        }
    });
}