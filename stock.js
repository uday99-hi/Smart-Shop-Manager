import { db } from "./firebase.js";

import {
    collection,
    getDocs,
    addDoc,
    query,
    where,
    doc,
    runTransaction
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
    const stockList = document.getElementById("stock-list");
    const stockCount = document.getElementById("stock-count");
   const hpSearchInput = document.getElementById("stock-hp-search");
const stagesSearchInput = document.getElementById("stock-stages-search");
const clearStockSearch = document.getElementById("clear-stock-search");
    const recentSalesList = document.getElementById("recent-sales-list");
    const stockForm = document.getElementById("stock-form");
    const saleForm = document.getElementById("sale-form");
    const saleSerial = document.getElementById("sale-serial");
    const saleHp = document.getElementById("sale-hp");
    const saleStages = document.getElementById("sale-stages");



    let motorPumpStock = [];

    stockForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const serial = document.getElementById("serial-number").value.trim().toUpperCase();
    const hp = Number(document.getElementById("motor-hp").value);
    const stages = Number(document.getElementById("pump-stages").value);
    const phase = document.getElementById("phase").value;
    const depth = document.getElementById("installation-depth").value.trim();
    const head = document.getElementById("delivery-head").value.trim();

    try {
        const stockQuery = query(
            collection(db, "available_stock"),
            where("serialNumber", "==", serial)
        );

        const existingStock = await getDocs(stockQuery);

        if (!existingStock.empty) {
            alert("This serial number is already registered!");
            return;
        }

        await addDoc(collection(db, "available_stock"), {
            serialNumber: serial,
            productName: "Texmo Motor-Pump Set",
            hp: hp,
            stages: stages,
            phase: phase,
            installationDepth: depth,
            deliveryHead: head,
            quantity: 1,
            status: "Available",
            addedAt: Date.now()
        });

        alert("Motor-pump set added successfully!");

        stockForm.reset();
        await loadStock();

    } catch (error) {
        console.error("Error adding stock:", error);
        alert("Unable to add stock. Check the browser console.");
    }
});

    async function loadStock() {
        try {
            const stockSnapshot = await getDocs(
    collection(db, "available_stock")
);

console.log("Available stock documents:", stockSnapshot.size);
console.log("Available stock data:", stockSnapshot.docs.map(doc => doc.data()));

           motorPumpStock = stockSnapshot.docs.map(doc => {
    const data = doc.data();
    const cleanedData = {};

    Object.keys(data).forEach(key => {
        cleanedData[key.trim()] = data[key];
    });

    return {
        id: doc.id,
        ...cleanedData
    };
});

console.log("Firestore documents found:", stockSnapshot.size);
console.log("Stock records:", motorPumpStock);

displayStock();


        } catch (error) {
            console.error("Error loading stock:", error);
            stockList.textContent = "Unable to load stock. Please try again.";
        }
    }

    saleForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const serial = saleSerial.value.trim().toUpperCase();
    const hp = Number(saleHp.value);
    const stages = Number(saleStages.value);
    const customerName = document.getElementById("customer-name").value.trim();
    const customerMobile = document.getElementById("customer-mobile").value.trim();
    const sellingPrice = Number(document.getElementById("selling-price").value);

    const stockItem = motorPumpStock.find(item =>
        String(item.serialNumber || "").trim().toUpperCase() === serial
    );

    if (!stockItem) {
        alert("Serial number not found in available stock!");
        return;
    }

    if (String(stockItem.status || "").trim() !== "Available") {
        alert("This motor-pump set is not available!");
        return;
    }

    if (Number(stockItem.hp) !== hp || Number(stockItem.stages) !== stages) {
        alert("Motor HP or pump stages do not match the stock record!");
        return;
    }

    const stockRef = doc(db, "available_stock", stockItem.id);
const saleRef = doc(collection(db, "sold_stock"));

try {
    await runTransaction(db, async (transaction) => {
        const latestStock = await transaction.get(stockRef);

        if (!latestStock.exists() ||
            latestStock.data().status !== "Available") {
            throw new Error("This stock is no longer available!");
        }

        transaction.update(stockRef, {
            status: "Sold",
            soldAt: Date.now()
        });

transaction.set(saleRef, {
    serialNumber: serial,
    productName: stockItem.productName || "Texmo Motor-Pump Set",
    hp: hp,
    stages: stages,
    phase: stockItem.phase || "",
    installationDepth: stockItem.installationDepth || "",
    deliveryHead: stockItem.deliveryHead || "",
    customerName: customerName,
    customerMobile: customerMobile,
    sellingPrice: sellingPrice,
      quantity: 1,
    soldAt: Date.now(),
    status: "Sold"
});

    });

    alert("Sale recorded successfully!");

    saleForm.reset();
    await loadStock();
    await loadRecentSales();

} catch (error) {

    console.error("Error recording sale:", error);
    alert(error.message || "Unable to record sale.");

}
});



