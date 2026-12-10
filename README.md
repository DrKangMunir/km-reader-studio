# KM-Reader Studio

**An offline-first academic PDF reader & zero-hallucination Literature Review Synthesis Matrix workspace.**  
Built for postgraduate students, researchers, and lecturers who want to extract verifiable literature reviews in seconds—with **100% local data privacy** and **zero login walls**.

---

## Quick Launch & Download

* **Launch Web App Instantly (No Install Needed):**  
  👉 **[Open KM-Reader Studio Live](https://drkangmunir.github.io/km-reader-studio/)** *(Works on Windows, macOS, tablets & phones — installable via "Add to Home Screen")*

* **Download Desktop App (Windows):**  
  👉 **[Get KM-Reader Studio Desktop (.zip)](https://github.com/DrKangMunir/km-reader-studio/releases/latest)** *(Unzip and double-click `Install-KM-Reader-Studio-Windows.bat` to create a Desktop shortcut)*

---

## How to Start in 3 Easy Steps

1. **Connect Your Free Gemini API Key (Recommended):**  
   Click **Step 1: Setup Free API Key** (or **`Gemini 3.5`** in the top bar), generate a free key on [Google AI Studio](https://aistudio.google.com/apikey), paste it, and save. *(Your key stays strictly inside your own browser storage.)*
2. **Open Your Academic PDFs:**  
   Click **+ Open** to load one or multiple research PDFs—or click **Sample Paper** to test immediately.
3. **Click `1-Click Auto Matrix` (or Highlight Manually):**  
   Extracts a 5-pillar Literature Review Matrix with clickable **`[1]–[10]`** jump-links straight to the highlighted source sentences in your PDF. Any manual highlight labeled *Objective, Methodology, Findings, Limitations,* or *Citation* also syncs directly into its matching Matrix column with a numbered jump-link.

---

## Core Features

* **Manual Highlight → Matrix Auto-Sync:** Highlighting any passage on the PDF using semantic labels (*Objective, Methodology, Findings, Limitations, Citation*) automatically assigns a numbered `[n]` badge on the page, appends the verbatim quote with its clickable `[n]` jump-link into the corresponding Matrix column, and marks the cell `✓ checked`.
* **Dual Extraction Modes (`Verbatim` vs. `GLLME` Toolbar Switcher):** Switch in one click between **Verbatim Mode** (100% unmodified source sentences with clean statistical typography) and **GLLME Mode** (Grounded LLM Extraction with programmatic number, negation, polarity, and causal verification).
* **Thesis Citation Audit & Extraction Audit Log:** Audit any thesis sentence against its cited PDF (*Real? / Supports? / Figures correct? / Page / Proving Quote*), track batch extraction coverage & page offsets, and run read-only numeric diffs against `evidence_table.csv`.
* **Section & Citation Guardrails:** Automatically classifies paper sections (*Abstract, Introduction, Methods, Results, Discussion, Limitations, Conclusion*) and flags sentences citing other studies (`cites other work`) so prior literature is never confused with the current study's own methods or findings.
* **Human-in-the-Loop Verification (`auto` / `checked` / `edited`):** Track verification progress across all 9 matrix fields (`checked` counter), inspect `⇄ alternatives` from the PDF with page & section labels, and swap or append exact sentences in one click.
* **Reference Manager & Office Exports:** Export directly to **BibTeX (`.bib`)** for Zotero/Mendeley/EndNote, **CSV** (with Mendeley citation keys & review status), **A4 Landscape PDF**, or portable **`.json`** archives.
* **Local-First Storage:** All PDFs, highlights, sticky notes, and matrices are stored on your own device (`IndexedDB` & `localStorage`); KM-Reader Studio has no server of its own.
* **What leaves your device:** (1) With a Gemini API key set, the text of the paper you extract, chat with or synthesise is sent to Google's Gemini API. Without a key, no paper text leaves your device (offline verbatim extraction only). (2) The app page loads Cloudflare Web Analytics (cookie-free page-visit statistics; no PDF content). (3) The update checker reads `version.json` from GitHub. (4) The page libraries (pdf.js, pdf-lib, Tailwind, Phosphor icons) are loaded from public CDNs.

---

## Changelog

* **v37.20 (Latest):**
  * **Complete Column 5 PDF Export:** Included **Internal Inconsistencies Flagged**, **Appraisal (Model, Not the Authors)**, and **For Writing (Thesis Mapping)** in Column 5 (`5. Evaluation & Relevance`) when exporting the Literature Review Matrix to Landscape PDF.
* **v37.19:**
  * **Multi-Paper Batch & Elsevier/ScienceDirect Fixes:** Added support for decimal-numbered headings (`2. Material and methods`, `2.1. Data sources`, `2.3. Statistical analysis`), filtered out raw table captions (`Table 1 ...`) and numeric table rows (`>42%` numeric tokens), replaced `[!] Blocked unverified AI claim` messages with graceful verbatim fallbacks, and added 1.2s pacing between papers in batch extraction to prevent free-tier rate-limit fallbacks.
* **v37.18:**
  * **Free Account Registration & Login (Web + Desktop):** Added a lightweight Firebase Email + Password soft-gate (`Sign In` / `Create Free Account`). Visitors can test the built-in **Sample Paper** immediately, then register once (Full Name, Email, Institution, Role) to upload their own PDFs and export matrices. The same Login ID works on both the web app and the local Windows desktop app (with offline session caching).
* **v37.17:**
  * **Dual Extraction Modes (`Verbatim` & `GLLME`):** Added a front-toolbar switcher between **Verbatim Mode** (pure extractive quotes with normalized typography like `(n = 133)`, `(P < 0.001)`, `(χ²)` and automatic meta-signpost filtering) and **GLLME Mode** (Grounded LLM Extraction with polarity, negation, and causal claim guards).
  * **Full-Text Recall & Anti-Duplication:** Raised core sentence budgets (`Setting / Population`, `Research Problem & Question`, `Main Results`, `Strengths & Limitations`, `Connection & Relevance`), added explicit `Aim:` / `Objective` detection, and tightened cross-type summary-vs-verbatim deduplication.
  * **Thesis Citation Audit & Extraction Audit Log:** Added **Citation Audit** (verify any thesis sentence against the cited PDF with page-verified proving quotes) and **Audit Log** (tracks read coverage, PDF-to-printed page offsets, quotes kept/dropped, and read-only numeric comparison against `evidence_table.csv`).
  * **Guarded Cross-Paper Synthesis Modal:** Dedicated full-screen popup modal for 4-part cross-paper thematic synthesis with plain-text statistical formatting and an explicit AI-written disclaimer.

---

## Copyright & Credits

* **Copyright © 2026 Kang Munir Studio.** All rights reserved.
* **Contributor:** Dr Hafizah, Universiti Sains Malaysia (USM)

---

## Feedback & Suggestions

Found a bug or have a feature idea for your research workflow?  
👉 **[Open an Issue on GitHub](https://github.com/DrKangMunir/km-reader-studio/issues)** or reach out directly!
