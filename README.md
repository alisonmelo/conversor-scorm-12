**English** | [Português (Brasil)](README.pt-BR.md) | [Español](README.es.md)

# HTML to SCORM 1.2 Converter (Moodle)

A free, open-source, zero-dependency tool to package standalone HTML files, interactive slides, quizzes, or entire static web folders (HTML, CSS, JS, images) into **ADL SCORM 1.2 (`.zip`)** packages ready for **Moodle** and other LMS platforms.

* **Live Web App (English):** [https://alisonmelo.github.io/conversor-scorm-12/?lang=en](https://alisonmelo.github.io/conversor-scorm-12/?lang=en)
* **Live Web App (Português):** [https://alisonmelo.github.io/conversor-scorm-12/?lang=pt](https://alisonmelo.github.io/conversor-scorm-12/?lang=pt)
* **Live Web App (Español):** [https://alisonmelo.github.io/conversor-scorm-12/?lang=es](https://alisonmelo.github.io/conversor-scorm-12/?lang=es)

> **100% private client-side execution:** No files are ever uploaded to external servers. All ZIP packaging and `imsmanifest.xml` generation happen locally inside your browser.

---

## Purpose & Advantages

* **Zero cost & zero server dependency:** Runs completely inside your browser (`PT-BR` / `EN` / `ES`) or locally via Python 3 standard library.
* **Built-in Graded Activity (SCORM 1.2 Quiz):** Need real assessment grades in Moodle? Choose **Graded activity (Quiz)** to append editable multiple-choice questions that compute a `0-100` score and report `cmi.core.score.raw` plus `passed` / `failed` directly to Moodle's Gradebook.
* **Supports single files or full folders:** Drag and drop a standalone `.html` file or an entire static project with `index.html`, CSS, JS, and images.
* **Official ADL SCORM 1.2 `imsmanifest.xml`:** Placed automatically at the `.zip` root with every asset declared.

---

## Tracking Modes (`scorm_api.js`)

1. **Completion button:** Injects a subtle corner button (*"Mark as completed in Moodle"*) setting `completed` and score `100`.
2. **Graded activity (Quiz):** Embeds an accessible quiz builder output with configurable passing percentage (`0-100`) and real Moodle score reporting (`cmi.core.score.raw`, `passed`/`failed`, `cmi.suspend_data`).
3. **On content launch:** Automatically records `completed` (score `100`) when the learner opens the page.
4. **Keep HTML as-is:** Generates `imsmanifest.xml` and packages files only, without altering your HTML.

---

## How to Upload to Moodle

1. Open your Moodle course, turn on **Edit mode**, and click **Add an activity or resource**.
2. Select **SCORM package**.
3. Give the activity a name and drag the generated `.zip` file into the upload box.
4. Under **Activity completion**, require status **Completed** (or **Passed** for Quiz mode), then click **Save and display**.

---

## Python CLI Usage (Zero Dependencies)

```bash
# Convert a single HTML file with completion button
python conversor_scorm12.py presentation.html --titulo "Lesson 01 - QA" --saida lesson01-scorm12.zip

# Convert a folder into a graded Quiz SCORM package (min passing score 80%)
python conversor_scorm12.py ./my_folder --titulo "AI Testing Quiz" --modo quiz --nota-minima 80 --saida quiz-scorm12.zip
```

### CLI Options
* `--titulo`: Activity title displayed in Moodle (defaults to `<title>`).
* `--id`: Technical slug used in `imsmanifest.xml` and default `.zip` filename.
* `--modo`: `button` (default), `quiz`, `on-open`, or `none`.
* `--quiz`: Path to a custom JSON file with questions (`title`, `minScore`, `questions`) for `--modo quiz`.
* `--nota-minima`: Minimum passing percentage for `--modo quiz` (default: `70`).
* `--entrada`: Entry HTML path inside a multi-HTML folder.
* `--manter-nome`: Keeps the original HTML filename instead of renaming to `index.html`.
* `--saida`: Custom output `.zip` path.

---

## License

Released under the **MIT License** ([LICENSE](./LICENSE)).
