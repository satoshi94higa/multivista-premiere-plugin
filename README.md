# Multivista - Guía de Instalación en Otra PC

Extensión CEP de pantalla dividida (*split-screen*) instantánea para **Adobe Premiere Pro 2021–2027** (Windows y macOS), en Español e Inglés.

---

## Método 1: Instalación Automática en Windows (1 Clic — Recomendado)

1. Descomprime el archivo **`SplitzPro_Instalador.zip`** en cualquier carpeta de la otra PC.
2. Entra a la carpeta descomprimida y haz **doble clic en `instalar_en_otra_pc.bat`**.
3. El instalador habilitará automáticamente `PlayerDebugMode = 1` en el Registro de Windows (`CSXS.9` a `CSXS.22`) y copiará los archivos a:
   `%APPDATA%\Adobe\CEP\extensions\SplitzPro`
4. Abre (o reinicia) **Adobe Premiere Pro** y ve a:
   **`Ventana` > `Extensiones` > `Multivista`** *(en inglés: `Window` > `Extensions` > `Multivista`)*.

---

## Funcionalidades Incluidas

* **2 a 8 clips sin secuencias anidadas:** Apila tus clips en pistas (`V1`..`V8`), selecciónalos (o deja el cabezal encima) y pulsa **⚡ SPLIT**.
* **Soporte nativo 4K en secuencias 1080p y Premiere Pro 2027:** Detecta automáticamente resoluciones 4K (`3840×2160`), usa recorte intrínseco en `Movimiento` en Premiere 2025–2027 (con respaldo `Recorte (heredado)` / `Crop (Legacy)`), calcula la escala de `Reset` proporcional a la secuencia e incluye opción `📐 Pre-escalado` si usas *Escalar a tamaño de fotograma*.
* **32 Layouts integrados + Editor de Divisiones:** Catálogo completo de grillas de 2 a 8 cuadros, modo **📐 Divisiones** para arrastrar bordes internos y guardado/exportación JSON de presets personalizados.
* **Preview Interactivo, Reencuadre y Swap:** Mueve `X / Y`, haz zoom con la rueda del mouse, rota y ajusta opacidad por celda, intercambia clips con **⇄ Swap** y captura fotogramas reales con **📷**.
* **Estilo & Bordes + Rebuild:** Control de *Gap*, *Margin/Padding*, *Corner Radius*, forma `Rect / Redondeado / Círculo`, borde con color/sombra, fondo transparente/sólido/degradado y botones **Rebuild** (`9:16`, `16:9`, `1:1`, `4:5`).

---

## Método 2: Instalación Manual en Windows

1. Abre **CMD** o **PowerShell** y ejecuta:
   ```cmd
   reg add "HKCU\Software\Adobe\CSXS.11" /v PlayerDebugMode /t REG_SZ /d 1 /f
   reg add "HKCU\Software\Adobe\CSXS.12" /v PlayerDebugMode /t REG_SZ /d 1 /f
   ```
   *(Puedes repetirlo hasta `CSXS.22` si usas versiones recientes de Creative Cloud).*
2. Presiona `Win + R`, escribe `%APPDATA%\Adobe\CEP\extensions` y presiona Enter (crea las carpetas si no existen).
3. Crea la carpeta `SplitzPro` y copia dentro `index.html`, `index.js`, `style.css`, `host.jsx`, `CSInterface.js` y la carpeta `CSXS`.
4. Reinicia Premiere Pro y abre **Ventana > Extensiones > Multivista**.

---

## Método 3: Instalación en macOS

1. Abre **Terminal** y ejecuta:
   ```bash
   defaults write com.adobe.CSXS.11 PlayerDebugMode 1
   defaults write com.adobe.CSXS.12 PlayerDebugMode 1
   defaults write com.adobe.CSXS.13 PlayerDebugMode 1
   ```
2. En Finder presiona `Cmd + Shift + G` y ve a:
   `~/Library/Application Support/Adobe/CEP/extensions/`
3. Crea la carpeta `SplitzPro` y pega dentro `index.html`, `index.js`, `style.css`, `host.jsx`, `CSInterface.js` y la carpeta `CSXS`.
4. Reinicia Premiere Pro y abre **Window > Extensions > Multivista**.
