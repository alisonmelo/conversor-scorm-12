**English** | [Português (Brasil)](README.pt-BR.md) | [Español](README.es.md)

# HTML to SCORM 1.2 Converter (Moodle)

A free, open-source, zero-dependency tool to package standalone HTML files, interactive slides, quizzes, or entire static web folders (HTML, CSS, JS, images) into **ADL SCORM 1.2 (`.zip`)** packages ready for **Moodle** and other SCORM 1.2 LMS platforms.

* **Live Web App (English):** [https://alisonmelo.github.io/conversor-scorm-12/?lang=en](https://alisonmelo.github.io/conversor-scorm-12/?lang=en)
* **Live Web App (Português):** [https://alisonmelo.github.io/conversor-scorm-12/?lang=pt](https://alisonmelo.github.io/conversor-scorm-12/?lang=pt)
* **Live Web App (Español):** [https://alisonmelo.github.io/conversor-scorm-12/?lang=es](https://alisonmelo.github.io/conversor-scorm-12/?lang=es)

> **100% private client-side execution:** No files are ever uploaded to external servers. All ZIP packaging and `imsmanifest.xml` generation happen locally inside your browser.

---

## Features

1. **Single file or full folder support:** Drag and drop a standalone `.html` file or an entire project folder with `index.html`, stylesheets, scripts, and media assets.
2. **Compliant SCORM 1.2 `imsmanifest.xml`:** Automatically placed at the root of the `.zip` archive with every included asset declared.
3. **Three completion tracking modes (`scorm_api.js`):**
   * **Completion button (Recommended):** Injects a clean floating button (*"Mark as completed in Moodle"*) that records `cmi.core.lesson_status = "completed"` and `cmi.core.score.raw = 100`.
   * **On content launch:** Marks `completed` with score `100` automatically when the learner opens the activity.
   * **Do not modify HTML:** Packages files and generates `imsmanifest.xml` only, ideal if your content already includes custom SCORM 1.2 calls.
4. **Multilingual Web UI (`EN` / `PT-BR` / `ES`):** Inspired by the **APONTI Academy** visual identity, with full keyboard accessibility and zero external CDN dependencies.
5. **Zero-dependency Python 3 CLI:** Built-in script (`conversor_scorm12.py`) for batch automation in CI or local workflows.

---

## How to Upload to Moodle

1. Open your Moodle course, turn on **Edit mode**, and click **Add an activity or resource**.
2. Select **SCORM package**.
3. Give the activity a name and drag the generated `.zip` file into the upload box.
4. Under **Activity completion**, require status **Completed**, then click **Save and display**.

---

## Python CLI Usage (Zero Dependencies)

Run directly with Python 3 standard library only:

```bash
# Convert a single HTML file
python conversor_scorm12.py presentation.html --titulo "Lesson 01 - QA" --saida lesson01-scorm12.zip

# Convert an entire web folder (HTML + CSS + JS + images)
python conversor_scorm12.py ./my_project --titulo "AI Testing Workshop" --modo button --saida workshop-scorm12.zip
```

### CLI Options
* `--titulo`: Activity title displayed in Moodle (defaults to the HTML `<title>` tag).
* `--id`: Technical identifier slug used in `imsmanifest.xml` and default `.zip` name.
* `--modo`: `button` (default), `on-open`, or `none`.
* `--entrada`: Relative path to the entry HTML file when a folder contains multiple HTML files.
* `--manter-nome`: Keeps the original HTML filename instead of renaming it to `index.html`.
* `--saida`: Custom output `.zip` path.

---

## License

Released under the **MIT License** ([LICENSE](./LICENSE)). Free for personal, academic, institutional (APONTI / FAP), and commercial use.
