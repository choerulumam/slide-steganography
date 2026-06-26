// SLIDESHOW CONTROLLER ENGINE
let currentSlideIndex = 0;
const slides = document.querySelectorAll('.slide');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const currentSlideNum = document.getElementById('currentSlideNum');
const totalSlidesNum = document.getElementById('totalSlidesNum');
const progressBar = document.getElementById('progressBar');

totalSlidesNum.innerText = slides.length;

function showSlide(index) {
  if (index < 0) index = 0;
  if (index >= slides.length) index = slides.length - 1;

  currentSlideIndex = index;

  slides.forEach((slide, idx) => {
    slide.classList.remove('active', 'prev');
    if (idx === index) {
      slide.classList.add('active');
    } else if (idx === index - 1) {
      slide.classList.add('prev');
    }
  });

  currentSlideNum.innerText = index + 1;
  progressBar.style.width = `${(index / (slides.length - 1)) * 100}%`;

  prevBtn.disabled = index === 0;
  nextBtn.disabled = index === slides.length - 1;
}

function nextSlide() {
  if (currentSlideIndex < slides.length - 1) {
    showSlide(currentSlideIndex + 1);
  }
}

function prevSlide() {
  if (currentSlideIndex > 0) {
    showSlide(currentSlideIndex - 1);
  }
}

// Keyboard Navigation
document.addEventListener('keydown', (e) => {
  if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') {
    return;
  }
  if (e.key === 'ArrowRight' || e.key === ' ') {
    nextSlide();
  } else if (e.key === 'ArrowLeft') {
    prevSlide();
  }
});


// ==========================================
// WIDGET 1: Text Steganography (ZWSP)
// ==========================================
function textToBinary(text) {
  return text.split('').map(char => {
    return char.charCodeAt(0).toString(2).padStart(8, '0');
  }).join('');
}

function binaryToText(binStr) {
  let text = '';
  for (let i = 0; i < binStr.length; i += 8) {
    const byte = binStr.substring(i, i + 8);
    if (byte.length < 8) break;
    text += String.fromCharCode(parseInt(byte, 2));
  }
  return text;
}

function encodeTextStego() {
  const cover = document.getElementById('textPublicInput').value;
  const secret = document.getElementById('textSecretInput').value;
  const explanation = document.getElementById('textStegoExplanation');
  const output = document.getElementById('textStegoOutput');
  
  if (!cover || !secret) {
    explanation.innerHTML = '<span style="color:var(--accent-pink)">Error: Kalimat cover dan kata rahasia tidak boleh kosong!</span>';
    return;
  }
  
  const binary = textToBinary(secret);
  let zwString = '';
  for (let i = 0; i < binary.length; i++) {
    // Map '0' to Zero-Width Space (\u200B) and '1' to Zero-Width Non-Joiner (\u200C)
    zwString += binary[i] === '0' ? '\u200B' : '\u200C';
  }
  
  // Insert invisible characters after the first character of the cover text
  const stegoText = cover.substring(0, 1) + zwString + cover.substring(1);
  
  output.innerText = stegoText;
  explanation.innerHTML = `
    <strong>Pesan Berhasil Disembunyikan!</strong><br>
    Kata <strong>"${secret}"</strong> (${binary.length} bit biner) disisipkan secara tidak terlihat setelah huruf pertama kalimat Anda.<br>
    <span style="color: var(--accent-purple)">Teks di atas sekarang memuat informasi rahasia. Coba salin kalimat tersebut!</span>
  `;
}

function decodeTextStego() {
  const output = document.getElementById('textStegoOutput').innerText;
  const explanation = document.getElementById('textStegoExplanation');
  
  let binary = '';
  for (let i = 0; i < output.length; i++) {
    const char = output[i];
    if (char === '\u200B') {
      binary += '0';
    } else if (char === '\u200C') {
      binary += '1';
    }
  }
  
  if (binary.length === 0) {
    explanation.innerHTML = '<span style="color:var(--accent-pink)">Tidak ditemukan karakter tersembunyi (ZWSP/ZWNJ) di dalam teks tersebut!</span>';
    return;
  }
  
  const secretWord = binaryToText(binary);
  explanation.innerHTML = `
    <strong>Ekstraksi Selesai!</strong><br>
    Menyaring bit ZWSP (0) dan ZWNJ (1) yang terselip...<br>
    Biner yang terbaca: <code>${binary}</code><br>
    Kata rahasia yang terungkap: <strong style="color: var(--accent-cyan); font-size: 1.25rem;">"${secretWord}"</strong>
  `;
}


