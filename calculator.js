
function showCalculator(type) {

    const gstCalculator = document.getElementById("gstCalculator");
    const feetCalculator = document.getElementById("feetCalculator");
    const simpleCalculator = document.getElementById("simpleCalculator");

    const tabs = document.querySelectorAll(".calculator-tabs .tab");

    // Hide all calculators

    gstCalculator.style.display = "none";
    feetCalculator.style.display = "none";
    simpleCalculator.style.display = "none";

    // Remove active styling from all tabs

    tabs.forEach(tab => {
        tab.classList.remove("active");
    });

    // Show the selected calculator

    if (type === "gst") {

        gstCalculator.style.display = "block";
        tabs[0].classList.add("active");

    } else if (type === "feet") {

        feetCalculator.style.display = "block";
        tabs[1].classList.add("active");

    } else if (type === "simple") {

        simpleCalculator.style.display = "block";
        tabs[2].classList.add("active");

    }
}

function calculateGST() {
    const sellingPrice = parseFloat(document.getElementById("sellingPrice").value);
    const gstRate = parseFloat(document.getElementById("gstRate").value);

    if (isNaN(sellingPrice) || sellingPrice <= 0 || isNaN(gstRate)) {
        alert("Please enter a valid price and GST rate.");
        return;
    }

    const originalPrice = sellingPrice / (1 + gstRate / 100);
    const totalGST = sellingPrice - originalPrice;
    const cgst = totalGST / 2;
    const sgst = totalGST / 2;

    document.getElementById("originalPrice").textContent = originalPrice.toFixed(2);
    document.getElementById("gstAmount").textContent = totalGST.toFixed(2);
    document.getElementById("finalPrice").textContent = sellingPrice.toFixed(2);

    document.getElementById("cgstAmount").textContent = cgst.toFixed(2);
    document.getElementById("sgstAmount").textContent = sgst.toFixed(2);
}

function convertFeet() {
    const feet = parseFloat(document.getElementById("feet").value);

    if (isNaN(feet) || feet < 0) {
        alert("Please enter a valid feet value.");
        return;
    }

    const metres = feet * 0.3048;

    document.getElementById("feetValue").textContent = feet;
    document.getElementById("metresValue").textContent = metres.toFixed(3);
}

window.showCalculator = showCalculator;
window.calculateGST = calculateGST;
window.convertFeet = convertFeet;


// SIMPLE CALCULATOR

const simpleDisplay = document.getElementById("simple-result");
const simpleOperation = document.getElementById("simple-operation");
const simpleKeys = document.querySelector(".simple-keys");

let currentValue = "0";
let previousValue = null;
let selectedOperator = null;
let waitingForNumber = false;


// UPDATE DISPLAY

function updateSimpleDisplay() {
    simpleDisplay.textContent = currentValue;
}


// PERFORM CALCULATION

function performCalculation() {

    const first = Number(previousValue);
    const second = Number(currentValue);

    let result;

    switch (selectedOperator) {

        case "+":
            result = first + second;
            break;

        case "-":
            result = first - second;
            break;

        case "*":
            result = first * second;
            break;

        case "/":
            result = second === 0 ? NaN : first / second;
            break;
    }

    currentValue = Number.isFinite(result)
        ? String(Number(result.toPrecision(12)))
        : "Error";
}


// HANDLE CALCULATOR BUTTONS

function handleSimpleKey(key) {

    // Numbers and decimal point

    if (/^[0-9]$/.test(key) || key === ".") {

        if (waitingForNumber || currentValue === "Error") {

            currentValue = "0";
            waitingForNumber = false;

            if (selectedOperator === null) {
                simpleOperation.textContent = "";
            }

        }

        if (key === ".") {

            if (!currentValue.includes(".")) {
                currentValue += ".";
            }

        } else {

            currentValue = currentValue === "0"
                ? key
                : currentValue + key;

        }

    }

    // Arithmetic operators

    else if (["+", "-", "*", "/"].includes(key)) {

        if (currentValue === "Error") return;

        if (selectedOperator !== null && !waitingForNumber) {
            performCalculation();
        }

        if (currentValue === "Error") {

            previousValue = null;
            selectedOperator = null;
            waitingForNumber = true;

            updateSimpleDisplay();
            return;

        }

        previousValue = currentValue;
        selectedOperator = key;
        waitingForNumber = true;

        simpleOperation.textContent =
            previousValue + " " + selectedOperator;

    }

    // Equals

    else if (key === "=") {

        if (selectedOperator !== null && !waitingForNumber) {

            simpleOperation.textContent =
                previousValue + " " +
                selectedOperator + " " +
                currentValue + " =";

            performCalculation();

            previousValue = null;
            selectedOperator = null;
            waitingForNumber = true;

        }

    }

    // Percentage

    else if (key === "%") {

        if (currentValue !== "Error" &&
            !(selectedOperator !== null && waitingForNumber)) {

            currentValue = String(Number(currentValue) / 100);

            waitingForNumber = selectedOperator === null;

        }

    }

    // All Clear

    else if (key === "clear") {

        currentValue = "0";
        previousValue = null;
        selectedOperator = null;
        waitingForNumber = false;

        simpleOperation.textContent = "";

    }

    // Backspace

    else if (key === "delete") {

        if (!waitingForNumber && currentValue !== "Error") {

            currentValue = currentValue.slice(0, -1);

            if (currentValue === "" || currentValue === "-") {
                currentValue = "0";
            }

        }

    }

    updateSimpleDisplay();

}


// BUTTON EVENT LISTENER

simpleKeys.addEventListener("click", function(event) {

    const button = event.target.closest("[data-calc-key]");

    if (!button) return;

    handleSimpleKey(button.dataset.calcKey);

});

// SIMPLE CALCULATOR KEYBOARD CONTROLS

document.addEventListener("keydown", function(event) {

    const simpleCalculator =
        document.getElementById("simpleCalculator");

    // Run only when the Simple Calculator is visible

    if (simpleCalculator.getClientRects().length === 0) {
        return;
    }

    // Allow normal keyboard shortcuts like Ctrl+C

    if (event.ctrlKey || event.altKey || event.metaKey) {
        return;
    }

    let key = event.key;

    // Enter key

    if (key === "Enter") {
        key = "=";
    }

    // Backspace key

    else if (key === "Backspace") {
        key = "delete";
    }

    // Escape or Delete key

    else if (key === "Escape" || key === "Delete") {
        key = "clear";
    }

    // Allowed calculator keys

    const allowedKeys = [
        "+", "-", "*", "/", ".",
        "%", "=", "clear", "delete"
    ];

    if (/^[0-9]$/.test(key) || allowedKeys.includes(key)) {

        event.preventDefault();

        handleSimpleKey(key);

    }

});