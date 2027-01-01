
import {
    loginUser,
    resetPassword,
    checkLogin
} from "./firebase.js";
import "./stock.js";
import { loadCatalogue, clearCatalogueSession } from "./catalogue.js";
import { loadDashboard } from "./dashboard.js";
import { checkBackendAuth } from "./backend-api.js";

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

const pages = {
    catalogue: document.getElementById("catalogue-page"),
    dashboard: document.getElementById("dashboard-page"),
    motorPump: document.getElementById("motor-pump-page"),
    salesHistory: document.getElementById("sales-history-page"),
    reports: document.getElementById("reports-page"),
    calculator: document.getElementById("calculator-page")
};

const navLinks = {
    catalogue: document.getElementById("catalogue-nav"),
    dashboard: document.getElementById("dashboard-nav"),
    motorPump: document.getElementById("motor-pump-nav"),
    salesHistory: document.getElementById("sales-history-nav"),
    reports: document.getElementById("reports-nav"),
    calculator: document.getElementById("calculator-nav")
};


// SHOW SELECTED PAGE

function showPage(pageName) {

    // Hide all pages

    Object.values(pages).forEach(page => {
        page.style.display = "none";
    });

    // Remove active styling from all navigation links

    Object.values(navLinks).forEach(nav => {
        nav.classList.remove("active");
    });

    // Display selected page

    pages[pageName].style.display = "block";

    navLinks[pageName].classList.add("active");

}


// OPEN INDIVIDUAL PAGES

function openCatalogue() {
    showPage("catalogue");
    loadCatalogue();
}

function openDashboard() {

    showPage("dashboard");

    loadDashboard();

    window.loadRecentSales();

}

function openMotorPump() {
    showPage("motorPump");
    window.loadStock();
}

function openSalesHistory() {
    showPage("salesHistory");
    window.loadSalesHistory();
}

function openReports() {
    showPage("reports");
}

function openCalculators() {
    showPage("calculator");
    window.showCalculator("gst");
}


// NAVIGATION EVENT LISTENERS

navLinks.catalogue.addEventListener("click", function(event) {
    event.preventDefault();
    openCatalogue();
});

navLinks.dashboard.addEventListener("click", function(event) {
    event.preventDefault();
    openDashboard();
});

navLinks.motorPump.addEventListener("click", function(event) {
    event.preventDefault();
    openMotorPump();
});

navLinks.salesHistory.addEventListener("click", function(event) {
    event.preventDefault();
    openSalesHistory();
});


navLinks.reports.addEventListener("click", function(event) {

    event.preventDefault();

    openReports();

});

navLinks.calculator.addEventListener("click", function(event) {
    event.preventDefault();
    openCalculators();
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
        checkBackendAuth()

    .then(result => {

        console.log(
            "Backend owner authentication:",
            result.authorized
        );

    })

    .catch(error => {

        console.warn(
            "Backend connection:",
            error.message
        );

    });
        openCatalogue();
        window.loadStock();
        window.loadRecentSales();
    } else {
        clearCatalogueSession();
        loginScreen.style.display = "flex";
        appContainer.style.display = "none";
    }
});
