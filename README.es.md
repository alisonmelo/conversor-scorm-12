[English](README.md) | [Português (Brasil)](README.pt-BR.md) | **Español**

# Conversor HTML a SCORM 1.2 (Moodle)

Herramienta gratuita, abierta y sin dependencias externas para convertir archivos `.html` individuales, presentaciones, cuestionarios o carpetas web completas (HTML, CSS, JS e imágenes) en paquetes **ADL SCORM 1.2 (`.zip`)** listos para subir a **Moodle**.

* **Usar en línea ahora (Español):** [https://alisonmelo.github.io/conversor-scorm-12/?lang=es](https://alisonmelo.github.io/conversor-scorm-12/?lang=es)
* **English version:** [https://alisonmelo.github.io/conversor-scorm-12/?lang=en](https://alisonmelo.github.io/conversor-scorm-12/?lang=en)
* **Versão em Português:** [https://alisonmelo.github.io/conversor-scorm-12/?lang=pt](https://alisonmelo.github.io/conversor-scorm-12/?lang=pt)

> **100% privado en tu navegador:** ningún archivo se envía a servidores externos. Todo el empaquetado `.zip` y la generación de `imsmanifest.xml` se ejecutan localmente en tu equipo, gratis y sin registro.

---

## Qué hace esta herramienta

1. **Soporta archivo único o carpeta completa:** arrastra un `.html` individual o una carpeta completa con `index.html`, hojas de estilo, scripts e imágenes.
2. **Genera el `imsmanifest.xml` oficial (ADL SCORM 1.2):** siempre en la raíz del `.zip`, declarando todos los archivos del paquete.
3. **Tres modos de seguimiento en Moodle (`scorm_api.js`):**
   * **Botón discreto en la esquina (Recomendado):** mantiene limpio el contenido y muestra un botón *"Registrar finalizacion en Moodle"* que envía `completed` y nota `100`.
   * **Al abrir el contenido:** registra automáticamente `completed` (nota `100`) en cuanto el estudiante abre la página.
   * **No modificar HTML:** solo genera `imsmanifest.xml` y empaqueta los archivos si tu contenido ya implementa SCORM 1.2 por su cuenta.
4. **Interfaz multilingüe (`ES` / `PT-BR` / `EN`):** inspirada en la identidad visual de **APONTI Academy**, accesible por teclado y sin CDN externos.

---

## Cómo subirlo a Moodle

1. En tu curso de Moodle, activa el **Modo de edición** y haz clic en **Añadir una actividad o recurso**.
2. Selecciona **Paquete SCORM**.
3. Arrastra el archivo `.zip` descargado al área de carga.
4. En **Finalización de actividad**, exige el estado **Completado** y haz clic en **Guardar cambios y mostrar**.

---

## Versión de Línea de Comandos (Python CLI — Sin Dependencias)

Para automatizar la generación de paquetes desde la terminal (usando únicamente la biblioteca estándar de Python 3):

```bash
# Convertir un único archivo HTML
python conversor_scorm12.py presentacion.html --titulo "Clase 01 - QA" --saida clase01-scorm12.zip

# Convertir una carpeta completa con imágenes, CSS y JS
python conversor_scorm12.py ./mi_carpeta --titulo "Taller IA" --modo button --saida taller-scorm12.zip
```

### Opciones del CLI
* `--titulo`: Título mostrado en Moodle (por defecto usa la etiqueta `<title>` del HTML).
* `--id`: Identificador técnico del manifiesto y nombre base del `.zip`.
* `--modo`: `button` (predeterminado), `on-open` o `none`.
* `--entrada`: Ruta relativa del HTML principal cuando la carpeta contiene varios `.html`.
* `--manter-nome`: Mantiene el nombre original del HTML en lugar de renombrarlo a `index.html`.
* `--saida`: Ruta personalizada del archivo `.zip` generado.

---

## Licencia

Distribuido bajo licencia **MIT** ([LICENSE](./LICENSE)). Libre para uso personal, académico, institucional y comercial.
