// =========================================================
// 🚀 CONFIGURACIÓN GLOBAL DE INTELIGENCIA ARTIFICIAL (RUNPOD)
// =========================================================
const RUNPOD_API_KEY = rpa_S061USUSVC4C01E8YEXSWF7WF23HE6KEZEZGSBWGn0p8v5;

// Endpoint temporal para tu Serverless / Pod de ComfyUI
const RUNPOD_ENDPOINT_URL = "https://api.runpod.ai/v1/YOUR_ENDPOINT_ID/runsync";

// =========================================================
// 1. CONEXIÓN CON ELEMENTOS DE PANTALLA
// =========================================================
const pantallaCrear = document.getElementById('pantalla-crear-avatar');
const pantallaProbador = document.getElementById('pantalla-probador');

const avatarInput = document.getElementById('avatar-input');
const avatarPreview = document.getElementById('avatar-preview');
const btnGuardarAvatar = document.getElementById('btn-guardar-avatar');
const btnBorrarPerfil = document.getElementById('btn-borrar-perfil');
const avatarFijoContainer = document.getElementById('avatar-fijo-container');

// Inputs de Armario Multi-Prenda
const inputTorso = document.getElementById('clothing-torso-input');
const inputLegs = document.getElementById('clothing-legs-input');
const inputShoes = document.getElementById('clothing-shoes-input');

// Previsualizaciones de Armario
const previewTorso = document.getElementById('preview-torso');
const previewLegs = document.getElementById('preview-legs');
const previewShoes = document.getElementById('preview-shoes');

const btnTryOn = document.getElementById('btn-tryon');
const resultBox = document.getElementById('result-box');

// Sliders y sus visualizadores
const inputsMedidas = {
  estatura: document.getElementById('input-estatura'),
  pecho: document.getElementById('input-pecho'),
  cintura: document.getElementById('input-cintura'),
  cadera: document.getElementById('input-cadera')
};

const valsMedidas = {
  estatura: document.getElementById('val-estatura'),
  pecho: document.getElementById('val-pecho'),
  cintura: document.getElementById('val-cintura'),
  cadera: document.getElementById('val-cadera')
};

let avatarFijoBase64 = null;

// Guardado de fuentes de imágenes en Base64 para el Armario
let srcTorso = null;
let srcLegs = null;
let srcShoes = null;

// Escuchas dinámicas para sliders
Object.keys(inputsMedidas).forEach(medida => {
  if (inputsMedidas[medida] && valsMedidas[medida]) {
    inputsMedidas[medida].addEventListener('input', (e) => {
      valsMedidas[medida].innerText = e.target.value;
    });
  }
});

// ALGORITMO DE RECOMENDACIÓN DE TALLAS
function calcularTallaSugerida(pecho, cintura) {
  const p = parseInt(pecho);
  const c = parseInt(cintura);
  if (p <= 90 && c <= 78) return 'S (Chica)';
  if (p <= 100 && c <= 88) return 'M (Mediana)';
  if (p <= 110 && c <= 98) return 'L (Grande)';
  return 'XL (Extra Grande)';
}

