/**
 * Helper utilities for random data generation and canvas effects
 */

// Generate random Brazilian CPF with valid verification digits
function randomCPF() {
    const num = () => Math.floor(Math.random() * 9);
    const n1 = num(), n2 = num(), n3 = num(), n4 = num(), n5 = num(), n6 = num(), n7 = num(), n8 = num(), n9 = num();
    let d1 = n9 * 2 + n8 * 3 + n7 * 4 + n6 * 5 + n5 * 6 + n4 * 7 + n3 * 8 + n2 * 9 + n1 * 10;
    d1 = 11 - (d1 % 11);
    if (d1 >= 10) d1 = 0;
    let d2 = d1 * 2 + n9 * 3 + n8 * 4 + n7 * 5 + n6 * 6 + n5 * 7 + n4 * 8 + n3 * 9 + n2 * 10 + n1 * 11;
    d2 = 11 - (d2 % 11);
    if (d2 >= 10) d2 = 0;
    return `${n1}${n2}${n3}.${n4}${n5}${n6}.${n7}${n8}${n9}-${d1}${d2}`;
}

// Generate random Brazilian RG
function randomRG() {
    const r = () => Math.floor(Math.random() * 9);
    return `${r()}${r()}.${r()}${r()}${r()}.${r()}${r()}${r()}-${r()}`;
}

// Generate random 11-digit CNH number
function randomCNHNum() {
    let num = '';
    for (let i = 0; i < 11; i++) {
        num += Math.floor(Math.random() * 10);
    }
    return num;
}

// Generate random date between two Date objects
function randomDate(start, end) {
    const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
    return date.toLocaleDateString('pt-BR');
}


// Draw noise pattern on canvas
function drawNoiseOnCanvas(canvasId, intensity) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Set canvas size matching card
    canvas.width = 630;
    canvas.height = 440;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (intensity === 0) {
        canvas.style.opacity = 0;
        return;
    }

    canvas.style.opacity = intensity / 100;

    const imgData = ctx.createImageData(canvas.width, canvas.height);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
        // Generate monochrome gray noise
        const value = Math.floor(Math.random() * 255);
        data[i] = value;     // R
        data[i + 1] = value; // G
        data[i + 2] = value; // B
        data[i + 3] = Math.random() < 0.2 ? Math.floor(Math.random() * 255) : 0; // Random transparency
    }

    ctx.putImageData(imgData, 0, 0);
}

// Render mock QR code using basic SVG grid
function renderQrCode(name, category) {
    const svg = document.getElementById('cnh-qrcode');
    if (!svg) return;
    svg.innerHTML = '';

    // Draw dummy black/white blocks to represent a real QR code
    const size = 15;
    const step = 100 / size;

    for (let x = 0; x < size; x++) {
        for (let y = 0; y < size; y++) {
            // Always draw corner positioning blocks
            const isCorner =
                (x < 4 && y < 4) ||
                (x >= size - 4 && y < 4) ||
                (x < 4 && y >= size - 4);

            let draw = false;
            if (isCorner) {
                // Drawing nesting rectangles for QR corners
                const inside = (x === 1 || x === 2 || y === 1 || y === 2) &&
                    !(x === 2 && y === 2) &&
                    (x < 4 && y < 4);
                const topRInside = (x === size - 2 || x === size - 3 || y === 1 || y === 2) &&
                    !(x === size - 3 && y === 2) &&
                    (x >= size - 4 && y < 4);
                const botLInside = (x === 1 || x === 2 || y === size - 2 || y === size - 3) &&
                    !(x === 2 && y === size - 3) &&
                    (x < 4 && y >= size - 4);

                draw = (x === 0 || x === 3 || y === 0 || y === 3) && (x < 4 && y < 4) || inside ||
                    (x === size - 1 || x === size - 4 || y === 0 || y === 3) && (x >= size - 4 && y < 4) || topRInside ||
                    (x === 0 || x === 3 || y === size - 1 || y === size - 4) && (x < 4 && y >= size - 4) || botLInside;
            } else {
                // Random dots elsewhere
                draw = Math.random() > 0.45;
            }

            if (draw) {
                const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
                rect.setAttribute('x', x * step);
                rect.setAttribute('y', y * step);
                rect.setAttribute('width', step);
                rect.setAttribute('height', step);
                rect.setAttribute('fill', '#111827');
                svg.appendChild(rect);
            }
        }
    }
}
