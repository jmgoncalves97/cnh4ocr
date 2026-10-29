/**
 * Main Application Controller for cnh4ocr
 */

// DOM Elements
const btnGenerate = document.getElementById('btn-generate');
const selectCategory = document.getElementById('select-category');
const inputName = document.getElementById('input-name');

// Photo Source Buttons & Inputs
const toggleApiOnline = document.getElementById('toggle-api-online');
const toggleApiOffline = document.getElementById('toggle-api-offline');
const btnTriggerUpload = document.getElementById('btn-trigger-upload');
const btnTriggerCamera = document.getElementById('btn-trigger-camera');
const inputPhotoFile = document.getElementById('input-photo-file');
const customPhotoBadge = document.getElementById('custom-photo-badge');
const customPhotoThumb = document.getElementById('custom-photo-thumb');
const customPhotoLabel = document.getElementById('custom-photo-label');
const btnClearCustomPhoto = document.getElementById('btn-clear-custom-photo');
const cnhPhotoBox = document.getElementById('cnh-photo-box');

// Camera Modal Elements
const cameraModal = document.getElementById('camera-modal');
const cameraVideo = document.getElementById('camera-video');
const cameraCanvas = document.getElementById('camera-canvas');
const cameraStatus = document.getElementById('camera-status');
const cameraStatusText = document.getElementById('camera-status-text');
const cameraStatusSpinner = document.getElementById('camera-status-spinner');
const cameraStatusIcon = document.getElementById('camera-status-icon');
const cameraStatusHelp = document.getElementById('camera-status-help');
const btnCapturePhoto = document.getElementById('btn-capture-photo');
const btnSwitchCamera = document.getElementById('btn-switch-camera');
const btnCloseCamera = document.getElementById('btn-close-camera');
const btnCancelCamera = document.getElementById('btn-cancel-camera');
const btnCameraFallbackCapture = document.getElementById('btn-camera-fallback-capture');
const inputCameraNative = document.getElementById('input-camera-native');

// Filters and Transformation Controls
const selectFont = document.getElementById('select-font');
const sliderFontSize = document.getElementById('slider-font-size');
const labelFontSize = document.getElementById('label-font-size');

const sliderRotation = document.getElementById('slider-rotation');
const labelRotation = document.getElementById('label-rotation');

const sliderNoise = document.getElementById('slider-noise');
const labelNoise = document.getElementById('label-noise');

const sliderBlur = document.getElementById('slider-blur');
const labelBlur = document.getElementById('label-blur');

const chkGrayscale = document.getElementById('chk-grayscale');
const chkScanlines = document.getElementById('chk-scanlines');

const btnBatchGenerate = document.getElementById('btn-batch-generate');
const inputBatchCount = document.getElementById('input-batch-count');
const batchProgress = document.getElementById('batch-progress');
const batchProgressBar = document.getElementById('batch-progress-bar');

const viewFrontBtn = document.getElementById('view-front-btn');
const viewBackBtn = document.getElementById('view-back-btn');

const cnhFront = document.getElementById('cnh-front');
const cnhBack = document.getElementById('cnh-back');
const cnhWrapper = document.getElementById('cnh-transformation-wrapper');

const btnDownloadActive = document.getElementById('btn-download-active');
const btnDownloadBoth = document.getElementById('btn-download-both');

// State variables
let isOnline = true;
let activeSide = 'front'; // 'front' or 'back'
let photoSource = 'api'; // 'api' | 'local' | 'custom-upload' | 'custom-camera'
let customPhotoDataUrl = null;
let cameraStream = null;
let cameraFacingMode = 'user'; // 'user' (front) or 'environment' (back)

// Initialize Application
window.addEventListener('DOMContentLoaded', () => {
    // Apply font class on startup
    applyFontStyles();
    // Generate first CNH
    generateNewCNH();
    // Handle window resize for responsiveness
    window.addEventListener('resize', applyTransformation);
});

