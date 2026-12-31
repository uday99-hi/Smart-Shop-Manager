import { auth, db } from "./firebase.js";
import { collection, getDocs, doc, runTransaction } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { filterCatalogue } from "./catalogue-search.js";

const hpInput = document.getElementById("catalogue-hp");
const stagesInput = document.getElementById("catalogue-stages");
const clearButton = document.getElementById("catalogue-clear");
const count = document.getElementById("catalogue-count");
const results = document.getElementById("catalogue-results");
const status = document.getElementById("catalogue-status");
const importStatus = document.getElementById("catalogue-import-status");
const fileInput = document.getElementById("catalogue-file");
const importButton = document.getElementById("catalogue-import-btn");
const typeButtons = [...document.querySelectorAll("[data-catalogue-type]")];

let products = [];
let productType = "all";
let loaded = false;
let requestId = 0;

function renderCatalogue() {
    if (!loaded) return;
    const filtered = filterCatalogue(products, hpInput.value, stagesInput.value, productType);
    count.textContent = filtered.length + " / " + products.length + " products";
    results.replaceChildren();
    if (!filtered.length) {
        const empty = document.createElement("p");
        empty.className = "catalogue-empty";
        empty.textContent = products.length
            ? "No motor matches these filters."
            : "No catalogue products yet. Import the supplied price list below.";
        results.append(empty);
        return;
    }
    const fragment = document.createDocumentFragment();
    for (const item of filtered) {
        const card = document.createElement("article");
        card.className = "catalogue-product";
        const details = document.createElement("div");
        const name = document.createElement("h3");
        name.textContent = [item.category || "Texmo", item.modelCode].filter(Boolean).join(" · ");
        const spec = document.createElement("p");
        spec.className = "catalogue-spec";
        spec.textContent = item.hp + " HP" + (item.stages != null ? " · " + item.stages + " stages" : "");
        const type = document.createElement("p");
        type.className = "catalogue-note";
        type.textContent = (item.productType === "motor_only" ? "Motor only" : "Complete motor-pump set") +
            (item.phase ? " · " + item.phase : "");
        details.append(name, spec, type);
        const price = document.createElement("div");
        price.className = "catalogue-price";
        const label = document.createElement("small");
        label.textContent = "Standard selling price";
        const amount = document.createElement("strong");
        amount.textContent = Number.isFinite(Number(item.sellingPrice)) && item.sellingPrice != null
            ? Number(item.sellingPrice).toLocaleString("en-IN", {style:"currency", currency:"INR", maximumFractionDigits:0})
            : "Not recorded";
        price.append(label, amount);
        card.append(details, price);
        fragment.append(card);
    }
    results.append(fragment);
}

export async function loadCatalogue() {
    if (!auth.currentUser) return;
    const userId = auth.currentUser.uid;
    const id = ++requestId;
    loaded = false;
    results.replaceChildren();
    count.textContent = "Loading…";
    status.textContent = "Loading catalogue from Firebase…";
    try {
        const snapshot = await getDocs(collection(db, "motor_catalogue"));
        if (id !== requestId || auth.currentUser?.uid !== userId) return;
        products = snapshot.docs.map(snapshot => ({...snapshot.data(), id:snapshot.id}));
        loaded = true;
        status.textContent = "";
        renderCatalogue();
    } catch (error) {
        if (id !== requestId || auth.currentUser?.uid !== userId) return;
        console.error("Catalogue load failed:", error);
        count.textContent = "Unavailable";
        status.textContent = "Unable to load catalogue. Check your connection and Firebase permissions.";
    }
}

export function clearCatalogueSession() {
    ++requestId;
    products = [];
    loaded = false;
    results.replaceChildren();
    count.textContent = "0 products";
    status.textContent = "";
    importStatus.textContent = "";
    fileInput.value = "";
}

function validateImport(data) {
    if (!Array.isArray(data) || !data.length || data.length > 200) throw new Error("Invalid catalogue file (maximum 200 products).");
    const ids = new Set();
    return data.map(item => {
        if (!item || typeof item.id !== "string" || !/^[a-z0-9.-]+$/.test(item.id) || ids.has(item.id) ||
            typeof item.category !== "string" || !item.category.trim() ||
            !["motor_only","complete_set"].includes(item.productType) ||
            !Number.isFinite(item.hp) || item.hp <= 0 ||
            !Number.isFinite(item.sellingPrice) || item.sellingPrice <= 0 ||
            (item.productType === "complete_set" ? !Number.isInteger(item.stages) || item.stages <= 0 : item.stages !== null) ||
            (item.modelCode != null && typeof item.modelCode !== "string") ||
            (item.phase != null && typeof item.phase !== "string")) {
            throw new Error("Invalid or duplicate catalogue product.");
        }
        ids.add(item.id);
        // Explicit allowlist: no purchase, discount or previous prices.
        const {id,category,productType,hp,stages,sellingPrice} = item;
        return {id, data:{category,productType,hp,stages,sellingPrice,modelCode:item.modelCode || "", ...(item.phase ? {phase:item.phase} : {})}};
    });
}

importButton.addEventListener("click", async () => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;
    const file = fileInput.files[0];
    if (!file) {
        importStatus.textContent = "Choose the catalogue JSON file first.";
        return;
    }
    importButton.disabled = true;
    try {
        if (file.size > 1000000) throw new Error("Catalogue file is too large.");
        const entries = validateImport(JSON.parse(await file.text()));
        if (auth.currentUser?.uid !== userId) return;
        if (!confirm("Import " + entries.length + " catalogue products? Existing documents will not be changed.")) return;
        importStatus.textContent = "Importing catalogue…";
        const references = entries.map(entry => doc(db, "motor_catalogue", entry.id));
        const added = await runTransaction(db, async transaction => {
            // All reads precede writes; retries protect against overwriting an existing document.
            const snapshots = await Promise.all(references.map(ref => transaction.get(ref)));
            let created = 0;
            snapshots.forEach((snapshot, index) => {
                if (!snapshot.exists()) {
                    transaction.set(references[index], entries[index].data);
                    created++;
                }
            });
            return created;
        });
        if (auth.currentUser?.uid !== userId) return;
        importStatus.textContent = added + " products added; " + (entries.length - added) + " existing documents kept.";
        await loadCatalogue();
    } catch (error) {
        console.error("Catalogue import failed:", error);
        if (auth.currentUser?.uid === userId) importStatus.textContent = "Import failed: " + error.message;
    } finally {
        importButton.disabled = false;
    }
});

hpInput.addEventListener("input", renderCatalogue);
stagesInput.addEventListener("input", renderCatalogue);
hpInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        event.preventDefault();
        stagesInput.focus();
    }
});
stagesInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        event.preventDefault();
        renderCatalogue();
        clearButton.focus();
    }
});
clearButton.addEventListener("click", () => {
    hpInput.value = "";
    stagesInput.value = "";
    renderCatalogue();
    hpInput.focus();
});
typeButtons.forEach(button => button.addEventListener("click", () => {
    productType = button.dataset.catalogueType;
    if (productType === "motor_only") stagesInput.value = "";
    typeButtons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    renderCatalogue();
}));
