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

  const textDecoder = new TextDecoder("utf-8");
  const textEncoder = new TextEncoder();

  // Map<normalizedPath, { path: string, data: Uint8Array, size: number }>
  const loadedFiles = new Map();
  let currentLang = I18n.detectInitialLang();
  let userEditedTitle = false;
  let userEditedId = false;
  let lastStatusKey = null;
  let lastStatusVars = null;
  let lastStatusIsError = false;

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

    fileListEl.textContent = "";
    if (count === 0) {
      const li = document.createElement("li");
      li.className = "empty-state";
      li.textContent = bundle.emptyFiles;
      fileListEl.appendChild(li);
    } else {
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
    radio.addEventListener("change", updateManifestPreview);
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
      const entries = [];

      entries.push({
        path: "imsmanifest.xml",
        data: textEncoder.encode(plan.manifestXml),
      });

      for (const [path, bytes] of plan.fileMap.entries()) {
        if (path === plan.entryTarget && plan.mode !== "none") {
          const originalHtml = textDecoder.decode(bytes);
          const patchedHtml = injectScormIntoHtml(originalHtml, plan.mode, "", bundle.scormUi);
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