// 2. CONTROL DE FLUJO: Reconstrucción del Maniquí Paramétrico
function verificarFlujoUsuario() {
  const avatarGuardado = localStorage.getItem('vt_avatar_fijo');
  const medidasGuardadas = localStorage.getItem('vt_medidas_usuario');

  if (avatarGuardado) {
    avatarFijoBase64 = avatarGuardado;
    pantallaCrear.style.display = 'none';
    pantallaProbador.style.display = 'block';
    
    let m = { estatura: 170, pecho: 95, cintura: 80, cadera: 100 };
    if (medidasGuardadas) {
      m = JSON.parse(medidasGuardadas);
    }

    const factorAnchoPecho = parseFloat(m.pecho) / 95;
    const factorEstatura = parseFloat(m.estatura) / 170;

    avatarFijoContainer.innerHTML = `
      <div style="text-align: center; display: flex; flex-direction: column; align-items: center; width: 100%; position: relative;">
        
        <div id="escena-maniqui" style="position: relative; width: 100%; max-width: 150px; height: 260px; background: #fbfbfb; border: 1px solid #e4e4e7; overflow: hidden; display: flex; justify-content: center; align-items: flex-end; border-radius: 4px;">
          
          <div id="cuerpo-maniqui-css" 
               style="width: 70px; height: 160px; background: #e4e4e7; position: absolute; bottom: 0; z-index: 1;
                      border-radius: 40px 40px 10px 10px; border: 1px solid #d4d4d8;
                      transform: scaleX(${factorAnchoPecho}) scaleY(${factorEstatura}); 
                      transform-origin: bottom center; transition: transform 0.3s ease;">
            <div style="width: 100%; height: 20px; border-bottom: 1px dashed #a1a1aa; margin-top: 25px;"></div>
          </div>

          <div id="imagen-cabeza" 
               style="position: absolute; top: calc(24% * ${2 - factorEstatura}); left: 50%; transform: translateX(-50%); 
                      width: 55px; height: 55px; border-radius: 50%; overflow: hidden; z-index: 2; 
                      border: 1px solid #18181b; box-shadow: 0 4px 8px rgba(0,0,0,0.1); transition: all 0.3s ease;">
            <img src="${avatarGuardado}" style="width: 100%; height: 100%; object-fit: cover; transform: scale(1.15);" />
          </div>

        </div>

        <p style="font-size: 0.75rem; color: #000000; margin-top: 10px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px;">
          👤 Maniquí Sincronizado
        </p>

        <div style="margin-top: 12px; background: #f4f4f5; padding: 12px; border-radius: 4px; border: 1px solid #e4e4e7; font-size: 0.8rem; text-align: left; width: 100%; box-sizing: border-box;">
          <p style="margin: 4px 0; color: #18181b;"><b>📐 Estatura:</b> ${m.estatura} cm</p>
          <p style="margin: 4px 0; color: #18181b;"><b>👕 Pecho:</b> ${m.pecho} cm</p>
          <p style="margin: 4px 0; color: #18181b;"><b>👖 Cintura:</b> ${m.cintura} cm</p>
          <p style="margin: 4px 0; color: #18181b;"><b>🍑 Cadera:</b> ${m.cadera} cm</p>
        </div>
      </div>
    `;
  } else {
    avatarFijoBase64 = null;
    pantallaCrear.style.display = 'block';
    pantallaProbador.style.display = 'none';
    btnGuardarAvatar.style.display = 'none';
    avatarInput.value = '';
    avatarPreview.innerHTML = '';
  }
}

verificarFlujoUsuario();

// 3. CONTROL DE REGISTRO E IMAGEN DE AVATAR
avatarInput.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      avatarPreview.innerHTML = `<img src="${e.target.result}" style="max-width: 100%; max-height: 150px; border-radius: 4px; margin-top: 15px; border: 1px dashed #b5b5b5;" />`;
      btnGuardarAvatar.style.display = 'block';
    };
    reader.readAsDataURL(file);
  }
});

btnGuardarAvatar.addEventListener('click', () => {
  const imgElement = avatarPreview.querySelector('img');
  if (imgElement) {
    const paqueteMedidas = {
      estatura: inputsMedidas.estatura.value,
      pecho: inputsMedidas.pecho.value,
      cintura: inputsMedidas.cintura.value,
      cadera: inputsMedidas.cadera.value
    };
    localStorage.setItem('vt_avatar_fijo', imgElement.src);
    localStorage.setItem('vt_medidas_usuario', JSON.stringify(paqueteMedidas));
    verificarFlujoUsuario();
  }
});

btnBorrarPerfil.addEventListener('click', () => {
  if (confirm('¿Seguro que quieres borrar tu Avatar y tus medidas corporales?')) {
    localStorage.removeItem('vt_avatar_fijo');
    localStorage.removeItem('vt_medidas_usuario');
    srcTorso = null; srcLegs = null; srcShoes = null;
    verificarFlujoUsuario();
  }
});

// 4. MANEJO DE SELECCIÓN EN EL ARMARIO TRIPLE
inputTorso.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (event) => {
      srcTorso = event.target.result;
      previewTorso.innerHTML = `<img src="${srcTorso}" style="max-height: 60px; margin-top: 5px; border-radius: 4px;" />`;
    };
    reader.readAsDataURL(file);
  }
});

