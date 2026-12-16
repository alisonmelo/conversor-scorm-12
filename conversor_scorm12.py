#!/usr/bin/env python3
"""Conversor gratuito de HTML ou pasta web para pacote SCORM 1.2 (Moodle)."""

import argparse
import re
import sys
import unicodedata
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape

SCORM_API_JS = """(() => {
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
    finish,
    formatSessionTime,
  };
})();
"""


def sanitize_identifier(text: str) -> str:
    normalized = unicodedata.normalize("NFD", text or "")
    ascii_only = "".join(ch for ch in normalized if unicodedata.category(ch) != "Mn")
    slug = re.sub(r"[^a-z0-9._-]+", "-", ascii_only.lower()).strip("-")
    if not slug:
        return "curso-scorm-12"
    return slug if slug[0].isalnum() else f"scorm-{slug}"


def extract_html_title(html_text: str) -> str:
    match = re.search(r"<title[^>]*>([\s\S]*?)</title>", html_text, flags=re.IGNORECASE)
    if not match:
        return ""
    return re.sub(r"\s+", " ", match.group(1)).strip()


def inject_scorm_into_html(html_text: str, mode: str) -> str:
    if mode == "none" or re.search(r"scorm_api\.js", html_text, flags=re.IGNORECASE):
        return html_text

    snippet = '\n<script src="scorm_api.js"></script>\n'
    if mode == "on-open":
        snippet += """<script>
  (() => {
    if (!window.Scorm12) return;
    window.Scorm12.init();
    window.Scorm12.markCompleted(100);
  })();
</script>
"""
    elif mode == "button":
        snippet += """<script>
  (() => {
    const state = window.Scorm12 ? window.Scorm12.init() : { connected: false, lessonStatus: "incomplete" };
    const isAlreadyDone = state.lessonStatus === "completed" || state.lessonStatus === "passed";

    const wrap = document.createElement("div");
    wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-label", "Conclusao da atividade SCORM");
    wrap.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:2147483000;display:flex;align-items:center;gap:8px;font-family:system-ui,-apple-system,sans-serif;";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = isAlreadyDone ? "Conclusao registrada" : "Registrar conclusao no Moodle";
    btn.style.cssText = "min-height:44px;padding:10px 16px;border-radius:8px;border:1px solid #1e3a8a;background:" + (isAlreadyDone ? "#15803d" : "#1e3a8a") + ";color:#ffffff;font-size:14px;font-weight:600;cursor:pointer;box-shadow:0 8px 20px rgba(15,23,42,0.18);";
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
      btn.textContent = "Conclusao registrada";
      btn.style.background = "#15803d";
      btn.style.borderColor = "#15803d";
      statusLive.textContent = "Conclusao registrada no Moodle.";
    });

    wrap.appendChild(btn);
    wrap.appendChild(statusLive);
    document.body.appendChild(wrap);
  })();
</script>
"""

    if re.search(r"</body>", html_text, flags=re.IGNORECASE):
        return re.sub(r"</body>", f"{snippet}</body>", html_text, count=1, flags=re.IGNORECASE)
    return f"{html_text}\n{snippet}"


def build_manifest(identifier: str, title: str, entry_href: str, file_hrefs: list[str]) -> str:
    safe_id = escape(sanitize_identifier(identifier))
    safe_title = escape(title.strip() or "Conteudo Web SCORM 1.2")
    safe_entry = escape(entry_href.replace("\\", "/"))

    unique_files = sorted({f.replace("\\", "/") for f in file_hrefs if f})
    if entry_href not in unique_files:
        unique_files.insert(0, entry_href)

    file_tags = "\n".join(f'      <file href="{escape(href)}"/>' for href in unique_files)
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="MANIFEST-{safe_id}" version="1.0"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd
                      http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="ORG-{safe_id}">
    <organization identifier="ORG-{safe_id}">
      <title>{safe_title}</title>
      <item identifier="ITEM-{safe_id}" identifierref="RES-{safe_id}" isvisible="true">
        <title>{safe_title}</title>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES-{safe_id}" type="webcontent" adlcp:scormtype="sco" href="{safe_entry}">
{file_tags}
    </resource>
  </resources>