// ==========================================
// WIDGET 2: Pixel LSB Grid Visualizer
// ==========================================
const stegoInput = document.getElementById('stegoInput');
const pixelGrid = document.getElementById('pixelGrid');
const stegoEmbedBtn = document.getElementById('stegoEmbedBtn');
const stegoExtractBtn = document.getElementById('stegoExtractBtn');
const stegoExplanation = document.getElementById('stegoExplanation');

const coverPixels = [
  { r: 52,  g: 152, b: 218 },
  { r: 46,  g: 204, b: 112 },
  { r: 155, g: 89,  b: 182 },
  { r: 241, g: 196, b: 14  },
  { r: 230, g: 126, b: 34  },
  { r: 231, g: 76,  b: 61  },
  { r: 26,  g: 188, b: 156 },
  { r: 52,  g: 73,  b: 93  }
];

let currentPixels = JSON.parse(JSON.stringify(coverPixels));
let embeddedBinary = '';

function toBinary8Bit(char) {
  if (!char) return '00000000';
  return char.charCodeAt(0).toString(2).padStart(8, '0');
}

function renderPixelGrid(highlightBitIndex = -1) {
  pixelGrid.innerHTML = '';
  
  currentPixels.forEach((pixel, idx) => {
    const pixelBox = document.createElement('div');
    pixelBox.className = 'pixel-box';
    if (idx <= highlightBitIndex) {
      pixelBox.classList.add('active');
    }
    
    const colorPreview = document.createElement('div');
    colorPreview.className = 'pixel-color-preview';
    colorPreview.style.backgroundColor = `rgb(${pixel.r}, ${pixel.g}, ${pixel.b})`;
    
    const blueBinary = pixel.b.toString(2).padStart(8, '0');
    const normalBits = blueBinary.substring(0, 7);
    const lsbBit = blueBinary.substring(7, 8);
    
    const valuesDiv = document.createElement('div');
    valuesDiv.className = 'pixel-values';
    valuesDiv.innerHTML = `
      <div class="pixel-channel" style="font-size: 0.7rem; justify-content: center; margin-bottom: 2px; text-align: center; width: 100%;">
        <span>RGB: (${pixel.r},${pixel.g},<strong style="color:#60a5fa">${pixel.b}</strong>)</span>
      </div>
      <div class="pixel-channel blue-channel" style="font-size: 0.65rem; justify-content: center; background: rgba(0,0,0,0.25); padding: 2px 4px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.03); width: 100%;">
        <span>LSB: ${normalBits}<span class="lsb-highlight" style="background:transparent; padding:0; color:var(--accent-cyan); font-weight:bold;">${lsbBit}</span></span>
      </div>
    `;
    
    pixelBox.appendChild(colorPreview);
    pixelBox.appendChild(valuesDiv);
    pixelGrid.appendChild(pixelBox);
  });
}

function embedStego() {
  const char = stegoInput.value;
  if (!char) {
    stegoExplanation.innerHTML = '<span style="color:var(--accent-pink)">Error: Silakan masukkan satu karakter!</span>';
    return;
  }
  
  stegoEmbedBtn.disabled = true;
  stegoExtractBtn.disabled = true;
  stegoInput.disabled = true;
  
  embeddedBinary = toBinary8Bit(char);
  stegoExplanation.innerHTML = `Mengonversi karakter <strong>'${char}'</strong> ke biner: <strong>${embeddedBinary}</strong>.<br>Menyisipkan ke LSB warna Biru...`;
  
  currentPixels = JSON.parse(JSON.stringify(coverPixels));
  
  let i = 0;
  function embedStep() {
    if (i < 8) {
      const bit = parseInt(embeddedBinary[i], 10);
      const bOld = currentPixels[i].b;
      const bNew = (bOld & 0xFE) | bit;
      currentPixels[i].b = bNew;
      
      renderPixelGrid(i);
      stegoExplanation.innerHTML = `Menyisipkan bit ke-${i+1} (<strong>${bit}</strong>) ke Piksel ${i+1}.<br>Warna Biru: ${bOld} → ${bNew}.`;
      i++;
      setTimeout(embedStep, 300);
    } else {
      stegoExplanation.innerHTML = `<strong>Selesai!</strong> Karakter <strong>'${char}'</strong> (${embeddedBinary}) sekarang tersembunyi di dalam piksel di atas.<br>Perhatikan bahwa warna piksel tidak terlihat berubah sama sekali!`;
      stegoExtractBtn.disabled = false;
      stegoEmbedBtn.disabled = false;
      stegoInput.disabled = false;
    }
  }
  
  embedStep();
}

