[English](README.md) | **Português (Brasil)** | [Español](README.es.md)

# Conversor HTML para SCORM 1.2 (Moodle)

Ferramenta aberta, gratuita e sem dependências externas para transformar arquivos `.html` avulsos, apresentações, quizzes ou pastas web inteiras (HTML, CSS, JS e imagens) em pacotes **ADL SCORM 1.2 (`.zip`)** prontos para subir no **Moodle**.

* **Usar online agora (Português):** [https://alisonmelo.github.io/conversor-scorm-12/?lang=pt](https://alisonmelo.github.io/conversor-scorm-12/?lang=pt)
* **English version:** [https://alisonmelo.github.io/conversor-scorm-12/?lang=en](https://alisonmelo.github.io/conversor-scorm-12/?lang=en)
* **Versión en Español:** [https://alisonmelo.github.io/conversor-scorm-12/?lang=es](https://alisonmelo.github.io/conversor-scorm-12/?lang=es)

> **100% privado no navegador:** nenhum arquivo é enviado para servidores externos. Toda a geração do `.zip` e do `imsmanifest.xml` acontece localmente na sua máquina, grátis e sem cadastro.

---

## O que esta ferramenta faz

1. **Aceita arquivo único ou pasta completa:** arraste um único `.html` (ex.: slides, página de exercício, relatório) ou uma pasta com `index.html`, `css/`, `js/` e `assets/`.
2. **Gera o `imsmanifest.xml` oficial (ADL SCORM 1.2):** sempre na raiz do `.zip`, listando todos os arquivos incluídos no pacote.
3. **Injeta integração automática com Moodle (`scorm_api.js`):**
   * **Botão discreto no canto da tela (Recomendado):** mantém o conteúdo limpo e exibe um botão *"Registrar conclusao no Moodle"* que envia `completed` e nota `100`.
   * **Ao abrir:** registra conclusão (`completed`, nota `100`) automaticamente assim que o aluno abre a atividade.
   * **Não alterar HTML:** apenas empacota e gera o `imsmanifest.xml` caso seu HTML já implemente SCORM 1.2 por conta própria.
4. **Visual no padrão APONTI Academy:** interface clara, acessível por teclado e multilíngue (`PT-BR`, `EN`, `ES`), pensada para instrutores e estudantes da FAP / APONTI e toda a comunidade Moodle.

---

## Como subir no Moodle

1. No curso do Moodle, ative o **Modo de edição** e clique em **Adicionar uma atividade ou recurso**.
2. Selecione **Pacote SCORM**.
3. Arraste o arquivo `.zip` baixado para a área de upload.
4. Em **Conclusão de atividade**, selecione **Exigir status: Concluída** e clique em **Salvar e mostrar**.

---

## Versão de Linha de Comando (Python CLI — Zero Dependências)

Para automatizar a geração de pacotes no terminal (usando apenas a biblioteca padrão do Python 3):

```bash
# Converter um único arquivo HTML
python conversor_scorm12.py apresentacao.html --titulo "Aula 01 - QA" --saida aula01-scorm12.zip

# Converter uma pasta completa com imagens, CSS e JS
python conversor_scorm12.py ./minha_pasta --titulo "Workshop IA" --modo button --saida workshop-scorm12.zip
```

### Opções disponíveis no CLI
* `--titulo`: Título exibido no Moodle (por padrão lê a tag `<title>` do HTML).
* `--id`: Identificador técnico do manifesto e nome padrão do `.zip`.
* `--modo`: `button` (padrão), `on-open` ou `none`.
* `--entrada`: Caminho do HTML principal caso a pasta tenha mais de um `.html`.
* `--manter-nome`: Preserva o nome original do HTML em vez de renomear para `index.html`.
* `--saida`: Caminho do arquivo `.zip` gerado.

---

## Licença

Distribuído sob licença **MIT** ([LICENSE](./LICENSE)). Pode usar, compartilhar e adaptar livremente na FAP, na APONTI, em aulas ou em projetos pessoais.