// Update active style on photo source buttons
function updatePhotoSourceUI(mode) {
    const activeClass = "py-1.5 px-2 rounded-md text-xs font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center gap-1.5 transition active:scale-95";
    const inactiveClass = "py-1.5 px-2 rounded-md text-xs font-medium text-slate-400 hover:text-slate-200 border border-transparent flex items-center justify-center gap-1.5 transition active:scale-95";

    toggleApiOnline.className = (mode === 'api') ? activeClass : inactiveClass;
    toggleApiOffline.className = (mode === 'local') ? activeClass : inactiveClass;
    btnTriggerUpload.className = (mode === 'custom-upload') ? activeClass : inactiveClass;
    btnTriggerCamera.className = (mode === 'custom-camera') ? activeClass : inactiveClass;
}

// Event Listeners for Filters
selectFont.addEventListener('change', applyFontStyles);
sliderFontSize.addEventListener('input', (e) => {
    labelFontSize.innerText = `${e.target.value}%`;
    applyTransformation();
});
sliderRotation.addEventListener('input', (e) => {
    labelRotation.innerText = `${e.target.value}°`;
    applyTransformation();
});
sliderNoise.addEventListener('input', (e) => {
    labelNoise.innerText = e.target.value == 0 ? 'Nenhum' : `${e.target.value}%`;
    applyNoise();
});
sliderBlur.addEventListener('input', (e) => {
    labelBlur.innerText = `${e.target.value}px`;
    applyTransformation();
});
chkGrayscale.addEventListener('change', applyTransformation);
chkScanlines.addEventListener('change', applyScanlines);

// Sidebar View Toggle
viewFrontBtn.addEventListener('click', () => {
    activeSide = 'front';
    cnhFront.classList.remove('hidden');
    cnhBack.classList.add('hidden');
    viewFrontBtn.className = "px-4 py-2 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-sm font-semibold shadow-md transition-all duration-200";
    viewBackBtn.className = "px-4 py-2 bg-slate-800 text-slate-400 border border-slate-700 rounded-lg text-sm font-semibold shadow-md transition-all duration-200 hover:text-slate-200";
});

viewBackBtn.addEventListener('click', () => {
    activeSide = 'back';
    cnhBack.classList.remove('hidden');
    cnhFront.classList.add('hidden');
    viewBackBtn.className = "px-4 py-2 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-sm font-semibold shadow-md transition-all duration-200";
    viewFrontBtn.className = "px-4 py-2 bg-slate-800 text-slate-400 border border-slate-700 rounded-lg text-sm font-semibold shadow-md transition-all duration-200 hover:text-slate-200";
});

// Photo Source Mode Toggles
toggleApiOnline.addEventListener('click', () => {
    isOnline = true;
    photoSource = 'api';
    updatePhotoSourceUI('api');
    generateNewCNH();
});

toggleApiOffline.addEventListener('click', () => {
    isOnline = false;
    photoSource = 'local';
    updatePhotoSourceUI('local');
    generateNewCNH();
});

// Trigger file upload from device
btnTriggerUpload.addEventListener('click', () => {
    inputPhotoFile.click();
});

if (cnhPhotoBox) {
    cnhPhotoBox.addEventListener('click', () => {
        // Clicking CNH photo opens file picker
        inputPhotoFile.click();
    });
}

inputPhotoFile.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        alert('Por favor, selecione um arquivo de imagem válido.');
        return;
    }

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
        customPhotoDataUrl = loadEvent.target.result;
        photoSource = 'custom-upload';
        updatePhotoSourceUI('custom-upload');

        // Update badge and thumbnail
        customPhotoThumb.src = customPhotoDataUrl;
        customPhotoLabel.innerText = file.name || 'Foto do Dispositivo';
        customPhotoBadge.classList.remove('hidden');

        // Apply immediately to card photo
        const img = document.getElementById('cnh-val-photo');
        img.src = customPhotoDataUrl;
        document.getElementById('photo-loading').classList.add('hidden');
    };
    reader.readAsDataURL(file);
});

