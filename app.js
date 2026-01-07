/**
 * ChartForge - Core Application Logic
 * Vanilla JS Implementation
 */

// --- Global State ---
let chartInstance = null;
let chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    values: [12, 19, 3, 5, 2, 3],
    label: 'Sales'
};
let config = {
    type: 'bar',
    color: '#3498db',
    background: '#ffffff',
    showGrid: true,
    title: 'Monthly Sales Data'
};

// --- DOM Elements ---
const elements = {
    canvas: document.getElementById('mainChart'),
    typeSelector: document.getElementById('chartTypeSelector'),
    colorPicker: document.getElementById('colorPicker'),
    bgPicker: document.getElementById('bgColorPicker'),
    gridToggle: document.getElementById('gridToggle'),
    titleInput: document.getElementById('chartTitleInput'),
    tableBody: document.getElementById('tableBody'),
    addRowBtn: document.getElementById('addRowBtn'),
    demoDataBtn: document.getElementById('demoDataBtn'),
    csvUpload: document.getElementById('csvUpload'),
    saveBtn: document.getElementById('saveLocalBtn'),
    savedList: document.getElementById('savedChartsList'),
    themeToggle: document.getElementById('themeToggle'),
    captureArea: document.getElementById('captureArea')
};

// --- Initialization ---
function init() {
    renderTable();
    initChart();
    loadSavedCharts();
    setupEventListeners();
}

// --- Chart Rendering Logic ---
function initChart() {
    if (chartInstance) {
        chartInstance.destroy();
    }

    const ctx = elements.canvas.getContext('2d');
    
    // Handle "Horizontal Bar" specially (Chart.js v3+ uses indexAxis)
    let type = config.type;
    let indexAxis = 'x';
    
    if (type === 'horizontalBar') {
        type = 'bar';
        indexAxis = 'y';
    } else if (type === 'mixed') {
        type = 'bar'; // Base type
    }

    // Construct Datasets
    let datasets = [{
        label: config.title,
        data: chartData.values,
        backgroundColor: hexToRgba(config.color, 0.6),
        borderColor: config.color,
        borderWidth: 2,
        fill: type === 'area', // For Area Chart simulation
        tension: 0.4 // Smooth lines
    }];

    // Mixed Chart Logic (Add a line dataset)
    if (config.type === 'mixed') {
        datasets.push({
            label: 'Trend',
            data: chartData.values.map(v => v * 1.2), // Mock trend data
            type: 'line',
            borderColor: '#e74c3c',
            borderWidth: 2,
            fill: false
        });
    }

    chartInstance = new Chart(ctx, {
        type: type,
        data: {
            labels: chartData.labels,
            datasets: datasets
        },
        options: {
            indexAxis: indexAxis,
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: getComputedStyle(document.body).getPropertyValue('--text-color') }
                },
                title: {
                    display: true,
                    text: config.title,
                    color: getComputedStyle(document.body).getPropertyValue('--text-color'),
                    font: { size: 18 }
                }
            },
            scales: getScalesConfig(type)
        }
    });

    // Update Background of Canvas container
    elements.canvas.style.backgroundColor = config.background;
}

function getScalesConfig(type) {
    if (type === 'pie' || type === 'doughnut' || type === 'polarArea') return {};
    
    const textColor = getComputedStyle(document.body).getPropertyValue('--text-color');
    const gridColor = config.showGrid ? '#e0e0e044' : 'transparent';

    return {
        x: {
            ticks: { color: textColor },
            grid: { color: gridColor }
        },
        y: {
            beginAtZero: true,
            ticks: { color: textColor },
            grid: { color: gridColor }
        }
    };
}

