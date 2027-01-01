import { apiGet } from "./backend-api.js";

// HTML ELEMENTS

const reportMonth = document.getElementById("report-month");
const generateReportBtn = document.getElementById("generate-report");
const reportSoldCount = document.getElementById("report-sold-count");
const reportTransactionCount = document.getElementById("report-transaction-count");
const reportSalesList = document.getElementById("report-sales-list");
const exportReportBtn = document.getElementById("export-report");

let monthlySales = [];


// DEFAULT TO CURRENT MONTH (INDIAN TIME)

const indiaOffset = 330 * 60 * 1000;

reportMonth.value = new Date(Date.now() + indiaOffset)
    .toISOString()
    .slice(0, 7);


// GENERATE MONTHLY REPORT

async function generateMonthlyReport() {
console.log("Generate Report clicked");
    const selectedMonth = reportMonth.value;

    if (!selectedMonth) {

        alert("Please select a month.");
        return;

    }


    generateReportBtn.disabled = true;
    reportMonth.disabled = true;
    exportReportBtn.disabled = true;

    monthlySales = [];

    reportSoldCount.textContent = "--";

    reportTransactionCount.textContent = "--";

    reportSalesList.textContent = "Loading report...";


    try {

        // REQUEST MONTHLY REPORT FROM PYTHON

        const data = await apiGet(
            "/api/reports/monthly?month=" +
            encodeURIComponent(selectedMonth)
        );

        console.log("Backend report received:", {
    month: data.month,
    transactionCount: data.transactionCount,
    soldCount: data.soldCount
});


        // STORE THE RETURNED SALES RECORDS

        monthlySales = data.sales;


        // DISPLAY STATISTICS

        reportSoldCount.textContent = data.soldCount;

        reportTransactionCount.textContent =
            data.transactionCount;


        // DISPLAY COMPLETE REPORT

        displayMonthlyReport(data.undatedSales);


        // ENABLE EXCEL EXPORT

        exportReportBtn.disabled =
            monthlySales.length === 0;


    } catch (error) {

        console.error(
            "Error generating report:",
            error
        );

        reportSalesList.textContent =
            "Unable to generate report: " + error.message;


    } finally {

        generateReportBtn.disabled = false;

        reportMonth.disabled = false;

    }

}

    

// BUTTON EVENT LISTENER

generateReportBtn.addEventListener(
    "click",
    generateMonthlyReport
);


// REPORT TABLE COLUMNS

const reportColumns = [

    ["Product Name", sale => sale.productName],

    ["Serial Number", sale => sale.serialNumber],

    ["Motor HP", sale => sale.hp],

    ["Pump Stages", sale => sale.stages],

    ["Phase", sale => sale.phase],

    ["Installation Depth", sale => sale.installationDepth],

    ["Delivery Head", sale => sale.deliveryHead],

    ["Customer Name", sale => sale.customerName],

    ["Mobile Number", sale => sale.customerMobile],

    ["Quantity", sale => sale.quantity ?? 1],

    ["Selling Price (₹)", sale => sale.sellingPrice],

    ["Sale Date & Time", sale => formatReportDate(sale.soldAt)],

    ["Status", sale => sale.status || "Sold"]

];


// FORMAT SALE DATE

function formatReportDate(value) {

    const timestamp = value?.toMillis
        ? value.toMillis()
        : Number(value);

    if (!Number.isFinite(timestamp) || timestamp <= 0) {
        return "Not recorded";
    }

    return new Date(timestamp).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short"
    });

}


// DISPLAY COMPLETE MONTHLY REPORT

function displayMonthlyReport(undatedSales) {

    reportSalesList.innerHTML = "";

    const message = document.createElement("p");

    message.textContent =
        monthlySales.length + " sales records found.";

    if (undatedSales > 0) {

        message.textContent +=
            " Note: " + undatedSales +
            " older records have no valid sale date.";

    }

    reportSalesList.appendChild(message);

    if (monthlySales.length === 0) {
        return;
    }


    const wrapper = document.createElement("div");

    wrapper.style.overflowX = "auto";


    const table = document.createElement("table");

    table.className = "sales-history-table";


    // CREATE TABLE HEADERS

    const thead = document.createElement("thead");

    const headerRow = document.createElement("tr");

    reportColumns.forEach(([heading]) => {

        const th = document.createElement("th");

        th.textContent = heading;

        headerRow.appendChild(th);

    });

    thead.appendChild(headerRow);

    table.appendChild(thead);


    // CREATE TABLE ROWS

    const tbody = document.createElement("tbody");

    monthlySales.forEach(sale => {

        const row = document.createElement("tr");

        reportColumns.forEach(([, getValue]) => {

            const td = document.createElement("td");

            const value = getValue(sale);

            td.textContent =
                value === null ||
                value === undefined ||
                value === ""
                    ? "Not recorded"
                    : value;

            row.appendChild(td);

        });

        tbody.appendChild(row);

    });

    table.appendChild(tbody);

    wrapper.appendChild(table);

    reportSalesList.appendChild(wrapper);

}// EXPORT MONTHLY REPORT TO EXCEL

function exportMonthlyReport() {

    if (monthlySales.length === 0) {

        alert("Please generate a report first.");
        return;

    }

    if (!window.XLSX) {

        alert("Excel library could not be loaded.");
        return;

    }


    // CREATE COLUMN HEADINGS

    const headers = reportColumns.map(([heading]) => heading);


    // CONVERT SALES INTO ROWS

    const rows = monthlySales.map(sale => {

        return reportColumns.map(([heading, getValue]) => {

            const value = getValue(sale);

            if (value === null ||
                value === undefined ||
                value === "") {

                return "Not recorded";

            }

            // Preserve serial and mobile numbers as text

            if (heading === "Serial Number" ||
                heading === "Mobile Number") {

                return String(value);

            }

            return value;

        });

    });


    // CREATE EXCEL WORKSHEET

    const worksheet = XLSX.utils.aoa_to_sheet([
        headers,
        ...rows
    ]);


    // ADJUST COLUMN WIDTHS

    worksheet["!cols"] = headers.map(heading => ({
        wch: Math.max(heading.length + 5, 20)
    }));


    // CREATE EXCEL WORKBOOK

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Monthly Sales"
    );


    // DOWNLOAD EXCEL FILE

    const fileName =
        "Nisarga-Sales-Report-" + reportMonth.value + ".xlsx";

    XLSX.writeFile(workbook, fileName);

}


// EXPORT BUTTON EVENT

exportReportBtn.addEventListener(
    "click",
    exportMonthlyReport
);


// RESET REPORT WHEN MONTH CHANGES

reportMonth.addEventListener("change", function() {

    monthlySales = [];

    exportReportBtn.disabled = true;

    reportSoldCount.textContent = "--";
    reportTransactionCount.textContent = "--";

    reportSalesList.textContent =
        "Click Generate Report to view the selected month.";

});