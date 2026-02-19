// Grupo 7
// SAID ADONAY LAGOS COLINDRES 
// INGRIS NOHEMY MURCIA AYALA
// JENSSY MARIELA OLIVA COTO
// AIDA NICOLE PAZ PAZ


const shapeElement = document.getElementById('shape');
const figureOptions = document.getElementById('figure-options');
const palette = document.getElementById('palette');
const colorPicker = document.getElementById('color-picker');
const colorHexDisplay = document.getElementById('color-hex');
const sizeOptions = document.getElementById('size-options');
const btnReset = document.getElementById('btn-reset');
const btnDownload = document.getElementById('btn-download');
const stage = document.getElementById('stage');

let shapeState = {
    shape: 'circle',
    color: '#7c3aed',
    size: 'medium',
};

// --- Funciones de dibujo mejoradas ---

function createPolygonSVG(sides) {
    const R = 90;
    const centerX = 100;
    const centerY = 100;
    let points = [];

    for (let i = 0; i < sides; i++) {
        const angle = (Math.PI / 2) - (i * 2 * Math.PI / sides);
        const x = centerX + R * Math.cos(angle);
        const y = centerY - R * Math.sin(angle);
        points.push(`${x},${y}`);
    }

    return `
        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <polygon points="${points.join(' ')}" fill="currentColor"/>
        </svg>
    `;
}

function createStarSVG(points = 5) {
    const outerR = 90;
    const innerR = 40;
    const centerX = 100;
    const centerY = 100;
    let starPoints = [];

    for (let i = 0; i < points * 2; i++) {
        const angle = (Math.PI / 2) - (i * Math.PI / points);
        const r = (i % 2 === 0) ? outerR : innerR;
        const x = centerX + r * Math.cos(angle);
        const y = centerY - r * Math.sin(angle);
        starPoints.push(`${x},${y}`);
    }

    return `
        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <polygon points="${starPoints.join(' ')}" fill="currentColor"/>
        </svg>
    `;
}

function applyTriangleCSS(sizeClass) {
    let sizeValue;
    switch (sizeClass) {
        case 'small': sizeValue = '80px'; break;
        case 'medium': sizeValue = '140px'; break;
        case 'large': sizeValue = '220px'; break;
        default: sizeValue = '140px';
    }
    shapeElement.style.setProperty('--tri-size', sizeValue);
}

function applyRectangleCSS(sizeClass) {
    let width, height;
    switch (sizeClass) {
        case 'small': 
            width = '120px'; 
            height = '80px'; 
            break;
        case 'medium': 
            width = '180px'; 
            height = '120px'; 
            break;
        case 'large': 
            width = '240px'; 
            height = '160px'; 
            break;
        default: 
            width = '180px'; 
            height = '120px';
    }
    shapeElement.style.width = width;
    shapeElement.style.height = height;
}

// --- Render principal mejorado ---
function renderShape() {
    const { shape, color, size } = shapeState;
    
    // Reset classes and styles
    shapeElement.className = 'shape';
    shapeElement.innerHTML = '';
    shapeElement.style.removeProperty('--tri-size');
    shapeElement.style.removeProperty('width');
    shapeElement.style.removeProperty('height');
    
    // Apply current state
    shapeElement.style.color = color;
    shapeElement.classList.add(size);

    // Handle different shape types
    if (shape === 'triangle') {
        shapeElement.classList.add('triangle');
        applyTriangleCSS(size);
    } else if (shape === 'rectangle') {
        shapeElement.classList.add('rectangle');
        applyRectangleCSS(size);
    } else if (['pentagon', 'hexagon'].includes(shape)) {
        const sides = shape === 'pentagon' ? 5 : 6;
        shapeElement.innerHTML = createPolygonSVG(sides);
        shapeElement.classList.add('svg-shape', shape);
    } else if (shape === 'star') {
        shapeElement.innerHTML = createStarSVG(5);
        shapeElement.classList.add('svg-shape', shape);
    } else {
        shapeElement.classList.add(shape);
    }

    // Update color picker and display
    colorPicker.value = color;
    colorHexDisplay.textContent = color.toUpperCase();
    
    // Update active states in UI
    updateActiveStates();
}

function updateActiveStates() {
    // Update figure buttons
    figureOptions.querySelectorAll('.btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.shape === shapeState.shape);
    });
    
    // Update color buttons
    palette.querySelectorAll('.btn[data-color]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.color === shapeState.color);
    });
    
    // Update size buttons
    sizeOptions.querySelectorAll('.btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.size === shapeState.size);
    });
}

// --- Event Handlers ---

function handleFigureChange(e) {
    const button = e.target.closest('.btn');
    if (!button || !button.dataset.shape) return;
    shapeState.shape = button.dataset.shape;
    renderShape();
}

function handlePaletteChange(e) {
    const button = e.target.closest('.btn');
    if (!button || !button.dataset.color) return;
    shapeState.color = button.dataset.color;
    renderShape();
}

function handleColorPickerChange() {
    shapeState.color = colorPicker.value;
    renderShape();
}

function handleSizeChange(e) {
    const button = e.target.closest('.btn');
    if (!button || !button.dataset.size) return;
    shapeState.size = button.dataset.size;
    renderShape();
}

function handleReset() {
    shapeState = { 
        shape: 'circle', 
        color: '#7c3aed', 
        size: 'medium' 
    };
    renderShape();
}

function handleDownload() {
    if (typeof html2canvas === 'undefined') {
        alert("Error: La funcionalidad de descarga no está disponible. Por favor, recarga la página.");
        return;
    }

    const originalText = btnDownload.textContent;
    btnDownload.textContent = 'Generando...';
    btnDownload.disabled = true;

    // 🔹 Guardar fondo y borde actuales del área de vista
    const originalBackground = stage.style.background;
    const originalBorder = stage.style.border;

    // 🔹 Quitar fondo y borde antes de generar la imagen
    stage.style.background = 'transparent';
    stage.style.border = 'none';

    html2canvas(stage, { 
        backgroundColor: null, // mantiene transparencia
        scale: 3,
        useCORS: true,
        logging: false
    }).then(canvas => {
        const link = document.createElement('a');
        link.download = `figura_${shapeState.shape}_${shapeState.size}_${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // 🔹 Restaurar fondo y borde originales
        stage.style.background = originalBackground;
        stage.style.border = originalBorder;

        btnDownload.textContent = originalText;
        btnDownload.disabled = false;
    }).catch(error => {
        console.error('Error al generar la imagen:', error);
        alert('Error al generar la imagen. Por favor, intenta nuevamente.');

        // Restaurar en caso de error también
        stage.style.background = originalBackground;
        stage.style.border = originalBorder;

        btnDownload.textContent = originalText;
        btnDownload.disabled = false;
    });
}

function init() {
    // Add event listeners
    figureOptions.addEventListener('click', handleFigureChange);
    palette.addEventListener('click', handlePaletteChange);
    colorPicker.addEventListener('input', handleColorPickerChange);
    sizeOptions.addEventListener('click', handleSizeChange);
    btnReset.addEventListener('click', handleReset);
    btnDownload.addEventListener('click', handleDownload);
    
    // Initial render
    renderShape();
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            handleReset();
        }
    });
}

// Start the application when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}