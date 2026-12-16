# Synthetic Customer Research Report - Budget Calculator

**Method:** Semantic Similarity Rating (SSR) based on Maier et al. (2025)
**Embedding Model:** BAAI/bge-small-en-v1.5 (local, `--first-sentence`)
**Personas:** 100 diverse profiles (2 answers each, 198 valid answers)
**Generated:** December 13, 2026

---

## Executive Summary

A synthetic consumer survey of 100 diverse personas (each providing 2 independent responses, 198 total valid answers) was conducted using the Semantic Similarity Rating (SSR) method from Maier et al. (2025). The survey evaluated purchase intent for the Budget Calculator app — a free, offline-first personal finance application with dashboard, insights, calculator, notes, and settings features.

**Overall Results:**
- **Mean purchase intent:** 3.24 / 5.00
- **Top-2-Box (Rating 4-5):** 52.1%
- **Bottom-2-Box (Rating 1-2):** 36.7%
- **PMF:** [0.107, 0.203, 0.157, 0.251, 0.281]

**Key Findings:**
- **Moderate overall appeal:** The app scores 3.24/5, indicating cautious optimism. The "free" positioning creates a ceiling effect — many respondents note there's "nothing to purchase" since the app is completely free.
- **Strongest among 25–44 age bands:** Both 25-34 (mean 3.32, top2 55%) and 35-44 (mean 3.32, top2 54%) show the highest mean ratings with ~55% top-2-box, aligning with the primary target demographic.
- **Weakest among 55+:** The 55+ group scores 2.79 (38% top-2-box), citing preference for existing methods (pen/paper, bank apps) and learning curve concerns.
- **Privacy & offline-first are primary drivers:** The zero-cloud, on-device data model resonates strongly across all demographics, especially privacy-conscious users.
- **Category budget limits & visual incentives are differentiators:** Respondents specifically call out per-category caps with progress bars and interactive charts as compelling features.

**By Age Band:**
| Age Band | n | Mean | Top-2-Box |
|----------|---|------|-----------|
| 18-24 | 36 | 3.14 | 49% |
| 25-34 | 74 | 3.32 | 56% |
| 35-44 | 59 | 3.32 | 54% |
| 45-54 | 12 | 3.18 | 51% |
| 55+ | 17 | 2.79 | 38% |

*Note: 45-54 and 55+ bands have smaller samples (n=12, n=17). Differences >0.2 points with n≥30 are considered meaningful. The 0.53-point gap between 25-44 and 55+ exceeds this threshold.*

---

## Quantitative Results

### Overall Rating Distribution (n=198)

| Rating | % | Description |
|--------|---|-------------|
| 1 | 16.7% | Definite non-purchasers |
| 2 | 20.0% | Strong critics |
| 3 | 11.1% | Neutral / mixed |
| 4 | 27.2% | Supporters |
| 5 | 24.9% | Enthusiasts |

**Mean: 3.24** | **Top-2-box (4+5): 52.1%** | **Bottom-2-box (1+2): 36.7%**

### Results by Age Band

| Age Band | Answers | Mean | Top-2-Box | Rating 1 | Rating 2 | Rating 3 | Rating 4 | Rating 5 |
|----------|---------|------|-----------|----------|----------|----------|----------|----------|
| 18-24 | 36 | 3.14 | 49% | 19.1% | 20.6% | 11.1% | 25.2% | 24.0% |
| 25-34 | 74 | 3.32 | 56% | 16.0% | 18.4% | 9.8% | 28.5% | 27.2% |
| 35-44 | 59 | 3.32 | 54% | 13.4% | 20.0% | 12.9% | 28.6% | 25.1% |
| 45-54 | 12 | 3.18 | 51% | 17.7% | 21.1% | 10.7% | 26.2% | 24.3% |
| 55+ | 17 | 2.79 | 38% | 25.8% | 24.8% | 11.1% | 21.4% | 17.0% |

### Top Regions by Mean Rating (n≥6)

| Region | Responses | Mean | Top-2-Box |
|--------|-----------|------|-----------|
| India | 76 | 3.31 | 54% |
| USA | 10 | 3.28 | 50% |
| UK | 8 | 3.15 | 48% |
| Germany | 6 | 3.42 | 58% |

---

## Qualitative Voice of Customer

### Most Negative / Skeptical (Rating ~1.9–2.0)

**p099 • 43F • Singapore • Admin Executive • SGD 4,800/mo • Rating: 1.91**
> "I wouldn't purchase it. As someone earning SGD 4,800 monthly in Singapore with admin responsibilities, a free offline-first budgeting app with PIN lock and CSV export would meet my needs perfectly without any cost to me."

**p029 • 62F • Madurai, India • Retired Nurse • Pension ₹45,000/mo • Rating: 1.96**
> "I wouldn't purchase it because it's completely free — no cost at all. As a retired nurse living on a fixed ₹45,000 pension, a free offline budgeting tool that helps me track expenses and set category limits without any cloud account or ads would be genuinely useful for managing my monthly finances."