// Clear custom photo
btnClearCustomPhoto.addEventListener('click', () => {
    customPhotoDataUrl = null;
    customPhotoBadge.classList.add('hidden');
    inputPhotoFile.value = '';
    photoSource = isOnline ? 'api' : 'local';
    updatePhotoSourceUI(photoSource);
    generateNewCNH();
});

// Camera handlers
btnTriggerCamera.addEventListener('click', openCameraModal);
btnCloseCamera.addEventListener('click', closeCameraModal);
btnCancelCamera.addEventListener('click', closeCameraModal);
btnSwitchCamera.addEventListener('click', toggleCameraFacing);
btnCapturePhoto.addEventListener('click', captureCameraSnapshot);

if (btnCameraFallbackCapture) {
    btnCameraFallbackCapture.addEventListener('click', () => {
        if (inputCameraNative) {
            inputCameraNative.click();
        }
    });
}

// Native Camera File Input Handler (works even without HTTPS or when browser webcam is blocked)
if (inputCameraNative) {
    inputCameraNative.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (loadEvent) => {
            customPhotoDataUrl = loadEvent.target.result;
            photoSource = 'custom-camera';
            updatePhotoSourceUI('custom-camera');

            // Update badge & thumbnail
            customPhotoThumb.src = customPhotoDataUrl;
            customPhotoLabel.innerText = 'Foto da Câmera';
            customPhotoBadge.classList.remove('hidden');

            // Apply directly to card photo
            const img = document.getElementById('cnh-val-photo');
            img.src = customPhotoDataUrl;
            document.getElementById('photo-loading').classList.add('hidden');

            closeCameraModal();
        };
        reader.readAsDataURL(file);
    });
}

function showCameraLoading() {
    if (cameraStatusSpinner) cameraStatusSpinner.classList.remove('hidden');
    if (cameraStatusIcon) cameraStatusIcon.classList.add('hidden');
    if (cameraStatusHelp) cameraStatusHelp.classList.add('hidden');
    if (btnCameraFallbackCapture) btnCameraFallbackCapture.classList.add('hidden');
    cameraStatusText.innerText = 'Iniciando câmera...';
    cameraStatus.classList.remove('hidden');
}

function showCameraError(message, helpText, showFallback = true) {
    if (cameraStatusSpinner) cameraStatusSpinner.classList.add('hidden');
    if (cameraStatusIcon) cameraStatusIcon.classList.remove('hidden');
    cameraStatusText.innerText = message;
    if (cameraStatusHelp) {
        cameraStatusHelp.innerText = helpText;
        cameraStatusHelp.classList.remove('hidden');
    }
    if (btnCameraFallbackCapture) {
        if (showFallback) {
            btnCameraFallbackCapture.classList.remove('hidden');
        } else {
            btnCameraFallbackCapture.classList.add('hidden');
        }
    }
    cameraStatus.classList.remove('hidden');
}

async function openCameraModal() {
    cameraModal.classList.remove('hidden');
    showCameraLoading();
    await startCameraStream();
}

