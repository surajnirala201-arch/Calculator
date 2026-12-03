const currentEl = document.getElementById("current");
const historyEl = document.getElementById("history");

let current = "0";        // number being typed / shown
let previous = null;      // stored left operand
let operator = null;      // + - * /
let justEvaluated = false;
let hasError = false;

const SYMBOLS = { "+": "+", "-": "−", "*": "×", "/": "÷" };

function updateDisplay() {
  currentEl.textContent = current;
  currentEl.classList.toggle("small", current.length > 10);
  historyEl.textContent =
    previous !== null && operator ? `${previous} ${SYMBOLS[operator]}` : "";

  document.querySelectorAll(".key.op").forEach(btn => {
    btn.classList.toggle(
      "active",
      operator === btn.dataset.value && previous !== null && current === previous
    );
  });
}

function clearAll() {
  current = "0";
  previous = null;
  operator = null;
  justEvaluated = false;
  hasError = false;
}

function inputNumber(digit) {
  if (hasError) clearAll();
  if (justEvaluated) {
    current = digit;
    justEvaluated = false;
  } else if (current === "0") {
    current = digit;
  } else if (current.replace(/[-.]/g, "").length < 15) {
    current += digit;
  }
}

function inputDecimal() {
  if (hasError) clearAll();
  if (justEvaluated) {
    current = "0.";
    justEvaluated = false;
  } else if (!current.includes(".")) {
    current += ".";
  }
}

function deleteLast() {
  if (hasError || justEvaluated) return;
  current = current.length > 1 && current !== "-0" ? current.slice(0, -1) : "0";
  if (current === "-") current = "0";
}

function percent() {
  if (hasError) return;
  current = format(parseFloat(current) / 100);
}

function calculate(a, b, op) {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? null : a / b;
  }
}

function format(num) {
  // Avoid floating point noise like 0.1 + 0.2 = 0.30000000000000004
  const rounded = parseFloat(num.toPrecision(12));
  return String(rounded);
}

function chooseOperator(op) {
  if (hasError) return;
  if (operator && previous !== null && !justEvaluated && current !== previous) {
    // chain: 2 + 3 + ... evaluates 2 + 3 first
    if (!evaluate()) return;
  }
  previous = current;
  operator = op;
  justEvaluated = true; // next number starts fresh
}

function evaluate() {
  if (operator === null || previous === null) return true;
  const result = calculate(parseFloat(previous), parseFloat(current), operator);
  if (result === null) {
    current = "Can't divide by 0";
    previous = null;
    operator = null;
    hasError = true;
    return false;
  }
  current = format(result);
  previous = null;
  operator = null;
  justEvaluated = true;
  return true;
}

function handleEquals() {
  if (hasError) return;
  if (operator && previous !== null) {
    const expr = `${previous} ${SYMBOLS[operator]} ${current} =`;
    if (evaluate()) {
      updateDisplay();
      historyEl.textContent = expr;
      return;
    }
  }
}

function handleAction(action, value) {
  switch (action) {
    case "number": inputNumber(value); break;
    case "decimal": inputDecimal(); break;
    case "operator": chooseOperator(value); break;
    case "equals": handleEquals(); return;
    case "clear": clearAll(); break;
    case "delete": deleteLast(); break;
    case "percent": percent(); break;
  }
  updateDisplay();
}

document.querySelectorAll(".key").forEach(btn =>
  btn.addEventListener("click", () =>
    handleAction(btn.dataset.action, btn.dataset.value)
  )
);

// Keyboard support
document.addEventListener("keydown", e => {
  if (e.key >= "0" && e.key <= "9") handleAction("number", e.key);
  else if (e.key === ".") handleAction("decimal");
  else if ("+-*/".includes(e.key)) handleAction("operator", e.key);
  else if (e.key === "Enter" || e.key === "=") { e.preventDefault(); handleAction("equals"); }
  else if (e.key === "Backspace") handleAction("delete");
  else if (e.key === "Escape") handleAction("clear");
  else if (e.key === "%") handleAction("percent");
});

updateDisplay();
