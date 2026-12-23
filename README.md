# GameStore — HCI Term Project

Usability test and heuristic evaluation of the **GameStore** mobile prototype (Figma file `demo1 المشروع`).

**Live presentation:** <https://zyadkhaled-zk.github.io/gamestore-hci/>

> **Authors:** Zyad Khaled Mohamed Saad · Yousef Hatem Gamal  
> **Course:** Human–Computer Interaction · December 2026  
> **Instructor:** Assoc. Prof. Wafaa Shalash

---

## Open the presentation

The published page opens the nine-chapter web presentation. Press **Start the presentation**
on the cover, or **Present** at the bottom (or press `F`), to enter presentation mode:
one chapter per screen, scaled to fit, with no page scroll.

| Action | Key / control |
| --- | --- |
| Enter / leave presentation mode | **Present**, `F`, or **Start the presentation** |
| Next / previous slide (presentation) | `→` `↓` / `←` `↑`, or **Prev** / **Next** |
| Next / previous chapter (story) | **Prev** / **Next**, or scroll |
| Jump to the ends | `Home` / `End` |
| Contents overlay | `G`, **Index**, or the right-hand dot rail |
| Close the overlay / leave presentation | `Esc` |
| Switch the five frames | thumbnails, or `←` `→` in the thumbnail row |
| Enlarge a screen | click the large screen; `Esc` closes the viewer, click the image to zoom |

---

## Deliverables

| # | File | What it is |
| --- | --- | --- |
| 01 | [`01_Usability_Test_Plan.pdf`](01_Usability_Test_Plan.pdf) · [`DOCX`](01_Usability_Test_Plan.docx) | Usability test plan — scope, tasks, measures, procedure |
| 02 | [`02_Usability_Test_Report.pdf`](02_Usability_Test_Report.pdf) · [`DOCX`](02_Usability_Test_Report.docx) | Usability test report — results, observations, findings |
| 03 | [`03_Heuristic_Evaluation_Report.pdf`](03_Heuristic_Evaluation_Report.pdf) · [`DOCX`](03_Heuristic_Evaluation_Report.docx) | Heuristic evaluation — Nielsen's 10 heuristics and Shneiderman's 8 Golden Rules |
| 04 | [`04_GameStore_HCI_Presentation.pdf`](04_GameStore_HCI_Presentation.pdf) · [`PPTX`](04_GameStore_HCI_Presentation.pptx) | Nine-slide presentation deck |
| 05 | [`05_GameStore_Discussion_Guide_AR-EN.docx`](05_GameStore_Discussion_Guide_AR-EN.docx) | Bilingual Arabic / English discussion guide |
| — | [`04_GameStore_HCI_Website/`](04_GameStore_HCI_Website/) | The web presentation (source: `index.html`, `styles.css`, `js/app.js`, local fonts and screen assets) |
| — | [`HCI project 26 (1) (1).pdf`](HCI%20project%2026%20(1)%20(1).pdf) | Original assignment brief |

The website is fully self-contained: local fonts, local images, no CDN or tracking, and no internet needed after the page loads. The README inside the website folder documents the chapters and controls.

---

## What was evaluated

- **Prototype:** five frames of `demo1` — Store, Checkout (frame "Payment"), Payment Complete, Wishlist and Library.
- **Tasks:** seven tasks (T1–T7), each with a start screen, time limit and pass criteria.
- **Self-test:** the two authors ran all seven tasks once each (**n = 2**, 14/14 successful runs). This is an open self-test, not a participant sample, and the numbers are reported as a best case rather than a user study.
- **Headline numbers:** mean task time **10.3 s**, mean SEQ **6.4 / 7**, SUS **83.8** (Z 85.0 · Y 82.5), Nielsen **3.3 / 5**, Golden Rules **3.5 / 5**.
- **Findings:** F1–F7 grouped **Now** (F1–F3), **Next** (F4–F6) and **Later** (F7).

---

## Repository layout

```text
.
├── index.html                     # GitHub Pages entry → opens the web presentation
├── 01_Usability_Test_Plan.*       # deliverable 01 (PDF + DOCX)
├── 02_Usability_Test_Report.*     # deliverable 02 (PDF + DOCX)
├── 03_Heuristic_Evaluation_Report.*  # deliverable 03 (PDF + DOCX)
├── 04_GameStore_HCI_Presentation.*   # deliverable 04 (PDF + PPTX)
├── 05_GameStore_Discussion_Guide_AR-EN.docx  # deliverable 05
├── 04_GameStore_HCI_Website/      # nine-chapter web presentation
└── HCI project 26 (1) (1).pdf     # assignment brief
```

Local build scripts, QA screenshots and other working files are intentionally not published.