async function startCameraStream() {
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }

    // 1. Check if navigator.mediaDevices and getUserMedia exist
    // Browsers disable navigator.mediaDevices on insecure HTTP (when not localhost or HTTPS)
    const isLocal = window.location.hostname === 'localhost' ||
                    window.location.hostname === '127.0.0.1' ||
                    window.location.hostname === '0.0.0.0';
    const isSecure = window.isSecureContext || isLocal;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (!isSecure) {
            showCameraError(
                'O navegador bloqueia o streaming ao vivo em conexões HTTP sem HTTPS.',
                'Para tirar a foto agora, use a Câmera Nativa do seu sistema clicando abaixo:',
                true
            );
        } else {
            showCameraError(
                'Dispositivo ou navegador não suporta captura de vídeo ao vivo.',
                'Clique no botão abaixo para usar a câmera nativa do sistema:',
                true
            );
        }
        return;
    }

    // 2. Cascade camera constraints (flexible fallback in case of OverconstrainedError)
    try {
        let stream = null;

        try {
            // First attempt: with preferred ideal resolution and facingMode
            stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: cameraFacingMode,
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                },
                audio: false
            });
        } catch (err1) {
            console.warn('Initial camera constraints failed, attempting fallback with facingMode only:', err1);
            try {
                // Second attempt: basic facingMode
                stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: cameraFacingMode },
                    audio: false
                });
            } catch (err2) {
                console.warn('Second camera attempt failed, attempting generic video: true:', err2);
                // Third attempt: generic video
                stream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: false
                });
            }
        }

        cameraStream = stream;
        cameraVideo.srcObject = cameraStream;
        cameraVideo.onloadedmetadata = () => {
            cameraVideo.play();
            cameraStatus.classList.add('hidden');
        };
    } catch (err) {
        console.error('Camera access error:', err);

        let title = 'Não foi possível acessar a câmera.';
        let help = 'Você pode tirar uma foto agora mesmo usando a Câmera Nativa do dispositivo:';

        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
            title = 'Permissão de acesso à câmera negada pelo navegador.';
            help = 'Você pode autorizar a câmera nas permissões da barra de endereço ou usar a Câmera Nativa:';
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
            title = 'Nenhuma câmera física detectada neste dispositivo.';
            help = 'Conecte uma webcam ou use a Câmera Nativa / Upload de Arquivo:';
        } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
            title = 'A câmera está sendo utilizada por outro aplicativo.';
            help = 'Feche outros programas usando o vídeo ou tente a Câmera Nativa:';
        }

        showCameraError(title, help, true);
    }
}

function closeCameraModal() {
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }
    cameraModal.classList.add('hidden');
}

async function toggleCameraFacing() {
    cameraFacingMode = cameraFacingMode === 'user' ? 'environment' : 'user';
    showCameraLoading();
    cameraStatusText.innerText = 'Alternando câmera...';
    await startCameraStream();
}

function captureCameraSnapshot() {
    const vw = cameraVideo.videoWidth || 640;
    const vh = cameraVideo.videoHeight || 480;

    // Crop center 3x4 portrait aspect ratio
    let cropW = vw;
    let cropH = cropW * (4 / 3);
    if (cropH > vh) {
        cropH = vh;
        cropW = cropH * (3 / 4);
    }
    const cropX = (vw - cropW) / 2;
    const cropY = (vh - cropH) / 2;

    cameraCanvas.width = 360;
    cameraCanvas.height = 480;
    const ctx = cameraCanvas.getContext('2d');

    // Mirror horizontal if using front camera
    if (cameraFacingMode === 'user') {
        ctx.translate(360, 0);
        ctx.scale(-1, 1);
    }

    ctx.drawImage(cameraVideo, cropX, cropY, cropW, cropH, 0, 0, 360, 480);

    customPhotoDataUrl = cameraCanvas.toDataURL('image/jpeg', 0.95);
    photoSource = 'custom-camera';
    updatePhotoSourceUI('custom-camera');

    // Update thumbnail & badge
    customPhotoThumb.src = customPhotoDataUrl;
    customPhotoLabel.innerText = 'Foto da Câmera';
    customPhotoBadge.classList.remove('hidden');

    // Update photo on card
    const img = document.getElementById('cnh-val-photo');
    img.src = customPhotoDataUrl;
    document.getElementById('photo-loading').classList.add('hidden');

    closeCameraModal();
}

btnGenerate.addEventListener('click', generateNewCNH);

// Download handlers
btnDownloadActive.addEventListener('click', async () => {
    const element = activeSide === 'front' ? cnhFront : cnhBack;
    await downloadCard(element, `cnh-${activeSide}-${Date.now()}.png`);
});

