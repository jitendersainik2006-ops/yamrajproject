# YAMRAJ — All-India Cross-State Catalogue Audit Report

**Audited Commit:** `b43b67b44963befc54ee330ad5fc31634cd4c0be`
**Database Baseline SHA-256:** `AD7995C540D72A72731299BDD28F15036612CFE1539CB517FF4A9EC4D73CF7E5`
**Scope:** All 28 Indian States + 8 Union Territories (36 total), 546 hierarchy nodes, 608 regional clothing records, 620 general demo records, and 265 verified images.

## 1. Root Causes Discovered
1. **Cross-Region Image Origin Mismatches (34 records):** Several Wikimedia Commons images with explicit regional textile origins (e.g., *Bengali Tant*, *Kanchipuram*, *Mysore Silk*, *Kerala Kasavu*, *Sambalpuri*, *Punjab Phulkari*, *Bagru*, *Paithani*) were assigned to products in unrelated states (Rajasthan, Punjab, Haryana, Gujarat) in `public/regional-licensed-map.js`.
2. **State-Context Loss in Circular Highlights (`public/fashion-ui.js`):** `circularHighlightsBar(stateSlug)` selected highlight thumbnails globally via `pickImg(...)` instead of preferring the active state's verified images first.
3. **Machine-Readable Cross-State Audit Missing:** No persistent JSON audit report existed to automatically fail CI on cross-state image or route leakage.

## 2. All 36 States & Union Territories Verification Summary

| State / UT | Type | Collections | Dedicated Products | AI Images | Licensed Images | Cross-Region Image Mismatches | Route Leaks |
|---|---|---:|---:|---:|---:|---:|---:|
| Rajasthan | State | 6 | 232 | 13 | 109 | 15 | 0 |
| Punjab | State | 3 | 124 | 0 | 44 | 1 | 0 |
| Haryana | State | 2 | 60 | 0 | 1 | 1 | 0 |
| Gujarat | State | 3 | 88 | 0 | 18 | 12 | 0 |
| Uttar Pradesh | State | 2 | 40 | 0 | 24 | 5 | 0 |
| West Bengal | State | 1 | 24 | 0 | 23 | 0 | 0 |
| Tamil Nadu | State | 1 | 24 | 0 | 21 | 0 | 0 |
| Maharashtra | State | 1 | 16 | 0 | 12 | 0 | 0 |
| Andhra Pradesh | State | 2 | 0 | 0 | 0 | 0 | 0 |
| Arunachal Pradesh | State | 1 | 0 | 0 | 0 | 0 | 0 |
| Assam | State | 2 | 0 | 0 | 0 | 0 | 0 |
| Bihar | State | 2 | 0 | 0 | 0 | 0 | 0 |
| Chhattisgarh | State | 1 | 0 | 0 | 0 | 0 | 0 |
| Goa | State | 1 | 0 | 0 | 0 | 0 | 0 |
| Himachal Pradesh | State | 1 | 0 | 0 | 0 | 0 | 0 |
| Jharkhand | State | 1 | 0 | 0 | 0 | 0 | 0 |
| Karnataka | State | 2 | 0 | 0 | 0 | 0 | 0 |
| Kerala | State | 1 | 0 | 0 | 0 | 0 | 0 |
| Madhya Pradesh | State | 1 | 0 | 0 | 0 | 0 | 0 |
| Manipur | State | 1 | 0 | 0 | 0 | 0 | 0 |
| Meghalaya | State | 1 | 0 | 0 | 0 | 0 | 0 |
| Mizoram | State | 1 | 0 | 0 | 0 | 0 | 0 |
| Nagaland | State | 1 | 0 | 0 | 0 | 0 | 0 |
| Odisha | State | 1 | 0 | 0 | 0 | 0 | 0 |
| Sikkim | State | 1 | 0 | 0 | 0 | 0 | 0 |
| Telangana | State | 1 | 0 | 0 | 0 | 0 | 0 |
| Tripura | State | 1 | 0 | 0 | 0 | 0 | 0 |
| Uttarakhand | State | 1 | 0 | 0 | 0 | 0 | 0 |
| Andaman and Nicobar Islands | UT | 1 | 0 | 0 | 0 | 0 | 0 |
| Chandigarh | UT | 1 | 0 | 0 | 0 | 0 | 0 |
| Dadra and Nagar Haveli and Daman and Diu | UT | 1 | 0 | 0 | 0 | 0 | 0 |
| Delhi (NCT) | UT | 1 | 0 | 0 | 0 | 0 | 0 |
| Jammu and Kashmir | UT | 1 | 0 | 0 | 0 | 0 | 0 |
| Ladakh | UT | 1 | 0 | 0 | 0 | 0 | 0 |
| Lakshadweep | UT | 1 | 0 | 0 | 0 | 0 | 0 |
| Puducherry | UT | 1 | 0 | 0 | 0 | 0 | 0 |

