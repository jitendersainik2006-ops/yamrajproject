# YAMRAJ — Image, Category & Regional Mapping Audit Report

**Audited Commit:** `73f628f66efc0cb7f8da841748973784654d3373`
**Database Baseline SHA-256:** `AD7995C540D72A72731299BDD28F15036612CFE1539CB517FF4A9EC4D73CF7E5`

## 1. Root Causes Identified

### A. Image Problems
1. **Category-to-Image Mismatches (230 records):** During earlier replacement passes, Wikimedia Commons queries for `intitle:saree` and `intitle:sari` were assigned to non-Saree products (**52** Kurtis, **47** Lehengas/Rajputi Poshaks, **105** Suits/Anarkalis/Patiala Suits, **26** Ghagra Cholis).
2. **Thumbnail-Only URLs & Incomplete Full-Image Viewer:** `public/regional-licensed-map.js` only stored the 800px `thumburl` (omitting `originalUrl`), and `showProductZoom()` in `public/app.js` lacked zoom toggle controls, multi-image previous/next navigation, background scroll lock, and attribution inside the lightbox.
3. **Missing Author Metadata (18 entries):** 18 Wikimedia Commons entries had empty `author` strings.

### B. Category & Navigation Problems
1. **Text-Only Intermediate Levels:** In `public/fashion-ui.js`, Levels 3, 4, and 5 (`Clothing Category`, `Subcategory`, `Design`) rendered `.region-city-card` with text only and **zero photographs**.
2. **Missing Rajasthan `Ghagra Chunni` Collection:** `regionalHierarchy` in `public/regional-catalogue.js` omitted `Ghagra Chunni` under Rajasthan.
3. **Circular Highlights Bypassing State Context:** Clicking `Saree`, `Kurti`, `Suit`, `Salwar`, `Ghagra Choli`, `Lehenga`, `Anarkali`, or `Dupatta` in `circularHighlightsBar` navigated to global `/category/...` routes instead of filtering within the selected state when applicable.

### C. Regional Mixing Problems
1. **Cross-State Product Contamination (28 States/UTs):** In `public/regional-states-all.js`, `productsForStateCollection()` fell back to `regionalClothingProducts.filter(extra.matchFilter).slice(0, 12)` for all 28 states/UTs without dedicated SKUs—causing **Rajasthan** products (`regional-0001`–`regional-0003`, Kota Doria Sarees) to be displayed inside **Assam**, **Kerala**, **Karnataka**, **Odisha**, and other states.
2. **City Directory vs. Regional Collection Priority:** On `/states/rajasthan`, city cards with empty city-verified states appeared above the actual Rajasthan Regional Clothing Collections.

## 2. State-Wise & Category-Wise Audit Counts

| State | Total Records | AI Images | Valid Category-Matched Licensed | Mismatched (Saree Photo on Non-Saree) | Missing | Duplicates |
|---|---:|---:|---:|---:|---:|---:|
| Rajasthan | 232 | 13 | 122 | 97 | 0 | 0 |
| Punjab | 124 | 0 | 51 | 73 | 0 | 0 |
| Haryana | 60 | 0 | 29 | 31 | 0 | 0 |
| Gujarat | 88 | 0 | 75 | 13 | 0 | 0 |
| Uttar Pradesh | 40 | 0 | 24 | 16 | 0 | 0 |
| West Bengal | 24 | 0 | 24 | 0 | 0 | 0 |
| Tamil Nadu | 24 | 0 | 24 | 0 | 0 | 0 |
| Maharashtra | 16 | 0 | 16 | 0 | 0 | 0 |
| **Total** | **608** | **13** | **365** | **230** | **0** | **0** |

## 3. Ordered Mapping Table of All 230 Mismatched Records