btnDownloadBoth.addEventListener('click', async () => {
    const isBackHidden = cnhBack.classList.contains('hidden');
    const isFrontHidden = cnhFront.classList.contains('hidden');

    cnhFront.classList.remove('hidden');
    cnhBack.classList.remove('hidden');

    await downloadCard(cnhFront, `cnh-frente-${Date.now()}.png`);
    await downloadCard(cnhBack, `cnh-verso-${Date.now()}.png`);

    if (isBackHidden) cnhBack.classList.add('hidden');
    if (isFrontHidden) cnhFront.classList.add('hidden');
});

// Batch Generate Handler
btnBatchGenerate.addEventListener('click', runBatchGeneration);

// Apply visual transformation styles (rotation, blur, font size, grayscale)
function applyTransformation() {
    const rot = sliderRotation.value;
    const blurVal = sliderBlur.value;
    const fontScale = sliderFontSize.value / 100;
    const grayscale = chkGrayscale.checked ? 'grayscale(1)' : 'grayscale(0)';

    // Calculate responsive scale based on parent width
    const container = document.getElementById('cnh-preview-container');
    const parentWidth = container.parentElement.clientWidth;
    const cardWidth = 630;
    let responsiveScale = 1;

    if (parentWidth < cardWidth + 32) {
        responsiveScale = (parentWidth - 32) / cardWidth;
        container.style.height = `${440 * responsiveScale}px`;
        cnhWrapper.style.transformOrigin = 'center top';
    } else {
        container.style.height = '440px';
        cnhWrapper.style.transformOrigin = 'center center';
    }

    const finalScale = fontScale * responsiveScale;

    cnhWrapper.style.transform = `scale(${finalScale}) rotate(${rot}deg)`;
    cnhWrapper.style.filter = `${grayscale} blur(${blurVal}px)`;
}

// Apply Scanline Filter
function applyScanlines() {
    const enabled = chkScanlines.checked;
    document.getElementById('scanline-front').style.opacity = enabled ? 1 : 0;
    document.getElementById('scanline-back').style.opacity = enabled ? 1 : 0;
}

// Font selection management
function applyFontStyles() {
    const selectedFont = selectFont.value;
    const selectedClass = fontClasses[selectedFont] || 'font-jetbrains';

    // Remove previous classes
    Object.values(fontClasses).forEach(c => {
        document.querySelectorAll('.font-cnh-data').forEach(el => {
            if (el.id !== 'cnh-val-categoria-front') {
                el.classList.remove(c);
            }
        });
    });

    // Add selected class
    document.querySelectorAll('.font-cnh-data').forEach(el => {
        if (el.id !== 'cnh-val-categoria-front') {
            el.classList.add(selectedClass);
        }
    });
}

// Custom noise generation on canvases
function applyNoise() {
    const noisePercent = parseInt(sliderNoise.value);
    drawNoiseOnCanvas('noise-canvas-front', noisePercent);
    drawNoiseOnCanvas('noise-canvas-back', noisePercent);
}

