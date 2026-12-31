// Pure catalogue filtering; no Firebase or browser dependencies.
export function filterCatalogue(products, hpText, stagesText, type = "all") {
    const hp = String(hpText).trim().toLowerCase().replace(/\s+/g, "");
    const stages = String(stagesText).trim();
    const hpMatch = hp.match(/^(\d+(?:\.\d+)?)(?:hp?)?$/);
    const stageMatch = /^\d+$/.test(stages) && Number(stages) > 0;
    if ((hp && !hpMatch) || (stages && !stageMatch)) return [];
    return products.filter(product =>
        (type === "all" || product.productType === type) &&
        (!hp || Number(product.hp) === Number(hpMatch[1])) &&
        (!stages || (product.stages != null && Number(product.stages) === Number(stages)))
    ).sort((a, b) =>
        Number(a.hp) - Number(b.hp) ||
        (a.stages ?? 0) - (b.stages ?? 0) ||
        String(a.category).localeCompare(String(b.category)) ||
        Number(a.sellingPrice) - Number(b.sellingPrice)
    );
}