inputLegs.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (event) => {
      srcLegs = event.target.result;
      previewLegs.innerHTML = `<img src="${srcLegs}" style="max-height: 60px; margin-top: 5px; border-radius: 4px;" />`;
    };
    reader.readAsDataURL(file);
  }
});

inputShoes.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (event) => {
      srcShoes = event.target.result;
      previewShoes.innerHTML = `<img src="${srcShoes}" style="max-height: 60px; margin-top: 5px; border-radius: 4px;" />`;
    };
    reader.readAsDataURL(file);
  }
});

// 5. ENSAMBLADOR DE OUTFIT MULTI-CAPA CON SIMULACIÓN ESTÉTICA
btnTryOn.addEventListener('click', () => {
  if (!srcTorso && !srcLegs && !srcShoes) {
    resultBox.innerHTML = `<p style="color: #ef4444; font-weight: 600; font-size: 0.85rem;">⚠️ POR FAVOR, CARGA AL MENOS UNA PRENDA EN TU ARMARIO.</p>`;
    return;
  }

  resultBox.innerHTML = `
    <div style="text-align: center; padding: 10px;">
      <p style="color: #000000; font-weight: bold; margin-bottom: 5px; text-transform: uppercase; letter-spacing: 0.5px;">🤖 Vinculando Capas de Armario...</p>
      <p style="font-size: 0.85rem; color: #666666;">Ajustando playera, calculando dobladillo de pantalón y calzado paramétrico...</p>
      <div class="spinner" style="margin: 15px auto; width: 25px; height: 25px; border: 2px solid #000000; border-top: 2px solid transparent; border-radius: 50%; animation: spin 1s linear infinite;"></div>
    </div>
  `;

  setTimeout(() => {
    const datosCuerpo = JSON.parse(localStorage.getItem('vt_medidas_usuario') || '{}');
    const tallaFinal = calcularTallaSugerida(datosCuerpo.pecho || 95, datosCuerpo.cintura || 80);

    // Inyectamos las capas con posicionamiento absoluto controlado para armar el maniquí
    resultBox.innerHTML = `
      <div style="text-align: center; width: 100%;">
        <p style="color: #000000; font-weight: 900; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px;">✨ Combinación Completada ✨</p>
        
        <div style="background: #f4f4f5; border: 1px solid #e4e4e7; padding: 8px 16px; border-radius: 4px; display: inline-block; margin-bottom: 15px; font-size: 0.85rem; color: #000000; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px;">
          🛍️ Talla recomendada para prendas: <span style="color: #ea580c;">${tallaFinal}</span>
        </div>

        <div style="position: relative; display: inline-block; width: 100%; max-width: 280px; height: 380px; background: #ffffff; border-radius: 4px; overflow: hidden; border: 1px solid #e4e4e7;">
          
          <div style="position: absolute; top: 12%; left: 50%; transform: translateX(-50%); width: 65px; height: 65px; border-radius: 50%; overflow: hidden; border: 1px solid #e4e4e7; z-index: 1;">
            <img src="${avatarFijoBase64}" style="width: 100%; height: 100%; object-fit: cover;" />
          </div>

          ${srcTorso ? `<img src="${srcTorso}" style="position: absolute; top: 24%; left: 50%; transform: translateX(-50%); width: 150px; height: 140px; object-fit: contain; z-index: 3;" />` : ''}

          ${srcLegs ? `<img src="${srcLegs}" style="position: absolute; top: 52%; left: 50%; transform: translateX(-50%); width: 110px; height: 150px; object-fit: contain; z-index: 2;" />` : ''}

          ${srcShoes ? `<img src="${srcShoes}" style="position: absolute; bottom: 4%; left: 50%; transform: translateX(-50%); width: 110px; height: 50px; object-fit: contain; z-index: 4;" />` : ''}

        </div>
        <p style="font-size: 0.75rem; color: #666666; margin-top: 8px; letter-spacing: 0.5px;">Outfit proyectado sobre silueta de ${datosCuerpo.estatura || 170} cm</p>
      </div>
    `;
  }, 2500);
});