function displayStock() {
    stockList.innerHTML = "";

    // Get both search values
    const hpSearch = hpSearchInput.value
        .toLowerCase()
        .replace(/\s/g, "")
        .replace(/hp?/g, "");

    const stagesSearch = stagesSearchInput.value.trim();

    // Get only available stock
    const availableStock = motorPumpStock.filter(item =>
        String(item.status || "").trim().toLowerCase() === "available"
    );

    // Apply both filters together
    const filteredStock = availableStock.filter(item => {

        const hpMatches = hpSearch === "" ||
            (
                /^\d+(\.\d+)?$/.test(hpSearch) &&
                Number(item.hp) === Number(hpSearch)
            );

        const stagesMatches = stagesSearch === "" ||
            String(item.stages ?? "").trim() === stagesSearch;

        return hpMatches && stagesMatches;
    });

    stockCount.textContent = filteredStock.length + " Sets";

    if (filteredStock.length === 0) {
        stockList.textContent =
            hpSearch === "" && stagesSearch === ""
                ? "No stock added yet."
                : "No matching available sets found.";
        return;
    }

    filteredStock.forEach(item => {
        const stockItem = document.createElement("div");
        stockItem.className = "stock-item";

        const details = document.createElement("div");

        const heading = document.createElement("h4");
        heading.textContent = item.serialNumber || "No serial number";

        const product = document.createElement("p");
        product.textContent = item.productName || "Motor-Pump Set";

        const hpText = document.createElement("p");
        hpText.className = "highlight-spec";
        hpText.innerHTML = `Motor: <strong>${item.hp ?? "-"} HP</strong>`;

        const stagesText = document.createElement("p");
        stagesText.className = "highlight-spec";
        stagesText.innerHTML = `Pump: <strong>${item.stages ?? "-"} Stages</strong>`;

        const phase = document.createElement("p");
        phase.textContent = "Phase: " + (item.phase || "-");

        const quantity = document.createElement("p");
        quantity.textContent = "Quantity: " + (item.quantity ?? 0);

        details.append(
            heading, product, hpText, stagesText, phase, quantity
        );

        const status = document.createElement("span");
        status.className = "stock-available";
        status.textContent = "Available";

        stockItem.append(details, status);
        stockList.appendChild(stockItem);
    });
}



// COMPLETE SALES HISTORY

let allSalesHistory = [];

async function loadSalesHistory() {
    const historyList = document.getElementById("sales-history-list");

    if (!historyList) return;

    historyList.textContent = "Loading sales history...";

    try {
        const [salesSnapshot, stockSnapshot] = await Promise.all([
            getDocs(collection(db, "sold_stock")),
            getDocs(collection(db, "available_stock"))
        ]);

        // Get motor details from available_stock
        const stockMap = new Map();

        stockSnapshot.docs.forEach(document => {
            const data = document.data();
            const serial = String(data.serialNumber || "").trim().toUpperCase();
            stockMap.set(serial, data);
        });

        // Get all sold records
        allSalesHistory = salesSnapshot.docs.map(document => {
            const sale = document.data();

            const serial = String(sale.serialNumber || "").trim().toUpperCase();
            const stockDetails = stockMap.get(serial) || {};

            return {
                id: document.id,
                ...sale,
                phase: sale.phase || stockDetails.phase || "-",
                installationDepth: sale.installationDepth || stockDetails.installationDepth || "-",
                deliveryHead: sale.deliveryHead || stockDetails.deliveryHead || "-"
            };
        });

        allSalesHistory.sort((a, b) =>
            Number(b.soldAt || 0) - Number(a.soldAt || 0)
        );

        displaySalesHistory();

    } catch (error) {
        console.error("Sales history error:", error);
        historyList.textContent = "Unable to load sales history.";
    }
}


// DISPLAY SALES HISTORY

