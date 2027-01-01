import { db } from "./firebase.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";


// HTML ELEMENTS

const catalogueCount =
    document.getElementById("dashboard-catalogue-count");

const availableCount =
    document.getElementById("dashboard-available-count");

const soldCount =
    document.getElementById("dashboard-sold-count");

const todayCount =
    document.getElementById("dashboard-today-count");


// LOAD DASHBOARD STATISTICS

export async function loadDashboard() {

    catalogueCount.textContent = "...";
    availableCount.textContent = "...";
    soldCount.textContent = "...";
    todayCount.textContent = "...";

    try {

        // FETCH ALL THREE COLLECTIONS

        const [
            catalogueSnapshot,
            stockSnapshot,
            salesSnapshot
        ] = await Promise.all([

            getDocs(collection(db, "motor_catalogue")),

            getDocs(collection(db, "available_stock")),

            getDocs(collection(db, "sold_stock"))

        ]);


        // TOTAL CATALOGUE VARIANTS

        catalogueCount.textContent = catalogueSnapshot.size;


        // AVAILABLE STOCK

        const stock = stockSnapshot.docs.map(document =>
            document.data()
        );

        const availableStock = stock.filter(item =>
            String(item.status || "").trim().toLowerCase()
                === "available"
        );

        availableCount.textContent = availableStock.reduce(
            (total, item) => total + Number(item.quantity ?? 1),
            0
        );


        // TOTAL SOLD MOTORS

        const sales = salesSnapshot.docs.map(document =>
            document.data()
        );

        soldCount.textContent = sales.reduce(
            (total, sale) => total + Number(sale.quantity ?? 1),
            0
        );


        // TODAY'S SALES (INDIAN TIME)

        const indiaOffset = 330 * 60 * 1000;

        const today = Math.floor(
            (Date.now() + indiaOffset) / 86400000
        );

        const todaySales = sales.filter(sale => {

            const soldAt = sale.soldAt?.toMillis
                ? sale.soldAt.toMillis()
                : Number(sale.soldAt);

            if (!Number.isFinite(soldAt) || soldAt <= 0) {
                return false;
            }

            const saleDay = Math.floor(
                (soldAt + indiaOffset) / 86400000
            );

            return saleDay === today;

        });

        todayCount.textContent = todaySales.reduce(
            (total, sale) => total + Number(sale.quantity ?? 1),
            0
        );


    } catch (error) {

        console.error("Dashboard loading error:", error);

        catalogueCount.textContent = "--";
        availableCount.textContent = "--";
        soldCount.textContent = "--";
        todayCount.textContent = "--";

    }

}