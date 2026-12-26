const UNITS = {
  length: {
    m:  { name: 'Метр',      factor: 1 },
    km: { name: 'Километр',  factor: 1000 },
    cm: { name: 'Сантиметр', factor: 0.01 },
    mm: { name: 'Миллиметр', factor: 0.001 },
    mi: { name: 'Майл',      factor: 1609.344 },
    ft: { name: 'Фут',       factor: 0.3048 },
    in: { name: 'Дюйм',      factor: 0.0254 }
  },
  weight: {
    kg: { name: 'Килограмм', factor: 1 },
    g:  { name: 'Грамм',     factor: 0.001 },
    t:  { name: 'Тонна',     factor: 1000 },
    lb: { name: 'Фунт',      factor: 0.45359237 },
    oz: { name: 'Унция',     factor: 0.028349523125 }
  },
  temperature: {
    C: { name: 'Цельсий (°C)' },
    F: { name: 'Фаренгейт (°F)' },
    K: { name: 'Кельвин (K)' }
  }
};

const categoryEl = document.getElementById('category');
const inputEl = document.getElementById('input-val');
const fromEl = document.getElementById('from-unit');
const toEl = document.getElementById('to-unit');
const resultEl = document.getElementById('result');
const errorEl = document.getElementById('errorMsg');
const swapBtn = document.getElementById('swapBtn');
const themeToggle = document.getElementById('themeToggle');

function fillUnits(category, fromPreset, toPreset) {
  const units = UNITS[category];
  fromEl.innerHTML = '';
  toEl.innerHTML = '';

  for (const key in units) {
    fromEl.appendChild(new Option(units[key].name, key));
    toEl.appendChild(new Option(units[key].name, key));
  }

  const keys = Object.keys(units);
  fromEl.value = fromPreset || keys[0];
  toEl.value = toPreset || keys[1] || keys[0];
}

function convert(value, from, to, category) {
  if (category === 'temperature') {
    let celsius;
    if (from === 'C') celsius = value;
    else if (from === 'F') celsius = (value - 32) * 5 / 9;
    else celsius = value - 273.15;

    if (to === 'C') return celsius;
    if (to === 'F') return celsius * 9 / 5 + 32;
    return celsius + 273.15;
  }

  const base = value * UNITS[category][from].factor;
  return base / UNITS[category][to].factor;
}

function recalc() {
  const raw = inputEl.value.trim();
  const category = categoryEl.value;

  if (raw === '') {
    resultEl.value = '';
    errorEl.textContent = '';
    return;
  }

  const value = Number(raw);
  if (isNaN(value) || !isFinite(value)) {
    resultEl.value = '';
    errorEl.textContent = 'Ошибка: введите корректное число.';
    return;
  }

  if (category === 'temperature') {
    const from = fromEl.value;
    let kelvin;
    if (from === 'C') kelvin = value + 273.15;
    else if (from === 'F') kelvin = (value - 32) * 5 / 9 + 273.15;
    else kelvin = value;

    if (kelvin < 0) {
      resultEl.value = '';
      errorEl.textContent = 'Ошибка: температура ниже абсолютного нуля.';
      return;
    }
  }

  errorEl.textContent = '';
  const res = convert(value, fromEl.value, toEl.value, category);
  resultEl.value = Number(res.toFixed(6)).toString();
}

let audioCtx = null;
function playBeep() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.12);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.12);
  } catch (e) {}
}

function saveState() {
  const state = {
    category: categoryEl.value,
    from: fromEl.value,
    to: toEl.value,
    value: inputEl.value,
    theme: document.body.classList.contains('dark') ? 'dark' : 'light'
  };
  localStorage.setItem('converterState', JSON.stringify(state));
}

function loadState() {
  try {
    const state = JSON.parse(localStorage.getItem('converterState'));
    if (!state) return;
    categoryEl.value = state.category || 'length';
    fillUnits(categoryEl.value, state.from, state.to);
    inputEl.value = state.value || '';
    if (state.theme === 'dark') {
      document.body.classList.add('dark');
      themeToggle.textContent = '☀️';
    }
    recalc();
  } catch (e) {}
}

categoryEl.addEventListener('change', () => {
  fillUnits(categoryEl.value);
  recalc();
  saveState();
});

inputEl.addEventListener('input', () => {
  recalc();
  saveState();
});

fromEl.addEventListener('change', () => {
  recalc();
  saveState();
});

toEl.addEventListener('change', () => {
  recalc();
  saveState();
});

swapBtn.addEventListener('click', () => {
  const tmp = fromEl.value;
  fromEl.value = toEl.value;
  toEl.value = tmp;
  recalc();
  saveState();
});

themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  themeToggle.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
  saveState();
});

let lastResult = '';
inputEl.addEventListener('input', () => {
  if (resultEl.value && resultEl.value !== lastResult) {
    lastResult = resultEl.value;
    playBeep();
  }
});

fillUnits('length');
loadState();
recalc();