// Generate CNH Data Flow
async function generateNewCNH() {
    document.getElementById('photo-loading').classList.remove('hidden');

    let name = inputName.value.trim();
    let photoUrl = '';
    let gender = Math.random() > 0.5 ? 'male' : 'female';

    // If custom photo is active (uploaded or taken with camera), use it!
    if (customPhotoDataUrl && (photoSource === 'custom-upload' || photoSource === 'custom-camera')) {
        photoUrl = customPhotoDataUrl;
    } else if (photoSource === 'api' && isOnline) {
        try {
            const response = await fetch(`https://randomuser.me/api/?nat=br&gender=${gender}`);
            const data = await response.json();
            const user = data.results[0];
            if (!name) {
                name = `${user.name.first} ${user.name.last}`.toUpperCase();
            }
            photoUrl = user.picture.large;
        } catch (e) {
            console.warn("Falha ao consultar API online, usando fallback local:", e);
            photoSource = 'local';
            updatePhotoSourceUI('local');
        }
    }

    // Offline data fallback or selection
    if (!photoUrl) {
        if (!name) {
            const first = gender === 'male' ?
                primeNomeMasculino[Math.floor(Math.random() * primeNomeMasculino.length)] :
                primeNomeFeminino[Math.floor(Math.random() * primeNomeFeminino.length)];
            const last1 = sobrenomes[Math.floor(Math.random() * sobrenomes.length)];
            const last2 = sobrenomes[Math.floor(Math.random() * sobrenomes.length)];
            name = `${first} ${last1} ${last2}`.toUpperCase();
        }
        photoUrl = generateLocalAvatar(gender);
    } else if (!name) {
        // If custom photo or online without custom name
        const first = gender === 'male' ?
            primeNomeMasculino[Math.floor(Math.random() * primeNomeMasculino.length)] :
            primeNomeFeminino[Math.floor(Math.random() * primeNomeFeminino.length)];
        const last1 = sobrenomes[Math.floor(Math.random() * sobrenomes.length)];
        const last2 = sobrenomes[Math.floor(Math.random() * sobrenomes.length)];
        name = `${first} ${last1} ${last2}`.toUpperCase();
    }

    // Fill front card values
    document.getElementById('cnh-val-nome').innerText = name;

    const selectedUf = ufs[Math.floor(Math.random() * ufs.length)];
    const selectedOrgao = orgaos[Math.floor(Math.random() * orgaos.length)];
    document.getElementById('cnh-val-rg').innerText = `${randomRG()} ${selectedOrgao} ${selectedUf}`;
    document.getElementById('cnh-val-cpf').innerText = randomCPF();

    // Dates
    const birthDate = randomDate(new Date(1965, 0, 1), new Date(2005, 11, 31));
    const [bDay, bMonth, bYear] = birthDate.split('/');
    const birthCity = cidades[Math.floor(Math.random() * cidades.length)];
    const birthUf = ufs[Math.floor(Math.random() * ufs.length)];
    document.getElementById('cnh-val-nascimento').innerText = `${birthDate} ${birthCity} - ${birthUf}`;

    // Age calculation
    const age = 2026 - parseInt(bYear);
    const validityYears = age >= 50 ? 5 : 10;

    // Expiration date in the future (2027 to 2035)
    const currentYear = new Date().getFullYear();
    const expYear = Math.max(currentYear + 1, currentYear + Math.floor(Math.random() * 9));
    const expMonth = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const expDay = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');

    const expiryDate = `${expDay}/${expMonth}/${expYear}`;

    // Issue Date is validityYears before expiry
    const issueYear = expYear - validityYears;
    const issueDate = `${expDay}/${expMonth}/${issueYear}`;

    // First license date is between (birthYear + 18) and (issueDate)
    const minFirstLicenseYear = parseInt(bYear) + 18;
    const firstLicenseYear = Math.min(issueYear, minFirstLicenseYear + Math.floor(Math.random() * Math.max(1, issueYear - minFirstLicenseYear + 1)));
    const primHabDate = randomDate(new Date(firstLicenseYear, 0, 1), new Date(firstLicenseYear, 11, 28));

    document.getElementById('cnh-val-prim-hab').innerText = primHabDate;
    if (document.getElementById('cnh-val-emissao-front')) {
        document.getElementById('cnh-val-emissao-front').innerText = issueDate;
    }
    document.getElementById('cnh-val-validade').innerText = expiryDate;

    // Filiation
    const motherFirst = primeNomeFeminino[Math.floor(Math.random() * primeNomeFeminino.length)];
    const motherLast = sobrenomes[Math.floor(Math.random() * sobrenomes.length)];
    const fatherFirst = primeNomeMasculino[Math.floor(Math.random() * primeNomeMasculino.length)];
    const fatherLast = sobrenomes[Math.floor(Math.random() * sobrenomes.length)];

    document.getElementById('cnh-val-filiacao-mae').innerText = `MÃE: ${motherFirst} ${motherLast} ${sobrenomes[Math.floor(Math.random() * sobrenomes.length)]}`.toUpperCase();
    document.getElementById('cnh-val-filiacao-pai').innerText = `PAI: ${fatherFirst} ${fatherLast} ${sobrenomes[Math.floor(Math.random() * sobrenomes.length)]}`.toUpperCase();

    // CNH Numbers
    document.getElementById('cnh-val-registro').innerText = randomCNHNum();
    document.getElementById('cnh-val-espelho').innerText = randomCNHNum();
    document.getElementById('cnh-val-uf-emissao').innerText = selectedUf;
    document.getElementById('cnh-val-emissao').innerText = `${selectedUf} - ${issueDate}`;

    // Signature (written name)
    const cleanFirstName = name.split(' ')[0];
    const cleanLastName = name.split(' ').pop();
    document.getElementById('cnh-val-assinatura').innerText = `${cleanFirstName.charAt(0).toUpperCase() + cleanFirstName.slice(1).toLowerCase()} ${cleanLastName.charAt(0).toUpperCase() + cleanLastName.slice(1).toLowerCase()}`;

    // Category setting
    let category = selectCategory.value;
    if (category === 'RANDOM') {
        const cats = ['A', 'B', 'AB', 'C', 'D', 'E', 'AD', 'AE'];
        category = cats[Math.floor(Math.random() * cats.length)];
    }
    document.getElementById('cnh-val-categoria-front').innerText = category;

    // Categories detailed checkmarks on back
    updateDetailedCategories(category, issueDate);

    // Populate Photo
    const img = document.getElementById('cnh-val-photo');
    if (photoUrl.startsWith('data:')) {
        img.src = photoUrl;
    } else if (photoSource === 'api' && photoUrl.startsWith('http')) {
        try {
            const proxiedUrl = `https://images.weserv.nl/?url=${encodeURIComponent(photoUrl)}`;
            const imgResponse = await fetch(proxiedUrl);
            if (!imgResponse.ok) throw new Error("CORS image fetch failed");
            const imgBlob = await imgResponse.blob();
            const objectUrl = URL.createObjectURL(imgBlob);
            img.src = objectUrl;
        } catch (err) {
            console.warn("Failed to fetch photo with CORS, using local fallback:", err);
            img.src = generateLocalAvatar(gender);
        }
    } else {
        img.src = photoUrl;
    }

    img.onload = () => {
        document.getElementById('photo-loading').classList.add('hidden');
    };

    // SVG QR Code render
    renderQrCode(name, category);

    // Reapply styling modifications
    applyFontStyles();
    applyTransformation();
    applyNoise();
}