| Product ID | Current Name | Current State | Current Category | Actual Image Subject | Correct Assignment | Action |
|---|---|---|---|---|---|---|
| regional-0037 | Crimson Sanganeri Floral Straight Kota Doria Kurti | Rajasthan | Kurtis | File:Parrot Peacock border paithani saree.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0039 | Emerald Sanganeri Floral Straight Kota Doria Kurti | Rajasthan | Kurtis | File:Half allover work paithani saree.webp | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0040 | Rani Pink Sanganeri Floral Straight Kota Doria Kurti | Rajasthan | Kurtis | File:Rianta's Designer Saree , Bridal wear , Wedding wear , Riantas.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0041 | Rani Pink Pin-Tuck Yoke Straight Kota Doria Kurti | Rajasthan | Kurtis | File:Rianta's Designer Saree , Bridal wear , Wedding wear , Riantas , saree.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0044 | Emerald Pin-Tuck Yoke Straight Kota Doria Kurti | Rajasthan | Kurtis | File:Rianta's Designer Saree , Bridal wear , Wedding wear , Riantas white.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0045 | Emerald Sanganeri Floral A-Line Kota Doria Kurti | Rajasthan | Kurtis | File:View of street art on the side of Saree Mela on Buckfast Street from Bethnal Green Road - geograph.org.uk - 6881447.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0046 | Rani Pink Sanganeri Floral A-Line Kota Doria Kurti | Rajasthan | Kurtis | File:Saree Soiree 3.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0047 | Rani Pink Sanganeri Floral A-Line Kota Doria Kurti | Rajasthan | Kurtis | File:Saree Soiree 1.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0048 | Crimson Sanganeri Floral A-Line Kota Doria Kurti | Rajasthan | Kurtis | File:Saree Soiree 2.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0049 | Crimson Pin-Tuck Yoke A-Line Kota Doria Kurti | Rajasthan | Kurtis | File:Saree Soiree 4.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0051 | Emerald Pin-Tuck Yoke A-Line Kota Doria Kurti | Rajasthan | Kurtis | File:Saree Soiree 5.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0089 | Rani Pink Marwari Bandhej Flared Bandhani Lehenga | Rajasthan | Lehenga | File:Sambalpuri saree pallu.jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0090 | Crimson Marwari Bandhej Flared Bandhani Lehenga | Rajasthan | Lehenga | File:Sambhalpuri Saree (Red).jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0091 | Crimson Marwari Bandhej Flared Bandhani Lehenga | Rajasthan | Lehenga | File:Yellowish brown saree.jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0092 | Emerald Marwari Bandhej Flared Bandhani Lehenga | Rajasthan | Lehenga | File:Pattachitra on saree.jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0093 | Emerald Gota Border Flared Bandhani Lehenga | Rajasthan | Lehenga | File:Boats behind the saree DSC05069.jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0094 | Rani Pink Gota Border Flared Bandhani Lehenga | Rajasthan | Lehenga | File:Sari drying (8029711973).jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0095 | Rani Pink Gota Border Flared Bandhani Lehenga | Rajasthan | Lehenga | File:Sherlyn Chopra In Black Saree.jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0096 | Crimson Gota Border Flared Bandhani Lehenga | Rajasthan | Lehenga | File:The Starry Night Saree Main View.jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0097 | Crimson Marwari Bandhej Panelled Bandhani Lehenga | Rajasthan | Lehenga | File:Tussore Sarees - Phulia 2016-11-12 1891.JPG | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0098 | Emerald Marwari Bandhej Panelled Bandhani Lehenga | Rajasthan | Lehenga | File:Tussore Sarees - Phulia 2016-11-12 1893.JPG | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0099 | Emerald Marwari Bandhej Panelled Bandhani Lehenga | Rajasthan | Lehenga | File:Customers Selecting Tussore Sarees - 2 Natun Phulia - Nadia 2016-11-12 1887.JPG | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0100 | Rani Pink Marwari Bandhej Panelled Bandhani Lehenga | Rajasthan | Lehenga | File:The Starry Night Saree.jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0101 | Rani Pink Gota Border Panelled Bandhani Lehenga | Rajasthan | Lehenga | File:The Starry Night Saree Full View.jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0102 | Crimson Gota Border Panelled Bandhani Lehenga | Rajasthan | Lehenga | File:Starry Night Painting Saree for women.jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0103 | Crimson Gota Border Panelled Bandhani Lehenga | Rajasthan | Lehenga | File:Embroidery on a saree 02.jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0104 | Emerald Gota Border Panelled Bandhani Lehenga | Rajasthan | Lehenga | File:Embroidery on a saree 03.jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0121 | Crimson Teej Stripe Leheriya Kurti Set | Rajasthan | Dupattas & Kurtis | File:Banda Tribae of odisha ( saree making ).jpg | Match Dupattas & Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0122 | Emerald Teej Stripe Leheriya Kurti Set | Rajasthan | Dupattas & Kurtis | File:Burger Bar & Saree at TOPS Cebu (2024-10-06).jpg | Match Dupattas & Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0125 | Rani Pink Mothra Check Leheriya Kurti Set | Rajasthan | Dupattas & Kurtis | File:Pochampalli Ikat saree.jpg | Match Dupattas & Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0126 | Crimson Mothra Check Leheriya Kurti Set | Rajasthan | Dupattas & Kurtis | File:Mugdha Silk Saree Shop, Bangalore (2024) 02.jpg | Match Dupattas & Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0128 | Emerald Mothra Check Leheriya Kurti Set | Rajasthan | Dupattas & Kurtis | File:Mugdha Silk Saree Shop, Bangalore (2024) 01.jpg | Match Dupattas & Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0130 | Rani Pink Teej Stripe Leheriya Anarkali | Rajasthan | Dupattas & Kurtis | File:Traditional Silk Sarees – Indian Silk Saree Craftsmanship.webp | Match Dupattas & Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0131 | Rani Pink Teej Stripe Leheriya Anarkali | Rajasthan | Dupattas & Kurtis | File:Bridal-sarees-kanchipuram-pachaiyappas-silks.jpg | Match Dupattas & Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0135 | Emerald Mothra Check Leheriya Anarkali | Rajasthan | Dupattas & Kurtis | File:What Makes Vintage-Inspired Borders Interesting in Silk Saree Designs?.jpg | Match Dupattas & Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0136 | Rani Pink Mothra Check Leheriya Anarkali | Rajasthan | Dupattas & Kurtis | File:Baluchari saree of Bishnupur DSC06031.jpg | Match Dupattas & Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0137 | Rani Pink Doria Check Long Kota Kurti | Rajasthan | Kurtis | File:Gorod saree IMG 3358.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0138 | Crimson Doria Check Long Kota Kurti | Rajasthan | Kurtis | File:Baluchari Saree making.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0139 | Crimson Doria Check Long Kota Kurti | Rajasthan | Kurtis | File:Saree And Bed CoversIMG20241112115839.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0140 | Emerald Doria Check Long Kota Kurti | Rajasthan | Kurtis | File:Rajasthani saree.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0142 | Rani Pink Lace Yoke Long Kota Kurti | Rajasthan | Kurtis | File:2026. Yahya Saree.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0144 | Crimson Lace Yoke Long Kota Kurti | Rajasthan | Kurtis | File:Parsha Mahjabeen Purnee wearing a saree in 2026.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0145 | Crimson Resham Buti Long Kota Kurti | Rajasthan | Kurtis | File:Sambalpuri Double Ikat Saree.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0147 | Emerald Resham Buti Long Kota Kurti | Rajasthan | Kurtis | File:Saree violet with green combo.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0148 | Rani Pink Resham Buti Long Kota Kurti | Rajasthan | Kurtis | File:Baluchori Saree DSC 0088.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0149 | Rani Pink Doria Check Short Kota Kurti | Rajasthan | Kurtis | File:Baluchori Saree DSC 0090.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0151 | Crimson Doria Check Short Kota Kurti | Rajasthan | Kurtis | File:Baluchori saree DSC 0089.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0152 | Emerald Doria Check Short Kota Kurti | Rajasthan | Kurtis | File:Baluchori saree DSC 0093.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0153 | Emerald Lace Yoke Short Kota Kurti | Rajasthan | Kurtis | File:Swarnachari Saree DSC 0491.JPG | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0154 | Rani Pink Lace Yoke Short Kota Kurti | Rajasthan | Kurtis | File:M Sanjeeva Shetty Silks and Sarees stores in Mangalore.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0155 | Rani Pink Lace Yoke Short Kota Kurti | Rajasthan | Kurtis | File:Belur CTM Madanika 05 Monkey Pulling Saree small.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0156 | Crimson Lace Yoke Short Kota Kurti | Rajasthan | Kurtis | File:BelurCTM 05 Monkey Pulling Saree.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0157 | Crimson Resham Buti Short Kota Kurti | Rajasthan | Kurtis | File:Jackson Heights, Queens, New York City Little Bangladesh saree store.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0158 | Emerald Resham Buti Short Kota Kurti | Rajasthan | Kurtis | File:A Traditional Bengali Attire- Saree draped in the Bengali way.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0162 | Crimson Doria Check Angrakha Kota Kurti | Rajasthan | Kurtis | File:Original pattu saree trademark.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0167 | Rani Pink Lace Yoke Angrakha Kota Kurti | Rajasthan | Kurtis | File:Sarees 2.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0168 | Crimson Lace Yoke Angrakha Kota Kurti | Rajasthan | Kurtis | File:Onam Traditional Saree lady.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0169 | Crimson Resham Buti Angrakha Kota Kurti | Rajasthan | Kurtis | File:Sarees and Spices in East Ham - geograph.org.uk - 111229.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0170 | Emerald Resham Buti Angrakha Kota Kurti | Rajasthan | Kurtis | File:Manamedu Saree.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0171 | Emerald Resham Buti Angrakha Kota Kurti | Rajasthan | Kurtis | File:Sarees.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0172 | Rani Pink Resham Buti Angrakha Kota Kurti | Rajasthan | Kurtis | File:SAURA INSPIRED ROYAL BLACK PATTACHITRA HANND-PAINTED PURE SILK SAREE.jpg | Match Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0173 | Rani Pink Darbari Jaal Four-Piece Poshak Set | Rajasthan | Rajputi Poshak | File:Women in Saree.jpg | Match Rajputi Poshak or mark missing/unverified | Replace / Mark Unverified |
| regional-0174 | Crimson Darbari Jaal Four-Piece Poshak Set | Rajasthan | Rajputi Poshak | File:Kalamkari sarees, Shilparamam.jpg | Match Rajputi Poshak or mark missing/unverified | Replace / Mark Unverified |
| regional-0175 | Crimson Darbari Jaal Four-Piece Poshak Set | Rajasthan | Rajputi Poshak | File:The Starry Night Painting for women Saree.jpg | Match Rajputi Poshak or mark missing/unverified | Replace / Mark Unverified |
| regional-0177 | Emerald Peacock Medallion Four-Piece Poshak Set | Rajasthan | Rajputi Poshak | File:Jannat Sarees shop, - geograph.org.uk - 6170245.jpg | Match Rajputi Poshak or mark missing/unverified | Replace / Mark Unverified |
| regional-0178 | Rani Pink Peacock Medallion Four-Piece Poshak Set | Rajasthan | Rajputi Poshak | File:Traditional Assam silk saree.jpg | Match Rajputi Poshak or mark missing/unverified | Replace / Mark Unverified |
| regional-0180 | Crimson Peacock Medallion Four-Piece Poshak Set | Rajasthan | Rajputi Poshak | File:Small girl getting ready in traditional saree for laxmi festival in india.jpg | Match Rajputi Poshak or mark missing/unverified | Replace / Mark Unverified |
| regional-0183 | Emerald Kairi Border Four-Piece Poshak Set | Rajasthan | Rajputi Poshak | File:Barefoot man in yellow kurta walking with a lady in blue saree in Dhaka University.jpg | Match Rajputi Poshak or mark missing/unverified | Replace / Mark Unverified |
| regional-0184 | Rani Pink Kairi Border Four-Piece Poshak Set | Rajasthan | Rajputi Poshak | File:A man weaving the famous handloom Chanderi Saree.jpg | Match Rajputi Poshak or mark missing/unverified | Replace / Mark Unverified |
| regional-0187 | Crimson Darbari Jaal Kundan-Work Poshak | Rajasthan | Rajputi Poshak | File:Celebrating the artistry and tradition of handmade elegance each stitch in a handicraft saree tells a story of skill, heritage, and timeless beauty.jpg | Match Rajputi Poshak or mark missing/unverified | Replace / Mark Unverified |
| regional-0188 | Emerald Darbari Jaal Kundan-Work Poshak | Rajasthan | Rajputi Poshak | File:A young artist weaving creativity into every thread, crafting a beautiful handicraft saree with precision and passion.jpg | Match Rajputi Poshak or mark missing/unverified | Replace / Mark Unverified |
| regional-0189 | Emerald Peacock Medallion Kundan-Work Poshak | Rajasthan | Rajputi Poshak | File:Indian traditional lady wearing saree.jpg | Match Rajputi Poshak or mark missing/unverified | Replace / Mark Unverified |
| regional-0190 | Rani Pink Peacock Medallion Kundan-Work Poshak | Rajasthan | Rajputi Poshak | File:Handmade sarees making tool.jpg | Match Rajputi Poshak or mark missing/unverified | Replace / Mark Unverified |
| regional-0191 | Rani Pink Peacock Medallion Kundan-Work Poshak | Rajasthan | Rajputi Poshak | File:Handmade sarees making.jpg | Match Rajputi Poshak or mark missing/unverified | Replace / Mark Unverified |
| regional-0193 | Crimson Kairi Border Kundan-Work Poshak | Rajasthan | Rajputi Poshak | File:Sarees thread rolling tool.jpg | Match Rajputi Poshak or mark missing/unverified | Replace / Mark Unverified |
| regional-0195 | Emerald Kairi Border Kundan-Work Poshak | Rajasthan | Rajputi Poshak | File:Sarees design wall painting.jpg | Match Rajputi Poshak or mark missing/unverified | Replace / Mark Unverified |
| regional-0204 | Crimson Peacock Medallion Gota Patti Poshak | Rajasthan | Rajputi Poshak | File:A girl making handmade saree in pranpur village near chanderi.jpg | Match Rajputi Poshak or mark missing/unverified | Replace / Mark Unverified |
| regional-0205 | Crimson Kairi Border Gota Patti Poshak | Rajasthan | Rajputi Poshak | File:Handicraft sarees making in pranpur village.jpg | Match Rajputi Poshak or mark missing/unverified | Replace / Mark Unverified |
| regional-0206 | Emerald Kairi Border Gota Patti Poshak | Rajasthan | Rajputi Poshak | File:Handmade saree making with hardwork in pranpur village near chanderi.jpg | Match Rajputi Poshak or mark missing/unverified | Replace / Mark Unverified |
| regional-0207 | Emerald Kairi Border Gota Patti Poshak | Rajasthan | Rajputi Poshak | File:Women in sarees buying jewelry.jpg | Match Rajputi Poshak or mark missing/unverified | Replace / Mark Unverified |
| regional-0208 | Rani Pink Kairi Border Gota Patti Poshak | Rajasthan | Rajputi Poshak | File:Vaishnavi Chouhan during a portrait shoot in saree, Jaipur (2025).jpg | Match Rajputi Poshak or mark missing/unverified | Replace / Mark Unverified |
| regional-0209 | Rani Pink Jaipuri Arch Kalidar Anarkali | Rajasthan | Anarkali | File:Balairung Sari Tabek cagar budaya 5.jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0210 | Crimson Jaipuri Arch Kalidar Anarkali | Rajasthan | Anarkali | File:Taman Sari Water Castle, Yogyakarta, 20220818 1038 8946.jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0212 | Emerald Jaipuri Arch Kalidar Anarkali | Rajasthan | Anarkali | File:Taman Sari Water Castle, Yogyakarta, 20220818 1032 8901.jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0213 | Emerald Zari Yoke Kalidar Anarkali | Rajasthan | Anarkali | File:Taman Sari Water Castle, Yogyakarta, 20220818 1047 8996.jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0214 | Rani Pink Zari Yoke Kalidar Anarkali | Rajasthan | Anarkali | File:Sri Wahyuni Nur Indah Sari (3).jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0215 | Rani Pink Zari Yoke Kalidar Anarkali | Rajasthan | Anarkali | File:Swarajati Identity Card - Putri Sari Wahyuningsih.png | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0216 | Crimson Zari Yoke Kalidar Anarkali | Rajasthan | Anarkali | File:Cat on a sari-sari store.jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0217 | Crimson Jaipuri Arch Floor-Length Anarkali | Rajasthan | Anarkali | File:Sari Anneli Eskola.jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0218 | Emerald Jaipuri Arch Floor-Length Anarkali | Rajasthan | Anarkali | File:Sri Wahyuni Nur Indah Sari (6).jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0219 | Emerald Jaipuri Arch Floor-Length Anarkali | Rajasthan | Anarkali | File:Sari Population Graph.jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0220 | Rani Pink Jaipuri Arch Floor-Length Anarkali | Rajasthan | Anarkali | File:Sari Border MET ad-28.50c.jpeg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0221 | Rani Pink Zari Yoke Floor-Length Anarkali | Rajasthan | Anarkali | File:Full-body photograph of Vaishnavi Chouhan in saree, Jaipur (2025).jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0222 | Crimson Zari Yoke Floor-Length Anarkali | Rajasthan | Anarkali | File:Sari MET wb-33.65.10b.jpeg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0223 | Crimson Zari Yoke Floor-Length Anarkali | Rajasthan | Anarkali | File:Sari MET wb-33.65.10c.jpeg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0225 | Emerald Jaipuri Arch Gota Anarkali | Rajasthan | Anarkali | File:Sari MET wb-33.65.10d.jpeg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0226 | Rani Pink Jaipuri Arch Gota Anarkali | Rajasthan | Anarkali | File:Sari MET wb-33.65.10e.jpeg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0236 | Emerald Phulkari Yoke Classic Pleated Patiala Suit | Punjab | Patiala Suits | File:2026.2025 Yahya Saree (cropped).jpg | Match Patiala Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0248 | Emerald Phulkari Yoke Semi-Patiala Suit | Punjab | Patiala Suits | File:Parsha Mahjabeen Purnee in Saree.jpg | Match Patiala Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0250 | Rani Pink Gota Lace Semi-Patiala Suit | Punjab | Patiala Suits | File:Saree wrapping.jpg | Match Patiala Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0251 | Rani Pink Gota Lace Semi-Patiala Suit | Punjab | Patiala Suits | File:Saree Designs.jpg | Match Patiala Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0252 | Crimson Gota Lace Semi-Patiala Suit | Punjab | Patiala Suits | File:Saree folding.jpg | Match Patiala Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0253 | Crimson Resham Floral Semi-Patiala Suit | Punjab | Patiala Suits | File:A saree.JPG | Match Patiala Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0254 | Emerald Resham Floral Semi-Patiala Suit | Punjab | Patiala Suits | File:SAREE.jpg | Match Patiala Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0256 | Rani Pink Resham Floral Semi-Patiala Suit | Punjab | Patiala Suits | File:Weaver making saree Bishnupur.JPG | Match Patiala Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0257 | Rani Pink Phulkari Yoke Velvet Patiala Suit | Punjab | Patiala Suits | File:Silk saree in Devikapuram.jpg | Match Patiala Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0258 | Crimson Phulkari Yoke Velvet Patiala Suit | Punjab | Patiala Suits | File:Santipur Saree DSC 0508.JPG | Match Patiala Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0259 | Crimson Phulkari Yoke Velvet Patiala Suit | Punjab | Patiala Suits | File:Santipur Saree DSC 0505.JPG | Match Patiala Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0260 | Emerald Phulkari Yoke Velvet Patiala Suit | Punjab | Patiala Suits | File:Saree in making.jpg | Match Patiala Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0261 | Emerald Gota Lace Velvet Patiala Suit | Punjab | Patiala Suits | File:Jamdani Saree shop in sonargaon.jpg | Match Patiala Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0262 | Rani Pink Gota Lace Velvet Patiala Suit | Punjab | Patiala Suits | File:Jamdani Saree Sale center.jpg | Match Patiala Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0263 | Rani Pink Gota Lace Velvet Patiala Suit | Punjab | Patiala Suits | File:Blue swarnachari Saree of Bishnupur.jpeg | Match Patiala Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0264 | Crimson Gota Lace Velvet Patiala Suit | Punjab | Patiala Suits | File:Barefoot In A Saree (Unsplash).jpg | Match Patiala Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0268 | Rani Pink Resham Floral Velvet Patiala Suit | Punjab | Patiala Suits | File:Pattu saree to Masani Amman.jpg | Match Patiala Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0269 | Rani Pink Tilla Embroidery Salwar Kameez Set | Punjab | Punjabi Suits | File:Saree at the Odisha Crafst Museum.jpg | Match Punjabi Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0272 | Emerald Tilla Embroidery Salwar Kameez Set | Punjab | Punjabi Suits | File:Bangalore Saree.jpg | Match Punjabi Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0273 | Emerald Bagh Motif Salwar Kameez Set | Punjab | Punjabi Suits | File:Silk Saree weaving.jpg | Match Punjabi Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0274 | Rani Pink Bagh Motif Salwar Kameez Set | Punjab | Punjabi Suits | File:Saree Weaving by Handloom.jpg | Match Punjabi Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0276 | Crimson Bagh Motif Salwar Kameez Set | Punjab | Punjabi Suits | File:Saree with pallu.jpg | Match Punjabi Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0278 | Emerald Mirror Border Salwar Kameez Set | Punjab | Punjabi Suits | File:Saree shop at Shilparamam 2023.jpg | Match Punjabi Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0279 | Emerald Mirror Border Salwar Kameez Set | Punjab | Punjabi Suits | File:Bengal mundari saree photos.png | Match Punjabi Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0280 | Rani Pink Mirror Border Salwar Kameez Set | Punjab | Punjabi Suits | File:Traditional Saree Drying.jpg | Match Punjabi Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0286 | Rani Pink Bagh Motif Sharara Punjabi Suit | Punjab | Punjabi Suits | File:Traditional Maheshwari Saree 02.jpg | Match Punjabi Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0287 | Rani Pink Bagh Motif Sharara Punjabi Suit | Punjab | Punjabi Suits | File:Traditional Maheshwari Saree 01.jpg | Match Punjabi Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0288 | Crimson Bagh Motif Sharara Punjabi Suit | Punjab | Punjabi Suits | File:Nepali saree draping Nivi Style.jpg | Match Punjabi Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0300 | Crimson Bagh Motif Dhoti Salwar Suit | Punjab | Punjabi Suits | File:Koorai silk saree 2.jpg | Match Punjabi Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0302 | Emerald Mirror Border Dhoti Salwar Suit | Punjab | Punjabi Suits | File:Koorai silk saree 4.jpg | Match Punjabi Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0303 | Emerald Mirror Border Dhoti Salwar Suit | Punjab | Punjabi Suits | File:'Sari' from Varanasi (north-central India), silk and gold-wrapped silk yarn with supplementary weft brocade.jpg | Match Punjabi Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0304 | Rani Pink Mirror Border Dhoti Salwar Suit | Punjab | Punjabi Suits | File:Banarasi sari pallu by ashish4.JPG | Match Punjabi Suits or mark missing/unverified | Replace / Mark Unverified |
| regional-0305 | Rani Pink Zari Neckline Punjabi Anarkali Suit | Punjab | Anarkali | File:India (Madhya Pradesh), sari, 1980s - Bunka Gakuen Costume Museum - DSC05305.JPG | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0306 | Crimson Zari Neckline Punjabi Anarkali Suit | Punjab | Anarkali | File:Saree on display at Dilli Haat.JPG | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0307 | Crimson Zari Neckline Punjabi Anarkali Suit | Punjab | Anarkali | File:Konia, brocade sari.jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0308 | Emerald Zari Neckline Punjabi Anarkali Suit | Punjab | Anarkali | File:Koorai silk saree 6.jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0309 | Emerald Floral Panel Punjabi Anarkali Suit | Punjab | Anarkali | File:Sari draping style of Cuttack, Odisha state museum, Bhubaneswar 2013.JPG | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0310 | Rani Pink Floral Panel Punjabi Anarkali Suit | Punjab | Anarkali | File:Sari, Varanasi, Uttar Pradesh, India, 1960s, silk, gold thread, satin - Textile Museum of Canada - DSC00943.JPG | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0311 | Rani Pink Floral Panel Punjabi Anarkali Suit | Punjab | Anarkali | File:Sari, Varanasi, Uttar Pradesh, India, view 1, 20th century, silk, gold thread - Textile Museum of Canada - DSC00954.JPG | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0312 | Crimson Floral Panel Punjabi Anarkali Suit | Punjab | Anarkali | File:Sari, Varanasi, Uttar Pradesh, India, view 2, 20th century, silk, gold thread - Textile Museum of Canada - DSC00956.JPG | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0316 | Rani Pink Zari Neckline Churidar Anarkali | Punjab | Anarkali | File:Saris on sale in Lautoka, Fiji.jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0317 | Rani Pink Floral Panel Churidar Anarkali | Punjab | Anarkali | File:Sarees (2896900603).jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0318 | Crimson Floral Panel Churidar Anarkali | Punjab | Anarkali | File:Sari from India, Varanasi, 18th century, Honolulu Museum of Art 10911.1.JPG | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0319 | Crimson Floral Panel Churidar Anarkali | Punjab | Anarkali | File:Saree upper garment.jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0320 | Emerald Floral Panel Churidar Anarkali | Punjab | Anarkali | File:Saree pre pleting.jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0321 | Emerald Geometric Bagh Bagh Phulkari Suit | Punjab | Suits & Dupattas | File:Sambalpuri Saree.jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0322 | Rani Pink Geometric Bagh Bagh Phulkari Suit | Punjab | Suits & Dupattas | File:Banarasi Silk Saree.jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0323 | Rani Pink Geometric Bagh Bagh Phulkari Suit | Punjab | Suits & Dupattas | File:Chikan embroidery on a saree pallu.jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0324 | Crimson Geometric Bagh Bagh Phulkari Suit | Punjab | Suits & Dupattas | File:The making of Saree.jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0325 | Crimson Darshan Dwar Bagh Phulkari Suit | Punjab | Suits & Dupattas | File:Sari Handloom, by KB.jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0326 | Emerald Darshan Dwar Bagh Phulkari Suit | Punjab | Suits & Dupattas | File:A silk saree loom in Kumbakonam, Tamil Nadu.jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0327 | Emerald Darshan Dwar Bagh Phulkari Suit | Punjab | Suits & Dupattas | File:Saree shop at Ratanpol Ahmedabad.JPG | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0328 | Rani Pink Darshan Dwar Bagh Phulkari Suit | Punjab | Suits & Dupattas | File:Kota-doria-saree-15.jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0329 | Rani Pink Suber Motif Bagh Phulkari Suit | Punjab | Suits & Dupattas | File:Silk saree.jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0330 | Crimson Suber Motif Bagh Phulkari Suit | Punjab | Suits & Dupattas | File:Sambhalpuri Saree (Blue).jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0331 | Crimson Suber Motif Bagh Phulkari Suit | Punjab | Suits & Dupattas | File:Saree with silver border.jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0332 | Emerald Suber Motif Bagh Phulkari Suit | Punjab | Suits & Dupattas | File:Saree Display by a Vendor at Ratanpol Ahmedabad.JPG | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0333 | Emerald Geometric Bagh Chope Phulkari Dupatta | Punjab | Suits & Dupattas | File:Saree Shops at Ratanpol Ahmedabad.JPG | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0334 | Rani Pink Geometric Bagh Chope Phulkari Dupatta | Punjab | Suits & Dupattas | File:The delicate process of making a Jamdani saree has been passed down from generation to generation.jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0336 | Crimson Geometric Bagh Chope Phulkari Dupatta | Punjab | Suits & Dupattas | File:Indian Saree kuchu knots.jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0337 | Crimson Darshan Dwar Chope Phulkari Dupatta | Punjab | Suits & Dupattas | File:Munthanai Mudichu (saree knots).jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0338 | Emerald Darshan Dwar Chope Phulkari Dupatta | Punjab | Suits & Dupattas | File:Saree image.jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0339 | Emerald Darshan Dwar Chope Phulkari Dupatta | Punjab | Suits & Dupattas | File:Paoli Dam saree image.jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0340 | Rani Pink Darshan Dwar Chope Phulkari Dupatta | Punjab | Suits & Dupattas | File:Banarasi Sari on viewing wooden blocks 01.jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0341 | Rani Pink Suber Motif Chope Phulkari Dupatta | Punjab | Suits & Dupattas | File:Alkama Ansari - A Banarasi Saree Weaver.jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0342 | Crimson Suber Motif Chope Phulkari Dupatta | Punjab | Suits & Dupattas | File:(A) dance in saree by Sitara Thobani.jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0343 | Crimson Suber Motif Chope Phulkari Dupatta | Punjab | Suits & Dupattas | File:Saree district of Old Delhi's bazaar (4571944960).jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0344 | Emerald Suber Motif Chope Phulkari Dupatta | Punjab | Suits & Dupattas | File:Bandhej Saree.jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0345 | Emerald Geometric Bagh Thirma Kurti Set | Punjab | Suits & Dupattas | File:Paithani Bridal Sari LACMA M.75.4.23 (2 of 2).jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0346 | Rani Pink Geometric Bagh Thirma Kurti Set | Punjab | Suits & Dupattas | File:Weaving ilkal saree.jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0347 | Rani Pink Geometric Bagh Thirma Kurti Set | Punjab | Suits & Dupattas | File:Saree light, UCV, Caracas, Venezuela (2572645807).jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0348 | Crimson Geometric Bagh Thirma Kurti Set | Punjab | Suits & Dupattas | File:KASHTHA SAREE.jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0349 | Crimson Darshan Dwar Thirma Kurti Set | Punjab | Suits & Dupattas | File:WOMEN IN KASHTA SAREE - OIL PAINTING BY RAJASEKHARAN.jpg | Match Suits & Dupattas or mark missing/unverified | Replace / Mark Unverified |
| regional-0357 | Emerald Rohtak Border Daman & Kurta Set | Haryana | Ghagra Choli | File:Sari MET wb-33.65.10f.jpeg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0358 | Rani Pink Rohtak Border Daman & Kurta Set | Haryana | Ghagra Choli | File:Kerala women set saree (4993953030).jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0359 | Rani Pink Rohtak Border Daman & Kurta Set | Haryana | Ghagra Choli | File:Debasish Das Gupta and saree with Ghost Stories.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0360 | Crimson Rohtak Border Daman & Kurta Set | Haryana | Ghagra Choli | File:Mulmul cotton Saree.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0361 | Crimson Kinar Lace Daman & Kurta Set | Haryana | Ghagra Choli | File:Daaki saree.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0362 | Emerald Kinar Lace Daman & Kurta Set | Haryana | Ghagra Choli | File:BENGAL MUNDARI SAREE TRADITIONAL DRESS.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0363 | Emerald Kinar Lace Daman & Kurta Set | Haryana | Ghagra Choli | File:Saree design at Sonargaon Folklore museum 3.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0364 | Rani Pink Kinar Lace Daman & Kurta Set | Haryana | Ghagra Choli | File:Saree design at Sonargaon Folklore museum 2.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0366 | Crimson Thread Stripe Daman & Kurta Set | Haryana | Ghagra Choli | File:Saree design at Sonargaon Folklore museum.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0367 | Crimson Thread Stripe Daman & Kurta Set | Haryana | Ghagra Choli | File:Gitikka Ganju Dhar in a Saree Indian Attire..jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0368 | Emerald Thread Stripe Daman & Kurta Set | Haryana | Ghagra Choli | File:Gitikka Ganju Dhar in Indian attire Saree..jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0369 | Emerald Rohtak Border Flared Haryanvi Ghagra | Haryana | Ghagra Choli | File:Koorai silk saree 1.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0370 | Rani Pink Rohtak Border Flared Haryanvi Ghagra | Haryana | Ghagra Choli | File:Koorai silk saree 3.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0371 | Rani Pink Rohtak Border Flared Haryanvi Ghagra | Haryana | Ghagra Choli | File:Koorai silk saree 5.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0372 | Crimson Rohtak Border Flared Haryanvi Ghagra | Haryana | Ghagra Choli | File:Unnimaya saree.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0373 | Crimson Kinar Lace Flared Haryanvi Ghagra | Haryana | Ghagra Choli | File:A Beautiful green saree wore earth .... With ornaments.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0374 | Emerald Kinar Lace Flared Haryanvi Ghagra | Haryana | Ghagra Choli | File:Bengali style ethnic makeup and saree wore.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0375 | Emerald Kinar Lace Flared Haryanvi Ghagra | Haryana | Ghagra Choli | File:Asaami SAREE.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0376 | Rani Pink Kinar Lace Flared Haryanvi Ghagra | Haryana | Ghagra Choli | File:Green brocade silk saree.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0377 | Rani Pink Thread Stripe Flared Haryanvi Ghagra | Haryana | Ghagra Choli | File:Sambalpuri Odisha Saree Ekamra Haat Bhubaneswar.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0383 | Rani Pink Rohtak Border Chunni Ghagra Set | Haryana | Ghagra Choli | File:A girl called Malathi in blue saree, Bangalore, 2011.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0384 | Crimson Rohtak Border Chunni Ghagra Set | Haryana | Ghagra Choli | File:Sinhalese Girl Wearing A Traditional Kandyan Saree (Osaria)-2.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0389 | Rani Pink Thread Stripe Chunni Ghagra Set | Haryana | Ghagra Choli | File:Kandyan Sinhalese Lady Wearing A Traditional Kandyan Saree (Osaria).jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0390 | Crimson Thread Stripe Chunni Ghagra Set | Haryana | Ghagra Choli | File:Allover work paithani saree.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0401 | Rani Pink Geometric Stitch Embroidered Cotton Kurti | Haryana | Suits & Kurtis | File:Jamdani Saree Sale Sonargaon.jpg | Match Suits & Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0403 | Crimson Geometric Stitch Embroidered Cotton Kurti | Haryana | Suits & Kurtis | File:Bangladeshi bride in Jamdani sari.jpg | Match Suits & Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0404 | Emerald Geometric Stitch Embroidered Cotton Kurti | Haryana | Suits & Kurtis | File:Jamdani Saree 2014.jpg | Match Suits & Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0407 | Rani Pink Piping Collar Embroidered Cotton Kurti | Haryana | Suits & Kurtis | File:Sinhalese Lady Wearing A Traditional Kandyan Saree (Osaria).JPG | Match Suits & Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0408 | Crimson Piping Collar Embroidered Cotton Kurti | Haryana | Suits & Kurtis | File:Curvy surasundari in barely-there saree writes love letter (6559182205).jpg | Match Suits & Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0409 | Crimson Geometric Stitch Festive Odhni Suit | Haryana | Suits & Kurtis | File:Indira Gandhi's Saree.jpg | Match Suits & Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0410 | Emerald Geometric Stitch Festive Odhni Suit | Haryana | Suits & Kurtis | File:Apsara in a marathi saree.jpg | Match Suits & Kurtis or mark missing/unverified | Replace / Mark Unverified |
| regional-0453 | Emerald Kutch Mirrorwork Navratri Chaniya Choli | Gujarat | Ghagra Choli | File:Ingle sarees House.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0454 | Rani Pink Kutch Mirrorwork Navratri Chaniya Choli | Gujarat | Ghagra Choli | File:Traditional Silk Sarees – Timeless Kanchipuram Elegance.jpg | Match Ghagra Choli or mark missing/unverified | Replace / Mark Unverified |
| regional-0490 | Rani Pink Navratna Motif Patola Border Lehenga | Gujarat | Lehenga | File:Saree portrait at UCV, a detail, UCV, Caracas, Venezuela (2572256481).jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0491 | Rani Pink Navratna Motif Patola Border Lehenga | Gujarat | Lehenga | File:Cotton-mulmul-saree-with-blouse-5-1.jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0492 | Crimson Navratna Motif Patola Border Lehenga | Gujarat | Lehenga | File:PURE SILK SAREE.jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0493 | Crimson Zari Kinar Patola Border Lehenga | Gujarat | Lehenga | File:Indian Traditional Saree.jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0494 | Emerald Zari Kinar Patola Border Lehenga | Gujarat | Lehenga | File:A woman in traditional Maharashtrian saree IMG 20221211 131250 (1).jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0495 | Emerald Zari Kinar Patola Border Lehenga | Gujarat | Lehenga | File:Sridevi Vijaykumar in saree.jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0496 | Rani Pink Zari Kinar Patola Border Lehenga | Gujarat | Lehenga | File:Woman seated in office chair in saree.jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0501 | Emerald Zari Kinar Bridal Gharchola Lehenga | Gujarat | Lehenga | File:Modern Saree Centre. 22 Princelet Street, London.jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0502 | Rani Pink Zari Kinar Bridal Gharchola Lehenga | Gujarat | Lehenga | File:Priyanka Arul Mohan Saree 27 February 2024 (cropped).jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0503 | Rani Pink Zari Kinar Bridal Gharchola Lehenga | Gujarat | Lehenga | File:Santal woman in a traditional saree.jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0504 | Crimson Zari Kinar Bridal Gharchola Lehenga | Gujarat | Lehenga | File:Santal tribe women in traditional saree.jpg | Match Lehenga or mark missing/unverified | Replace / Mark Unverified |
| regional-0529 | Crimson Bakhiya Shadow Chikankari Anarkali | Uttar Pradesh | Anarkali | File:Bangladeshi children wearing sari at Pohela Boishakh celebration (03).jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0530 | Emerald Bakhiya Shadow Chikankari Anarkali | Uttar Pradesh | Anarkali | File:Sari wrapping demonstration (6277565037).jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0531 | Emerald Bakhiya Shadow Chikankari Anarkali | Uttar Pradesh | Anarkali | File:Sari wrapping competition (6278088092).jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0532 | Rani Pink Bakhiya Shadow Chikankari Anarkali | Uttar Pradesh | Anarkali | File:Woman wearing sari (31000048043).jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0533 | Rani Pink Phanda Buti Chikankari Anarkali | Uttar Pradesh | Anarkali | File:Woman wearing sari (2679014603).jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0534 | Crimson Phanda Buti Chikankari Anarkali | Uttar Pradesh | Anarkali | File:Woman wearing sari (2679014837).jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0535 | Crimson Phanda Buti Chikankari Anarkali | Uttar Pradesh | Anarkali | File:Women in Sari- Morang District Nepal-1598.jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0536 | Emerald Phanda Buti Chikankari Anarkali | Uttar Pradesh | Anarkali | File:Sari from Murshidabad, India, Honolulu Museum of Art 5648.1.JPG | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0537 | Emerald Bakhiya Shadow Mukaish Anarkali | Uttar Pradesh | Anarkali | File:Sari from Murshidabad, India, Honolulu Museum of Art 8729.1.JPG | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0538 | Rani Pink Bakhiya Shadow Mukaish Anarkali | Uttar Pradesh | Anarkali | File:Varanasi, India, Hindu pilgrims in saris.jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0539 | Rani Pink Bakhiya Shadow Mukaish Anarkali | Uttar Pradesh | Anarkali | File:Embroidery on a saree 01.jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0540 | Crimson Bakhiya Shadow Mukaish Anarkali | Uttar Pradesh | Anarkali | File:Embroidery on a saree 04.jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0541 | Crimson Phanda Buti Mukaish Anarkali | Uttar Pradesh | Anarkali | File:Young woman in red sari.jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0542 | Emerald Phanda Buti Mukaish Anarkali | Uttar Pradesh | Anarkali | File:Sari vendor.jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0543 | Emerald Phanda Buti Mukaish Anarkali | Uttar Pradesh | Anarkali | File:Sari Essayah 2x3.jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |
| regional-0544 | Rani Pink Phanda Buti Mukaish Anarkali | Uttar Pradesh | Anarkali | File:Bengal style saree.jpg | Match Anarkali or mark missing/unverified | Replace / Mark Unverified |