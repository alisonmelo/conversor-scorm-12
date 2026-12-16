(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.I18n = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const STORAGE_KEY = "scorm_converter_lang";
  const SUPPORTED = ["pt-BR", "en", "es"];

  const TRANSLATIONS = {
    "pt-BR": {
      htmlLang: "pt-BR",
      pageTitle: "Conversor HTML para SCORM 1.2 (Moodle) — APONTI / FAP",
      brandBadge: "APONTI • FAP",
      langNavLabel: "Selecionar idioma",
      heroKicker: "Ecossistema de Tecnologia e Inovação • Ferramenta Aberta",
      heroTitle: "Conversor HTML para SCORM 1.2 (Moodle)",
      heroSubtitle:
        "Transforme apresentações HTML, páginas interativas, exercícios ou pastas inteiras com CSS, JS e imagens em um pacote SCORM 1.2 (.zip) pronto para publicar no Moodle.",
      privacyTitle: "100% no seu navegador:",
      privacyShort: "100% no navegador • grátis e sem enviar arquivos para servidor",
      privacyBody:
        "nenhum arquivo é enviado para servidores externos. Tudo roda localmente na sua máquina, grátis, sem cadastro e com código aberto.",
      uploadHeading: "1. Envie seu HTML ou pasta",
      advancedSummary: "Opções avançadas e prévia do imsmanifest.xml",
      dropTitle: "Arraste seus arquivos ou pasta inteira aqui",
      dropHelp:
        "Aceita um único arquivo .html ou uma pasta completa com index.html, CSS, JS e imagens.",
      btnPickFiles: "Selecionar arquivos",
      btnPickFolder: "Selecionar pasta",
      btnLoadSample: "Carregar exemplo pronto",
      filesCountTemplate: "Arquivos carregados ({count})",
      btnClearFiles: "Limpar tudo",
      emptyFiles: "Nenhum arquivo adicionado ainda.",
      btnRemoveFile: "Remover",
      ariaRemoveFileTemplate: "Remover {path}",
      configHeading: "2. Configure o pacote SCORM 1.2",
      entryLabel: "Arquivo HTML principal (ponto de entrada)",
      entryHelp:
        "É o arquivo que o Moodle abre primeiro quando o aluno inicia a atividade.",
      entryOptionEmpty: "Adicione um arquivo .html acima primeiro",
      entryOptionNoHtml: "Nenhum arquivo .html encontrado",
      renameTitle: "Renomear o HTML principal para index.html no pacote",
      renameDesc:
        "Recomendado quando você envia apenas um arquivo (ex.: apresentacao.html ou index.html.html).",
      courseTitleLabel: "Título do módulo no Moodle",
      courseTitlePlaceholder: "Ex.: Workshop QA na Era da IA",
      courseTitleHelp:
        "Preenchido automaticamente a partir da tag <title> do seu HTML, mas você pode editar.",
      courseIdLabel: "Identificador técnico (slug sem espaços)",
      courseIdPlaceholder: "curso-scorm-12",
      courseIdHelp:
        "Usado no imsmanifest.xml e no nome do arquivo .zip baixado.",
      modeLegend: "Como o pacote deve registrar conclusão no Moodle?",
      modeButtonBadge: "Recomendado: Slides e Leituras",
      modeQuizBadge: "Recomendado: Avaliações com Nota",
      modeOnOpenBadge: "Rápido: Avisos e Leituras",
      modeNoneBadge: "Avançado: SCORM Próprio",
      moodleGuideTitle: "Configuração recomendada no Moodle para este modo:",
      moodleGuideButton:
        "Conclusão de atividade -> Exigir status: Concluída. Nota -> Objetos de aprendizagem ou Nota mais alta (100).",
      moodleGuideQuiz:
        "Nota -> Nota mais alta (Nota máxima: 100). Conclusão de atividade -> Exigir status: Aprovado (ou nota mínima igual à do Quiz).",
      moodleGuideOnOpen:
        "Conclusão de atividade -> Exigir status: Concluída. Ideal para avisos ou materiais de leitura rápida.",
      moodleGuideNone:
        "Configure o status (Concluída/Aprovado) e a nota máxima conforme implementado no seu próprio script SCORM 1.2.",
      modeButtonTitle: "Botão de conclusão",
      modeButtonShort: "Mostra botão no canto para concluir (100%)",
      modeButtonDesc:
        "Injeta scorm_api.js e um botão \"Registrar conclusao no Moodle\" que marca completed e nota 100 ao clicar.",
      modeOnOpenTitle: "Ao abrir a página",
      modeOnOpenShort: "Marca concluído assim que o aluno abre",
      modeOnOpenDesc:
        "Marca automaticamente como completed (nota 100) assim que o aluno abre a página.",
      modeNoneTitle: "Não alterar HTML",
      modeNoneShort: "Mantém seu código SCORM próprio intacto",
      modeNoneDesc:
        "Para conteúdos que já possuem integração própria com SCORM 1.2 — gera apenas o imsmanifest.xml e empacota os arquivos.",
      modeQuizTitle: "Atividade avaliativa (Quiz)",
      modeQuizShort: "Adiciona perguntas com nota 0-100 no Moodle",
      quizBuilderHeading: "Monte a atividade avaliativa (Quiz SCORM 1.2)",
      quizBuilderHelp:
        "As perguntas abaixo serão incluídas ao final do HTML e enviarão a nota real (0 a 100) e status passed/failed para o Moodle.",
      quizTitleLabel: "Título da avaliação",
      quizTitleDefault: "Atividade Avaliativa",
      quizMinScoreLabel: "Nota mínima para aprovação (%)",
      quizAddQuestion: "Adicionar pergunta",
      quizQuestionLabelTemplate: "Pergunta {num}",
      quizQuestionPlaceholder: "Digite o enunciado da pergunta",
      quizCorrectHint: "Marque o círculo ao lado da alternativa correta:",
      quizRemoveQuestion: "Remover",
      quizOptionPlaceholderTemplate: "Alternativa {num}",
      statusQuizEmptyError:
        "No modo Atividade avaliativa, preencha ao menos 1 pergunta com 2 ou mais alternativas.",
      btnGenerate: "Gerar e baixar SCORM 1.2 (.zip)",
      btnGenerating: "Gerando pacote SCORM 1.2...",
      manifestHeading: "Prévia do imsmanifest.xml",
      btnCopyXml: "Copiar XML",
      btnCopiedXml: "Copiado",
      manifestHelp:
        "Gerado automaticamente no padrão ADL SCORM 1.2 na raiz do arquivo .zip.",
      moodleHeading: "Como subir no Moodle",
      moodleStep1:
        "No seu curso do Moodle, ative o Modo de edição e clique em Adicionar uma atividade ou recurso.",
      moodleStep2: "Escolha a opção Pacote SCORM.",
      moodleStep3:
        "Preencha o nome e arraste o arquivo .zip gerado aqui para a área de upload.",
      moodleStep4:
        "Em Conclusão de atividade, marque Exigir status: Concluída e clique em Salvar e mostrar.",
      cliHeading: "Versão de linha de comando (Python)",
      cliDesc:
        "Quer automatizar em lote sem abrir navegador? Use o script conversor_scorm12.py incluído no repositório (zero dependências externas):",
      cliCmd:
        "python conversor_scorm12.py minha_pasta --titulo \"Meu Modulo\" --modo button",
      footerPrefix:
        "Inspirado na identidade visual APONTI Academy • Licença MIT • Código aberto em",
      statusSampleLoaded:
        "Exemplo carregado. Clique em Gerar e baixar SCORM 1.2 (.zip) para testar.",
      statusNoHtmlError:
        "Adicione pelo menos um arquivo HTML antes de gerar o pacote.",
      statusNoTitleError: "Informe um título para o módulo no Moodle.",
      statusCopyError:
        "Não foi possível copiar automaticamente; selecione o texto do XML.",
      statusGeneratedTemplate:
        "Pacote {filename} gerado com sucesso ({count} arquivos, {size}).",
      statusGenerateErrorTemplate: "Erro ao gerar o pacote ZIP: {error}",
      defaultManifestTitle: "Modulo SCORM 1.2",
      sampleHtml: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Aula Exemplo - Qualidade de Software</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 720px; margin: 48px auto; padding: 0 20px; color: #18142b; line-height: 1.6; }
    h1 { color: #3b2d7b; }
    .box { background: #f6f5fb; border: 1px solid #dcd8eb; border-left: 4px solid #f4c414; border-radius: 8px; padding: 16px; margin-top: 20px; }
  </style>
</head>
<body>
  <h1>Aula Exemplo: Testes Automatizados com IA</h1>
  <p>Este HTML simples foi empacotado para SCORM 1.2 diretamente no navegador.</p>
  <div class="box">
    <strong>Checklist rapido:</strong>
    <ul>
      <li>Abrir no Moodle como Pacote SCORM.</li>
      <li>Validar o registro de conclusao do aluno.</li>
    </ul>
  </div>
</body>
</html>`,
      scormUi: {
        buttonIdle: "Registrar conclusao no Moodle",
        buttonDone: "Conclusao registrada",
        ariaRegion: "Conclusao da atividade SCORM",
        statusDone: "Conclusao registrada no Moodle.",
      },
      defaultQuizQuestions: [
        {
          prompt: "Qual arquivo deve ficar na raiz de todo pacote SCORM 1.2?",
          options: ["imsmanifest.xml", "package.json", "scorm.txt", "moodle.ini"],
          correctIndex: 0,
        },
        {
          prompt: "Como o Moodle recebe a nota de uma atividade avaliativa SCORM 1.2?",
          options: [
            "Pela API JavaScript do LMS (cmi.core.score.raw)",
            "Por e-mail automatico ao professor",
            "Apenas por arquivo PDF anexo",
            "Por cookie do navegador sem LMS",
          ],
          correctIndex: 0,
        },
      ],
      scormQuizUi: {
        submitBtn: "Enviar respostas",
        retryBtn: "Tentar novamente",
        answerAllMsg: "Responda todas as perguntas antes de enviar.",
        passedTemplate: "Aprovado! Nota: {score}/100 ({correct}/{total} acertos).",
        failedTemplate: "Nota: {score}/100 ({correct}/{total} acertos). Minimo exigido: {minScore}%.",
        restoredTemplate: "Resultado anterior salvo no Moodle: {score}/100 ({status}).",
        questionPrefix: "Pergunta",
        connectedHint: "Avaliacao conectada ao Moodle (nota enviada automaticamente).",
        localHint: "Preview local (quando subir no Moodle, a nota sera registrada automaticamente).",
      },
    },
    en: {
      htmlLang: "en",
      pageTitle: "HTML to SCORM 1.2 Converter (Moodle) — APONTI / FAP",
      brandBadge: "APONTI • FAP",
      langNavLabel: "Select language",
      heroKicker: "Technology & Innovation Ecosystem • Open-Source Tool",
      heroTitle: "HTML to SCORM 1.2 Converter (Moodle)",
      heroSubtitle:
        "Convert standalone HTML presentations, interactive pages, exercises, or entire web folders with CSS, JS, and images into a Moodle-ready SCORM 1.2 (.zip) package.",
      privacyTitle: "100% client-side in your browser:",
      privacyShort: "100% in your browser • free, no sign-up, zero server uploads",
      privacyBody:
        "no files are uploaded to external servers. Everything runs locally on your device, free of charge, no sign-up, open source.",
      uploadHeading: "1. Add your HTML or folder",
      advancedSummary: "Advanced options & imsmanifest.xml preview",
      dropTitle: "Drag and drop your files or entire folder here",
      dropHelp:
        "Supports a single .html file or a full folder containing index.html, CSS, JS, and images.",
      btnPickFiles: "Select files",
      btnPickFolder: "Select folder",
      btnLoadSample: "Load sample project",
      filesCountTemplate: "Loaded files ({count})",
      btnClearFiles: "Clear all",
      emptyFiles: "No files added yet.",
      btnRemoveFile: "Remove",
      ariaRemoveFileTemplate: "Remove {path}",
      configHeading: "2. Configure the SCORM 1.2 package",
      entryLabel: "Main HTML file (entry point)",
      entryHelp:
        "This is the first file Moodle launches when a learner starts the activity.",
      entryOptionEmpty: "Add an .html file above first",
      entryOptionNoHtml: "No .html file found",
      renameTitle: "Rename main HTML file to index.html inside the package",
      renameDesc:
        "Recommended when uploading a single file with a custom name (e.g. slides.html).",
      courseTitleLabel: "Module title in Moodle",
      courseTitlePlaceholder: "e.g. AI Software Testing Workshop",
      courseTitleHelp:
        "Automatically extracted from your HTML <title> tag, or edit freely.",
      courseIdLabel: "Technical identifier (slug without spaces)",
      courseIdPlaceholder: "scorm-12-module",
      courseIdHelp:
        "Used inside imsmanifest.xml and as the downloaded .zip filename.",
      modeLegend: "How should the package track completion in Moodle?",
      modeButtonBadge: "Recommended: Slides & Readings",
      modeQuizBadge: "Recommended: Graded Quizzes",
      modeOnOpenBadge: "Quick: Notices & Readings",
      modeNoneBadge: "Advanced: Custom SCORM",
      moodleGuideTitle: "Recommended Moodle setting for this mode:",
      moodleGuideButton:
        "Activity completion -> Require status: Completed. Grading -> Learning Objects or Highest grade (100).",
      moodleGuideQuiz:
        "Grading -> Highest grade (Max grade: 100). Activity completion -> Require status: Passed (or match Quiz min score).",
      moodleGuideOnOpen:
        "Activity completion -> Require status: Completed. Ideal for notices or quick reference pages.",
      moodleGuideNone:
        "Configure completion status (Completed/Passed) and max grade according to your custom SCORM 1.2 script.",
      modeButtonTitle: "Completion button",
      modeButtonShort: "Subtle corner button marks completed (100%)",
      modeButtonDesc:
        "Injects scorm_api.js and a \"Mark as completed in Moodle\" button that sets status to completed and score to 100 on click.",
      modeOnOpenTitle: "On launch",
      modeOnOpenShort: "Marks completed automatically on open",
      modeOnOpenDesc:
        "Automatically marks completed (score 100) as soon as the learner opens the page.",
      modeNoneTitle: "Keep HTML as-is",
      modeNoneShort: "Only builds manifest and packages files",
      modeNoneDesc:
        "For content that already implements SCORM 1.2 tracking — generates imsmanifest.xml and packages files as-is.",
      modeQuizTitle: "Graded activity (Quiz)",
      modeQuizShort: "Adds questions and sends 0-100 score to Moodle",
      quizBuilderHeading: "Build the graded activity (SCORM 1.2 Quiz)",
      quizBuilderHelp:
        "These questions are appended to your HTML and report a real 0-100 score plus passed/failed status to Moodle.",
      quizTitleLabel: "Assessment title",
      quizTitleDefault: "Graded Assessment",
      quizMinScoreLabel: "Minimum passing score (%)",
      quizAddQuestion: "Add question",
      quizQuestionLabelTemplate: "Question {num}",
      quizQuestionPlaceholder: "Enter the question prompt",
      quizCorrectHint: "Select the radio button next to the correct option:",
      quizRemoveQuestion: "Remove",
      quizOptionPlaceholderTemplate: "Option {num}",
      statusQuizEmptyError:
        "In Graded activity mode, include at least 1 question with 2 or more non-empty options.",
      btnGenerate: "Generate and download SCORM 1.2 (.zip)",
      btnGenerating: "Building SCORM 1.2 package...",
      manifestHeading: "imsmanifest.xml preview",
      btnCopyXml: "Copy XML",
      btnCopiedXml: "Copied",
      manifestHelp:
        "Generated automatically following the ADL SCORM 1.2 specification at the .zip root.",
      moodleHeading: "How to upload to Moodle",
      moodleStep1:
        "In your Moodle course, enable Edit mode and click Add an activity or resource.",
      moodleStep2: "Choose SCORM package.",
      moodleStep3:
        "Enter the activity name and drag the generated .zip file into the package upload area.",
      moodleStep4:
        "Under Activity completion, require status Completed, then click Save and display.",
      cliHeading: "Command-line version (Python)",
      cliDesc:
        "Need batch automation without opening a browser? Run conversor_scorm12.py from the repository (zero external dependencies):",
      cliCmd:
        "python conversor_scorm12.py ./my_folder --titulo \"My Module\" --modo button",
      footerPrefix:
        "Inspired by APONTI Academy visual identity • MIT License • Open source on",
      statusSampleLoaded:
        "Sample loaded. Click Generate and download SCORM 1.2 (.zip) to test.",
      statusNoHtmlError:
        "Please add at least one HTML file before generating the package.",
      statusNoTitleError: "Please enter a module title for Moodle.",
      statusCopyError:
        "Could not copy automatically; please select and copy the XML manually.",
      statusGeneratedTemplate:
        "Package {filename} generated successfully ({count} files, {size}).",
      statusGenerateErrorTemplate: "Failed to build ZIP package: {error}",
      defaultManifestTitle: "SCORM 1.2 Module",
      sampleHtml: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Sample Lesson - Software Quality</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 720px; margin: 48px auto; padding: 0 20px; color: #18142b; line-height: 1.6; }
    h1 { color: #3b2d7b; }
    .box { background: #f6f5fb; border: 1px solid #dcd8eb; border-left: 4px solid #f4c414; border-radius: 8px; padding: 16px; margin-top: 20px; }
  </style>
</head>
<body>
  <h1>Sample Lesson: Automated Testing with AI</h1>
  <p>This standalone HTML page was packaged into SCORM 1.2 directly inside your browser.</p>
  <div class="box">
    <strong>Quick checklist:</strong>
    <ul>
      <li>Upload to Moodle as a SCORM package.</li>
      <li>Verify learner completion tracking.</li>
    </ul>
  </div>
</body>
</html>`,
      scormUi: {
        buttonIdle: "Mark as completed in Moodle",
        buttonDone: "Completion recorded",
        ariaRegion: "SCORM activity completion",
        statusDone: "Completion recorded in Moodle.",
      },
      defaultQuizQuestions: [
        {
          prompt: "Which file must live at the root of every SCORM 1.2 package?",
          options: ["imsmanifest.xml", "package.json", "scorm.txt", "moodle.ini"],
          correctIndex: 0,
        },
        {
          prompt: "How does Moodle receive a numeric grade from a SCORM 1.2 quiz?",
          options: [
            "Through the LMS JavaScript API (cmi.core.score.raw)",
            "Via an automatic email to the instructor",
            "Only through a PDF attachment",
            "From browser cookies without LMS",
          ],
          correctIndex: 0,
        },
      ],
      scormQuizUi: {
        submitBtn: "Submit answers",
        retryBtn: "Try again",
        answerAllMsg: "Please answer every question before submitting.",
        passedTemplate: "Passed! Score: {score}/100 ({correct}/{total} correct).",
        failedTemplate: "Score: {score}/100 ({correct}/{total} correct). Required minimum: {minScore}%.",
        restoredTemplate: "Previous result saved in Moodle: {score}/100 ({status}).",
        questionPrefix: "Question",
        connectedHint: "Connected to Moodle (score will be recorded automatically).",
        localHint: "Local preview (when uploaded to Moodle, grades are recorded automatically).",
      },
    },
    es: {
      htmlLang: "es",
      pageTitle: "Conversor HTML a SCORM 1.2 (Moodle) — APONTI / FAP",
      brandBadge: "APONTI • FAP",
      langNavLabel: "Seleccionar idioma",
      heroKicker: "Ecosistema de Tecnología e Innovación • Herramienta Abierta",
      heroTitle: "Conversor HTML a SCORM 1.2 (Moodle)",
      heroSubtitle:
        "Convierte presentaciones HTML, páginas interactivas, ejercicios o carpetas completas con CSS, JS e imágenes en un paquete SCORM 1.2 (.zip) listo para subir a Moodle.",
      privacyTitle: "100% en tu navegador:",
      privacyShort: "100% en tu navegador • gratis y sin subir archivos a servidores",
      privacyBody:
        "ningún archivo se envía a servidores externos. Todo se ejecuta localmente en tu equipo, gratis, sin registro y de código abierto.",
      uploadHeading: "1. Sube tu HTML o carpeta",
      advancedSummary: "Opciones avanzadas y vista previa de imsmanifest.xml",
      dropTitle: "Arrastra tus archivos o carpeta completa aquí",
      dropHelp:
        "Acepta un archivo .html individual o una carpeta completa con index.html, CSS, JS e imágenes.",
      btnPickFiles: "Seleccionar archivos",
      btnPickFolder: "Seleccionar carpeta",
      btnLoadSample: "Cargar ejemplo listo",
      filesCountTemplate: "Archivos cargados ({count})",
      btnClearFiles: "Limpiar todo",
      emptyFiles: "Aún no se han agregado archivos.",
      btnRemoveFile: "Quitar",
      ariaRemoveFileTemplate: "Quitar {path}",
      configHeading: "2. Configura el paquete SCORM 1.2",
      entryLabel: "Archivo HTML principal (punto de entrada)",
      entryHelp:
        "Es el primer archivo que abre Moodle cuando el estudiante inicia la actividad.",
      entryOptionEmpty: "Agrega un archivo .html arriba primero",
      entryOptionNoHtml: "No se encontró ningún archivo .html",
      renameTitle: "Renombrar el HTML principal a index.html dentro del paquete",
      renameDesc:
        "Recomendado cuando subes un único archivo con otro nombre (ej.: presentacion.html).",
      courseTitleLabel: "Título del módulo en Moodle",
      courseTitlePlaceholder: "Ej.: Taller de QA en la Era de la IA",
      courseTitleHelp:
        "Completado automáticamente desde la etiqueta <title> de tu HTML, pero puedes editarlo.",
      courseIdLabel: "Identificador técnico (slug sin espacios)",
      courseIdPlaceholder: "modulo-scorm-12",
      courseIdHelp:
        "Se usa dentro de imsmanifest.xml y como nombre del archivo .zip descargado.",
      modeLegend: "¿Cómo debe registrar el paquete la finalización en Moodle?",
      modeButtonBadge: "Recomendado: Diapositivas y Lecturas",
      modeQuizBadge: "Recomendado: Evaluaciones con Nota",
      modeOnOpenBadge: "Rápido: Avisos y Lecturas",
      modeNoneBadge: "Avanzado: SCORM Propio",
      moodleGuideTitle: "Configuración recomendada en Moodle para este modo:",
      moodleGuideButton:
        "Finalización de actividad -> Exigir estado: Completado. Calificación -> Objetos de aprendizaje o Calificación más alta (100).",
      moodleGuideQuiz:
        "Calificación -> Calificación más alta (Nota máxima: 100). Finalización de actividad -> Exigir estado: Aprobado.",
      moodleGuideOnOpen:
        "Finalización de actividad -> Exigir estado: Completado. Ideal para avisos o lecturas breves.",
      moodleGuideNone:
        "Configura el estado (Completado/Aprobado) y la nota máxima según tu propio script SCORM 1.2.",
      modeButtonTitle: "Botón de finalización",
      modeButtonShort: "Botón en la esquina marca completado (100%)",
      modeButtonDesc:
        "Inyecta scorm_api.js y un botón \"Registrar finalizacion en Moodle\" que marca completed y nota 100 al hacer clic.",
      modeOnOpenTitle: "Al abrir",
      modeOnOpenShort: "Marca completado al abrir la página",
      modeOnOpenDesc:
        "Marca automáticamente como completed (nota 100) en cuanto el estudiante abre la página.",
      modeNoneTitle: "No modificar HTML",
      modeNoneShort: "Mantiene tu código SCORM propio sin cambios",
      modeNoneDesc:
        "Para contenidos que ya tienen integración propia con SCORM 1.2 — genera solo imsmanifest.xml y empaqueta los archivos.",
      modeQuizTitle: "Actividad evaluativa (Quiz)",
      modeQuizShort: "Agrega preguntas con nota 0-100 en Moodle",
      quizBuilderHeading: "Configura la actividad evaluativa (Quiz SCORM 1.2)",
      quizBuilderHelp:
        "Estas preguntas se agregan al final de tu HTML y envían la calificación real (0 a 100) y estado passed/failed a Moodle.",
      quizTitleLabel: "Título de la evaluación",
      quizTitleDefault: "Actividad Evaluativa",
      quizMinScoreLabel: "Nota mínima para aprobar (%)",
      quizAddQuestion: "Agregar pregunta",
      quizQuestionLabelTemplate: "Pregunta {num}",
      quizQuestionPlaceholder: "Escribe el enunciado de la pregunta",
      quizCorrectHint: "Marca el círculo junto a la opción correcta:",
      quizRemoveQuestion: "Quitar",
      quizOptionPlaceholderTemplate: "Opción {num}",
      statusQuizEmptyError:
        "En modo Actividad evaluativa, incluye al menos 1 pregunta con 2 o más opciones.",
      btnGenerate: "Generar y descargar SCORM 1.2 (.zip)",
      btnGenerating: "Generando paquete SCORM 1.2...",
      manifestHeading: "Vista previa de imsmanifest.xml",
      btnCopyXml: "Copiar XML",
      btnCopiedXml: "Copiado",
      manifestHelp:
        "Generado automáticamente bajo el estándar ADL SCORM 1.2 en la raíz del archivo .zip.",
      moodleHeading: "Cómo subirlo a Moodle",
      moodleStep1:
        "En tu curso de Moodle, activa el Modo de edición y haz clic en Añadir una actividad o recurso.",
      moodleStep2: "Selecciona Paquete SCORM.",
      moodleStep3:
        "Escribe el nombre y arrastra el archivo .zip generado aquí al área de carga.",
      moodleStep4:
        "En Finalización de actividad, exige el estado Completado y haz clic en Guardar cambios y mostrar.",
      cliHeading: "Versión de línea de comandos (Python)",
      cliDesc:
        "¿Quieres automatizar por lotes sin abrir el navegador? Usa conversor_scorm12.py incluido en el repositorio (sin dependencias externas):",
      cliCmd:
        "python conversor_scorm12.py mi_carpeta --titulo \"Mi Modulo\" --modo button",
      footerPrefix:
        "Inspirado en la identidad visual de APONTI Academy • Licencia MIT • Código abierto en",
      statusSampleLoaded:
        "Ejemplo cargado. Haz clic en Generar y descargar SCORM 1.2 (.zip) para probar.",
      statusNoHtmlError:
        "Agrega al menos un archivo HTML antes de generar el paquete.",
      statusNoTitleError: "Indica un título para el módulo en Moodle.",
      statusCopyError:
        "No se pudo copiar automáticamente; selecciona el texto del XML.",
      statusGeneratedTemplate:
        "Paquete {filename} generado con éxito ({count} archivos, {size}).",
      statusGenerateErrorTemplate: "Error al generar el paquete ZIP: {error}",
      defaultManifestTitle: "Modulo SCORM 1.2",
      sampleHtml: `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Clase de Ejemplo - Calidad de Software</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 720px; margin: 48px auto; padding: 0 20px; color: #18142b; line-height: 1.6; }
    h1 { color: #3b2d7b; }
    .box { background: #f6f5fb; border: 1px solid #dcd8eb; border-left: 4px solid #f4c414; border-radius: 8px; padding: 16px; margin-top: 20px; }
  </style>
</head>
<body>
  <h1>Clase de Ejemplo: Pruebas Automatizadas con IA</h1>
  <p>Esta página HTML simple fue empaquetada a SCORM 1.2 directamente en el navegador.</p>
  <div class="box">
    <strong>Lista de verificación:</strong>
    <ul>
      <li>Subir a Moodle como Paquete SCORM.</li>
      <li>Validar el registro de finalización del estudiante.</li>
    </ul>
  </div>
</body>
</html>`,
      scormUi: {
        buttonIdle: "Registrar finalizacion en Moodle",
        buttonDone: "Finalizacion registrada",
        ariaRegion: "Finalizacion de la actividad SCORM",
        statusDone: "Finalizacion registrada en Moodle.",
      },
      defaultQuizQuestions: [
        {
          prompt: "¿Qué archivo debe estar en la raíz de todo paquete SCORM 1.2?",
          options: ["imsmanifest.xml", "package.json", "scorm.txt", "moodle.ini"],
          correctIndex: 0,
        },
        {
          prompt: "¿Cómo recibe Moodle la calificación de un cuestionario SCORM 1.2?",
          options: [
            "Mediante la API JavaScript del LMS (cmi.core.score.raw)",
            "Por correo automático al docente",
            "Solo por archivo PDF adjunto",
            "Por cookies sin conexión al LMS",
          ],
          correctIndex: 0,
        },
      ],
      scormQuizUi: {
        submitBtn: "Enviar respuestas",
        retryBtn: "Intentar de nuevo",
        answerAllMsg: "Responde todas las preguntas antes de enviar.",
        passedTemplate: "Aprobado! Nota: {score}/100 ({correct}/{total} aciertos).",
        failedTemplate: "Nota: {score}/100 ({correct}/{total} aciertos). Mínimo exigido: {minScore}%.",
        restoredTemplate: "Resultado anterior guardado en Moodle: {score}/100 ({status}).",
        questionPrefix: "Pregunta",
        connectedHint: "Evaluación conectada a Moodle (la nota se guardará automáticamente).",
        localHint: "Vista previa local (al subirlo a Moodle, la nota se registrará automáticamente).",
      },
    },
  };

  function normalizeLang(input) {
    if (!input) return null;
    const raw = String(input).trim().toLowerCase();
    if (raw === "pt" || raw === "pt-br" || raw.startsWith("pt-")) return "pt-BR";
    if (raw === "en" || raw.startsWith("en-")) return "en";
    if (raw === "es" || raw.startsWith("es-")) return "es";
    return null;
  }

  function detectInitialLang() {
    try {
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search || "");
        const fromUrl = normalizeLang(params.get("lang"));
        if (fromUrl) return fromUrl;

        const fromStorage = normalizeLang(window.localStorage?.getItem(STORAGE_KEY));
        if (fromStorage) return fromStorage;

        const fromNav = normalizeLang(window.navigator?.language);
        if (fromNav) return fromNav;
      }
    } catch (_) {
      // Ignore storage/URL access errors
    }
    return "pt-BR";
  }

  function persistLang(lang) {
    try {
      if (typeof window !== "undefined") {
        window.localStorage?.setItem(STORAGE_KEY, lang);
        const url = new URL(window.location.href);
        const shortCode = lang === "pt-BR" ? "pt" : lang;
        url.searchParams.set("lang", shortCode);
        window.history?.replaceState?.(null, "", url.toString());
      }
    } catch (_) {
      // Ignore history/storage restrictions
    }
  }

  function getBundle(lang) {
    return TRANSLATIONS[normalizeLang(lang) || "pt-BR"] || TRANSLATIONS["pt-BR"];
  }

  function formatTemplate(template, vars) {
    let out = String(template || "");
    if (!vars) return out;
    for (const [key, val] of Object.entries(vars)) {
      out = out.split(`{${key}}`).join(String(val));
    }
    return out;
  }

  return {
    SUPPORTED,
    TRANSLATIONS,
    normalizeLang,
    detectInitialLang,
    persistLang,
    getBundle,
    formatTemplate,
  };
});