function extractStego() {
  stegoExtractBtn.disabled = true;
  stegoEmbedBtn.disabled = true;
  
  stegoExplanation.innerHTML = `Membaca bit LSB (terakhir) dari saluran Biru setiap piksel...`;
  
  let extractedBits = '';
  let i = 0;
  
  function extractStep() {
    if (i < 8) {
      const blueBinary = currentPixels[i].b.toString(2).padStart(8, '0');
      const lsbBit = blueBinary[7];
      extractedBits += lsbBit;
      
      renderPixelGrid(i);
      stegoExplanation.innerHTML = `Membaca Piksel ${i+1} LSB: <strong>${lsbBit}</strong>.<br>Kumpulan biner: <code>${extractedBits}</code>`;
      i++;
      setTimeout(extractStep, 300);
    } else {
      const charCode = parseInt(extractedBits, 2);
      const character = String.fromCharCode(charCode);
      
      stegoExplanation.innerHTML = `
        <strong>Berhasil Diekstrak!</strong><br>
        Biner terkumpul: <strong>${extractedBits}</strong><br>
        Nilai desimal: <strong>${charCode}</strong><br>
        Karakter tersembunyi: <strong style="color: var(--accent-cyan); font-size: 1.3rem;">'${character}'</strong>
      `;
      stegoExtractBtn.disabled = false;
      stegoEmbedBtn.disabled = false;
    }
  }
  
  extractStep();
}


// ==========================================
// WIDGET 3: Canvas Image Steganography (LSB)
// ==========================================
let imageStegoInitialized = false;

function initImageStegoCanvases() {
  if (imageStegoInitialized) return;
  
  const canvasCover = document.getElementById('canvasCover');
  const canvasStego = document.getElementById('canvasStego');
  const canvasDiff = document.getElementById('canvasDiff');
  
  if (!canvasCover || !canvasStego || !canvasDiff) return;
  
  const ctx = canvasCover.getContext('2d');
  const width = canvasCover.width;
  const height = canvasCover.height;
  
  // Draw a smooth neon diagonal gradient to cover
  const imgData = ctx.createImageData(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      imgData.data[idx] = Math.floor((x / width) * 220) + 30; // Red
      imgData.data[idx+1] = Math.floor((y / height) * 220) + 30; // Green
      imgData.data[idx+2] = Math.floor((Math.sin(x/4) * Math.cos(y/4) + 1) * 110) + 30; // Blue
      imgData.data[idx+3] = 255; // Alpha
    }
  }
  ctx.putImageData(imgData, 0, 0);
  
  // Copy cover gradient to Stego
  const stegoCtx = canvasStego.getContext('2d');
  stegoCtx.putImageData(imgData, 0, 0);
  
  // Reset Diff canvas
  const diffCtx = canvasDiff.getContext('2d');
  diffCtx.fillStyle = '#000000';
  diffCtx.fillRect(0, 0, width, height);
  
  imageStegoInitialized = true;
}