// --- Data Management (Table <-> Chart) ---
function renderTable() {
    elements.tableBody.innerHTML = '';
    chartData.labels.forEach((label, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="text" class="data-input label-input" value="${label}" data-index="${index}"></td>
            <td><input type="number" class="data-input value-input" value="${chartData.values[index]}" data-index="${index}"></td>
            <td><i class="fa-solid fa-trash delete-row" onclick="removeRow(${index})"></i></td>
        `;
        elements.tableBody.appendChild(row);
    });
}

function updateDataFromTable() {
    const labels = Array.from(document.querySelectorAll('.label-input')).map(input => input.value);
    const values = Array.from(document.querySelectorAll('.value-input')).map(input => Number(input.value));
    
    chartData.labels = labels;
    chartData.values = values;
    initChart();
}

window.removeRow = (index) => {
    chartData.labels.splice(index, 1);
    chartData.values.splice(index, 1);
    renderTable();
    initChart();
};

function addRow() {
    chartData.labels.push('New');
    chartData.values.push(0);
    renderTable();
    initChart();
}

// --- CSV Import ---
function handleCSVUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        const text = e.target.result;
        const lines = text.split('\n');
        const labels = [];
        const values = [];

        lines.forEach(line => {
            const parts = line.split(',');
            if (parts.length >= 2) {
                labels.push(parts[0].trim());
                values.push(parseFloat(parts[1].trim()) || 0);
            }
        });

        if (labels.length > 0) {
            chartData.labels = labels;
            chartData.values = values;
            renderTable();
            initChart();
            alert('CSV Loaded Successfully!');
        } else {
            alert('Invalid CSV format. Use: Label,Value');
        }
    };
    reader.readAsText(file);
}

// --- Export Functions ---
function exportChart(format) {
    const canvas = elements.canvas;
    
    if (format === 'json') {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ config, chartData }));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", "chart_config.json");
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
        return;
    }

    // High Quality Image/PDF Export
    // We explicitly set white background for export if transparent
    const bg = config.background === 'transparent' ? '#ffffff' : config.background;
    
    // Create a temporary canvas to draw background color
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext('2d');
    
    tempCtx.fillStyle = bg;
    tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
    tempCtx.drawImage(canvas, 0, 0);

    if (format === 'png' || format === 'jpg') {
        const link = document.createElement('a');
        link.download = `chart.${format}`;
        link.href = tempCanvas.toDataURL(`image/${format === 'jpg' ? 'jpeg' : 'png'}`);
        link.click();
    } else if (format === 'pdf') {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('landscape');
        const imgData = tempCanvas.toDataURL('image/png');
        const imgProps = pdf.getImageProperties(imgData);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        
        pdf.addImage(imgData, 'PNG', 0, 10, pdfWidth, pdfHeight);
        pdf.save('chart.pdf');
    }
}

// --- Local Storage / Persistence ---
function saveToLocal() {
    const saved = JSON.parse(localStorage.getItem('savedCharts') || '[]');
    const newSave = {
        id: Date.now(),
        name: config.title,
        data: chartData,
        config: config
    };
    saved.push(newSave);
    localStorage.setItem('savedCharts', JSON.stringify(saved));
    loadSavedCharts();
    alert('Chart configuration saved!');
}

function loadSavedCharts() {
    const saved = JSON.parse(localStorage.getItem('savedCharts') || '[]');
    elements.savedList.innerHTML = '';
    
    if(saved.length === 0) {
        elements.savedList.innerHTML = '<div style="color:var(--secondary); font-size:0.8rem; text-align:center;">No saved charts</div>';
        return;
    }

    saved.forEach(chart => {
        const item = document.createElement('div');
        item.style.padding = '10px';
        item.style.borderBottom = '1px solid var(--border-color)';
        item.style.cursor = 'pointer';
        item.style.fontSize = '0.9rem';
        item.innerHTML = `<i class="fa-solid fa-chart-simple"></i> ${chart.name}`;
        item.onclick = () => {
            chartData = chart.data;
            config = chart.config;
            elements.titleInput.value = config.title;
            elements.colorPicker.value = config.color;
            elements.typeSelector.value = config.type;
            renderTable();
            initChart();
        };
        elements.savedList.appendChild(item);
    });
}

// --- Utils ---
function hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// --- Event Listeners ---
function setupEventListeners() {
    // Inputs triggering updates
    elements.typeSelector.addEventListener('change', (e) => { config.type = e.target.value; initChart(); });
    elements.colorPicker.addEventListener('input', (e) => { config.color = e.target.value; initChart(); });
    elements.bgPicker.addEventListener('input', (e) => { config.background = e.target.value; initChart(); });
    elements.gridToggle.addEventListener('change', (e) => { config.showGrid = e.target.checked; initChart(); });
    elements.titleInput.addEventListener('input', (e) => { config.title = e.target.value; initChart(); });

    // Table Interactions
    elements.tableBody.addEventListener('input', updateDataFromTable);
    elements.addRowBtn.addEventListener('click', addRow);

    // CSV
    elements.csvUpload.addEventListener('change', handleCSVUpload);

    // Demo Data
    elements.demoDataBtn.addEventListener('click', () => {
        chartData.labels = ['React', 'Vue', 'Angular', 'Svelte', 'Ember'];
        chartData.values = [60, 45, 30, 25, 10];
        renderTable();
        initChart();
    });

    // Theme Toggle
    elements.themeToggle.addEventListener('click', () => {
        const body = document.body;
        if (body.getAttribute('data-theme') === 'dark') {
            body.removeAttribute('data-theme');
            elements.themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
        } else {
            body.setAttribute('data-theme', 'dark');
            elements.themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
        }
        initChart(); // Re-render to update text colors
    });

    // Save & Export
    elements.saveBtn.addEventListener('click', saveToLocal);
    document.getElementById('exportPNG').addEventListener('click', () => exportChart('png'));
    document.getElementById('exportJPG').addEventListener('click', () => exportChart('jpg'));
    document.getElementById('exportPDF').addEventListener('click', () => exportChart('pdf'));
    document.getElementById('exportJSON').addEventListener('click', () => exportChart('json'));
}

// Run
init();
