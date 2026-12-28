
// SWITCH BETWEEN CALCULATORS

function showCalculator(type) {

    const gstCalculator = document.getElementById("gstCalculator");
    const feetCalculator = document.getElementById("feetCalculator");

    const tabs = document.querySelectorAll(".tab");

    if (type === "gst") {

        gstCalculator.classList.remove("hidden");
        feetCalculator.classList.add("hidden");

        tabs[0].classList.add("active");
        tabs[1].classList.remove("active");

    } else {

        feetCalculator.classList.remove("hidden");
        gstCalculator.classList.add("hidden");

        tabs[1].classList.add("active");
        tabs[0].classList.remove("active");

    }
}


// REVERSE GST CALCULATOR

function calculateGST() {

    let sellingPrice = Number(
        document.getElementById("sellingPrice").value
    );

    let gstRate = Number(
        document.getElementById("gstRate").value
    );

    if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) {
        alert("Please enter a valid selling price!");
        return;
    }

    let originalPrice =
        sellingPrice / (1 + gstRate / 100);

    let gstAmount = sellingPrice - originalPrice;

    document.getElementById("originalPrice").innerText =
        "₹" + originalPrice.toFixed(2);

    document.getElementById("gstAmount").innerText =
        "₹" + gstAmount.toFixed(2);

    document.getElementById("finalPrice").innerText =
        "₹" + sellingPrice.toFixed(2);
}


// FEET TO METRES CONVERTER

function convertFeet() {

    let feet = Number(
        document.getElementById("feet").value
    );

    if (!Number.isFinite(feet) || feet < 0 ||
        document.getElementById("feet").value.trim() === "") {

        alert("Please enter a valid measurement!");
        return;
    }

    let metres = feet * 0.3048;

    document.getElementById("feetValue").innerText =
        feet + " ft";

    document.getElementById("metresValue").innerText =
        metres.toFixed(4) + " m";

}



/* Stock Search Bar */

.stock-search {
    padding: 15px 20px;
    background: white;
    border-bottom: 1px solid #EDF0ED;
}

.stock-search input {
    width: 100%;
    padding: 13px 15px;
    border: 1px solid #DCE5DE;
    border-radius: 8px;
    font-size: 14px;
    color: #26352C;
    outline: none;
    background: #FAFCFA;
}

.stock-search input:focus {
    border-color: #176B43;
    background: white;
}

.stock-search input::placeholder {
    color: #929D95;
}

@media (max-width: 600px) {
    .stock-search {
        padding: 12px;
    }
}



/* Record Sale Form */

.record-sale-section {
    margin-bottom: 35px;
}

.sale-form {
    background: white;
    border: 1px solid #E9EEEA;
    border-radius: 13px;
    padding: 25px;
}

@media (max-width: 600px) {
    .sale-form {
        padding: 16px;
    }
}
