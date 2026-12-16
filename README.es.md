[English](README.md) | [Português (Brasil)](README.pt-BR.md) | **Español**

# Conversor HTML a SCORM 1.2 (Moodle)

Herramienta gratuita, abierta y sin dependencias externas para convertir archivos `.html` individuales, presentaciones, cuestionarios o carpetas web completas (HTML, CSS, JS e imágenes) en paquetes **ADL SCORM 1.2 (`.zip`)** listos para subir a **Moodle**.

* **Usar en línea ahora (Español):** [https://alisonmelo.github.io/conversor-scorm-12/?lang=es](https://alisonmelo.github.io/conversor-scorm-12/?lang=es)
* **English version:** [https://alisonmelo.github.io/conversor-scorm-12/?lang=en](https://alisonmelo.github.io/conversor-scorm-12/?lang=en)
* **Versão em Português:** [https://alisonmelo.github.io/conversor-scorm-12/?lang=pt](https://alisonmelo.github.io/conversor-scorm-12/?lang=pt)

> **100% privado en tu navegador:** ningún archivo se envía a servidores externos. Todo el empaquetado `.zip` y la generación de `imsmanifest.xml` se ejecutan localmente en tu equipo, gratis y sin registro.

---

## Objetivo y Ventajas

* **Objetivo:** Facilitar que docentes y equipos publiquen contenidos web HTML en Moodle como paquetes SCORM 1.2 estándar sin herramientas de pago.
* **Función de Actividad Evaluativa (Quiz SCORM 1.2):** Permite crear preguntas de opción múltiple directamente en el conversor, calcular la nota (`0-100`) y enviar `cmi.core.score.raw` junto con `passed`/`failed` al libro de calificaciones de Moodle.
* **Cero costos y privacidad total:** Funciona en el navegador (`ES`, `PT-BR`, `EN`) o por terminal con Python sin dependencias externas.

---

## Modos de Seguimiento (`scorm_api.js`)

1. **Botón de finalización:** Inyecta un botón discreto que marca `completed` y nota `100`.
2. **Actividad evaluativa (Quiz):** Agrega un cuestionario configurable con calificación real (`0-100`) y estado `passed`/`failed`.
3. **Al abrir:** Registra `completed` (nota `100`) automáticamente al abrir el contenido.
4. **No modificar HTML:** Solo genera `imsmanifest.xml` y empaqueta los archivos.

---

## Versión de Línea de Comandos (Python CLI — Sin Dependencias)

```bash
# Convertir un archivo HTML
python conversor_scorm12.py presentacion.html --titulo "Clase 01 - QA" --saida clase01-scorm12.zip

# Convertir una carpeta en modo Quiz evaluativo (nota mínima 80%)
python conversor_scorm12.py ./mi_carpeta --titulo "Evaluacion IA" --modo quiz --nota-minima 80 --saida quiz-scorm12.zip
```

---

## Licencia

Distribuido bajo licencia **MIT** ([LICENSE](./LICENSE)).