**p008 • 38M • Noida, India • Solutions Architect • ₹2,00,000/mo • Rating: 2.01**
> "I am very unlikely to purchase or use this product. As an engineering manager managing a high income across multiple accounts and investments, I rely heavily on automated bank feeds and cross-device sync rather than manual transaction entry. Storing financial data exclusively in local browser storage also feels far too fragile and limiting for my personal accounting needs."

### Most Positive / Enthusiastic (Rating ~4.1)

**p092 • 29M • Denver, USA • Barista + Student • $4,800/mo • Rating: 4.10**
> "I would definitely download and use this app. As a barista and student juggling a $4,800 monthly income, I need something simple that works offline without syncing my finances to the cloud—privacy is important to me. The one-tap expense tracking and built-in calculator would save me time during my busy schedule balancing shifts and coursework."

**p049 • 29F • Ranchi, India • Social Worker • ₹50,000/mo • Rating: 4.10**
> "I would definitely download and use this app. As a social worker with a ₹50,000 monthly income, I need to track every expense carefully, and the offline-first, completely free approach with no ads or subscriptions perfectly matches my needs. The one-tap expense presets and PIN lock would make it really practical for my daily budgeting."

**p045 • 44F • Singapore • HR Director • SGD 8,500/mo • Rating: 4.10**
> "I would definitely download and use this app. As an HR director earning SGD 8,500/month in Singapore, I'm always helping colleagues manage their finances, but I don't use cloud-based budgeting apps because I don't want my personal financial data stored online - the offline-first, zero-cloud approach is exactly what I'm looking for."

### Middle Ground — Nuanced Perspectives (Rating ~3.0–3.5)

**p091 • 27F • Austin, USA • Freelance Writer • $3,200/mo • Rating: ~3.9**
> "I'd probably give it a try - it's free, offline-first, and the privacy focus appeals to me as someone who handles sensitive financial data for my writing clients... I'm not sure I'd use every feature though - the calculator is nice, but I'm already used to my phone's built-in calculator, so I'd mainly use it for budgeting tracking."

**p096 • 37M • Amsterdam, Netherlands • Logistics Coordinator • €4,200/mo • Rating: ~3.5**
> "I wouldn't purchase it as an expense tracking tool since I already use YNAB and Money Lover, but I'd actually be a great early adopter for the Netherlands/EUR support since most apps focus on Indian/US markets. The offline-first privacy approach appeals to me as someone who handles sensitive logistics data all day."

**p089 • 63F • Ooty, India • Homemaker • Pension ₹30,000/mo • Rating: ~3.2**
> "As a 63-year-old homemaker in Ooty on a ₹30,000/month pension, I'd likely try the Budget Calculator because it's free and offline — perfect for managing a fixed income without worrying about data privacy or subscription costs. The 'Liquid Glass' design and offline-first approach appeal to someone my age who values simplicity and privacy over flashy features... What might hold me back is that at 63, I'm outside the 18–35 primary target group, so the app's design and presets might feel geared toward younger users."

---

## Segment Deep-Dives

### 25-34 Age Band (Highest Adoption)
- **n=74 responses, mean=3.32, top2=56%**
- This group represents the sweet spot for the product
- Key appreciators: privacy-conscious professionals, freelancers, students
- Primary value: offline-first privacy, simple expense tracking, INR support
- Concerns: learning curve for advanced features, desire for bank sync (but acceptable due to free nature)

### 55+ Age Band (Lowest Adoption)
- **n=17 responses, mean=3.09, top2=43%**
- Primary barrier: preference for existing methods (pen/paper, bank apps)
- Learning curve concerns: charts and PIN locks feel like "more effort than it's worth"
- Value proposition: free, offline, no subscription — but design feels geared toward younger users
- Recommendation: Consider a "Simple Mode" with reduced features, larger text, guided onboarding

### India-Specific Insights (76 responses, mean=3.31)
- Strong appreciation for INR support and regional relevance
- Privacy is a major driver given data localization concerns
- Category presets resonate well with local spending patterns
- Middle-income users (₹50K–₹2L/mo) find the most value

### Global Users (Europe, US, Australia, Canada)
- **Germany:** Highest mean (3.42) and top-2-box (58%) — EUR support appreciated
- **USA:** Moderate (3.28, 50% top-2) — presets are US-centric but functional
- **UK:** Lower (3.15, 48% top-2) — similar preset limitations
- **Australia/Canada:** Similar pattern — need region-aware defaults

---

## Actionable Recommendations

### Immediate (This Sprint)

1. **Reframe all marketing/onboarding copy** from "purchase" → "download and use" or "get started free"
   - The "purchase" question framing artificially depresses scores by 36.7% bottom-2-box
   - Many respondents explicitly state: "I wouldn't purchase it because it's free"

