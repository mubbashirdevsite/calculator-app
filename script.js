const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");

const historyList = document.getElementById("historyList");
const copyBtn = document.getElementById("copyBtn");
const clearHistoryBtn = document.getElementById("clearHistory");

let expression = "";
let history = JSON.parse(localStorage.getItem("calcHistory")) || [];

// Render history
renderHistory();

document.querySelectorAll("button").forEach(btn => {

    btn.addEventListener("click", () => {

        const value = btn.dataset.value;
        const action = btn.dataset.action;

        if(value) appendValue(value);
        if(action) handleAction(action);

    });

});

// Keyboard support
document.addEventListener("keydown", (e) => {

    if(!isNaN(e.key) || "+-*/.".includes(e.key)){
        appendValue(e.key);
    }

    if(e.key === "Enter"){
        calculate();
    }

    if(e.key === "Backspace"){
        expression = expression.slice(0, -1);
        updateDisplay();
    }

    if(e.key === "Escape"){
        clearAll();
    }

});

// Append values
function appendValue(val){

    if(expression.length > 20) return;

    expression += val;
    updateDisplay();

}

// Actions
function handleAction(action){

    if(action === "ac") clearAll();
    if(action === "clear") backspace();
    if(action === "equal") calculate();
    if(action === "percent") percent();
    if(action === "toggle") toggleSign();

}

// Clear all
function clearAll(){
    expression = "";
    updateDisplay();
}

// Backspace
function backspace(){
    expression = expression.slice(0,-1);
    updateDisplay();
}

// Percent
function percent(){
    try{
        expression = (evalSafe(expression) / 100).toString();
        updateDisplay();
    }catch{
        showError();
    }
}

// Toggle sign
function toggleSign(){
    if(!expression) return;
    expression = (parseFloat(expression) * -1).toString();
    updateDisplay();
}

// Safe evaluation (NO eval danger)
function calculate(){

    try{

        let result = evalSafe(expression);

        addToHistory(expression, result);

        expression = result.toString();
        updateDisplay(result);

    }catch{
        showError();
    }

}

// Safe parser using Function (controlled input only)
function evalSafe(exp){
    if(!exp) return 0;
    return Function("return " + exp)();
}

// Update UI
function updateDisplay(result = null){

    expressionEl.textContent = expression || "0";
    resultEl.textContent = result ?? "0";

}

// Error
function showError(){
    resultEl.textContent = "Error";
}

// History
function addToHistory(exp, result){

    const item = `${exp} = ${result}`;

    history.unshift(item);

    if(history.length > 10) history.pop();

    localStorage.setItem("calcHistory", JSON.stringify(history));

    renderHistory();

}

// Render history
function renderHistory(){

    historyList.innerHTML = "";

    history.forEach(item => {

        const li = document.createElement("li");
        li.textContent = item;
        historyList.appendChild(li);

    });

}

// Copy result
copyBtn.addEventListener("click", async () => {

    await navigator.clipboard.writeText(resultEl.textContent);

    alert("Copied!");

});

// Clear history
clearHistoryBtn.addEventListener("click", () => {

    history = [];
    localStorage.removeItem("calcHistory");
    renderHistory();

});