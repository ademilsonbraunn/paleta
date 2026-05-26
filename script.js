'use strict';

const dropZone    = document.getElementById('dropZone');
const fileInput   = document.getElementById('fileInput');
const resultSec   = document.getElementById('resultSection');
const imgPreview  = document.getElementById('imgPreview');
const paletteStrip = document.getElementById('paletteStrip');
const colorGrid   = document.getElementById('colorGrid');
const colorCount  = document.getElementById('colorCount');
const countDisp   = document.getElementById('countDisplay');
const exportOutput = document.getElementById('exportOutput');
const canvas      = document.getElementById('canvas');
const ctx         = canvas.getContext('2d');

let palette = [];
let currentCode = '';

// ─── Drag & Drop ───────────────────────────────────────────────
dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop', e => {
  e.preventDefault();
  dropZone.classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (file && file.type.startsWith('image/')) loadFile(file);
});

fileInput.addEventListener('change', e => {
  if (e.target.files[0]) loadFile(e.target.files[0]);
});

colorCount.addEventListener('input', () => {
  countDisp.textContent = colorCount.value;
  if (palette.length) render();
});

// ─── File Loading ──────────────────────────────────────────────
function loadFile(file) {
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.onload = () => {
      imgPreview.src = e.target.result;
      resultSec.classList.add('visible');
      dropZone.closest('.upload-section').style.display = 'none';
      extractColors(img);
      exportOutput.classList.remove('visible');
      exportOutput.textContent = '';
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

// ─── Color Extraction (k-means) ────────────────────────────────
function extractColors(img) {
  const SIZE = 150;
  canvas.width = SIZE;
  canvas.height = SIZE;
  ctx.drawImage(img, 0, 0, SIZE, SIZE);

  const data = ctx.getImageData(0, 0, SIZE, SIZE).data;
  const pixels = [];

  // Sample every 2nd pixel for speed
  for (let i = 0; i < data.length; i += 8) {
    if (data[i + 3] < 128) continue; // skip transparent
    pixels.push([data[i], data[i + 1], data[i + 2]]);
  }

  const k = parseInt(colorCount.value);
  palette = kMeans(pixels, k);
  render();
}

function kMeans(pixels, k) {
  // Init centers spread across the pixel array
  const centers = [];
  const step = Math.floor(pixels.length / k);
  for (let i = 0; i < k; i++) {
    centers.push([...pixels[Math.min(i * step, pixels.length - 1)]]);
  }

  for (let iter = 0; iter < 16; iter++) {
    const clusters = Array.from({ length: k }, () => []);

    for (const p of pixels) {
      let best = 0, bestDist = Infinity;
      for (let j = 0; j < k; j++) {
        const d = colorDist(p, centers[j]);
        if (d < bestDist) { bestDist = d; best = j; }
      }
      clusters[best].push(p);
    }

    let moved = false;
    for (let j = 0; j < k; j++) {
      if (!clusters[j].length) continue;
      const sum = clusters[j].reduce((a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]], [0, 0, 0]);
      const newCenter = sum.map(v => Math.round(v / clusters[j].length));
      if (colorDist(newCenter, centers[j]) > 1) moved = true;
      centers[j] = newCenter;
    }

    if (!moved) break;
  }

  // Sort by luminance (light → dark)
  return centers.sort((a, b) => luminance(b) - luminance(a));
}

function colorDist(a, b) {
  return (a[0]-b[0])**2 + (a[1]-b[1])**2 + (a[2]-b[2])**2;
}

function luminance([r, g, b]) {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

// ─── Rendering ─────────────────────────────────────────────────
function render() {
  const k = parseInt(colorCount.value);
  const cols = palette.slice(0, k);

  // Strip
  paletteStrip.innerHTML = '';
  cols.forEach(c => {
    const hex = toHex(c);
    const div = document.createElement('div');
    div.className = 'swatch';
    div.style.background = hex;
    div.setAttribute('role', 'listitem');
    div.setAttribute('aria-label', hex);
    div.innerHTML = `<span class="swatch-hex">${hex}</span>`;
    div.addEventListener('click', () => copyToClipboard(hex));
    paletteStrip.appendChild(div);
  });

  // Cards
  colorGrid.innerHTML = '';
  cols.forEach((c, i) => {
    const hex = toHex(c);
    const name = colorName(c);
    const card = document.createElement('div');
    card.className = 'color-card';
    card.setAttribute('aria-label', `Cor ${name}, ${hex}. Clique para copiar.`);
    card.innerHTML = `
      <div class="color-card-swatch" style="background:${hex}"></div>
      <div class="color-card-body">
        <div class="color-hex">${hex}</div>
        <div class="color-name">${name}</div>
        <div class="color-copied" id="copied-${i}"></div>
      </div>`;
    card.addEventListener('click', () => {
      copyToClipboard(hex);
      const el = document.getElementById(`copied-${i}`);
      el.textContent = 'copiado!';
      setTimeout(() => el.textContent = '', 1500);
    });
    colorGrid.appendChild(card);
  });
}

// ─── Export ────────────────────────────────────────────────────
function exportAs(type) {
  const k = parseInt(colorCount.value);
  const cols = palette.slice(0, k);

  if (type === 'css') {
    currentCode = ':root {\n' + cols.map((c, i) => `  --color-${i + 1}: ${toHex(c)};`).join('\n') + '\n}';
  } else if (type === 'json') {
    const obj = {
      palette: cols.map((c, i) => ({
        id: i + 1,
        hex: toHex(c),
        rgb: { r: c[0], g: c[1], b: c[2] },
        hsl: toHslString(c),
        name: colorName(c)
      }))
    };
    currentCode = JSON.stringify(obj, null, 2);
  } else {
    currentCode = cols.map(c => toHex(c)).join('\n');
  }

  exportOutput.textContent = currentCode;
  exportOutput.classList.add('visible');
}

function copyExport() {
  if (!currentCode) {
    showToast('escolha um formato primeiro');
    return;
  }
  copyToClipboard(currentCode, 'código copiado!');
}

// ─── Utilities ─────────────────────────────────────────────────
function toHex([r, g, b]) {
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
}

function toHslString(rgb) {
  const [h, s, l] = rgbToHsl(...rgb);
  return `hsl(${h}, ${s}%, ${l}%)`;
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s;
  const l = (max + min) / 2;
  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function colorName([r, g, b]) {
  const [h, s, l] = rgbToHsl(r, g, b);
  if (s < 12) {
    if (l > 85) return 'Branco';
    if (l < 18) return 'Preto';
    return 'Cinza';
  }
  if (h < 15 || h >= 345) return 'Vermelho';
  if (h < 40)  return 'Laranja';
  if (h < 65)  return 'Amarelo';
  if (h < 80)  return 'Lima';
  if (h < 150) return 'Verde';
  if (h < 185) return 'Ciano';
  if (h < 255) return 'Azul';
  if (h < 290) return 'Roxo';
  if (h < 330) return 'Rosa';
  return 'Vermelho';
}

function copyToClipboard(text, msg = 'copiado!') {
  navigator.clipboard.writeText(text)
    .then(() => showToast(msg))
    .catch(() => showToast('erro ao copiar'));
}

let toastTimer;
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
}