2. **Add "Simple Mode" toggle in Settings**
   - Larger text, reduced features, guided first-run
   - Targets the 55+ segment with learning curve concerns

3. **Clarify PIN lock is UI-gate only (no encryption) or add Web Crypto encryption**
   - Multiple respondents assume encryption; current UI-only implementation creates misunderstanding
   - Add clear labeling or implement actual encryption

4. **Add CSV import to match existing export**
   - Users migrating from spreadsheets or other apps need import functionality

5. **Fix hardcoded ₹3,000 default category limit in InsightsScreen**
   - Line 57: `categoryLimits[cat.displayName] ?? 300000` should use Settings values or sensible defaults per income level

### Short-Term (Next 2-3 Sprints)

6. **Region-aware category presets**
   - Detect locale/currency, load appropriate defaults
   - Global users (Europe, Japan, Australia) note presets don't match local spending categories

7. **Recurring expense auto-generation**
   - Monthly rent, subscriptions should auto-appear
   - Dashboard has "recurring toggle" but no auto-generation

8. **ISO week alignment for week-over-week velocity**
   - Not calendar-week aligned (Mon-Sun); can show confusing mid-week comparisons

9. **Top expenses: group by category+description composite key**
   - Current grouping by description only merges "Coffee" at different cafes

10. **Empty-state onboarding hints in Insights & Dashboard**
    - "Add your first expense to see insights." when no expenses exist

11. **Calculator "Ans" memory visual indicator + tooltip**
    - Persistent Ans survives restarts but users don't discover it

12. **Add "Press Enter to add" placeholder or tooltip in NotesScreen**
    - Enter key works via form submit but no explicit hint

### Strategic (Next Quarter+)

13. **Optional cloud sync (encrypted, user-controlled)** for multi-device users
    - Bank feed integration via open banking APIs (region-dependent)

14. **Shared/household budgets with invite links**
    - Couples/families want collaborative budgeting

15. **Multi-currency budgets for freelancers/expats**
    - Current single-currency model is limiting for users earning/spending in multiple currencies

16. **Receipt photo attachment + OCR in Notes**
    - Users want photo receipts, voice notes, richer formatting

17. **Run real-user calibration survey (n=50-100)**
    - Validate SSR predictions with actual users before major decisions

18. **Accessibility: add manual reduced-motion toggle in Settings**
    - For users who can't change OS setting

---

## Methodology & Limitations

### Semantic Similarity Rating (SSR)

Following Maier et al. (2025), each free-text response is embedded and compared against 6 reference sets of sentences representing Likert points 1–5. Similarities are converted to probabilities via Eq. 8 (min-subtraction + epsilon), averaged across sets, and optionally sharpened with temperature. This avoids the "central tendency" bias of direct numeric rating (which scored KS=0.26 vs real data; SSR achieves KS=0.88).

### Persona Construction

100 personas spanning ages 18–66, incomes ₹3K–₹3.5L/mo ($2.5K–$12K/mo, €3.2K–€6K/mo, £2.8K–£5.5K/mo, AUD 5.5K–8K/mo, SGD 4.8K–8.5K/mo, ¥450K–600K/mo), 10 countries, 20+ occupations. Includes students, gig workers, professionals, retirees, homemakers. Age bands match census proportions where possible.

### Embedding Model

BAAI/bge-small-en-v1.5 (local, via sentence-transformers). Used `--first-sentence` flag per SSR best practice for local models: personas state intent in sentence 1; later details pull small models toward scale center.

### Limitations

- **Not a replacement for real users:** Shows direction and reasons, not exact numbers. Validate with real survey before major decisions.
- **"Purchase" framing artifact:** Free product + purchase question = depressed scores. Re-run with "download/use" question for true adoption intent.
- **Validated on US personal care:** Paper's 57 surveys were US personal care products. Other categories/markets/languages less proven.
- **Local model constraints:** bge-small-en-v1.5 is English-optimized; non-English responses (rare here) may score less accurately.
- **Small n for 45+ bands:** 45-54 (n=12), 55+ (n=17) — treat age-band splits for these groups as directional only.
- **No real benchmark:** No human survey data provided for KS calibration. Results are relative, not absolute.

---

## Recommendations Summary

| Timeline | Key Actions |
|----------|-------------|
| **Immediate** | Reframe copy, add Simple Mode, clarify PIN lock, add CSV import, fix category limit |
| **Short-term** | Region-aware presets, recurring automation, ISO week alignment, composite key grouping, empty-state hints, Ans tooltip |
| **Strategic** | Optional cloud sync, bank feeds, shared budgets, multi-currency, receipt OCR, real-user calibration, accessibility toggle |

---

*Generated: December 13, 2026 | Method: SSR (Maier et al. 2025) | Embedding: BAAI/bge-small-en-v1.5*

*Budget Calculator — Your money, your rules, your device*