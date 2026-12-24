# YAMRAJ — Image Source Coverage & Exhaustion Log

**Checkpoint:** `7e77e7ad5d2f8a480c00153c7271194f9150df49`  
**Verified Model-Worn Images:** `352 / 676` (`26` AI-generated + `326` Wikimedia Commons)  
**Pending Records:** `324 / 676` (mapped in `data/pending-regional-images.json` and `data/source-coverage-matrix.json`)

## 1. Repository & Source Exhaustion Summary

| Source | Status | Outcome & Rejection / Limit Details |
|---|---|---|
| Built-in `image-generator` | **HTTP 429 (`RESOURCE_EXHAUSTED`)** | Capacity quota exhausted (`~4h` cooldown); 26 original AI model-worn images retained. |
| Wikimedia Commons (`intitle:` & search queries) | **Exhausted for model-worn matches** | Queries across `saree`, `sari`, `kurti`, `salwar`, `churidar`, `anarkali`, `lehenga`, `ghagra`, `chaniya`, `dupatta`, `phulkari` exhausted; false positives (`Taman Sari Water Castle`, `Sari-sari Store`, `Sari Saarelainen`, `Beagle`, tools, museum flat-lays, manuscripts, clay pots, shops) permanently blocked by `strictNeg` + `modelWornRx`. |
| Wikimedia Commons (Category trees & Lakmé Fashion Week) | **Exhausted for scanned categories** | Traversed `Female_traditional_clothing_of_India`, `Brides_in_saris`, `Walking_women_wearing_saris`, `Portraits_of_women_wearing_saris`, `Bandhani_saris`, `Churidar`, `Mizo_traditional_dress`, `Pheran`, and `Lakme_Fashion_Week` subcategories & years `2009–2024`. |
| Openverse API (`cc0,pdm,by,by-sa`) | **HTTP 429 Rate Limited** | Anonymous API throttled (`HTTP 429`); no Openverse API token configured. |
| Smithsonian Open Access (`DEMO_KEY`) | **0 new model-worn garment matches** | Returned CC0 museum/archival items without model-worn contemporary regional Indian fashion matches. |
| Pexels / Unsplash / Pixabay APIs | **Unconfigured** | `PEXELS_API_KEY`, `UNSPLASH_ACCESS_KEY`, and `PIXABAY_API_KEY` are not set in environment. |

## 2. Rejected Candidate Categories (Enforced in `check-regional-catalogue.mjs`)
- Non-garment / false-positive namesakes: `Taman Sari Water Castle` (Indonesia), `Sari-sari Store` (Philippines), `Sri Wahyuni Nur Indah Sari`, `Sari Saarelainen` (cycling), `Beagle` dog, `Guru Granth Sahib manuscript`.
- Non-model-worn subjects: museum textile flat-lays (`MET`, `Honolulu Museum of Art`, `Cleveland Museum of Art`, `LACMA`), folded saris, unstitched dress material, looms/tools, clay figurines, shops/bazaars, and men-only portraits.
- Category mismatches: Saree-only photographs assigned to non-Saree categories (`Drapes & Skirts`, `Kurtis`, `Ghagra Choli`).
- Perceptual duplicates: burst-shot pairs within Hamming distance $\le 4$ (`64-bit dHash`).
