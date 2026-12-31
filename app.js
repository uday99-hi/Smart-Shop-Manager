
import {
    loginUser,
    resetPassword,
    checkLogin
} from "./firebase.js";
import "./stock.js";
import { loadCatalogue, clearCatalogueSession } from "./catalogue.js";

// DATE AND TIME
function updateDateTime() {
    const dateElement = document.getElementById("current-date");
    const timeElement = document.getElementById("current-time");

    if (!dateElement || !timeElement) return;

    const now = new Date();

    dateElement.textContent = now.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric"
    });

    timeElement.textContent = now.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    });
}

updateDateTime();
setInterval(updateDateTime, 1000);



// PAGE NAVIGATION

const cataloguePage = document.getElementById("catalogue-page");
const catalogueNav = document.getElementById("catalogue-nav");
const dashboardPage = document.getElementById("dashboard-page");
const calculatorPage = document.getElementById("calculator-page");
const salesHistoryPage = document.getElementById("sales-history-page");

const dashboardNav = document.getElementById("dashboard-nav");
const calculatorNav = document.getElementById("calculator-nav");
const salesHistoryNav = document.getElementById("sales-history-nav");

function updateActiveNav(activeNav) {
    [catalogueNav, dashboardNav, calculatorNav, salesHistoryNav].forEach(nav => {
        nav.classList.remove("active");
    });

    activeNav.classList.add("active");
}

function openDashboard() {
    cataloguePage.style.display = "none";
    dashboardPage.style.display = "block";
    calculatorPage.style.display = "none";
    salesHistoryPage.style.display = "none";

    updateActiveNav(dashboardNav);
}

function openCalculators() {
    cataloguePage.style.display = "none";
    dashboardPage.style.display = "none";
    calculatorPage.style.display = "block";
    salesHistoryPage.style.display = "none";

    updateActiveNav(calculatorNav);

    window.showCalculator("gst");
}

function openSalesHistory() {
    cataloguePage.style.display = "none";
    dashboardPage.style.display = "none";
    calculatorPage.style.display = "none";
    salesHistoryPage.style.display = "block";

    updateActiveNav(salesHistoryNav);

    if (window.loadSalesHistory) {
        window.loadSalesHistory();
    }
}

function openCatalogue() {
    dashboardPage.style.display = "none";
    calculatorPage.style.display = "none";
    salesHistoryPage.style.display = "none";
    cataloguePage.style.display = "block";
    updateActiveNav(catalogueNav);
    loadCatalogue();
}

catalogueNav.addEventListener("click", function(event) {
    event.preventDefault();
    openCatalogue();
});

dashboardNav.addEventListener("click", function(event) {
    event.preventDefault();
    openDashboard();
});

calculatorNav.addEventListener("click", function(event) {
    event.preventDefault();
    openCalculators();
});

salesHistoryNav.addEventListener("click", function(event) {
    event.preventDefault();
    openSalesHistory();
});


// ENTER KEY CONTROLS
document.addEventListener("keydown", function(event) {
    if (event.key !== "Enter") return;

    const active = document.activeElement;

    if (!active || !active.closest("#calculator-page")) return;

    const sellingPrice = document.getElementById("sellingPrice");
    const gstRate = document.getElementById("gstRate");
    const feetInput = document.getElementById("feet");

    if (active === sellingPrice) {
        event.preventDefault();
        gstRate.focus();
    } 
    else if (active === gstRate) {
        event.preventDefault();
        window.calculateGST();
    } 
    else if (active === feetInput) {
        event.preventDefault();
        window.convertFeet();
    }
});


// FIREBASE LOGIN

const loginScreen = document.getElementById("login-screen");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");
const forgotPassword = document.getElementById("forgot-password");
const appContainer = document.getElementById("app-container");

// FORGOT PASSWORD
forgotPassword.addEventListener("click", async function(event) {
    event.preventDefault();

    const email = document.getElementById("login-email").value.trim();

    if (!email) {
        loginError.textContent = "Enter your email address first.";
        return;
    }

    try {
        await resetPassword(email);
        loginError.textContent = "Password reset email sent. Check your inbox.";
    } catch (error) {
        console.error(error);
        loginError.textContent = error.message;
    }
});

// LOGIN FORM
loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    loginError.textContent = "Signing in...";

    try {
        await loginUser(email, password);
        loginError.textContent = "";
    } catch (error) {
        console.error("Login error:", error);
        loginError.textContent = "Login failed. Check your email and password.";
    }
});

// CHECK LOGIN STATUS
checkLogin(function(user) {
    if (user) {
        loginScreen.style.display = "none";
        appContainer.style.display = "flex";
        console.log("Owner signed in:", user.email);
        openCatalogue();
        window.loadStock();
        window.loadRecentSales();
    } else {
        clearCatalogueSession();
        loginScreen.style.display = "flex";
        appContainer.style.display = "none";
    }
});