// Grid of Categories logic
function updateDetailedCategories(category, firstLicenseDate) {
    const hasA = category.includes('A');
    const hasB = category.includes('B');
    const hasC = category.includes('C');
    const hasD = category.includes('D');
    const hasE = category.includes('E');

    // Reset columns
    document.getElementById('cnh-val-cat-a-date').innerText = '-';
    document.getElementById('cnh-val-cat-b-date').innerText = '-';
    document.getElementById('cnh-val-cat-c-date').innerText = '-';
    document.getElementById('cnh-val-cat-d-date').innerText = '-';
    document.getElementById('cnh-val-cat-e-date').innerText = '-';

    document.getElementById('row-cat-a').className = "flex items-center justify-between border-b border-emerald-900/10 pb-0.5 opacity-40";
    document.getElementById('row-cat-b').className = "flex items-center justify-between border-b border-emerald-900/10 pb-0.5 opacity-40";
    document.getElementById('row-cat-c').className = "flex items-center justify-between border-b border-emerald-900/10 pb-0.5 opacity-40";
    document.getElementById('row-cat-d').className = "flex items-center justify-between border-b border-emerald-900/10 pb-0.5 opacity-40";
    document.getElementById('row-cat-e').className = "flex items-center justify-between opacity-40";

    if (hasA) {
        document.getElementById('cnh-val-cat-a-date').innerText = firstLicenseDate;
        document.getElementById('row-cat-a').classList.remove('opacity-40');
    }
    if (hasB || hasC || hasD || hasE) {
        document.getElementById('cnh-val-cat-b-date').innerText = firstLicenseDate;
        document.getElementById('row-cat-b').classList.remove('opacity-40');
    }
    if (hasC) {
        document.getElementById('cnh-val-cat-c-date').innerText = firstLicenseDate;
        document.getElementById('row-cat-c').classList.remove('opacity-40');
    }
    if (hasD) {
        document.getElementById('cnh-val-cat-d-date').innerText = firstLicenseDate;
        document.getElementById('row-cat-d').classList.remove('opacity-40');
    }
    if (hasE) {
        document.getElementById('cnh-val-cat-e-date').innerText = firstLicenseDate;
        document.getElementById('row-cat-e').classList.remove('opacity-40');
    }
}