function displaySalesHistory() {
    const historyList = document.getElementById("sales-history-list");
    const searchInput = document.getElementById("sales-search");

    if (!historyList || !searchInput) return;

    const searchText = searchInput.value.trim().toLowerCase();
    
    console.log("Search:", searchText, "Available HP values:", motorPumpStock.map(item => item.hp));

    const filteredSales = allSalesHistory.filter(sale => {
        const values = [
            sale.serialNumber,
            sale.hp,
            sale.stages,
            sale.phase,
            sale.installationDepth,
            sale.deliveryHead,
            sale.customerName,
            sale.customerMobile,
            sale.sellingPrice
        ];

        return values.some(value =>
            String(value ?? "").toLowerCase().includes(searchText)
        );
    });

    historyList.innerHTML = "";

    if (filteredSales.length === 0) {
        historyList.textContent = searchText
            ? "No matching sales found."
            : "No sales recorded yet.";
        return;
    }

    const table = document.createElement("table");
    table.className = "sales-history-table";

    const headers = [
        "Serial Number",
        "Motor HP",
        "Stages",
        "Phase",
        "Installation Depth",
        "Delivery Head",
        "Customer",
        "Mobile",
        "Selling Price",
        "Sale Date"
    ];

    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");

    headers.forEach(header => {
        const th = document.createElement("th");
        th.textContent = header;
        headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");

    filteredSales.forEach(sale => {
        const row = document.createElement("tr");

        const saleDate = sale.soldAt
            ? new Date(Number(sale.soldAt)).toLocaleDateString("en-IN")
            : "-";

        const values = [
            sale.serialNumber || "-",
            sale.hp ? sale.hp + " HP" : "-",
            sale.stages ?? "-",
            sale.phase || "-",
            sale.installationDepth || "-",
            sale.deliveryHead || "-",
            sale.customerName || "-",
            sale.customerMobile || "-",
            "₹" + Number(sale.sellingPrice || 0).toLocaleString("en-IN"),
            saleDate
        ];

        values.forEach(value => {
            const td = document.createElement("td");
            td.textContent = value;
            row.appendChild(td);
        });

        tbody.appendChild(row);
    });

    table.appendChild(tbody);

    const count = document.createElement("p");
    count.textContent = "Total sold motors: " + filteredSales.length;

    const wrapper = document.createElement("div");
    wrapper.style.overflowX = "auto";
    wrapper.appendChild(table);

    historyList.append(count, wrapper);
}



async function loadRecentSales() {
    try {
        recentSalesList.textContent = "Loading recent sales...";

        const salesSnapshot = await getDocs(
            collection(db, "sold_stock")
        );

        const sales = salesSnapshot.docs.map(document => ({
            id: document.id,
            ...document.data()
        }));

        sales.sort((a, b) =>
            Number(b.soldAt || 0) - Number(a.soldAt || 0)
        );

        recentSalesList.innerHTML = "";

        if (sales.length === 0) {
            recentSalesList.textContent = "No sales recorded yet.";
            return;
        }

        sales.slice(0, 10).forEach(sale => {
            const row = document.createElement("div");
            row.className = "table-row";

            const values = [
                `Texmo ${sale.hp}HP - ${sale.stages} stages`,
                sale.serialNumber || "-",
                sale.customerName || "-",
                sale.customerMobile || "-",
                "₹" + Number(sale.sellingPrice || 0).toLocaleString("en-IN"),
                sale.soldAt
                    ? new Date(Number(sale.soldAt)).toLocaleDateString("en-IN")
                    : "-",
                "Sold"
            ];

            values.forEach((value, index) => {
                const span = document.createElement("span");

                if (index === 0) span.className = "product-name";
                if (index === 6) span.className = "status sold";

                span.textContent = value;
                row.appendChild(span);
            });

            recentSalesList.appendChild(row);
        });

    } catch (error) {
        console.error("Error loading recent sales:", error);
        recentSalesList.textContent = "Unable to load recent sales.";
    }
}


// SALES SEARCH

document.getElementById("sales-search").addEventListener(
    "input",
    displaySalesHistory
);


// MAKE FUNCTION AVAILABLE TO app.js

window.loadStock = loadStock;
window.loadRecentSales = loadRecentSales;
window.loadSalesHistory = loadSalesHistory;


// STOCK SEARCH EVENTS
hpSearchInput.addEventListener("input", displayStock);
stagesSearchInput.addEventListener("input", displayStock);

// CLEAR BOTH FILTERS
clearStockSearch.addEventListener("click", function() {
    hpSearchInput.value = "";
    stagesSearchInput.value = "";
    displayStock();
});

// AVAILABLE STOCK SEARCH: ENTER KEY NAVIGATION

hpSearchInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        event.preventDefault();
        stagesSearchInput.focus();
    }
});

stagesSearchInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        event.preventDefault();
        clearStockSearch.focus();
    }
});

clearStockSearch.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        event.preventDefault();

        hpSearchInput.value = "";
        stagesSearchInput.value = "";

        displayStock();
        hpSearchInput.focus();
    }
});