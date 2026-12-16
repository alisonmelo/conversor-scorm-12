[English](README.md) | **Português (Brasil)** | [Español](README.es.md)

# Conversor HTML para SCORM 1.2 (Moodle)

Ferramenta aberta, gratuita e sem dependências externas para transformar arquivos `.html` avulsos, apresentações, exercícios ou pastas web inteiras (HTML, CSS, JS e imagens) em pacotes **ADL SCORM 1.2 (`.zip`)** prontos para subir no **Moodle**.

* **Usar online agora (Português):** [https://alisonmelo.github.io/conversor-scorm-12/?lang=pt](https://alisonmelo.github.io/conversor-scorm-12/?lang=pt)
* **English version:** [https://alisonmelo.github.io/conversor-scorm-12/?lang=en](https://alisonmelo.github.io/conversor-scorm-12/?lang=en)
* **Versión en Español:** [https://alisonmelo.github.io/conversor-scorm-12/?lang=es](https://alisonmelo.github.io/conversor-scorm-12/?lang=es)

> **100% privado no navegador:** nenhum arquivo é enviado para servidores externos. Toda a geração do `.zip` e do `imsmanifest.xml` acontece localmente na sua máquina, grátis e sem cadastro.

---

## Objetivo e Vantagens

* **Objetivo:** Permitir que instrutores, professores e alunos publiquem rapidamente conteúdos web (slides HTML, materiais interativos, relatórios e quizzes) diretamente no Moodle sem precisar de ferramentas pagas.
* **Função de Atividade Avaliativa (Quiz SCORM 1.2):** Permite adicionar perguntas de múltipla escolha direto no conversor com nota mínima configurável, calculando a nota (`0` a `100`) e enviando `cmi.core.score.raw` + `passed`/`failed` automaticamente para o livro de notas do Moodle.
* **Custo zero e privacidade total:** Tudo roda no navegador em `PT-BR`, `EN` e `ES`, ou via terminal Python sem bibliotecas externas.
* **Compatível com arquivo único ou pasta completa:** Mantém CSS, JS e imagens com caminhos relativos intactos.

---

## Modos de Conclusão (`scorm_api.js`)

1. **Botão de conclusão:** Injeta um botão discreto no canto da tela (*"Registrar conclusao no Moodle"*) marcando `completed` e nota `100`.
2. **Atividade avaliativa (Quiz):** Adiciona um formulário de perguntas editáveis que calcula a nota (`0-100`), exibe feedback imediato e envia `passed` ou `failed` ao Moodle.
3. **Ao abrir a página:** Registra `completed` (nota `100`) automaticamente na abertura.
4. **Não alterar HTML:** Empacota e gera apenas o `imsmanifest.xml` para conteúdos que já possuem integração SCORM própria.

---

## Como subir no Moodle

1. No curso do Moodle, ative o **Modo de edição** e clique em **Adicionar uma atividade ou recurso**.
2. Selecione **Pacote SCORM**.
3. Arraste o arquivo `.zip` baixado para a área de upload.
4. Em **Conclusão de atividade**, selecione **Exigir status: Concluída** (ou **Aprovado** no modo Quiz) e clique em **Salvar e mostrar**.

---

## Versão de Linha de Comando (Python CLI — Zero Dependências)

```bash
# Converter um único arquivo HTML
python conversor_scorm12.py apresentacao.html --titulo "Aula 01 - QA" --saida aula01-scorm12.zip

# Converter uma pasta com modo Quiz (nota mínima 80%)
python conversor_scorm12.py ./minha_pasta --titulo "Avaliacao IA" --modo quiz --nota-minima 80 --saida quiz-scorm12.zip
```

---

## Licença

Distribuído sob licença **MIT** ([LICENSE](./LICENSE)).
