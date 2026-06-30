// === Kalkulator Digital ===
// Logika mengacu pada Kalkulator.cpp:
// Operasi: +, -, *, /
// Validasi: pembagian dengan nol menampilkan pesan error

let currentInput = '';   // angka yang sedang diketik
let previousInput = '';  // angka sebelum operator
let operator = null;     // operator yang dipilih (+, -, *, /)
let justCalculated = false; // flag setelah menekan =

const resultEl = document.getElementById('result');
const expressionEl = document.getElementById('expression');

// --- Tampilan ---
function updateDisplay(value) {
  const str = String(value);
  resultEl.classList.remove('error', 'small');

  if (str.startsWith('Error')) {
    resultEl.classList.add('error');
  } else if (str.length > 9) {
    resultEl.classList.add('small');
  }

  resultEl.textContent = str;
}

function updateExpression(text) {
  expressionEl.textContent = text;
}

function operatorSymbol(op) {
  const map = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  return map[op] || op;
}

// --- Input angka ---
function appendNumber(num) {
  // Setelah menekan =, mulai input baru
  if (justCalculated) {
    currentInput = '';
    justCalculated = false;
  }

  // Batasi panjang input
  if (currentInput.length >= 12) return;

  // Hindari duplikat angka nol di awal
  if (currentInput === '0' && num === '0') return;
  if (currentInput === '0' && num !== '.') {
    currentInput = num;
  } else {
    currentInput += num;
  }

  updateDisplay(currentInput);

  if (operator && previousInput !== '') {
    updateExpression(`${previousInput} ${operatorSymbol(operator)}`);
  }
}

// --- Titik desimal ---
function appendDecimal() {
  if (justCalculated) {
    currentInput = '0';
    justCalculated = false;
  }
  if (currentInput.includes('.')) return;
  if (currentInput === '') currentInput = '0';
  currentInput += '.';
  updateDisplay(currentInput);
}

// --- Pilih operator ---
function setOperator(op) {
  // Jika ada hasil kalkulasi sebelumnya, gunakan sebagai previousInput
  if (justCalculated) {
    justCalculated = false;
  }

  // Jika sudah ada operator dan currentInput terisi, hitung dulu (chaining)
  if (operator && currentInput !== '') {
    const result = compute(parseFloat(previousInput), parseFloat(currentInput), operator);
    if (result === null) return; // error sudah ditampilkan
    previousInput = String(result);
    currentInput = '';
    updateDisplay(previousInput);
  } else if (currentInput !== '') {
    previousInput = currentInput;
    currentInput = '';
  }

  operator = op;

  // Highlight tombol operator aktif
  document.querySelectorAll('.btn-operator').forEach(btn => btn.classList.remove('active'));
  // Cari tombol yang sesuai
  document.querySelectorAll('.btn-operator').forEach(btn => {
    if (btn.textContent === operatorSymbol(op)) btn.classList.add('active');
  });

  updateExpression(`${previousInput} ${operatorSymbol(op)}`);
}

// --- Kalkulasi inti (setara switch-case di Kalkulator.cpp) ---
function compute(a, b, op) {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '*': return a * b;
    case '/':
      if (b === 0) {
        updateDisplay('Error: Bagi nol!');
        updateExpression('');
        resetState();
        return null;
      }
      return a / b;
    default:
      return null;
  }
}

// --- Hitung hasil (tombol =) ---
function calculate() {
  if (operator === null || currentInput === '' || previousInput === '') return;

  const a = parseFloat(previousInput);
  const b = parseFloat(currentInput);
  const result = compute(a, b, operator);

  if (result === null) return;

  // Format hasil: hindari angka float yang terlalu panjang
  const formatted = parseFloat(result.toPrecision(10)).toString();

  updateExpression(`${previousInput} ${operatorSymbol(operator)} ${currentInput} =`);
  updateDisplay(formatted);

  currentInput = formatted;
  previousInput = '';
  operator = null;
  justCalculated = true;

  // Hilangkan highlight operator
  document.querySelectorAll('.btn-operator').forEach(btn => btn.classList.remove('active'));
}

// --- AC: reset semua ---
function clearAll() {
  resetState();
  updateDisplay('0');
  updateExpression('');
}

function resetState() {
  currentInput = '';
  previousInput = '';
  operator = null;
  justCalculated = false;
  document.querySelectorAll('.btn-operator').forEach(btn => btn.classList.remove('active'));
}

// --- +/- toggle tanda ---
function toggleSign() {
  if (currentInput === '' || currentInput === '0') return;
  if (currentInput.startsWith('-')) {
    currentInput = currentInput.slice(1);
  } else {
    currentInput = '-' + currentInput;
  }
  updateDisplay(currentInput);
}

// --- % persen ---
function percentage() {
  if (currentInput === '') return;
  const val = parseFloat(currentInput) / 100;
  currentInput = String(parseFloat(val.toPrecision(10)));
  updateDisplay(currentInput);
}

// --- Keyboard support ---
document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') appendNumber(e.key);
  else if (e.key === '.') appendDecimal();
  else if (e.key === '+') setOperator('+');
  else if (e.key === '-') setOperator('-');
  else if (e.key === '*') setOperator('*');
  else if (e.key === '/') { e.preventDefault(); setOperator('/'); }
  else if (e.key === 'Enter' || e.key === '=') calculate();
  else if (e.key === 'Escape') clearAll();
  else if (e.key === 'Backspace') backspace();
});

// --- Backspace ---
function backspace() {
  if (justCalculated) { clearAll(); return; }
  if (currentInput.length <= 1) {
    currentInput = '';
    updateDisplay('0');
  } else {
    currentInput = currentInput.slice(0, -1);
    updateDisplay(currentInput);
  }
}