</manifest>
"""


def convert_to_scorm12(
    source_path: Path,
    output_zip: Path | None = None,
    title: str | None = None,
    identifier: str | None = None,
    mode: str = "button",
    entry: str | None = None,
    rename_to_index: bool = True,
) -> Path:
    if not source_path.exists():
        raise FileNotFoundError(f"Caminho nao encontrado: {source_path}")

    files_map: dict[str, bytes] = {}

    if source_path.is_file():
        if source_path.suffix.lower() not in {".html", ".htm", ".xhtml"}:
            raise ValueError("Quando a origem e um arquivo unico, ele deve ser .html ou .htm")
        entry_rel = "index.html" if rename_to_index else source_path.name
        files_map[entry_rel] = source_path.read_bytes()
    else:
        for file_path in sorted(source_path.rglob("*")):
            if not file_path.is_file():
                continue
            rel = file_path.relative_to(source_path).as_posix()
            if rel.lower() == "imsmanifest.xml":
                continue
            if any(part in {".git", "__MACOSX"} for part in file_path.relative_to(source_path).parts):
                continue
            if file_path.name == ".DS_Store":
                continue
            files_map[rel] = file_path.read_bytes()

        html_candidates = sorted(
            [p for p in files_map if p.lower().endswith((".html", ".htm", ".xhtml"))],
            key=lambda p: (0 if p.lower() in {"index.html", "index.htm"} else 1, p),
        )
        if not html_candidates:
            raise ValueError("Nenhum arquivo .html encontrado dentro da pasta informada.")

        selected_entry = entry.replace("\\", "/") if entry else html_candidates[0]
        if selected_entry not in files_map:
            raise FileNotFoundError(f"Arquivo de entrada nao encontrado na pasta: {selected_entry}")

        if rename_to_index and selected_entry != "index.html":
            files_map["index.html"] = files_map.pop(selected_entry)
            entry_rel = "index.html"
        else:
            entry_rel = selected_entry

    entry_html_text = files_map[entry_rel].decode("utf-8", errors="replace")
    resolved_title = (title or extract_html_title(entry_html_text) or Path(entry_rel).stem).strip()
    resolved_id = sanitize_identifier(identifier or resolved_title)

    entry_parent = Path(entry_rel).parent.as_posix()
    scorm_api_rel = f"{entry_parent}/scorm_api.js" if entry_parent not in {"", "."} else "scorm_api.js"

    if mode != "none":
        files_map[entry_rel] = inject_scorm_into_html(entry_html_text, mode).encode("utf-8")
        if scorm_api_rel not in files_map:
            files_map[scorm_api_rel] = SCORM_API_JS.encode("utf-8")

    manifest_xml = build_manifest(resolved_id, resolved_title, entry_rel, list(files_map.keys()))

    final_zip = output_zip or Path(f"{resolved_id}-scorm12.zip")
    final_zip.parent.mkdir(parents=True, exist_ok=True)

    with zipfile.ZipFile(final_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("imsmanifest.xml", manifest_xml.encode("utf-8"))
        for rel_path in sorted(files_map):
            zf.writestr(rel_path, files_map[rel_path])

    return final_zip


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Converte um arquivo HTML ou pasta web em um pacote SCORM 1.2 (.zip) para Moodle."
    )
    parser.add_argument("origem", help="Arquivo .html ou pasta do projeto web")
    parser.add_argument("--titulo", help="Titulo exibido no Moodle (padrao: tag <title> do HTML)")
    parser.add_argument("--id", dest="identifier", help="Identificador tecnico (slug sem espacos)")
    parser.add_argument(
        "--modo",
        choices=["button", "on-open", "none"],
        default="button",
        help="Como registrar conclusao no Moodle (padrao: button)",
    )
    parser.add_argument("--entrada", help="Caminho relativo do HTML principal dentro da pasta")
    parser.add_argument(
        "--manter-nome",
        action="store_true",
        help="Nao renomeia o HTML principal para index.html",
    )
    parser.add_argument("--saida", help="Caminho do arquivo .zip de saida")

    args = parser.parse_args(argv)
    try:
        out_zip = convert_to_scorm12(
            source_path=Path(args.origem),
            output_zip=Path(args.saida) if args.saida else None,
            title=args.titulo,
            identifier=args.identifier,
            mode=args.modo,
            entry=args.entrada,
            rename_to_index=not args.manter_nome,
        )
    except Exception as exc:
        print(f"Erro: {exc}", file=sys.stderr)
        return 1

    print(f"Pacote SCORM 1.2 gerado com sucesso: {out_zip}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
