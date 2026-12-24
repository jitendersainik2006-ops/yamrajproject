# YAMRAJ — Catalogue Identity, Variant & 36-Region Audit

## 1. Product Identity & Fitting Variant Model
- **Total regional clothing records:** `676` across `36` Indian States & Union Territories.
- **Unique product IDs:** `676 / 676` (`regional-0001` through `regional-0676`).
- **Unique product names:** `676 / 676`.
- **Variant grouping (`variantGroupId`):** All `152` pairs (`304` records) that share `(state, collection, clothingType, subcategory, design, colour)` and differ by `fitting` (e.g., `Standard 5.5m Drape` vs `Unstitched Blouse`, `Regular Fit` vs `Relaxed Fit`) carry an explicit `variantGroupId` (`<state>:<collection>:<type>:<subcategory>:<design>:<colour>`) and a fitting-qualified display name (`— <fitting>`).
- **Consistency repairs applied:**
  - Gujarat Bandhani fabric aligned to `Gajji Silk` (matching `Gajji Silk Bandhani Saree`).
  - Generic collection names for Uttar Pradesh, West Bengal, Tamil Nadu, and Maharashtra updated to `Banarasi Silk Sarees`, `Lucknowi Chikankari Anarkali`, `Tant & Jamdani Sarees`, `Kanchipuram Silk Sarees`, and `Paithani & Nauvari Sarees`.
  - Adjacent duplicate breadcrumbs (`Patiala Suits / Patiala Suits`, `Rajputi Poshak / Rajputi Poshak`, etc.) deduplicated on PDPs and hierarchy pages.
  - Related products exclude identical images and same-design/colour sibling fitting duplicates.

## 2. All-India 36-Region Authenticity Summary
- **States & UTs represented:** `36 / 36` (`28` States + `8` Union Territories).
- **Cross-state leaks:** `0` (`check-regional-catalogue.mjs`).
- **Regional inspiration vs verified provenance:** All `676` regional catalogue entries remain marked `demo: true` and `provenanceVerified: false` until verified supplier inventory and provenance documentation are submitted and approved through the supplier/admin portal.
- **Clothing vs accessories separation:** Footwear, jewellery, bangles, kangan, payal, jutti, handbags, and sunglasses/chashma are strictly excluded from `regionalClothingProducts` (`kind: "Clothing"`).
