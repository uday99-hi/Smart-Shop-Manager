
function showCalculator(type) {
    const gstCalculator = document.getElementById("gstCalculator");
    const feetCalculator = document.getElementById("feetCalculator");
    const tabs = document.querySelectorAll(".tab");

    if (type === "gst") {
        gstCalculator.style.display = "block";
        feetCalculator.style.display = "none";
        tabs[0].classList.add("active");
        tabs[1].classList.remove("active");
    } else {
        gstCalculator.style.display = "none";
        feetCalculator.style.display = "block";
        tabs[1].classList.add("active");
        tabs[0].classList.remove("active");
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
