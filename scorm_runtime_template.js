(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ScormTemplate = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function escapeXml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function sanitizeIdentifier(str) {
    const clean = String(str ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!clean) return "curso-scorm-12";
    return /^[a-z0-9]/.test(clean) ? clean : `scorm-${clean}`;
  }

  function buildManifest({ identifier, title, entryHref, fileHrefs }) {
    const safeId = sanitizeIdentifier(identifier || title || "curso-scorm-12");
    const safeTitle = escapeXml((title || "Conteudo Web SCORM 1.2").trim());
    const safeEntry = escapeXml(String(entryHref || "index.html").replace(/\\/g, "/"));

    const uniqueFiles = Array.from(
      new Set((fileHrefs || []).map((f) => String(f).replace(/\\/g, "/")).filter(Boolean))
    );
    if (!uniqueFiles.includes(safeEntry)) {
      uniqueFiles.unshift(entryHref || "index.html");
    }

    const fileTags = uniqueFiles
      .map((href) => `      <file href="${escapeXml(href)}"/>`)
      .join("\n");

    return `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="MANIFEST-${escapeXml(safeId)}" version="1.0"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd
                      http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="ORG-${escapeXml(safeId)}">
    <organization identifier="ORG-${escapeXml(safeId)}">
      <title>${safeTitle}</title>
      <item identifier="ITEM-${escapeXml(safeId)}" identifierref="RES-${escapeXml(safeId)}" isvisible="true">
        <title>${safeTitle}</title>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES-${escapeXml(safeId)}" type="webcontent" adlcp:scormtype="sco" href="${safeEntry}">
${fileTags}
    </resource>
  </resources>
</manifest>
`;
  }

  const SCORM_API_JS = `(() => {
  "use strict";

  let apiHandle = null;
  let initialized = false;
  let finished = false;
  let startTimeMs = Date.now();
  let currentStatus = "incomplete";

  function scanParentChain(win) {
    let hops = 0;
    let current = win;
    while (current && !current.API && current.parent && current.parent !== current && hops < 10) {
      hops += 1;
      current = current.parent;
    }
    return current && current.API ? current.API : null;
  }

  function findAPI(win) {
    let found = scanParentChain(win);
    if (!found && win.opener) {
      try {
        found = scanParentChain(win.opener);
      } catch (_) {
        found = null;
      }
    }
    return found;
  }

  function getValue(key) {
    if (!initialized || !apiHandle) return "";
    try {
      return String(apiHandle.LMSGetValue(key) || "");
    } catch (_) {
      return "";
    }
  }

  function setValue(key, val) {
    if (!initialized || !apiHandle) return false;
    try {
      return String(apiHandle.LMSSetValue(key, String(val))) === "true";
    } catch (_) {
      return false;
    }
  }

  function commit() {
    if (!initialized || !apiHandle) return false;
    try {
      return String(apiHandle.LMSCommit("")) === "true";
    } catch (_) {
      return false;
    }
  }

  function formatSessionTime(ms) {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const hours = Math.min(9999, Math.floor(totalSeconds / 3600));
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return [hours, minutes, seconds].map((n) => String(n).padStart(2, "0")).join(":");
  }

  function init() {
    startTimeMs = Date.now();
    apiHandle = findAPI(window);
    if (!apiHandle) {
      return { connected: false, lessonStatus: "not attempted", lessonLocation: "", suspendData: "" };
    }

    try {
      initialized = String(apiHandle.LMSInitialize("")) === "true";
    } catch (_) {
      initialized = false;
    }

    if (!initialized) {
      return { connected: false, lessonStatus: "not attempted", lessonLocation: "", suspendData: "" };
    }

    const status = getValue("cmi.core.lesson_status") || "not attempted";
    currentStatus = status === "completed" || status === "passed" ? status : "incomplete";
    if (status === "not attempted" || status === "") {
      setValue("cmi.core.lesson_status", "incomplete");
      commit();
    }

    return {
      connected: true,
      lessonStatus: currentStatus,
      lessonLocation: getValue("cmi.core.lesson_location"),
      suspendData: getValue("cmi.suspend_data"),
    };
  }

  function markCompleted(scoreRaw) {
    const score = typeof scoreRaw === "number" ? scoreRaw : 100;
    if (currentStatus !== "passed") {
      currentStatus = "completed";
    }
    if (initialized && apiHandle) {
      setValue("cmi.core.score.min", "0");
      setValue("cmi.core.score.max", "100");
      setValue("cmi.core.score.raw", String(score));
      setValue("cmi.core.lesson_status", currentStatus);
      commit();
    }
    return { connected: initialized && Boolean(apiHandle), lessonStatus: currentStatus, scoreRaw: score };
  }

  function recordAssessment(scoreRaw, passed, suspendPayload) {
    const score = Math.max(0, Math.min(100, Math.round(Number(scoreRaw) || 0)));
    const nextStatus = passed ? "passed" : "failed";
    if (currentStatus !== "passed") {
      currentStatus = nextStatus;
    } else if (passed) {
      currentStatus = "passed";
    }
    if (initialized && apiHandle) {
      setValue("cmi.core.score.min", "0");
      setValue("cmi.core.score.max", "100");
      setValue("cmi.core.score.raw", String(score));
      setValue("cmi.core.lesson_status", currentStatus);
      if (typeof suspendPayload === "string" && suspendPayload.length <= 4000) {
        setValue("cmi.suspend_data", suspendPayload);
      }
      commit();
    }
    return { connected: initialized && Boolean(apiHandle), lessonStatus: currentStatus, scoreRaw: score };
  }

  function finish() {
    if (finished || !initialized || !apiHandle) return;
    finished = true;
    const isDone = currentStatus === "completed" || currentStatus === "passed";
    setValue("cmi.core.session_time", formatSessionTime(Date.now() - startTimeMs));
    setValue("cmi.core.exit", isDone ? "" : "suspend");
    commit();
    try {
      apiHandle.LMSFinish("");
    } catch (_) {
      // Ignore LMS close errors on teardown
    }
  }

  window.addEventListener("pagehide", finish);
  window.addEventListener("beforeunload", finish);
  window.addEventListener("unload", finish);

  window.Scorm12 = {
    init,
    getValue,
    setValue,
    commit,
    markCompleted,
    recordAssessment,
    finish,
    formatSessionTime,
  };
})();
`;

  function injectScormIntoHtml(htmlText, mode, relativePrefix, uiLabels, quizConfig) {
    if (mode === "none") {
      return htmlText;
    }
    if (/scorm_api\.js/i.test(htmlText)) {
      return htmlText;
    }

    const labels = Object.assign(
      {
        buttonIdle: "Registrar conclusao no Moodle",
        buttonDone: "Conclusao registrada",
        ariaRegion: "Conclusao da atividade SCORM",
        statusDone: "Conclusao registrada no Moodle.",
        submitBtn: "Enviar respostas",
        retryBtn: "Tentar novamente",
        answerAllMsg: "Responda todas as perguntas antes de enviar.",
        passedTemplate: "Aprovado! Nota: {score}/100 ({correct}/{total} acertos).",
        failedTemplate: "Nota: {score}/100 ({correct}/{total} acertos). Minimo exigido: {minScore}%.",
        restoredTemplate: "Resultado anterior salvo no Moodle: {score}/100 ({status}).",
        questionPrefix: "Pergunta",
        connectedHint: "Nota enviada para o Moodle.",
        localHint: "Modo preview local (sem Moodle conectado).",
      },
      uiLabels || {}
    );

    const prefix = relativePrefix || "";
    let snippet = `\n<script src="${prefix}scorm_api.js"></script>\n`;

    if (mode === "on-open") {
      snippet += `<script>
  (() => {
    if (!window.Scorm12) return;
    window.Scorm12.init();
    window.Scorm12.markCompleted(100);
  })();
</script>\n`;
    } else if (mode === "button") {
      const serializedLabels = JSON.stringify(labels);
      snippet += `<script>
  (() => {
    const L = ${serializedLabels};
    const state = window.Scorm12 ? window.Scorm12.init() : { connected: false, lessonStatus: "incomplete" };
    const isAlreadyDone = state.lessonStatus === "completed" || state.lessonStatus === "passed";

    const wrap = document.createElement("div");
    wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-label", L.ariaRegion);
    wrap.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:2147483000;display:flex;align-items:center;gap:8px;font-family:system-ui,-apple-system,sans-serif;";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = isAlreadyDone ? L.buttonDone : L.buttonIdle;
    btn.style.cssText = "min-height:44px;padding:10px 16px;border-radius:8px;border:1px solid #3b2d7b;background:" + (isAlreadyDone ? "#15803d" : "#3b2d7b") + ";color:#ffffff;font-size:14px;font-weight:600;cursor:pointer;box-shadow:0 8px 20px rgba(24,20,43,0.22);";
    if (isAlreadyDone) {
      btn.style.borderColor = "#15803d";
    }

    const statusLive = document.createElement("span");
    statusLive.setAttribute("aria-live", "polite");
    statusLive.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;";

    btn.addEventListener("click", () => {
      if (window.Scorm12) {
        window.Scorm12.markCompleted(100);
      }
      btn.textContent = L.buttonDone;
      btn.style.background = "#15803d";
      btn.style.borderColor = "#15803d";
      statusLive.textContent = L.statusDone;
    });

    wrap.appendChild(btn);
    wrap.appendChild(statusLive);
    document.body.appendChild(wrap);
  })();
</script>\n`;
    } else if (mode === "quiz") {
      const safeQuiz = Object.assign(
        { title: "Atividade Avaliativa", minScore: 70, questions: [] },
        quizConfig || {}
      );
      const serializedQuiz = JSON.stringify(safeQuiz).replace(/<\//g, "<\\/");
      const serializedLabels = JSON.stringify(labels).replace(/<\//g, "<\\/");
      snippet += `<section id="scorm-quiz-section" aria-labelledby="scorm-quiz-heading" style="max-width:760px;margin:32px auto;padding:24px;border:1px solid #dcd8eb;border-top:4px solid #3b2d7b;border-radius:12px;background:#ffffff;color:#18142b;font-family:system-ui,-apple-system,sans-serif;line-height:1.5;box-shadow:0 8px 24px rgba(59,45,123,0.08);">
  <h2 id="scorm-quiz-heading" style="margin:0 0 8px;color:#3b2d7b;font-size:1.35rem;"></h2>
  <p id="scorm-quiz-meta" style="margin:0 0 18px;color:#4b4663;font-size:0.92rem;"></p>
  <form id="scorm-quiz-form" novalidate></form>
  <div id="scorm-quiz-feedback" role="status" aria-live="polite" style="display:none;margin-top:16px;padding:12px 14px;border-radius:8px;font-weight:600;font-size:0.95rem;"></div>
</section>
<script>
  (() => {
    const Q = ${serializedQuiz};
    const L = ${serializedLabels};
    const state = window.Scorm12 ? window.Scorm12.init() : { connected: false, lessonStatus: "not attempted", suspendData: "" };

    const headingEl = document.getElementById("scorm-quiz-heading");
    const metaEl = document.getElementById("scorm-quiz-meta");
    const formEl = document.getElementById("scorm-quiz-form");
    const feedbackEl = document.getElementById("scorm-quiz-feedback");
    if (!headingEl || !formEl || !feedbackEl) return;

    headingEl.textContent = Q.title || "Atividade Avaliativa";
    const minScore = Math.max(0, Math.min(100, Number(Q.minScore) || 70));
    metaEl.textContent = state.connected ? L.connectedHint : L.localHint;

    const fmt = (tpl, vars) => {
      let s = String(tpl || "");
      for (const [k, v] of Object.entries(vars || {})) {
        s = s.split("{" + k + "}").join(String(v));
      }
      return s;
    };

    const showFeedback = (msg, ok) => {
      feedbackEl.style.display = "block";
      feedbackEl.textContent = msg;
      feedbackEl.style.background = ok ? "#ecfdf5" : "#fef2f2";
      feedbackEl.style.color = ok ? "#15803d" : "#b91c1c";
      feedbackEl.style.border = ok ? "1px solid #86efac" : "1px solid #fca5a5";
    };

    if (state.suspendData) {
      try {
        const saved = JSON.parse(state.suspendData);
        if (typeof saved.score === "number") {
          showFeedback(fmt(L.restoredTemplate, { score: saved.score, status: state.lessonStatus }), Boolean(saved.passed));
        }
      } catch (_) {
        // Ignore non-JSON suspend data
      }
    }

    const questions = Array.isArray(Q.questions) ? Q.questions : [];
    questions.forEach((item, qIdx) => {
      const fs = document.createElement("fieldset");
      fs.style.cssText = "border:1px solid #dcd8eb;border-radius:8px;padding:14px 16px;margin:0 0 14px;background:#faf9fd;";
      const lg = document.createElement("legend");
      lg.style.cssText = "font-weight:700;color:#18142b;padding:0 6px;font-size:0.98rem;";
      lg.textContent = (L.questionPrefix || "Pergunta") + " " + (qIdx + 1) + ": " + item.prompt;
      fs.appendChild(lg);

      const opts = Array.isArray(item.options) ? item.options : [];
      opts.forEach((optText, oIdx) => {
        const row = document.createElement("div");
        row.style.cssText = "display:flex;align-items:flex-start;gap:8px;margin-top:8px;";
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "scorm_q_" + qIdx;
        radio.id = "scorm_q_" + qIdx + "_" + oIdx;
        radio.value = String(oIdx);
        radio.style.cssText = "accent-color:#3b2d7b;width:18px;height:18px;margin-top:3px;flex-shrink:0;";
        const lbl = document.createElement("label");
        lbl.setAttribute("for", radio.id);
        lbl.textContent = optText;
        lbl.style.cssText = "cursor:pointer;color:#18142b;font-size:0.94rem;";
        row.appendChild(radio);
        row.appendChild(lbl);
        fs.appendChild(row);
      });
      formEl.appendChild(fs);
    });

    const actions = document.createElement("div");
    actions.style.cssText = "display:flex;flex-wrap:wrap;gap:10px;margin-top:8px;";

    const submitBtn = document.createElement("button");
    submitBtn.type = "submit";
    submitBtn.textContent = L.submitBtn;
    submitBtn.style.cssText = "min-height:46px;padding:10px 20px;border-radius:8px;border:1px solid #3b2d7b;background:#3b2d7b;color:#ffffff;font-weight:700;font-size:0.95rem;cursor:pointer;";

    const retryBtn = document.createElement("button");
    retryBtn.type = "button";
    retryBtn.textContent = L.retryBtn;
    retryBtn.hidden = true;
    retryBtn.style.cssText = "min-height:46px;padding:10px 18px;border-radius:8px;border:1px solid #dcd8eb;background:#ffffff;color:#18142b;font-weight:600;font-size:0.92rem;cursor:pointer;";

    retryBtn.addEventListener("click", () => {
      formEl.reset();
      feedbackEl.style.display = "none";
      retryBtn.hidden = true;
    });

    actions.appendChild(submitBtn);
    actions.appendChild(retryBtn);
    formEl.appendChild(actions);

    formEl.addEventListener("submit", (event) => {
      event.preventDefault();
      if (questions.length === 0) return;
      let correctCount = 0;
      for (let i = 0; i < questions.length; i += 1) {
        const chosen = formEl.querySelector('input[name="scorm_q_' + i + '"]:checked');
        if (!chosen) {
          showFeedback(L.answerAllMsg, false);
          return;
        }
        if (Number(chosen.value) === Number(questions[i].correctIndex)) {
          correctCount += 1;
        }
      }

      const score = Math.round((correctCount / questions.length) * 100);
      const passed = score >= minScore;
      if (window.Scorm12) {
        window.Scorm12.recordAssessment(score, passed, JSON.stringify({ score, passed, correctCount, total: questions.length }));
      }
      const msg = passed
        ? fmt(L.passedTemplate, { score, correct: correctCount, total: questions.length, minScore })
        : fmt(L.failedTemplate, { score, correct: correctCount, total: questions.length, minScore });
      showFeedback(msg, passed);
      retryBtn.hidden = passed;
    });
  })();
</script>\n`;
    }

    if (/<\/body>/i.test(htmlText)) {
      return htmlText.replace(/<\/body>/i, `${snippet}</body>`);
    }
    return `${htmlText}\n${snippet}`;
  }

  return {
    escapeXml,
    sanitizeIdentifier,
    buildManifest,
    SCORM_API_JS,
    injectScormIntoHtml,
  };
});
