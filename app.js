(() => {
  "use strict";

  const { buildZip, normalizeZipPath } = window.ZipBuilder;
  const { buildManifest, sanitizeIdentifier, SCORM_API_JS, injectScormIntoHtml } = window.ScormTemplate;
  const I18n = window.I18n;

  const dropZone = document.getElementById("drop-zone");
  const inputFiles = document.getElementById("input-files");
  const inputFolder = document.getElementById("input-folder");
  const btnPickFiles = document.getElementById("btn-pick-files");
  const btnPickFolder = document.getElementById("btn-pick-folder");
  const btnLoadSample = document.getElementById("btn-load-sample");
  const btnClearFiles = document.getElementById("btn-clear-files");
  const fileListEl = document.getElementById("file-list");
  const fileListWrapper = document.getElementById("file-list-wrapper");
  const filesCountLabel = document.getElementById("files-count-label");
  const langSwitcher = document.getElementById("lang-switcher");
  const langButtons = Array.from(document.querySelectorAll(".lang-btn"));

  const form = document.getElementById("converter-form");
  const entrySelect = document.getElementById("entry-html");
  const renameToIndexCheckbox = document.getElementById("rename-to-index");
  const titleInput = document.getElementById("course-title");
  const idInput = document.getElementById("course-id");
  const btnGenerate = document.getElementById("btn-generate");
  const statusBox = document.getElementById("status-box");
  const manifestPreview = document.getElementById("manifest-preview");
  const cliCmdPreview = document.getElementById("cli-cmd-preview");
  const btnCopyXml = document.getElementById("btn-copy-xml");
  const quizBuilderPanel = document.getElementById("quiz-builder-panel");
  const quizTitleInput = document.getElementById("quiz-title");
  const quizMinScoreInput = document.getElementById("quiz-min-score");
  const quizQuestionsList = document.getElementById("quiz-questions-list");
  const btnAddQuestion = document.getElementById("btn-add-question");
  const moodleModeGuideText = document.getElementById("moodle-mode-guide-text");

  const textDecoder = new TextDecoder("utf-8");
  const textEncoder = new TextEncoder();

  // Map<normalizedPath, { path: string, data: Uint8Array, size: number }>
  const loadedFiles = new Map();
  let currentLang = I18n.detectInitialLang();
  let userEditedTitle = false;
  let userEditedId = false;
  let userEditedQuiz = false;
  let userEditedQuizTitle = false;
  let quizQuestions = cloneQuestions(I18n.getBundle(currentLang).defaultQuizQuestions);
  let lastStatusKey = null;
  let lastStatusVars = null;
  let lastStatusIsError = false;

  function cloneQuestions(list) {
    return (list || []).map((q) => ({
      prompt: String(q.prompt || ""),
      options: (q.options || ["", "", "", ""]).slice(0, 4),
      correctIndex: Number(q.correctIndex) || 0,
    }));
  }

  function renderQuizQuestions() {
    const bundle = I18n.getBundle(currentLang);
    quizQuestionsList.textContent = "";
    quizQuestions.forEach((q, qIdx) => {
      const card = document.createElement("div");
      card.className = "quiz-q-card";

      const head = document.createElement("div");
      head.className = "quiz-q-head";
      const label = document.createElement("strong");
      label.textContent = t("quizQuestionLabelTemplate", { num: qIdx + 1 });
      head.appendChild(label);

      if (quizQuestions.length > 1) {
        const rmBtn = document.createElement("button");
        rmBtn.type = "button";
        rmBtn.className = "btn btn-sm";
        rmBtn.textContent = bundle.quizRemoveQuestion;
        rmBtn.addEventListener("click", () => {
          userEditedQuiz = true;
          quizQuestions.splice(qIdx, 1);
          renderQuizQuestions();
        });
        head.appendChild(rmBtn);
      }
      card.appendChild(head);

      const promptInput = document.createElement("input");
      promptInput.type = "text";
      promptInput.value = q.prompt;
      promptInput.placeholder = bundle.quizQuestionPlaceholder;
      promptInput.setAttribute("aria-label", t("quizQuestionLabelTemplate", { num: qIdx + 1 }));
      promptInput.addEventListener("input", () => {
        userEditedQuiz = true;
        q.prompt = promptInput.value;
      });
      card.appendChild(promptInput);

      for (let oIdx = 0; oIdx < 4; oIdx += 1) {
        if (q.options[oIdx] === undefined) q.options[oIdx] = "";
        const row = document.createElement("div");
        row.className = "quiz-opt-row";

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = `quiz_correct_${qIdx}`;
        radio.checked = q.correctIndex === oIdx;
        radio.setAttribute("aria-label", t("quizOptionPlaceholderTemplate", { num: oIdx + 1 }));
        radio.addEventListener("change", () => {
          userEditedQuiz = true;
          q.correctIndex = oIdx;
        });

        const optInput = document.createElement("input");
        optInput.type = "text";
        optInput.value = q.options[oIdx];
        optInput.placeholder = t("quizOptionPlaceholderTemplate", { num: oIdx + 1 });
        optInput.addEventListener("input", () => {
          userEditedQuiz = true;
          q.options[oIdx] = optInput.value;
        });

        row.appendChild(radio);
        row.appendChild(optInput);
        card.appendChild(row);
      }

      quizQuestionsList.appendChild(card);
    });
  }

  function updateMoodleModeGuide() {
    if (!moodleModeGuideText) return;
    const bundle = I18n.getBundle(currentLang);
    const mode = getSelectedMode();
    const map = {
      button: bundle.moodleGuideButton,
      quiz: bundle.moodleGuideQuiz,
      "on-open": bundle.moodleGuideOnOpen,
      none: bundle.moodleGuideNone,
    };
    moodleModeGuideText.textContent = map[mode] || bundle.moodleGuideButton;
  }

  function syncQuizBuilderVisibility() {
    quizBuilderPanel.hidden = getSelectedMode() !== "quiz";
    updateMoodleModeGuide();
  }

  function collectValidQuizConfig() {
    const cleaned = [];
    for (const q of quizQuestions) {
      const prompt = q.prompt.trim();
      if (!prompt) continue;
      const validOpts = [];
      let mappedCorrect = 0;
      q.options.forEach((rawOpt, idx) => {
        const text = rawOpt.trim();
        if (text) {
          if (idx === q.correctIndex) {
            mappedCorrect = validOpts.length;
          }
          validOpts.push(text);
        }
      });
      if (validOpts.length >= 2) {
        cleaned.push({ prompt, options: validOpts, correctIndex: mappedCorrect });
      }
    }
    if (cleaned.length === 0) return null;
    const minScore = Math.max(0, Math.min(100, parseInt(quizMinScoreInput.value, 10) || 70));
    return {
      title: quizTitleInput.value.trim() || I18n.getBundle(currentLang).quizTitleDefault,
      minScore,
      questions: cleaned,
    };
  }

  function t(key, vars) {
    const bundle = I18n.getBundle(currentLang);
    return I18n.formatTemplate(bundle[key], vars);
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function showStatusKey(key, isError, vars) {
    lastStatusKey = key;
    lastStatusVars = vars || null;
    lastStatusIsError = Boolean(isError);
    statusBox.textContent = t(key, vars);
    statusBox.className = `status-box is-visible ${isError ? "is-err" : "is-ok"}`;
  }

  function clearStatus() {
    lastStatusKey = null;
    lastStatusVars = null;
    statusBox.textContent = "";
    statusBox.className = "status-box";
  }

  function applyLanguage(lang, persist) {
    currentLang = I18n.normalizeLang(lang) || "pt-BR";
    if (persist) {
      I18n.persistLang(currentLang);
    }

    const bundle = I18n.getBundle(currentLang);
    document.documentElement.lang = bundle.htmlLang;
    document.title = bundle.pageTitle;
    langSwitcher.setAttribute("aria-label", bundle.langNavLabel);

    langButtons.forEach((btn) => {
      const isSelected = btn.dataset.lang === currentLang;
      btn.setAttribute("aria-pressed", String(isSelected));
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (bundle[key] !== undefined) {
        el.textContent = bundle[key];
      }
    });

    titleInput.placeholder = bundle.courseTitlePlaceholder;
    idInput.placeholder = bundle.courseIdPlaceholder;
    cliCmdPreview.textContent = bundle.cliCmd;
    if (!userEditedQuizTitle) {
      quizTitleInput.value = bundle.quizTitleDefault;
    }
    if (!userEditedQuiz) {
      quizQuestions = cloneQuestions(bundle.defaultQuizQuestions);
    }
    renderQuizQuestions();
    syncQuizBuilderVisibility();

    if (lastStatusKey) {
      statusBox.textContent = t(lastStatusKey, lastStatusVars);
    }

    syncFormFromFiles();
  }

  function getSelectedMode() {
    const checked = form.querySelector('input[name="scorm_mode"]:checked');
    return checked ? checked.value : "button";
  }

  function stripCommonRootFolder(paths) {
    if (paths.length === 0) return paths;
    const splitPaths = paths.map((p) => p.split("/"));
    const allHaveFolder = splitPaths.every((parts) => parts.length > 1);
    if (!allHaveFolder) return paths;
    const firstSegment = splitPaths[0][0];
    const sameRoot = splitPaths.every((parts) => parts[0] === firstSegment);
    if (!sameRoot) return paths;
    return splitPaths.map((parts) => parts.slice(1).join("/"));
  }

  function extractHtmlTitle(bytes) {
    const html = textDecoder.decode(bytes);
    const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    if (!match) return "";
    return match[1].replace(/\s+/g, " ").trim();
  }

  function getHtmlCandidates() {
    return Array.from(loadedFiles.keys())
      .filter((p) => /\.(html?|xhtml)$/i.test(p))
      .sort((a, b) => {
        if (/^index\.html?$/i.test(a)) return -1;
        if (/^index\.html?$/i.test(b)) return 1;
        return a.localeCompare(b);
      });
  }

  function computeEffectivePlan() {
    const bundle = I18n.getBundle(currentLang);
    const mode = getSelectedMode();
    const selectedEntry = entrySelect.value;
    const renameEntry = Boolean(renameToIndexCheckbox.checked && selectedEntry && selectedEntry !== "index.html");

    const fileMap = new Map();
    for (const [path, fileObj] of loadedFiles.entries()) {
      if (path.toLowerCase() === "imsmanifest.xml") continue;
      const targetPath = (renameEntry && path === selectedEntry) ? "index.html" : path;
      fileMap.set(targetPath, fileObj.data);
    }

    const entryTarget = renameEntry ? "index.html" : (selectedEntry || "index.html");
    const entryDirParts = entryTarget.split("/");
    entryDirParts.pop();
    const entryDepth = entryDirParts.length;
    const scormApiPath = entryDepth > 0 ? `${entryDirParts.join("/")}/scorm_api.js` : "scorm_api.js";

    if (mode !== "none" && loadedFiles.size > 0 && !fileMap.has(scormApiPath)) {
      fileMap.set(scormApiPath, textEncoder.encode(SCORM_API_JS));
    }

    const fileHrefs = Array.from(fileMap.keys()).sort((a, b) => a.localeCompare(b));
    const manifestXml = buildManifest({
      identifier: idInput.value || titleInput.value || "curso-scorm-12",
      title: titleInput.value || bundle.defaultManifestTitle,
      entryHref: entryTarget,
      fileHrefs: fileHrefs.length ? fileHrefs : ["index.html"],
    });

    return {
      mode,
      selectedEntry,
      entryTarget,
      scormApiPath,
      fileMap,
      manifestXml,
    };
  }

  function updateManifestPreview() {
    const plan = computeEffectivePlan();
    manifestPreview.textContent = plan.manifestXml;
  }

  function syncFormFromFiles() {
    const bundle = I18n.getBundle(currentLang);
    const count = loadedFiles.size;
    filesCountLabel.textContent = t("filesCountTemplate", { count });
    btnClearFiles.disabled = count === 0;
    fileListWrapper.hidden = count === 0;

    fileListEl.textContent = "";
    if (count > 0) {
      const sortedPaths = Array.from(loadedFiles.keys()).sort((a, b) => a.localeCompare(b));
      for (const path of sortedPaths) {
        const item = loadedFiles.get(path);
        const li = document.createElement("li");
        li.className = "file-item";

        const pathSpan = document.createElement("span");
        pathSpan.className = "file-path";
        pathSpan.textContent = path;

        const metaSpan = document.createElement("span");
        metaSpan.className = "file-meta";
        metaSpan.textContent = formatBytes(item.size);

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "btn btn-sm";
        removeBtn.textContent = bundle.btnRemoveFile;
        removeBtn.setAttribute("aria-label", t("ariaRemoveFileTemplate", { path }));
        removeBtn.addEventListener("click", () => {
          loadedFiles.delete(path);
          syncFormFromFiles();
        });

        metaSpan.appendChild(removeBtn);
        li.appendChild(pathSpan);
        li.appendChild(metaSpan);
        fileListEl.appendChild(li);
      }
    }

    const htmlCandidates = getHtmlCandidates();
    const prevSelected = entrySelect.value;
    entrySelect.textContent = "";

    if (htmlCandidates.length === 0) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = count === 0 ? bundle.entryOptionEmpty : bundle.entryOptionNoHtml;
      entrySelect.appendChild(opt);
      btnGenerate.disabled = true;
    } else {
      for (const candidate of htmlCandidates) {
        const opt = document.createElement("option");
        opt.value = candidate;
        opt.textContent = candidate;
        entrySelect.appendChild(opt);
      }
      if (prevSelected && htmlCandidates.includes(prevSelected)) {
        entrySelect.value = prevSelected;
      } else {
        entrySelect.value = htmlCandidates[0];
      }
      btnGenerate.disabled = false;

      const entryFile = loadedFiles.get(entrySelect.value);
      if (entryFile && !userEditedTitle) {
        const detectedTitle = extractHtmlTitle(entryFile.data);
        const fallbackTitle = entrySelect.value.replace(/\.(html?|xhtml)$/i, "");
        titleInput.value = detectedTitle || fallbackTitle;
      }
      if (!userEditedId) {
        idInput.value = sanitizeIdentifier(titleInput.value || entrySelect.value);
      }
    }

    updateManifestPreview();
  }

  async function addFileEntries(rawItems) {
    clearStatus();
    if (!rawItems || rawItems.length === 0) return;

    const normalizedPaths = stripCommonRootFolder(
      rawItems.map((it) => normalizeZipPath(it.relativePath || it.file.name))
    );

    for (let i = 0; i < rawItems.length; i += 1) {
      const cleanPath = normalizeZipPath(normalizedPaths[i]);
      if (!cleanPath || /(^|\/)\.git(\/|$)|(^|\/)__MACOSX(\/|$)|\.DS_Store$/i.test(cleanPath)) {
        continue;
      }
      const buffer = await rawItems[i].file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      loadedFiles.set(cleanPath, {
        path: cleanPath,
        data: bytes,
        size: bytes.length,
      });
    }

    syncFormFromFiles();
  }

  async function collectDroppedEntry(entry, prefix) {
    if (entry.isFile) {
      const file = await new Promise((resolve, reject) => entry.file(resolve, reject));
      return [{ file, relativePath: `${prefix}${entry.name}` }];
    }
    if (entry.isDirectory) {
      const reader = entry.createReader();
      const allEntries = [];
      while (true) {
        const batch = await new Promise((resolve, reject) => reader.readEntries(resolve, reject));
        if (!batch || batch.length === 0) break;
        allEntries.push(...batch);
      }
      const nested = [];
      for (const child of allEntries) {
        const childItems = await collectDroppedEntry(child, `${prefix}${entry.name}/`);
        nested.push(...childItems);
      }
      return nested;
    }
    return [];
  }

  langButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyLanguage(btn.dataset.lang, true);
    });
  });

  btnPickFiles.addEventListener("click", () => inputFiles.click());
  btnPickFolder.addEventListener("click", () => inputFolder.click());

  inputFiles.addEventListener("change", async () => {
    const items = Array.from(inputFiles.files || []).map((file) => ({
      file,
      relativePath: file.name,
    }));
    await addFileEntries(items);
    inputFiles.value = "";
  });

  inputFolder.addEventListener("change", async () => {
    const items = Array.from(inputFolder.files || []).map((file) => ({
      file,
      relativePath: file.webkitRelativePath || file.name,
    }));
    await addFileEntries(items);
    inputFolder.value = "";
  });

  btnLoadSample.addEventListener("click", () => {
    clearStatus();
    loadedFiles.clear();
    userEditedTitle = false;
    userEditedId = false;

    const bundle = I18n.getBundle(currentLang);
    const bytes = textEncoder.encode(bundle.sampleHtml);
    loadedFiles.set("index.html", { path: "index.html", data: bytes, size: bytes.length });
    syncFormFromFiles();
    showStatusKey("statusSampleLoaded", false);
  });

  btnClearFiles.addEventListener("click", () => {
    loadedFiles.clear();
    userEditedTitle = false;
    userEditedId = false;
    titleInput.value = "";
    idInput.value = "";
    clearStatus();
    syncFormFromFiles();
  });

  dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropZone.classList.add("is-dragover");
  });

  dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("is-dragover");
  });

  dropZone.addEventListener("drop", async (event) => {
    event.preventDefault();
    dropZone.classList.remove("is-dragover");

    const dtItems = Array.from(event.dataTransfer?.items || []);
    const hasWebkitEntries = dtItems.some((item) => typeof item.webkitGetAsEntry === "function");

    if (hasWebkitEntries) {
      const collected = [];
      for (const item of dtItems) {
        const entry = item.webkitGetAsEntry();
        if (entry) {
          const entryFiles = await collectDroppedEntry(entry, "");
          collected.push(...entryFiles);
        }
      }
      await addFileEntries(collected);
      return;
    }

    const fallbackFiles = Array.from(event.dataTransfer?.files || []).map((file) => ({
      file,
      relativePath: file.name,
    }));
    await addFileEntries(fallbackFiles);
  });

  entrySelect.addEventListener("change", () => {
    const entryFile = loadedFiles.get(entrySelect.value);
    if (entryFile && !userEditedTitle) {
      titleInput.value = extractHtmlTitle(entryFile.data) || entrySelect.value;
    }
    if (!userEditedId) {
      idInput.value = sanitizeIdentifier(titleInput.value || entrySelect.value);
    }
    updateManifestPreview();
  });

  titleInput.addEventListener("input", () => {
    userEditedTitle = true;
    if (!userEditedId) {
      idInput.value = sanitizeIdentifier(titleInput.value);
    }
    updateManifestPreview();
  });

  idInput.addEventListener("input", () => {
    userEditedId = true;
    idInput.setCustomValidity("");
    updateManifestPreview();
  });

  renameToIndexCheckbox.addEventListener("change", updateManifestPreview);
  form.querySelectorAll('input[name="scorm_mode"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      syncQuizBuilderVisibility();
      updateManifestPreview();
    });
  });

  quizTitleInput.addEventListener("input", () => {
    userEditedQuizTitle = true;
  });

  btnAddQuestion.addEventListener("click", () => {
    userEditedQuiz = true;
    quizQuestions.push({ prompt: "", options: ["", "", "", ""], correctIndex: 0 });
    renderQuizQuestions();
  });

  btnCopyXml.addEventListener("click", async () => {
    const bundle = I18n.getBundle(currentLang);
    try {
      await navigator.clipboard.writeText(manifestPreview.textContent);
      btnCopyXml.textContent = bundle.btnCopiedXml;
      setTimeout(() => {
        btnCopyXml.textContent = I18n.getBundle(currentLang).btnCopyXml;
      }, 1500);
    } catch (_) {
      showStatusKey("statusCopyError", true);
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearStatus();

    const bundle = I18n.getBundle(currentLang);

    if (loadedFiles.size === 0 || !entrySelect.value) {
      showStatusKey("statusNoHtmlError", true);
      return;
    }

    if (!titleInput.value.trim()) {
      titleInput.focus();
      showStatusKey("statusNoTitleError", true);
      return;
    }

    const cleanId = sanitizeIdentifier(idInput.value || titleInput.value);
    idInput.value = cleanId;

    btnGenerate.disabled = true;
    btnGenerate.textContent = bundle.btnGenerating;

    try {
      const plan = computeEffectivePlan();
      let quizConfig = null;
      if (plan.mode === "quiz") {
        quizConfig = collectValidQuizConfig();
        if (!quizConfig) {
          showStatusKey("statusQuizEmptyError", true);
          btnGenerate.disabled = false;
          btnGenerate.textContent = bundle.btnGenerate;
          return;
        }
      }

      const entries = [];

      entries.push({
        path: "imsmanifest.xml",
        data: textEncoder.encode(plan.manifestXml),
      });

      const mergedUiLabels = Object.assign({}, bundle.scormUi, bundle.scormQuizUi);
      for (const [path, bytes] of plan.fileMap.entries()) {
        if (path === plan.entryTarget && plan.mode !== "none") {
          const originalHtml = textDecoder.decode(bytes);
          const patchedHtml = injectScormIntoHtml(originalHtml, plan.mode, "", mergedUiLabels, quizConfig);
          entries.push({ path, data: textEncoder.encode(patchedHtml) });
        } else {
          entries.push({ path, data: bytes });
        }
      }

      const zipBytes = await buildZip(entries);
      const blob = new Blob([zipBytes], { type: "application/zip" });
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `${cleanId}-scorm12.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);

      showStatusKey("statusGeneratedTemplate", false, {
        filename: `${cleanId}-scorm12.zip`,
        count: entries.length,
        size: formatBytes(zipBytes.length),
      });
    } catch (err) {
      showStatusKey("statusGenerateErrorTemplate", true, {
        error: err?.message || String(err),
      });
    } finally {
      btnGenerate.disabled = false;
      btnGenerate.textContent = I18n.getBundle(currentLang).btnGenerate;
    }
  });

  applyLanguage(currentLang, false);
})();