// Card rendering downloader
async function downloadCard(element, filename) {
    const originalTransform = cnhWrapper.style.transform;
    const originalFilter = cnhWrapper.style.filter;

    cnhWrapper.style.transform = 'none';
    cnhWrapper.style.filter = 'none';

    const canvas = await html2canvas(element, {
        useCORS: true,
        scale: 2,
        backgroundColor: null
    });

    cnhWrapper.style.transform = originalTransform;
    cnhWrapper.style.filter = originalFilter;

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

// Batch generation & ZIP utility
async function runBatchGeneration() {
    const count = parseInt(inputBatchCount.value);
    if (isNaN(count) || count < 2 || count > 100) {
        alert("Por favor, insira uma quantidade entre 2 e 100.");
        return;
    }

    btnBatchGenerate.disabled = true;
    batchProgress.classList.remove('hidden');
    batchProgressBar.style.width = '0%';

    const zip = new JSZip();

    const isBackHidden = cnhBack.classList.contains('hidden');
    const isFrontHidden = cnhFront.classList.contains('hidden');

    cnhFront.classList.remove('hidden');
    cnhBack.classList.remove('hidden');

    const originalTransform = cnhWrapper.style.transform;
    const originalFilter = cnhWrapper.style.filter;
    cnhWrapper.style.transform = 'none';
    cnhWrapper.style.filter = 'none';

    for (let i = 0; i < count; i++) {
        await generateNewCNH();

        const nameSlug = document.getElementById('cnh-val-nome').innerText.toLowerCase().replace(/\s+/g, '-');

        const frontCanvas = await html2canvas(cnhFront, { useCORS: true, scale: 2, backgroundColor: null });
        const frontBlob = await new Promise(resolve => frontCanvas.toBlob(resolve, 'image/png'));
        zip.file(`${i + 1}-${nameSlug}-frente.png`, frontBlob);

        const backCanvas = await html2canvas(cnhBack, { useCORS: true, scale: 2, backgroundColor: null });
        const backBlob = await new Promise(resolve => backCanvas.toBlob(resolve, 'image/png'));
        zip.file(`${i + 1}-${nameSlug}-verso.png`, backBlob);

        const percent = Math.floor(((i + 1) / count) * 100);
        batchProgressBar.style.width = `${percent}%`;
    }

    if (isBackHidden) cnhBack.classList.add('hidden');
    if (isFrontHidden) cnhFront.classList.add('hidden');
    cnhWrapper.style.transform = originalTransform;
    cnhWrapper.style.filter = originalFilter;

    const content = await zip.generateAsync({ type: 'blob' });

    const a = document.createElement('a');
    a.href = URL.createObjectURL(content);
    a.download = `cnh-lote-${count}-${Date.now()}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    btnBatchGenerate.disabled = false;
    batchProgress.classList.add('hidden');

    generateNewCNH();
}