## 3. All 34 Cross-Region Image Mismatches Discovered

| Product ID | Product Name | Current State (Collection) | Image Origin State(s) | Image Title | Action |
|---|---|---|---|---|---|
| regional-0018 | Crimson Khat Checks Handblock Kota Doria Saree | Rajasthan (Kota Doria) | west-bengal | File:A traditional Bengali Tant Sari.jpg | Unassign / reassign to matching state |
| regional-0025 | Crimson Jaal Floral Buti Woven Kota Doria Saree | Rajasthan (Kota Doria) | karnataka | File:North Karnataka saree draping style.png | Unassign / reassign to matching state |
| regional-0071 | Rani Pink Chaukidar Grid Rai Bandhej Saree | Rajasthan (Bandhani) | uttar-pradesh | File:Crape silk fabric Banarasi work bandhani saree.jpg | Unassign / reassign to matching state |
| regional-0075 | Emerald Boond Motif Rai Bandhej Saree | Rajasthan (Bandhani) | kerala | File:Malayali women wearing Kerala saree.jpg | Unassign / reassign to matching state |
| regional-0076 | Rani Pink Boond Motif Rai Bandhej Saree | Rajasthan (Bandhani) | tamil-nadu | File:Traditional Bridal Silk Saree – Kanchipuram Style.jpg | Unassign / reassign to matching state |
| regional-0077 | Rani Pink Ek-Dali Dot Gota Edged Bandhani Saree | Rajasthan (Bandhani) | karnataka | File:Mysore Silk Saree.jpg | Unassign / reassign to matching state |
| regional-0085 | Crimson Boond Motif Gota Edged Bandhani Saree | Rajasthan (Bandhani) | west-bengal | File:Baluchari saree of Bishnupur DSC06029.jpg | Unassign / reassign to matching state |
| regional-0088 | Rani Pink Boond Motif Gota Edged Bandhani Saree | Rajasthan (Bandhani) | odisha | File:Sambalpuri saree.jpg | Unassign / reassign to matching state |
| regional-0096 | Crimson Gota Border Flared Bandhani Lehenga | Rajasthan (Bandhani) | punjab, haryana | File:Rangla Punjab. Punjabi Ghagra.JPG | Unassign / reassign to matching state |
| regional-0114 | Crimson Diagonal Wave Panchranga Leheriya Saree | Rajasthan (Leheriya) | odisha | File:PXL 20231218 142453396.MP Victoria and Albert Museum Artefacts 44 traditional Indian Sambalpuri silk saree. Originating from Odisha, India.jpg | Unassign / reassign to matching state |
| regional-0228 | Crimson Jaipuri Arch Gota Anarkali | Rajasthan (Anarkali) | punjab, haryana | File:Patiala Phulkari.jpg | Unassign / reassign to matching state |
| regional-0229 | Crimson Zari Yoke Gota Anarkali | Rajasthan (Anarkali) | punjab, haryana | File:'Phulkari' (bridal shawl), Punjab, early 20th century, cotton, silk and embroidery, Honolulu Academy of Arts.jpg | Unassign / reassign to matching state |
| regional-0230 | Emerald Zari Yoke Gota Anarkali | Rajasthan (Anarkali) | punjab, haryana | File:Phulkari from Punjab, India, 20th century, khadi, silk, plain weave, embroidery, Honolulu Museum of Art.JPG | Unassign / reassign to matching state |
| regional-0231 | Emerald Zari Yoke Gota Anarkali | Rajasthan (Anarkali) | punjab, haryana | File:Bridal shawl (phulkari) from Punjab, khadi (hand-spun, hand-woven cotton), silk, plain weave, embroidery, Honolulu Museum of Art.JPG | Unassign / reassign to matching state |
| regional-0232 | Rani Pink Zari Yoke Gota Anarkali | Rajasthan (Anarkali) | punjab, haryana | File:Head Cloth (Phulkari) LACMA M.64.24.1.jpg | Unassign / reassign to matching state |
| regional-0325 | Crimson Darshan Dwar Bagh Phulkari Suit | Punjab (Phulkari) | rajasthan | File:Bagru-print-cotton-suit-with-chiffon-dupatta-7.jpg | Unassign / reassign to matching state |
| regional-0391 | Crimson Thread Stripe Chunni Ghagra Set | Haryana (Ghagra Choli) | maharashtra | File:Unstitched paithani Lehenga.jpg | Unassign / reassign to matching state |
| regional-0439 | Crimson Lagdi Patta Gharchola Bandhani Saree | Gujarat (Bandhani) | tamil-nadu | File:India - Kanchipuram - 009 (1885490929).jpg | Unassign / reassign to matching state |
| regional-0440 | Emerald Lagdi Patta Gharchola Bandhani Saree | Gujarat (Bandhani) | tamil-nadu | File:Kanchipuram silk sareer.JPG | Unassign / reassign to matching state |
| regional-0441 | Emerald Jamnagari Ekdali Panetar Saree | Gujarat (Bandhani) | tamil-nadu | File:Sari from Kanchipuram, India, Honolulu Museum of Art, accession 8736.1.JPG | Unassign / reassign to matching state |
| regional-0442 | Rani Pink Jamnagari Ekdali Panetar Saree | Gujarat (Bandhani) | tamil-nadu | File:Kanchipuram sarees (7642282772).jpg | Unassign / reassign to matching state |
| regional-0443 | Rani Pink Jamnagari Ekdali Panetar Saree | Gujarat (Bandhani) | tamil-nadu | File:Weavers with silk thread at Kanchipuram (7642288556).jpg | Unassign / reassign to matching state |
| regional-0444 | Crimson Jamnagari Ekdali Panetar Saree | Gujarat (Bandhani) | tamil-nadu | File:Silk saree on the making at Kanchipuram (7642281054).jpg | Unassign / reassign to matching state |
| regional-0445 | Crimson Gharchola Grid Panetar Saree | Gujarat (Bandhani) | tamil-nadu | File:Weaver of Kanchipuram sarees at Kanchipuram Tamil Nadu (7642280114).jpg | Unassign / reassign to matching state |
| regional-0447 | Emerald Gharchola Grid Panetar Saree | Gujarat (Bandhani) | tamil-nadu | File:Weaver - Kanchipuram (7642288002).jpg | Unassign / reassign to matching state |
| regional-0448 | Rani Pink Gharchola Grid Panetar Saree | Gujarat (Bandhani) | tamil-nadu | File:Kanchipuram sarees (7642287496).jpg | Unassign / reassign to matching state |
| regional-0449 | Rani Pink Lagdi Patta Panetar Saree | Gujarat (Bandhani) | tamil-nadu | File:Kanchipuram sarees (7642287014).jpg | Unassign / reassign to matching state |
| regional-0450 | Crimson Lagdi Patta Panetar Saree | Gujarat (Bandhani) | tamil-nadu | File:Kanchipuram sarees (7642285396).jpg | Unassign / reassign to matching state |
| regional-0451 | Crimson Lagdi Patta Panetar Saree | Gujarat (Bandhani) | tamil-nadu | File:Kanchipuram sarees (7642282200).jpg | Unassign / reassign to matching state |
| regional-0510 | Crimson Meenakari Pallu Banarasi Katan Saree | Uttar Pradesh (Sarees) | karnataka | File:Woman in Sari - Mysore - India.JPG | Unassign / reassign to matching state |
| regional-0517 | Crimson Meenakari Pallu Jangla Brocade Saree | Uttar Pradesh (Sarees) | west-bengal | File:Sari from Bengal India, 20th century, Honolulu Museum of Art, 7403.1.JPG | Unassign / reassign to matching state |
| regional-0524 | Emerald Kadwa Floral Tanchoi Silk Saree | Uttar Pradesh (Sarees) | west-bengal | File:Sari from Murshidabad, India, Honolulu Museum of Art, accession 8730.1.JPG | Unassign / reassign to matching state |
| regional-0526 | Rani Pink Meenakari Pallu Tanchoi Silk Saree | Uttar Pradesh (Sarees) | rajasthan | File:Sari from India, Rajasthan, Bagru, Honolulu Museum of Art 3967.1.JPG | Unassign / reassign to matching state |
| regional-0527 | Rani Pink Meenakari Pallu Tanchoi Silk Saree | Uttar Pradesh (Sarees) | odisha | File:Sari from Orissa, India, Honolulu Museum of Art 3962.1.JPG | Unassign / reassign to matching state |