function embedWordInImage() {
  const input = document.getElementById('stegoImgInput');
  const explanation = document.getElementById('stegoImgExplanation');
  const extractBtn = document.getElementById('stegoImgExtractBtn');
  
  const word = input.value;
  if (!word) {
    explanation.innerHTML = '<span style="color:var(--accent-pink)">Error: Masukkan kata rahasia!</span>';
    return;
  }
  
  // Convert word to binary string + terminating null byte (8 zeros)
  let binaryString = '';
  for (let i = 0; i < word.length; i++) {
    binaryString += word.charCodeAt(i).toString(2).padStart(8, '0');
  }
  binaryString += '00000000'; 
  
  const canvasCover = document.getElementById('canvasCover');
  const canvasStego = document.getElementById('canvasStego');
  const canvasDiff = document.getElementById('canvasDiff');
  
  const coverCtx = canvasCover.getContext('2d');
  const coverData = coverCtx.getImageData(0, 0, canvasCover.width, canvasCover.height);
  
  const stegoCtx = canvasStego.getContext('2d');
  const stegoData = stegoCtx.getImageData(0, 0, canvasStego.width, canvasStego.height);
  const data = stegoData.data;
  
  // Overwrite LSBs
  let bitIndex = 0;
  for (let i = 0; i < data.length && bitIndex < binaryString.length; i++) {
    if (i % 4 === 3) continue; // Skip Alpha
    
    const bit = parseInt(binaryString[bitIndex], 10);
    data[i] = (coverData.data[i] & 0xFE) | bit; // Reset and set last bit
    bitIndex++;
  }
  stegoCtx.putImageData(stegoData, 0, 0);
  
  // Calculate Amplified Difference
  const diffCtx = canvasDiff.getContext('2d');
  const diffData = diffCtx.createImageData(canvasDiff.width, canvasDiff.height);
  const diffPixels = diffData.data;
  
  let changeCount = 0;
  for (let i = 0; i < data.length; i += 4) {
    const rDiff = coverData.data[i] !== data[i];
    const gDiff = coverData.data[i+1] !== data[i+1];
    const bDiff = coverData.data[i+2] !== data[i+2];
    
    if (rDiff || gDiff || bDiff) {
      // Color modified pixels bright Cyan
      diffPixels[i] = 0;     // R
      diffPixels[i+1] = 245; // G (#00F5D4)
      diffPixels[i+2] = 212; // B
      diffPixels[i+3] = 255; // A
      changeCount++;
    } else {
      // Unchanged pixels remain pitch black
      diffPixels[i] = 0;
      diffPixels[i+1] = 0;
      diffPixels[i+2] = 0;
      diffPixels[i+3] = 255;
    }
  }
  diffCtx.putImageData(diffData, 0, 0);
  
  explanation.innerHTML = `
    <strong>Berhasil disembunyikan!</strong><br>
    Kata <strong>"${word}"</strong> (${binaryString.length} bit) ditulis ke LSB saluran warna.<br>
    <span style="color: var(--accent-cyan); font-weight: 600;">Jumlah saluran warna yang dimodifikasi: ${changeCount}</span>.<br>
    Mata manusia melihat gambar Cover dan Stego <strong>100% sama</strong> karena perubahan warna hanya sebesar 1/255 (sangat tipis). Klik tombol <strong>Ekstrak</strong> untuk mengungkap kembali pesannya.
  `;
  
  extractBtn.disabled = false;
}

function extractWordFromImage() {
  const canvasStego = document.getElementById('canvasStego');
  const explanation = document.getElementById('stegoImgExplanation');
  
  const ctx = canvasStego.getContext('2d');
  const imgData = ctx.getImageData(0, 0, canvasStego.width, canvasStego.height);
  const data = imgData.data;
  
  let extractedBits = '';
  let extractedWord = '';
  
  for (let i = 0; i < data.length; i++) {
    if (i % 4 === 3) continue; // Skip Alpha
    
    extractedBits += (data[i] & 1).toString();
    
    if (extractedBits.length === 8) {
      const byteVal = parseInt(extractedBits, 2);
      if (byteVal === 0) {
        break; // Hitted terminating null byte
      }
      extractedWord += String.fromCharCode(byteVal);
      extractedBits = '';
    }
  }
  
  explanation.innerHTML = `
    <strong>Ekstraksi Selesai!</strong><br>
    Membaca LSB RGB pixel demi pixel hingga menemukan byte penutup (00000000).<br>
    Kata rahasia yang terungkap: <strong style="color: var(--accent-cyan); font-size: 1.3rem;">"${extractedWord}"</strong>
  `;
}


// Initialize Widgets on Load
window.addEventListener('DOMContentLoaded', () => {
  showSlide(0);
  renderPixelGrid(); // Init Pixel grid
  initImageStegoCanvases(); // Init Canvas image stego
});
