// Inicialización de datos
let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
let myChart = null;

const form = document.getElementById('expense-form');
const list = document.getElementById('expense-list');
const totalEl = document.getElementById('total-amount');

// Event Listeners
form.addEventListener('submit', addExpense);
document.getElementById('export-pdf').addEventListener('click', exportToPDF);
document.getElementById('clear-all').addEventListener('click', clearAll);

function addExpense(e) {
    e.preventDefault();

    const expense = {
        id: Date.now(),
        date: document.getElementById('date').value,
        category: document.getElementById('category').value,
        description: document.getElementById('description').value,
        amount: parseFloat(document.getElementById('amount').value)
    };

    expenses.push(expense);
    updateApp();
    form.reset();
}

function deleteExpense(id) {
    expenses = expenses.filter(exp => exp.id !== id);
    updateApp();
}

function clearAll() {
    if (confirm('¿Estás seguro de que quieres borrar todos los datos?')) {
        expenses = [];
        updateApp();
    }
}

function updateApp() {
    localStorage.setItem('expenses', JSON.stringify(expenses));
    renderTable();
    updateTotal();
    renderChart();
}

function renderTable() {
    list.innerHTML = '';
    // Ordenar por fecha (más reciente primero)
    expenses.sort((a, b) => new Date(b.date) - new Date(a.date));

    expenses.forEach(exp => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formatDate(exp.date)}</td>
            <td>${exp.category}</td>
            <td>${exp.description}</td>
            <td><strong>${exp.amount.toFixed(2)}€</strong></td>
            <td><button class="delete-btn" onclick="deleteExpense(${exp.id})">🗑</button></td>
        `;
        list.appendChild(row);
    });
}

function updateTotal() {
    const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    totalEl.innerText = total.toLocaleString('de-DE', { minimumFractionDigits: 2 });
}

function formatDate(dateStr) {
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
}

// Lógica del Gráfico
function renderChart() {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    
    // Agrupar totales por categoría
    const categories = ["Hoteles", "Gasoil", "Comidas", "Cafetería", "Parking", "Salones", "Varios"];
    const totals = categories.map(cat => {
        return expenses
            .filter(exp => exp.category === cat)
            .reduce((sum, exp) => sum + exp.amount, 0);
    });

    if (myChart) myChart.destroy();

    myChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: categories,
            datasets: [{
                label: 'Gastos por Categoría (€)',
                data: totals,
                backgroundColor: '#008080',
                borderRadius: 5
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } }
        }
    });
}

// Lógica de Exportación a PDF
function exportToPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.setTextColor(0, 128, 128);
    doc.text('Informe de Gastos Profesionales', 14, 20);

    const tableData = expenses.map(exp => [
        formatDate(exp.date),
        exp.category,
        exp.description,
        `${exp.amount.toFixed(2)}€`
    ]);

    doc.autoTable({
        startY: 30,
        head: [['Fecha', 'Categoría', 'Concepto', 'Importe']],
        body: tableData,
        headStyles: { fillColor: [0, 128, 128] },
        foot: [['', '', 'TOTAL', `${totalEl.innerText}€`]],
        footStyles: { fillColor: [255, 165, 0] }
    });

    doc.save('gastos_empresa.pdf');
}

// Carga inicial
updateApp();