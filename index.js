(function () {
  "use strict";

  const csInterface = typeof CSInterface !== "undefined" ? new CSInterface() : null;
  const hasNode = typeof window.require === "function";
  const fs = hasNode ? window.require("fs") : null;
  const path = hasNode ? window.require("path") : null;
  const os = hasNode ? window.require("os") : null;

  const STORAGE_PRESETS_KEY = "splitzPro_customPresets_v1";

  // =========================================================================
  // 1. CATÁLOGO COMPLETO DE 32 LAYOUTS INTEGRADOS (2 A 8 FRAMES)
  // =========================================================================
  const BUILTIN_LAYOUTS = [
    // --- 2 FRAMES (5) ---
    {
      id: "2-vert-50",
      name: "Top / Bottom",
      count: 2,
      boxes: [
        { left: 0, top: 0, right: 1, bottom: 0.5 },
        { left: 0, top: 0.5, right: 1, bottom: 1 }
      ]
    },
    {
      id: "2-horiz-50",
      name: "Left / Right",
      count: 2,
      boxes: [
        { left: 0, top: 0, right: 0.5, bottom: 1 },
        { left: 0.5, top: 0, right: 1, bottom: 1 }
      ]
    },
    {
      id: "2-hero-top",
      name: "Hero 68/32 V",
      count: 2,
      boxes: [
        { left: 0, top: 0, right: 1, bottom: 0.68 },
        { left: 0, top: 0.68, right: 1, bottom: 1 }
      ]
    },
    {
      id: "2-hero-left",
      name: "Hero 65/35 H",
      count: 2,
      boxes: [
        { left: 0, top: 0, right: 0.65, bottom: 1 },
        { left: 0.65, top: 0, right: 1, bottom: 1 }
      ]
    },
    {
      id: "2-pip-corner",
      name: "Full + PiP",
      count: 2,
      boxes: [
        { left: 0, top: 0, right: 1, bottom: 1, isFullBg: true },
        { left: 0.60, top: 0.60, right: 0.95, bottom: 0.95, isFloating: true }
      ]
    },

    // --- 3 FRAMES (6) ---
    {
      id: "3-triptych-v",
      name: "3 Filas",
      count: 3,
      boxes: [
        { left: 0, top: 0, right: 1, bottom: 1 / 3 },
        { left: 0, top: 1 / 3, right: 1, bottom: 2 / 3 },
        { left: 0, top: 2 / 3, right: 1, bottom: 1 }
      ]
    },
    {
      id: "3-triptych-h",
      name: "3 Columnas",
      count: 3,
      boxes: [
        { left: 0, top: 0, right: 1 / 3, bottom: 1 },
        { left: 1 / 3, top: 0, right: 2 / 3, bottom: 1 },
        { left: 2 / 3, top: 0, right: 1, bottom: 1 }
      ]
    },
    {
      id: "3-top1-bot2",
      name: "1 Arriba + 2",
      count: 3,
      boxes: [
        { left: 0, top: 0, right: 1, bottom: 0.5 },
        { left: 0, top: 0.5, right: 0.5, bottom: 1 },
        { left: 0.5, top: 0.5, right: 1, bottom: 1 }
      ]
    },
    {
      id: "3-top2-bot1",
      name: "2 Arriba + 1",
      count: 3,
      boxes: [
        { left: 0, top: 0, right: 0.5, bottom: 0.5 },
        { left: 0.5, top: 0, right: 1, bottom: 0.5 },
        { left: 0, top: 0.5, right: 1, bottom: 1 }
      ]
    },
    {
      id: "3-left1-right2",
      name: "1 Izq + 2 Der",
      count: 3,
      boxes: [
        { left: 0, top: 0, right: 0.55, bottom: 1 },
        { left: 0.55, top: 0, right: 1, bottom: 0.5 },
        { left: 0.55, top: 0.5, right: 1, bottom: 1 }
      ]
    },
    {
      id: "3-strip-top",
      name: "Banner + 2",
      count: 3,
      boxes: [
        { left: 0, top: 0, right: 1, bottom: 0.28 },
        { left: 0, top: 0.28, right: 0.5, bottom: 1 },
        { left: 0.5, top: 0.28, right: 1, bottom: 1 }
      ]
    },

    // --- 4 FRAMES (6) ---
    {
      id: "4-grid-2x2",
      name: "Grid 2×2",
      count: 4,
      boxes: [
        { left: 0, top: 0, right: 0.5, bottom: 0.5 },
        { left: 0.5, top: 0, right: 1, bottom: 0.5 },
        { left: 0, top: 0.5, right: 0.5, bottom: 1 },
        { left: 0.5, top: 0.5, right: 1, bottom: 1 }
      ]
    },
    {
      id: "4-stack-v",
      name: "4 Filas",
      count: 4,
      boxes: [
        { left: 0, top: 0, right: 1, bottom: 0.25 },
        { left: 0, top: 0.25, right: 1, bottom: 0.5 },
        { left: 0, top: 0.5, right: 1, bottom: 0.75 },
        { left: 0, top: 0.75, right: 1, bottom: 1 }
      ]
    },
    {
      id: "4-strip-h",
      name: "4 Columnas",
      count: 4,
      boxes: [
        { left: 0, top: 0, right: 0.25, bottom: 1 },
        { left: 0.25, top: 0, right: 0.5, bottom: 1 },
        { left: 0.5, top: 0, right: 0.75, bottom: 1 },
        { left: 0.75, top: 0, right: 1, bottom: 1 }
      ]
    },
    {
      id: "4-hero1-bot3",
      name: "Hero + 3 Abajo",
      count: 4,
      boxes: [
        { left: 0, top: 0, right: 1, bottom: 0.62 },
        { left: 0, top: 0.62, right: 1 / 3, bottom: 1 },
        { left: 1 / 3, top: 0.62, right: 2 / 3, bottom: 1 },
        { left: 2 / 3, top: 0.62, right: 1, bottom: 1 }
      ]
    },
    {
      id: "4-hero1-right3",
      name: "Hero + 3 Der",
      count: 4,
      boxes: [
        { left: 0, top: 0, right: 0.62, bottom: 1 },
        { left: 0.62, top: 0, right: 1, bottom: 1 / 3 },
        { left: 0.62, top: 1 / 3, right: 1, bottom: 2 / 3 },
        { left: 0.62, top: 2 / 3, right: 1, bottom: 1 }
      ]
    },
    {
      id: "4-masonry",
      name: "Masonry 4",
      count: 4,
      boxes: [
        { left: 0, top: 0, right: 0.55, bottom: 0.62 },
        { left: 0.55, top: 0, right: 1, bottom: 0.38 },
        { left: 0, top: 0.62, right: 0.55, bottom: 1 },
        { left: 0.55, top: 0.38, right: 1, bottom: 1 }
      ]
    },

    // --- 5 FRAMES (4) ---
    {
      id: "5-top2-bot3",
      name: "2 + 3 Split",
      count: 5,
      boxes: [
        { left: 0, top: 0, right: 0.5, bottom: 0.5 },
        { left: 0.5, top: 0, right: 1, bottom: 0.5 },
        { left: 0, top: 0.5, right: 1 / 3, bottom: 1 },
        { left: 1 / 3, top: 0.5, right: 2 / 3, bottom: 1 },
        { left: 2 / 3, top: 0.5, right: 1, bottom: 1 }
      ]
    },
    {
      id: "5-top3-bot2",
      name: "3 + 2 Split",
      count: 5,
      boxes: [
        { left: 0, top: 0, right: 1 / 3, bottom: 0.5 },
        { left: 1 / 3, top: 0, right: 2 / 3, bottom: 0.5 },
        { left: 2 / 3, top: 0, right: 1, bottom: 0.5 },
        { left: 0, top: 0.5, right: 0.5, bottom: 1 },
        { left: 0.5, top: 0.5, right: 1, bottom: 1 }
      ]
    },
    {
      id: "5-hero1-grid4",
      name: "Hero + 2×2",
      count: 5,
      boxes: [
        { left: 0, top: 0, right: 0.5, bottom: 1 },
        { left: 0.5, top: 0, right: 0.75, bottom: 0.5 },
        { left: 0.75, top: 0, right: 1, bottom: 0.5 },
        { left: 0.5, top: 0.5, right: 0.75, bottom: 1 },
        { left: 0.75, top: 0.5, right: 1, bottom: 1 }
      ]
    },
    {
      id: "5-center-mosaic",
      name: "2 + Centro + 2",
      count: 5,
      boxes: [
        { left: 0, top: 0, right: 0.5, bottom: 0.31 },
        { left: 0.5, top: 0, right: 1, bottom: 0.31 },
        { left: 0, top: 0.31, right: 1, bottom: 0.69 },
        { left: 0, top: 0.69, right: 0.5, bottom: 1 },
        { left: 0.5, top: 0.69, right: 1, bottom: 1 }
      ]
    },

    // --- 6 FRAMES (4) ---
    {
      id: "6-grid-2x3",
      name: "Grid 2×3",
      count: 6,
      boxes: [
        { left: 0, top: 0, right: 0.5, bottom: 1 / 3 },
        { left: 0.5, top: 0, right: 1, bottom: 1 / 3 },
        { left: 0, top: 1 / 3, right: 0.5, bottom: 2 / 3 },
        { left: 0.5, top: 1 / 3, right: 1, bottom: 2 / 3 },
        { left: 0, top: 2 / 3, right: 0.5, bottom: 1 },
        { left: 0.5, top: 2 / 3, right: 1, bottom: 1 }
      ]
    },
    {
      id: "6-grid-3x2",
      name: "Grid 3×2",
      count: 6,
      boxes: [
        { left: 0, top: 0, right: 1 / 3, bottom: 0.5 },
        { left: 1 / 3, top: 0, right: 2 / 3, bottom: 0.5 },
        { left: 2 / 3, top: 0, right: 1, bottom: 0.5 },
        { left: 0, top: 0.5, right: 1 / 3, bottom: 1 },
        { left: 1 / 3, top: 0.5, right: 2 / 3, bottom: 1 },
        { left: 2 / 3, top: 0.5, right: 1, bottom: 1 }
      ]
    },
    {
      id: "6-hero1-5strip",
      name: "Hero + 5 Strip",
      count: 6,
      boxes: [
        { left: 0, top: 0, right: 1, bottom: 0.64 },
        { left: 0, top: 0.64, right: 0.2, bottom: 1 },
        { left: 0.2, top: 0.64, right: 0.4, bottom: 1 },
        { left: 0.4, top: 0.64, right: 0.6, bottom: 1 },
        { left: 0.6, top: 0.64, right: 0.8, bottom: 1 },
        { left: 0.8, top: 0.64, right: 1, bottom: 1 }
      ]
    },
    {
      id: "6-2large-4small",
      name: "2 + 4 Strip",
      count: 6,
      boxes: [
        { left: 0, top: 0, right: 0.5, bottom: 0.58 },
        { left: 0.5, top: 0, right: 1, bottom: 0.58 },
        { left: 0, top: 0.58, right: 0.25, bottom: 1 },
        { left: 0.25, top: 0.58, right: 0.5, bottom: 1 },
        { left: 0.5, top: 0.58, right: 0.75, bottom: 1 },
        { left: 0.75, top: 0.58, right: 1, bottom: 1 }
      ]
    },

    // --- 7 FRAMES (3) ---
    {
      id: "7-hero1-grid6",
      name: "Hero + 6 Grid",
      count: 7,
      boxes: [
        { left: 0, top: 0, right: 0.46, bottom: 1 },
        { left: 0.46, top: 0, right: 0.73, bottom: 1 / 3 },
        { left: 0.73, top: 0, right: 1, bottom: 1 / 3 },
        { left: 0.46, top: 1 / 3, right: 0.73, bottom: 2 / 3 },
        { left: 0.73, top: 1 / 3, right: 1, bottom: 2 / 3 },
        { left: 0.46, top: 2 / 3, right: 0.73, bottom: 1 },
        { left: 0.73, top: 2 / 3, right: 1, bottom: 1 }
      ]
    },
    {
      id: "7-mosaic-3-4",
      name: "3 + 4 Mosaic",
      count: 7,
      boxes: [
        { left: 0, top: 0, right: 1 / 3, bottom: 0.5 },
        { left: 1 / 3, top: 0, right: 2 / 3, bottom: 0.5 },
        { left: 2 / 3, top: 0, right: 1, bottom: 0.5 },
        { left: 0, top: 0.5, right: 0.25, bottom: 1 },
        { left: 0.25, top: 0.5, right: 0.5, bottom: 1 },
        { left: 0.5, top: 0.5, right: 0.75, bottom: 1 },
        { left: 0.75, top: 0.5, right: 1, bottom: 1 }
      ]
    },
    {
      id: "7-wall-2-3-2",
      name: "2 + 3 + 2 Wall",
      count: 7,
      boxes: [
        { left: 0, top: 0, right: 0.5, bottom: 1 / 3 },
        { left: 0.5, top: 0, right: 1, bottom: 1 / 3 },
        { left: 0, top: 1 / 3, right: 1 / 3, bottom: 2 / 3 },
        { left: 1 / 3, top: 1 / 3, right: 2 / 3, bottom: 2 / 3 },
        { left: 2 / 3, top: 1 / 3, right: 1, bottom: 2 / 3 },
        { left: 0, top: 2 / 3, right: 0.5, bottom: 1 },
        { left: 0.5, top: 2 / 3, right: 1, bottom: 1 }
      ]
    },

    // --- 8 FRAMES (4) ---
    {
      id: "8-grid-2x4",
      name: "Grid 2×4",
      count: 8,
      boxes: [
        { left: 0, top: 0, right: 0.5, bottom: 0.25 },
        { left: 0.5, top: 0, right: 1, bottom: 0.25 },
        { left: 0, top: 0.25, right: 0.5, bottom: 0.5 },
        { left: 0.5, top: 0.25, right: 1, bottom: 0.5 },
        { left: 0, top: 0.5, right: 0.5, bottom: 0.75 },
        { left: 0.5, top: 0.5, right: 1, bottom: 0.75 },
        { left: 0, top: 0.75, right: 0.5, bottom: 1 },
        { left: 0.5, top: 0.75, right: 1, bottom: 1 }
      ]
    },
    {
      id: "8-grid-4x2",
      name: "Grid 4×2",
      count: 8,
      boxes: [
        { left: 0, top: 0, right: 0.25, bottom: 0.5 },
        { left: 0.25, top: 0, right: 0.5, bottom: 0.5 },
        { left: 0.5, top: 0, right: 0.75, bottom: 0.5 },
        { left: 0.75, top: 0, right: 1, bottom: 0.5 },
        { left: 0, top: 0.5, right: 0.25, bottom: 1 },
        { left: 0.25, top: 0.5, right: 0.5, bottom: 1 },
        { left: 0.5, top: 0.5, right: 0.75, bottom: 1 },
        { left: 0.75, top: 0.5, right: 1, bottom: 1 }
      ]
    },
    {
      id: "8-2hero-6small",
      name: "2 Hero + 6",
      count: 8,
      boxes: [
        { left: 0, top: 0, right: 0.5, bottom: 0.5 },
        { left: 0.5, top: 0, right: 1, bottom: 0.5 },
        { left: 0, top: 0.5, right: 1 / 3, bottom: 0.75 },
        { left: 1 / 3, top: 0.5, right: 2 / 3, bottom: 0.75 },
        { left: 2 / 3, top: 0.5, right: 1, bottom: 0.75 },
        { left: 0, top: 0.75, right: 1 / 3, bottom: 1 },
        { left: 1 / 3, top: 0.75, right: 2 / 3, bottom: 1 },
        { left: 2 / 3, top: 0.75, right: 1, bottom: 1 }
      ]
    },
    {
      id: "8-collage",
      name: "Collage 8",
      count: 8,
      boxes: [
        { left: 0, top: 0, right: 0.62, bottom: 0.35 },
        { left: 0.62, top: 0, right: 1, bottom: 0.35 },
        { left: 0, top: 0.35, right: 1 / 3, bottom: 0.68 },
        { left: 1 / 3, top: 0.35, right: 2 / 3, bottom: 0.68 },
        { left: 2 / 3, top: 0.35, right: 1, bottom: 0.68 },
        { left: 0, top: 0.68, right: 1 / 3, bottom: 1 },
        { left: 1 / 3, top: 0.68, right: 2 / 3, bottom: 1 },
        { left: 2 / 3, top: 0.68, right: 1, bottom: 1 }
      ]
    }
  ];

  // =========================================================================
  // 2. ESTADO GLOBAL DE LA APLICACIÓN
  // =========================================================================
  function createDefaultFraming() {
    return {
      zoom: 1.0,
      offsetX: 0,
      offsetY: 0,
      rotation: 0,
      opacity: 100,
      shape: "inherit"
    };
  }

  const state = {
    sequence: {
      name: "Sin secuencia",
      width: 1920,
      height: 1080,
      isVertical: false,
      aspectLabel: "16:9"
    },
    sourceMode: "none",
    detectedClips: [],   // clips originales leídos de Premiere (0..8)
    assignedClips: [],   // clips ordenados asignados a los frames 0..N-1
    frameFilter: "auto", // "auto" o "2".."8"
    activeLayoutId: "2-horiz-50",
    customBoxes: null,   // si el usuario editó divisiones manualmente
    activeCellIndex: 0,
    canvasMode: "reframe", // "reframe" | "split"
    swapMode: false,
    swapSourceIndex: null,
    autoLive: false,
    scaleToFrameSize: false,
    cellFramings: Array.from({ length: 8 }, createDefaultFraming),
    style: {
      gap: 12,
      padding: 0,
      cornerRadius: 0,
      shape: "rect", // "rect" | "rounded" | "circle"
      borderWidth: 0,
      borderColor: "#ffffff",
      shadowBlur: 0,
      bgMode: "transparent", // "transparent" | "solid" | "gradient"
      bgColor1: "#09090b",
      bgColor2: "#1e1b4b"
    },
    customPresets: [],
    frameCache: {} // key: `${nodeId}_${trackIndex}` -> { canvas, w, h }
  };

  let liveDebounceTimer = null;
  let dragSession = null;
  let lastSyncSignature = "";
  let isSyncingFromPremiere = false;
  let autoSyncTimer = null;

  // =========================================================================
  // 3. REFERENCIAS AL DOM
  // =========================================================================
  const dom = {
    seqInfoPill: document.getElementById("seqInfoPill"),
    modeBadge: document.getElementById("modeBadge"),
    seqNameText: document.getElementById("seqNameText"),
    btnPrevCut: document.getElementById("btnPrevCut"),
    btnNextCut: document.getElementById("btnNextCut"),
    btnCaptureFrames: document.getElementById("btnCaptureFrames"),
    btnRefreshState: document.getElementById("btnRefreshState"),
    aspectBtns: document.querySelectorAll(".aspect-btn"),

    btnModeReframe: document.getElementById("btnModeReframe"),
    btnModeSplitEdit: document.getElementById("btnModeSplitEdit"),
    btnToggleSwap: document.getElementById("btnToggleSwap"),
    btnRotateOrder: document.getElementById("btnRotateOrder"),
    btnInvertOrder: document.getElementById("btnInvertOrder"),

    previewFrameBox: document.getElementById("previewFrameBox"),
    previewCanvas: document.getElementById("previewCanvas"),
    canvasHintText: document.getElementById("canvasHintText"),
    clipCountVal: document.getElementById("clipCountVal"),
    frameAssignmentList: document.getElementById("frameAssignmentList"),

    wsTabs: document.querySelectorAll(".ws-tab"),
    tabPanes: document.querySelectorAll(".tab-pane"),

    frameCountFilter: document.getElementById("frameCountFilter"),
    layoutGrid: document.getElementById("layoutGrid"),

    btnOpenSavePreset: document.getElementById("btnOpenSavePreset"),
    savePresetForm: document.getElementById("savePresetForm"),
    customPresetNameInput: document.getElementById("customPresetNameInput"),
    btnConfirmSavePreset: document.getElementById("btnConfirmSavePreset"),
    customPresetsList: document.getElementById("customPresetsList"),
    btnExportPresets: document.getElementById("btnExportPresets"),
    btnImportPresets: document.getElementById("btnImportPresets"),
    fileImportPresets: document.getElementById("fileImportPresets"),

    renderEngineModeBadge: document.getElementById("renderEngineModeBadge"),
    btnResetStyle: document.getElementById("btnResetStyle"),
    globalShapeGroup: document.getElementById("globalShapeGroup"),
    rangeGap: document.getElementById("rangeGap"),
    valGap: document.getElementById("valGap"),
    rangePadding: document.getElementById("rangePadding"),
    valPadding: document.getElementById("valPadding"),
    rangeRadius: document.getElementById("rangeRadius"),
    valRadius: document.getElementById("valRadius"),
    rangeBorder: document.getElementById("rangeBorder"),
    valBorder: document.getElementById("valBorder"),
    rangeShadow: document.getElementById("rangeShadow"),
    valShadow: document.getElementById("valShadow"),
    inputBorderColor: document.getElementById("inputBorderColor"),
    valBorderHex: document.getElementById("valBorderHex"),
    bgModeGroup: document.getElementById("bgModeGroup"),
    bgColorsRow: document.getElementById("bgColorsRow"),
    inputBgColor1: document.getElementById("inputBgColor1"),
    bgColor2Wrap: document.getElementById("bgColor2Wrap"),
    inputBgColor2: document.getElementById("inputBgColor2"),

    cellTabs: document.getElementById("cellTabs"),
    btnResetActiveCell: document.getElementById("btnResetActiveCell"),
    activeCellClipLabel: document.getElementById("activeCellClipLabel"),
    selectCellShape: document.getElementById("selectCellShape"),
    rangePosX: document.getElementById("rangePosX"),
    valPosX: document.getElementById("valPosX"),
    rangePosY: document.getElementById("rangePosY"),
    valPosY: document.getElementById("valPosY"),
    rangeZoom: document.getElementById("rangeZoom"),
    valZoom: document.getElementById("valZoom"),
    rangeRotation: document.getElementById("rangeRotation"),
    valRotation: document.getElementById("valRotation"),
    rangeOpacity: document.getElementById("rangeOpacity"),
    valOpacity: document.getElementById("valOpacity"),

    chkAutoLive: document.getElementById("chkAutoLive"),
    chkScaleToFrameSize: document.getElementById("chkScaleToFrameSize"),
    btnResetCustomSplits: document.getElementById("btnResetCustomSplits"),
    btnSplitApply: document.getElementById("btnSplitApply"),
    btnRebuild: document.getElementById("btnRebuild"),
    btnResetAll: document.getElementById("btnResetAll"),
    statusBar: document.getElementById("statusBar"),
    statusText: document.getElementById("statusText")
  };

  // =========================================================================
  // 4. UTILIDADES Y COMUNICACIÓN CON PREMIERE
  // =========================================================================
  function setStatus(msg, type) {
    dom.statusText.textContent = msg;
    dom.statusBar.className = "status-bar" + (type ? " " + type : "");
  }

  function evalExtendScript(script) {
    return new Promise((resolve) => {
      if (!csInterface) {
        resolve({ ok: false, error: "CEP CSInterface no disponible." });
        return;
      }
      csInterface.evalScript(script, (res) => {
        if (!res || res === "EvalScript error.") {
          resolve({ ok: false, error: "Error ejecutando ExtendScript en Premiere." });
          return;
        }
        try {
          resolve(JSON.parse(res));
        } catch (err) {
          resolve({ ok: false, error: "Respuesta inválida de ExtendScript: " + res });
        }
      });
    });
  }

  function cloneBoxes(boxes) {
    return boxes.map((b) => ({
      left: Number(b.left),
      top: Number(b.top),
      right: Number(b.right),
      bottom: Number(b.bottom),
      isFloating: Boolean(b.isFloating),
      isFullBg: Boolean(b.isFullBg)
    }));
  }

  function getActiveLayout() {
    return (
      BUILTIN_LAYOUTS.find((l) => l.id === state.activeLayoutId) ||
      BUILTIN_LAYOUTS[0]
    );
  }

  function getActiveBoxes() {
    if (state.customBoxes && state.customBoxes.length > 0) {
      return state.customBoxes;
    }
    return getActiveLayout().boxes;
  }

  function getEffectiveCellShape(idx) {
    const f = state.cellFramings[idx];
    if (f && f.shape && f.shape !== "inherit") {
      return f.shape;
    }
    return state.style.shape;
  }

  function needsOverlayRender() {
    const st = state.style;
    if (st.shape !== "rect") return true;
    if (st.cornerRadius > 0) return true;
    if (st.borderWidth > 0) return true;
    if (st.shadowBlur > 0) return true;
    if (st.bgMode !== "transparent") return true;
    const boxes = getActiveBoxes();
    for (let i = 0; i < boxes.length; i++) {
      const sh = getEffectiveCellShape(i);
      if (sh !== "rect") return true;
    }
    return false;
  }

  function computeInsetBoxes(rawBoxes, seqW, seqH) {
    const padX = state.style.padding / seqW;
    const padY = state.style.padding / seqH;
    const halfGapX = (state.style.gap * 0.5) / seqW;
    const halfGapY = (state.style.gap * 0.5) / seqH;

    return rawBoxes.map((b) => {
      if (b.isFloating) {
        return {
          left: b.left,
          top: b.top,
          right: b.right,
          bottom: b.bottom,
          isFloating: true,
          isFullBg: false
        };
      }
      if (b.isFullBg) {
        return {
          left: Math.min(0.45, padX),
          top: Math.min(0.45, padY),
          right: Math.max(0.55, 1 - padX),
          bottom: Math.max(0.55, 1 - padY),
          isFloating: false,
          isFullBg: true
        };
      }

      const l = b.left <= 0.002 ? b.left + padX : b.left + halfGapX;
      const r = b.right >= 0.998 ? b.right - padX : b.right - halfGapX;
      const t = b.top <= 0.002 ? b.top + padY : b.top + halfGapY;
      const bot = b.bottom >= 0.998 ? b.bottom - padY : b.bottom - halfGapY;

      return {
        left: Math.min(l, r - 0.02),
        top: Math.min(t, bot - 0.02),
        right: Math.max(r, l + 0.02),
        bottom: Math.max(bot, t + 0.02),
        isFloating: false,
        isFullBg: false
      };
    });
  }

  function updateEngineBadge() {
    const ov = needsOverlayRender();
    if (ov) {
      dom.renderEngineModeBadge.textContent = "🎨 Modo Estilo + Overlay PNG (Bordes/Redondeo)";
      dom.renderEngineModeBadge.className = "engine-badge overlay";
    } else {
      dom.renderEngineModeBadge.textContent = "⚡ Modo Recorte Puro (Sin clips extra)";
      dom.renderEngineModeBadge.className = "engine-badge pure";
    }
    dom.btnResetCustomSplits.style.display = state.customBoxes ? "inline-block" : "none";
  }

  // =========================================================================
  // 5. SINCRONIZACIÓN AUTOMÁTICA DE SELECCIÓN, CABEZAL Y SECUENCIA
  // =========================================================================
  function isUserEditingControl() {
    const active = document.activeElement;
    if (!active) return false;
    const tag = active.tagName;
    return tag === "SELECT" || tag === "INPUT" || tag === "TEXTAREA";
  }

  async function refreshFromPremiere(allowPlayhead = true, opts = {}) {
    if (opts.silent) {
      if (isSyncingFromPremiere || dragSession !== null || document.hidden || isUserEditingControl()) {
        return false;
      }
    }
    if (isSyncingFromPremiere) return false;
    isSyncingFromPremiere = true;

    try {
      const res = await evalExtendScript(`$.global.SplitzPro.getSelectionState(${allowPlayhead ? "true" : "false"})`);
      if (!res || !res.ok) {
        if (!opts.silent) {
          setStatus(res && res.error ? res.error : "Abre una secuencia en Premiere Pro.", "err");
        }
        return false;
      }

      const clips = res.clips || [];
      const sig = [
        res.sequence.name,
        res.sequence.width,
        res.sequence.height,
        res.sourceMode,
        clips.map((c) => `${c.nodeId}@${c.trackIndex}`).join(",")
      ].join("|");

      if (opts.silent && sig === lastSyncSignature) {
        return true;
      }

      lastSyncSignature = sig;
      state.sequence = res.sequence;
      state.sourceMode = res.sourceMode;
      state.detectedClips = clips;

      // Conservar reasignación si los mismos clips siguen presentes, sino reconstruir
      const prevIds = state.assignedClips.map((c) => c.nodeId).join("|");
      const newIds = state.detectedClips.map((c) => c.nodeId).join("|");
      if (prevIds !== newIds) {
        state.assignedClips = state.detectedClips.slice();
      }

      // En modo Auto, elegir automáticamente un layout acorde a la cantidad de clips detectados
      if (state.frameFilter === "auto" && state.detectedClips.length >= 2 && state.detectedClips.length <= 8) {
        const currentLayout = getActiveLayout();
        if (currentLayout.count !== state.detectedClips.length) {
          const match = BUILTIN_LAYOUTS.find((l) => l.count === state.detectedClips.length);
          if (match) {
            state.activeLayoutId = match.id;
            state.customBoxes = null;
          }
        }
      }

      updateHeaderUI();
      renderLayoutGrid();
      renderAssignmentList();
      renderTransformPanel();
      renderPreviewCanvas();
      updateEngineBadge();

      if (state.detectedClips.length === 0) {
        setStatus("Secuencia lista (" + state.sequence.width + "x" + state.sequence.height + "). Selecciona 2–8 clips o pon el cabezal encima.", "");
      } else {
        setStatus(
          `Detectados ${state.detectedClips.length} clip(s) (${state.sourceMode === "selection" ? "Selección" : "Bajo cabezal"}).`,
          "ok"
        );
      }
      return true;
    } finally {
      isSyncingFromPremiere = false;
    }
  }

  function startAutoSync() {
    if (autoSyncTimer) clearInterval(autoSyncTimer);
    autoSyncTimer = setInterval(() => {
      refreshFromPremiere(true, { silent: true });
    }, 550);

    window.addEventListener("focus", () => refreshFromPremiere(true, { silent: true }));
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        refreshFromPremiere(true, { silent: true });
      }
    });
  }

  function updateHeaderUI() {
    const s = state.sequence;
    dom.seqInfoPill.textContent = `${s.width}×${s.height} • ${s.aspectLabel}`;
    dom.seqNameText.textContent = s.name;
    dom.clipCountVal.textContent = String(state.assignedClips.length);

    if (state.sourceMode === "selection") {
      dom.modeBadge.textContent = "🖱️ Selección";
    } else if (state.sourceMode === "playhead") {
      dom.modeBadge.textContent = "📍 Cabezal";
    } else {
      dom.modeBadge.textContent = "⏸ Vacío";
    }

    dom.aspectBtns.forEach((btn) => {
      const w = Number(btn.dataset.w);
      const h = Number(btn.dataset.h);
      btn.classList.toggle("active", Math.abs(s.width - w) < 10 && Math.abs(s.height - h) < 10);
    });
  }

  // =========================================================================
  // 6. GENERACIÓN DE PNG OVERLAY DE ALTA RESOLUCIÓN
  // =========================================================================
  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    const rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawCellMaskPath(ctx, x, y, w, h, shape, radiusPx) {
    if (shape === "circle") {
      const cx = x + w * 0.5;
      const cy = y + h * 0.5;
      const r = Math.max(2, Math.min(w, h) * 0.5);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.closePath();
    } else if (shape === "rounded" || radiusPx > 0) {
      const r = shape === "rounded" && radiusPx <= 0 ? 24 : radiusPx;
      drawRoundedRectPath(ctx, x, y, w, h, r);
    } else {
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.closePath();
    }
  }

  function generateStyleOverlayPng(seqW, seqH, insetBoxes) {
    if (!hasNode || !fs || !path || !os) {
      return { ok: false, error: "Node.js FS no habilitado en CEP para generar overlay PNG." };
    }
    try {
      const canvas = document.createElement("canvas");
      canvas.width = seqW;
      canvas.height = seqH;
      const ctx = canvas.getContext("2d");

      const st = state.style;

      // 1. Fondo general
      if (st.bgMode === "solid") {
        ctx.fillStyle = st.bgColor1;
        ctx.fillRect(0, 0, seqW, seqH);
      } else if (st.bgMode === "gradient") {
        const grad = ctx.createLinearGradient(0, 0, seqW, seqH);
        grad.addColorStop(0, st.bgColor1);
        grad.addColorStop(1, st.bgColor2);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, seqW, seqH);
      } else {
        // Fondo transparente: si alguna celda tiene esquinas redondeadas o círculo,
        // pintamos mate oscuro SOLO dentro de su bounding rect para ocultar las 4 puntas del crop rectangular
        for (let i = 0; i < insetBoxes.length; i++) {
          const sh = getEffectiveCellShape(i);
          if (sh === "circle" || sh === "rounded" || st.cornerRadius > 0) {
            const b = insetBoxes[i];
            const bx = b.left * seqW;
            const by = b.top * seqH;
            const bw = (b.right - b.left) * seqW;
            const bh = (b.bottom - b.top) * seqH;
            ctx.fillStyle = "#000000";
            ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
          }
        }
      }

      // 2. Recortar ventanas transparentes (destination-out) para que los clips se vean por debajo
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      for (let i = 0; i < insetBoxes.length; i++) {
        const b = insetBoxes[i];
        const bx = b.left * seqW;
        const by = b.top * seqH;
        const bw = (b.right - b.left) * seqW;
        const bh = (b.bottom - b.top) * seqH;
        const sh = getEffectiveCellShape(i);
        drawCellMaskPath(ctx, bx, by, bw, bh, sh, st.cornerRadius);
        ctx.fillStyle = "#000000";
        ctx.fill();
      }
      ctx.restore();

      // 3. Sombras / Glow y Bordes alrededor de cada ventana
      if (st.borderWidth > 0 || st.shadowBlur > 0) {
        for (let i = 0; i < insetBoxes.length; i++) {
          const b = insetBoxes[i];
          const bx = b.left * seqW;
          const by = b.top * seqH;
          const bw = (b.right - b.left) * seqW;
          const bh = (b.bottom - b.top) * seqH;
          const sh = getEffectiveCellShape(i);

          ctx.save();
          if (st.shadowBlur > 0) {
            ctx.shadowColor = st.borderColor;
            ctx.shadowBlur = st.shadowBlur * 1.5;
          }
          if (st.borderWidth > 0) {
            drawCellMaskPath(ctx, bx, by, bw, bh, sh, st.cornerRadius);
            ctx.lineWidth = st.borderWidth;
            ctx.strokeStyle = st.borderColor;
            ctx.stroke();
          } else if (st.shadowBlur > 0) {
            drawCellMaskPath(ctx, bx, by, bw, bh, sh, st.cornerRadius);
            ctx.lineWidth = 2;
            ctx.strokeStyle = st.borderColor;
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      const dataUrl = canvas.toDataURL("image/png");
      const base64 = dataUrl.replace(/^data:image\/png;base64,/, "");
      const buffer = Buffer.from(base64, "base64");

      let overlaysDir = "";
      try {
        const extPath = csInterface ? csInterface.getSystemPath("extension") : __dirname;
        overlaysDir = path.join(extPath, "overlays");
        if (!fs.existsSync(overlaysDir)) {
          fs.mkdirSync(overlaysDir, { recursive: true });
        }
      } catch (eDir) {
        overlaysDir = path.join(os.tmpdir(), "SplitzPro_Overlays");
        if (!fs.existsSync(overlaysDir)) {
          fs.mkdirSync(overlaysDir, { recursive: true });
        }
      }

      // Limpiar overlays antiguos (conservar últimos 20)
      try {
        const oldFiles = fs
          .readdirSync(overlaysDir)
          .filter((f) => f.startsWith("SPLITZ_Overlay_") && f.endsWith(".png"))
          .map((f) => ({
            name: f,
            fullPath: path.join(overlaysDir, f),
            mtime: fs.statSync(path.join(overlaysDir, f)).mtimeMs
          }))
          .sort((a, b) => b.mtime - a.mtime);

        for (let k = 20; k < oldFiles.length; k++) {
          try { fs.unlinkSync(oldFiles[k].fullPath); } catch (eU) {}
        }
      } catch (eCln) {}

      const fileName = `SPLITZ_Overlay_${seqW}x${seqH}_${Date.now()}.png`;
      const fullPath = path.join(overlaysDir, fileName);
      fs.writeFileSync(fullPath, buffer);

      return {
        ok: true,
        pngPath: fullPath.replace(/\\/g, "/"),
        fileName: fileName
      };
    } catch (err) {
      return { ok: false, error: "Error generando overlay PNG: " + String(err) };
    }
  }

  // =========================================================================
  // 7. APLICAR SPLIT, REBUILD Y RESET EN PREMIERE
  // =========================================================================
  async function applySplitToPremiere(opts = {}) {
    if (state.assignedClips.length === 0) {
      if (!opts.silentStatus) {
        setStatus("Selecciona 2–8 clips o coloca el cabezal encima primero.", "err");
      }
      return { ok: false };
    }

    const seqW = state.sequence.width || 1920;
    const seqH = state.sequence.height || 1080;
    const rawBoxes = getActiveBoxes();
    const insetBoxes = computeInsetBoxes(rawBoxes, seqW, seqH);

    // Asociar cada celda disponible con su clip asignado (en orden)
    const countToApply = Math.min(state.assignedClips.length, insetBoxes.length);
    const targets = [];

    for (let i = 0; i < countToApply; i++) {
      const clip = state.assignedClips[i];
      const box = insetBoxes[i];
      const fr = state.cellFramings[i] || createDefaultFraming();
      targets.push({
        trackIndex: clip.trackIndex,
        nodeId: clip.nodeId,
        startTicks: clip.startTicks,
        box: {
          left: box.left,
          top: box.top,
          right: box.right,
          bottom: box.bottom
        },
        framing: {
          zoom: fr.zoom,
          offsetX: fr.offsetX,
          offsetY: fr.offsetY,
          rotation: fr.rotation,
          opacity: fr.opacity,
          useSequencePrescale: state.scaleToFrameSize
        }
      });
    }

    let overlayPngPath = "";
    let overlayFileName = "";
    if (needsOverlayRender()) {
      if (!opts.silentStatus) setStatus("Generando estilo PNG y aplicando Split...", "busy");
      const ov = generateStyleOverlayPng(seqW, seqH, insetBoxes.slice(0, countToApply));
      if (!ov.ok) {
        setStatus(ov.error, "err");
        return { ok: false };
      }
      overlayPngPath = ov.pngPath;
      overlayFileName = ov.fileName;
    } else if (!opts.silentStatus) {
      setStatus("Aplicando Split en modo Recorte Puro...", "busy");
    }

    const payload = {
      targets: targets,
      overlayPngPath: overlayPngPath,
      overlayFileName: overlayFileName
    };

    const res = await evalExtendScript(`$.global.SplitzPro.applySplit(${JSON.stringify(payload)})`);
    if (res && res.ok) {
      setStatus(res.message || "Split aplicado correctamente.", "ok");
    } else {
      setStatus(res && res.error ? res.error : "Error aplicando Split.", "err");
    }
    return res;
  }

  async function handleRebuildSequence(targetW = 0, targetH = 0) {
    setStatus("Ejecutando Rebuild de secuencia...", "busy");
    const resizePayload = {
      targetWidth: targetW,
      targetHeight: targetH,
      resizeOnly: true
    };
    const resizeRes = await evalExtendScript(
      `$.global.SplitzPro.rebuildForAspectRatio(${JSON.stringify(resizePayload)})`
    );

    if (!resizeRes || !resizeRes.ok) {
      setStatus(resizeRes && resizeRes.error ? resizeRes.error : "Error en Rebuild.", "err");
      return;
    }

    if (resizeRes.sequence) {
      state.sequence = resizeRes.sequence;
      updateHeaderUI();
      renderLayoutGrid();
      renderPreviewCanvas();
    }

    if (state.assignedClips.length > 0) {
      await applySplitToPremiere();
    } else {
      setStatus(resizeRes.message || "Secuencia reconstruida.", "ok");
    }
  }

  async function handleResetAll() {
    if (state.assignedClips.length === 0) {
      setStatus("No hay clips detectados para restablecer.", "err");
      return;
    }

    setStatus("Restableciendo clips a 100% sin recorte...", "busy");
    const targets = state.assignedClips.map((c) => ({
      trackIndex: c.trackIndex,
      nodeId: c.nodeId,
      startTicks: c.startTicks
    }));

    const res = await evalExtendScript(`$.global.SplitzPro.resetClips(${JSON.stringify(targets)})`);
    if (res && res.ok) {
      state.cellFramings = Array.from({ length: 8 }, createDefaultFraming);
      renderTransformPanel();
      renderPreviewCanvas();
      setStatus(res.message || "Clips restablecidos.", "ok");
    } else {
      setStatus(res && res.error ? res.error : "Error al restablecer.", "err");
    }
  }

  function scheduleLiveApply() {
    if (!state.autoLive || state.assignedClips.length === 0) return;
    clearTimeout(liveDebounceTimer);
    liveDebounceTimer = setTimeout(() => {
      applySplitToPremiere({ silentStatus: true });
    }, 130);
  }

  // =========================================================================
  // 8. CAPTURA DE FOTOGRAMAS REALES (HTML5 <video> + FALLBACK QE PNG)
  // =========================================================================
  function loadMediaFrameHtml5(clip) {
    return new Promise((resolve) => {
      if (!clip.mediaPath) {
        resolve(null);
        return;
      }
      const ext = clip.mediaPath.split(".").pop().toLowerCase();
      const fileUrl = "file:///" + clip.mediaPath.replace(/\\/g, "/").replace(/^\/+/, "");

      if (["png", "jpg", "jpeg", "webp", "bmp"].includes(ext)) {
        const img = new Image();
        img.onload = () => {
          const c = document.createElement("canvas");
          c.width = img.naturalWidth || 640;
          c.height = img.naturalHeight || 360;
          c.getContext("2d").drawImage(img, 0, 0);
          resolve({ canvas: c, w: c.width, h: c.height });
        };
        img.onerror = () => resolve(null);
        img.src = fileUrl;
        return;
      }

      if (!["mp4", "mov", "webm", "m4v"].includes(ext)) {
        resolve(null);
        return;
      }

      const video = document.createElement("video");
      video.muted = true;
      video.preload = "auto";
      video.crossOrigin = "anonymous";

      let settled = false;
      const done = (val) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        video.src = "";
        resolve(val);
      };

      const timer = setTimeout(() => done(null), 3000);

      video.onloadeddata = () => {
        try {
          video.currentTime = Math.min(Math.max(0, clip.sourceTimeSec || 0.2), Math.max(0.1, (video.duration || 1) - 0.05));
        } catch (e) {
          done(null);
        }
      };

      video.onseeked = () => {
        try {
          const vw = video.videoWidth || clip.sourceWidth || 640;
          const vh = video.videoHeight || clip.sourceHeight || 360;
          const scale = Math.min(1, 480 / Math.max(vw, vh));
          const c = document.createElement("canvas");
          c.width = Math.max(64, Math.round(vw * scale));
          c.height = Math.max(64, Math.round(vh * scale));
          c.getContext("2d").drawImage(video, 0, 0, c.width, c.height);
          done({ canvas: c, w: c.width, h: c.height });
        } catch (e) {
          done(null);
        }
      };

      video.onerror = () => done(null);
      video.src = fileUrl;
    });
  }

  function loadPngToCanvas(pngPath) {
    return new Promise((resolve) => {
      if (!fs || !fs.existsSync(pngPath)) {
        resolve(null);
        return;
      }
      try {
        const b64 = fs.readFileSync(pngPath).toString("base64");
        const img = new Image();
        img.onload = () => {
          const c = document.createElement("canvas");
          c.width = img.naturalWidth || 480;
          c.height = img.naturalHeight || 270;
          c.getContext("2d").drawImage(img, 0, 0);
          try { fs.unlinkSync(pngPath); } catch (eU) {}
          resolve({ canvas: c, w: c.width, h: c.height });
        };
        img.onerror = () => resolve(null);
        img.src = "data:image/png;base64," + b64;
      } catch (err) {
        resolve(null);
      }
    });
  }

  async function capturePreviewFrames() {
    if (state.assignedClips.length === 0) {
      setStatus("No hay clips detectados para capturar fotogramas.", "err");
      return;
    }

    setStatus("Capturando vista previa real de los clips...", "busy");
    const missingForQe = [];

    for (let i = 0; i < state.assignedClips.length; i++) {
      const clip = state.assignedClips[i];
      const key = `${clip.nodeId}_${clip.trackIndex}`;
      const grabbed = await loadMediaFrameHtml5(clip);
      if (grabbed) {
        state.frameCache[key] = grabbed;
      } else {
        missingForQe.push({ slot: i, clip: clip });
      }
    }

    if (missingForQe.length > 0 && hasNode && fs && path && os) {
      const tmpDir = os.tmpdir();
      const qeTargets = missingForQe.map((m) => ({
        slot: m.slot,
        trackIndex: m.clip.trackIndex,
        nodeId: m.clip.nodeId,
        startTicks: m.clip.startTicks,
        outPath: path.join(tmpDir, `SplitzThumb_${m.slot}_${Date.now()}.png`).replace(/\\/g, "/")
      }));

      const qeRes = await evalExtendScript(
        `$.global.SplitzPro.exportThumbnails(${JSON.stringify({ targets: qeTargets })})`
      );

      if (qeRes && qeRes.ok && Array.isArray(qeRes.exported)) {
        for (let k = 0; k < qeRes.exported.length; k++) {
          const exp = qeRes.exported[k];
          const clip = state.assignedClips[exp.slot];
          if (!clip) continue;
          const loaded = await loadPngToCanvas(exp.outPath);
          if (loaded) {
            state.frameCache[`${clip.nodeId}_${clip.trackIndex}`] = loaded;
          }
        }
      }
    }

    renderPreviewCanvas();
    setStatus("Fotogramas capturados para vista previa interactiva.", "ok");
  }

  // =========================================================================
  // 9. RENDERIZADO DEL CANVAS INTERACTIVO Y CUSTOM SPLIT BUILDER
  // =========================================================================
  function getPreviewGeometry() {
    const seqW = state.sequence.width || 1920;
    const seqH = state.sequence.height || 1080;
    const boxRect = dom.previewFrameBox.getBoundingClientRect();
    const maxW = Math.max(120, (boxRect.width || 220) - 10);
    const maxH = Math.max(100, (boxRect.height || 140) - 10);

    const scale = Math.min(maxW / seqW, maxH / seqH);
    const canvasW = Math.max(60, Math.round(seqW * scale));
    const canvasH = Math.max(60, Math.round(seqH * scale));
    return { seqW, seqH, scale, canvasW, canvasH };
  }

  /**
   * Detecta líneas divisoras internas arrastrables en modo "split"
   * Agrupando bordes compartidos contiguos para soportar T-junctions y grillas completas
   */
  function findEditableDividers(boxes) {
    const dividers = [];
    const eps = 0.006;

    // Coordenadas X internas únicas
    const xCoords = [];
    const yCoords = [];
    boxes.forEach((b) => {
      if (b.isFloating || b.isFullBg) return;
      if (b.left > 0.02 && b.left < 0.98) xCoords.push(b.left);
      if (b.right > 0.02 && b.right < 0.98) xCoords.push(b.right);
      if (b.top > 0.02 && b.top < 0.98) yCoords.push(b.top);
      if (b.bottom > 0.02 && b.bottom < 0.98) yCoords.push(b.bottom);
    });

    const unique = (arr) => {
      const sorted = arr.slice().sort((a, b) => a - b);
      const out = [];
      for (const v of sorted) {
        if (out.length === 0 || Math.abs(v - out[out.length - 1]) > eps) {
          out.push(v);
        }
      }
      return out;
    };

    for (const xv of unique(xCoords)) {
      const leftCells = [];
      const rightCells = [];
      let minY = 1;
      let maxY = 0;

      boxes.forEach((b, idx) => {
        if (b.isFloating || b.isFullBg) return;
        if (Math.abs(b.right - xv) <= eps) {
          leftCells.push(idx);
          minY = Math.min(minY, b.top);
          maxY = Math.max(maxY, b.bottom);
        } else if (Math.abs(b.left - xv) <= eps) {
          rightCells.push(idx);
          minY = Math.min(minY, b.top);
          maxY = Math.max(maxY, b.bottom);
        }
      });

      if (leftCells.length > 0 && rightCells.length > 0) {
        let minBound = 0.08;
        let maxBound = 0.92;
        leftCells.forEach((i) => { minBound = Math.max(minBound, boxes[i].left + 0.08); });
        rightCells.forEach((i) => { maxBound = Math.min(maxBound, boxes[i].right - 0.08); });

        dividers.push({
          orientation: "v",
          coord: xv,
          spanStart: minY,
          spanEnd: maxY,
          leftCells,
          rightCells,
          minBound,
          maxBound
        });
      }
    }

    for (const yv of unique(yCoords)) {
      const topCells = [];
      const bottomCells = [];
      let minX = 1;
      let maxX = 0;

      boxes.forEach((b, idx) => {
        if (b.isFloating || b.isFullBg) return;
        if (Math.abs(b.bottom - yv) <= eps) {
          topCells.push(idx);
          minX = Math.min(minX, b.left);
          maxX = Math.max(maxX, b.right);
        } else if (Math.abs(b.top - yv) <= eps) {
          bottomCells.push(idx);
          minX = Math.min(minX, b.left);
          maxX = Math.max(maxX, b.right);
        }
      });

      if (topCells.length > 0 && bottomCells.length > 0) {
        let minBound = 0.08;
        let maxBound = 0.92;
        topCells.forEach((i) => { minBound = Math.max(minBound, boxes[i].top + 0.08); });
        bottomCells.forEach((i) => { maxBound = Math.min(maxBound, boxes[i].bottom - 0.08); });

        dividers.push({
          orientation: "h",
          coord: yv,
          spanStart: minX,
          spanEnd: maxX,
          topCells,
          bottomCells,
          minBound,
          maxBound
        });
      }
    }

    return dividers;
  }

  function renderPreviewCanvas() {
    const { seqW, seqH, scale, canvasW, canvasH } = getPreviewGeometry();
    const canvas = dom.previewCanvas;
    if (canvas.width !== canvasW || canvas.height !== canvasH) {
      canvas.width = canvasW;
      canvas.height = canvasH;
    }

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvasW, canvasH);

    // 1. Fondo del canvas
    const st = state.style;
    if (st.bgMode === "solid") {
      ctx.fillStyle = st.bgColor1;
      ctx.fillRect(0, 0, canvasW, canvasH);
    } else if (st.bgMode === "gradient") {
      const g = ctx.createLinearGradient(0, 0, canvasW, canvasH);
      g.addColorStop(0, st.bgColor1);
      g.addColorStop(1, st.bgColor2);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, canvasW, canvasH);
    } else {
      // Checkerboard sutil para transparencia
      ctx.fillStyle = "#101219";
      ctx.fillRect(0, 0, canvasW, canvasH);
      ctx.fillStyle = "#161924";
      const chk = 10;
      for (let yy = 0; yy < canvasH; yy += chk) {
        for (let xx = 0; xx < canvasW; xx += chk) {
          if (((xx / chk) + (yy / chk)) % 2 === 0) {
            ctx.fillRect(xx, yy, chk, chk);
          }
        }
      }
    }

    const rawBoxes = getActiveBoxes();
    const insetBoxes = computeInsetBoxes(rawBoxes, seqW, seqH);
    const radiusScaled = st.cornerRadius * scale;
    const borderScaled = st.borderWidth * scale;

    const palette = ["#1e293b", "#1e1b4b", "#134e4a", "#3b0764", "#3f2e18", "#31102f", "#172554", "#14532d"];

    for (let i = 0; i < insetBoxes.length; i++) {
      const b = insetBoxes[i];
      const bx = b.left * canvasW;
      const by = b.top * canvasH;
      const bw = (b.right - b.left) * canvasW;
      const bh = (b.bottom - b.top) * canvasH;
      const sh = getEffectiveCellShape(i);

      const clip = state.assignedClips[i] || null;
      const fr = state.cellFramings[i] || createDefaultFraming();
      const cacheEntry = clip ? state.frameCache[`${clip.nodeId}_${clip.trackIndex}`] : null;

      ctx.save();
      drawCellMaskPath(ctx, bx, by, bw, bh, sh, radiusScaled);
      ctx.clip();

      // Fondo placeholder de la celda
      ctx.fillStyle = palette[i % palette.length];
      ctx.fillRect(bx, by, bw, bh);

      if (cacheEntry && cacheEntry.canvas) {
        // Dibujar frame capturado respetando cover scale + offsetX/Y + rotation + opacity
        const imgW = cacheEntry.w;
        const imgH = cacheEntry.h;
        const coverScale = Math.max(bw / imgW, bh / imgH) * (fr.zoom || 1);
        const drawW = imgW * coverScale;
        const drawH = imgH * coverScale;

        const cx = bx + bw * 0.5 + (fr.offsetX * scale);
        const cy = by + bh * 0.5 + (fr.offsetY * scale);

        ctx.globalAlpha = Math.max(0, Math.min(1, (fr.opacity !== undefined ? fr.opacity : 100) / 100));
        ctx.translate(cx, cy);
        if (fr.rotation) {
          ctx.rotate((fr.rotation * Math.PI) / 180);
        }
        ctx.drawImage(cacheEntry.canvas, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
      } else {
        // Placeholder estilizado con cuadrícula sutil
        ctx.globalAlpha = Math.max(0.15, (fr.opacity !== undefined ? fr.opacity : 100) / 100);
        ctx.strokeStyle = "rgba(255,255,255,0.06)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + bw, by + bh);
        ctx.moveTo(bx + bw, by);
        ctx.lineTo(bx, by + bh);
        ctx.stroke();
      }
      ctx.restore();

      // Borde estilizado del usuario
      if (borderScaled > 0 || st.shadowBlur > 0) {
        ctx.save();
        if (st.shadowBlur > 0) {
          ctx.shadowColor = st.borderColor;
          ctx.shadowBlur = Math.max(2, st.shadowBlur * scale * 1.5);
        }
        drawCellMaskPath(ctx, bx, by, bw, bh, sh, radiusScaled);
        ctx.lineWidth = Math.max(1, borderScaled);
        ctx.strokeStyle = st.borderColor;
        ctx.stroke();
        ctx.restore();
      }

      // Badge de Frame & Clip
      ctx.save();
      const label = clip ? `F${i + 1} ${clip.trackLabel}` : `F${i + 1}`;
      ctx.font = "bold 9px Segoe UI, sans-serif";
      const tw = ctx.measureText(label).width + 8;
      const badgeX = bx + 4;
      const badgeY = by + 4;
      const isSelected = i === state.activeCellIndex;
      const isSwapSrc = state.swapMode && state.swapSourceIndex === i;

      ctx.fillStyle = isSwapSrc
        ? "rgba(245, 158, 11, 0.92)"
        : isSelected
          ? "rgba(99, 102, 241, 0.92)"
          : "rgba(9, 11, 16, 0.78)";
      drawRoundedRectPath(ctx, badgeX, badgeY, Math.min(tw, Math.max(20, bw - 8)), 14, 3);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.fillText(label, badgeX + 4, badgeY + 10);

      // Resaltar celda activa o origen de swap
      if (isSelected || isSwapSrc) {
        drawCellMaskPath(ctx, bx + 1, by + 1, Math.max(2, bw - 2), Math.max(2, bh - 2), sh, radiusScaled);
        ctx.lineWidth = 2;
        ctx.strokeStyle = isSwapSrc ? "#f59e0b" : "#22d3ee";
        ctx.stroke();
      }
      ctx.restore();
    }

    // Dibujar manejadores divisores si estamos en modo "split"
    if (state.canvasMode === "split") {
      const dividers = findEditableDividers(rawBoxes);
      ctx.save();
      dividers.forEach((d) => {
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        if (d.orientation === "v") {
          const x = d.coord * canvasW;
          ctx.moveTo(x, d.spanStart * canvasH);
          ctx.lineTo(x, d.spanEnd * canvasH);
        } else {
          const y = d.coord * canvasH;
          ctx.moveTo(d.spanStart * canvasW, y);
          ctx.lineTo(d.spanEnd * canvasW, y);
        }
        ctx.stroke();

        // Píldora central de agarre
        ctx.setLineDash([]);
        ctx.fillStyle = "#22d3ee";
        if (d.orientation === "v") {
          const cx = d.coord * canvasW;
          const cy = ((d.spanStart + d.spanEnd) * 0.5) * canvasH;
          drawRoundedRectPath(ctx, cx - 3, cy - 9, 6, 18, 3);
        } else {
          const cx = ((d.spanStart + d.spanEnd) * 0.5) * canvasW;
          const cy = d.coord * canvasH;
          drawRoundedRectPath(ctx, cx - 9, cy - 3, 18, 6, 3);
        }
        ctx.fill();
      });
      ctx.restore();
    }
  }

  // =========================================================================
  // 10. INTERACCIÓN CON EL CANVAS (PAN/ZOOM, SWAP, EDITAR DIVISIONES)
  // =========================================================================
  function hitTestCell(normX, normY) {
    const rawBoxes = getActiveBoxes();
    // Buscar de arriba hacia abajo (últimas cajas primero para capturar PiP flotante)
    for (let i = rawBoxes.length - 1; i >= 0; i--) {
      const b = rawBoxes[i];
      if (normX >= b.left && normX <= b.right && normY >= b.top && normY <= b.bottom) {
        return i;
      }
    }
    return -1;
  }

  function swapSlots(idxA, idxB) {
    if (idxA === idxB || idxA < 0 || idxB < 0) return;
    if (idxA >= state.assignedClips.length || idxB >= state.assignedClips.length) {
      // Si se intercambia con una celda sin clip, al menos intercambiar framings si aplica
      const tmpF = state.cellFramings[idxA];
      state.cellFramings[idxA] = state.cellFramings[idxB];
      state.cellFramings[idxB] = tmpF;
      return;
    }

    const tmpClip = state.assignedClips[idxA];
    state.assignedClips[idxA] = state.assignedClips[idxB];
    state.assignedClips[idxB] = tmpClip;

    renderAssignmentList();
    renderTransformPanel();
    renderPreviewCanvas();
    setStatus(`Intercambiados Frame ${idxA + 1} ⇄ Frame ${idxB + 1}.`, "ok");
    scheduleLiveApply();
  }

  function initCanvasInteractions() {
    const canvas = dom.previewCanvas;

    canvas.addEventListener("mousedown", (ev) => {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;
      const normX = px / rect.width;
      const normY = py / rect.height;
      const { scale } = getPreviewGeometry();

      if (state.canvasMode === "split") {
        if (!state.customBoxes) {
          state.customBoxes = cloneBoxes(getActiveLayout().boxes);
        }
        const dividers = findEditableDividers(state.customBoxes);
        const tolX = 8 / rect.width;
        const tolY = 8 / rect.height;

        for (const d of dividers) {
          if (d.orientation === "v" && Math.abs(normX - d.coord) <= tolX && normY >= d.spanStart && normY <= d.spanEnd) {
            dragSession = { type: "divider", divider: d };
            return;
          }
          if (d.orientation === "h" && Math.abs(normY - d.coord) <= tolY && normX >= d.spanStart && normX <= d.spanEnd) {
            dragSession = { type: "divider", divider: d };
            return;
          }
        }

        // Si es PiP flotante, permitir mover la caja flotante entera
        const hitIdx = hitTestCell(normX, normY);
        if (hitIdx >= 0 && state.customBoxes[hitIdx].isFloating) {
          const b = state.customBoxes[hitIdx];
          dragSession = {
            type: "floating-box",
            cellIndex: hitIdx,
            startNormX: normX,
            startNormY: normY,
            origBox: { ...b }
          };
          return;
        }
        return;
      }

      // Modo Reencuadre / Swap
      const hitIdx = hitTestCell(normX, normY);
      if (hitIdx < 0) return;

      if (state.swapMode || ev.shiftKey) {
        if (state.swapSourceIndex === null) {
          state.swapSourceIndex = hitIdx;
          state.activeCellIndex = hitIdx;
          renderAssignmentList();
          renderPreviewCanvas();
          setStatus(`Swap: ahora haz clic en la segunda celda para intercambiar con F${hitIdx + 1}.`, "busy");
        } else {
          const src = state.swapSourceIndex;
          state.swapSourceIndex = null;
          state.activeCellIndex = hitIdx;
          swapSlots(src, hitIdx);
        }
        return;
      }

      state.activeCellIndex = hitIdx;
      const fr = state.cellFramings[hitIdx] || createDefaultFraming();
      state.cellFramings[hitIdx] = fr;

      renderAssignmentList();
      renderTransformPanel();
      renderPreviewCanvas();

      dragSession = {
        type: "pan",
        cellIndex: hitIdx,
        startClientX: ev.clientX,
        startClientY: ev.clientY,
        origOffsetX: fr.offsetX,
        origOffsetY: fr.offsetY,
        scale: scale
      };
    });

    window.addEventListener("mousemove", (ev) => {
      if (!dragSession) return;
      const rect = canvas.getBoundingClientRect();

      if (dragSession.type === "pan") {
        const dx = (ev.clientX - dragSession.startClientX) / dragSession.scale;
        const dy = (ev.clientY - dragSession.startClientY) / dragSession.scale;
        const fr = state.cellFramings[dragSession.cellIndex];
        fr.offsetX = Math.max(-800, Math.min(800, Math.round(dragSession.origOffsetX + dx)));
        fr.offsetY = Math.max(-800, Math.min(800, Math.round(dragSession.origOffsetY + dy)));
        renderTransformPanel();
        renderPreviewCanvas();
      } else if (dragSession.type === "divider") {
        const d = dragSession.divider;
        const normX = (ev.clientX - rect.left) / rect.width;
        const normY = (ev.clientY - rect.top) / rect.height;

        if (d.orientation === "v") {
          const clamped = Math.max(d.minBound, Math.min(d.maxBound, normX));
          d.coord = clamped;
          d.leftCells.forEach((idx) => { state.customBoxes[idx].right = clamped; });
          d.rightCells.forEach((idx) => { state.customBoxes[idx].left = clamped; });
        } else {
          const clamped = Math.max(d.minBound, Math.min(d.maxBound, normY));
          d.coord = clamped;
          d.topCells.forEach((idx) => { state.customBoxes[idx].bottom = clamped; });
          d.bottomCells.forEach((idx) => { state.customBoxes[idx].top = clamped; });
        }
        updateEngineBadge();
        renderPreviewCanvas();
      } else if (dragSession.type === "floating-box") {
        const normX = (ev.clientX - rect.left) / rect.width;
        const normY = (ev.clientY - rect.top) / rect.height;
        const dx = normX - dragSession.startNormX;
        const dy = normY - dragSession.startNormY;
        const o = dragSession.origBox;
        const w = o.right - o.left;
        const h = o.bottom - o.top;
        const nl = Math.max(0.02, Math.min(0.98 - w, o.left + dx));
        const nt = Math.max(0.02, Math.min(0.98 - h, o.top + dy));
        state.customBoxes[dragSession.cellIndex].left = nl;
        state.customBoxes[dragSession.cellIndex].top = nt;
        state.customBoxes[dragSession.cellIndex].right = nl + w;
        state.customBoxes[dragSession.cellIndex].bottom = nt + h;
        updateEngineBadge();
        renderPreviewCanvas();
      }
    });

    window.addEventListener("mouseup", () => {
      if (!dragSession) return;
      dragSession = null;
      scheduleLiveApply();
    });

    canvas.addEventListener("wheel", (ev) => {
      ev.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const normX = (ev.clientX - rect.left) / rect.width;
      const normY = (ev.clientY - rect.top) / rect.height;
      const hitIdx = hitTestCell(normX, normY);
      const targetIdx = hitIdx >= 0 ? hitIdx : state.activeCellIndex;
      const fr = state.cellFramings[targetIdx] || createDefaultFraming();
      state.cellFramings[targetIdx] = fr;
      state.activeCellIndex = targetIdx;

      const delta = ev.deltaY < 0 ? 0.08 : -0.08;
      fr.zoom = Math.max(1.0, Math.min(3.5, Math.round((fr.zoom + delta) * 100) / 100));

      renderTransformPanel();
      renderPreviewCanvas();
      scheduleLiveApply();
    }, { passive: false });

    canvas.addEventListener("dblclick", (ev) => {
      const rect = canvas.getBoundingClientRect();
      const hitIdx = hitTestCell((ev.clientX - rect.left) / rect.width, (ev.clientY - rect.top) / rect.height);
      if (hitIdx < 0) return;
      state.activeCellIndex = hitIdx;
      state.cellFramings[hitIdx] = createDefaultFraming();
      renderTransformPanel();
      renderPreviewCanvas();
      scheduleLiveApply();
    });
  }

  // =========================================================================
  // 11. RENDERIZADO DE LISTAS, GRIDS DE LAYOUT, PRESETS Y TRANSFORM
  // =========================================================================
  function renderLayoutGrid() {
    const isVertSeq = state.sequence.height > state.sequence.width;
    let filtered = BUILTIN_LAYOUTS;

    if (state.frameFilter !== "auto") {
      const targetCount = Number(state.frameFilter);
      filtered = BUILTIN_LAYOUTS.filter((l) => l.count === targetCount);
    } else if (state.detectedClips.length >= 2 && state.detectedClips.length <= 8) {
      filtered = BUILTIN_LAYOUTS.filter((l) => l.count === state.detectedClips.length);
    }

    dom.layoutGrid.innerHTML = "";
    filtered.forEach((layout) => {
      const card = document.createElement("button");
      card.className = "layout-card" + (layout.id === state.activeLayoutId ? " active" : "");
      card.title = `${layout.name} (${layout.count} frames)`;

      const thumb = document.createElement("div");
      thumb.className = "layout-thumb" + (isVertSeq ? " vertical" : "");

      layout.boxes.forEach((b) => {
        const cell = document.createElement("div");
        cell.className = "layout-thumb-cell";
        cell.style.left = (b.left * 100) + "%";
        cell.style.top = (b.top * 100) + "%";
        cell.style.width = ((b.right - b.left) * 100) + "%";
        cell.style.height = ((b.bottom - b.top) * 100) + "%";
        if (b.isFloating) {
          cell.style.zIndex = "2";
          cell.style.borderColor = "#22d3ee";
        }
        thumb.appendChild(cell);
      });

      const title = document.createElement("span");
      title.className = "layout-card-name";
      title.textContent = layout.name;

      card.appendChild(thumb);
      card.appendChild(title);

      card.addEventListener("click", () => {
        state.activeLayoutId = layout.id;
        state.customBoxes = null;
        if (state.activeCellIndex >= layout.boxes.length) {
          state.activeCellIndex = 0;
        }
        renderLayoutGrid();
        renderAssignmentList();
        renderTransformPanel();
        renderPreviewCanvas();
        updateEngineBadge();
        scheduleLiveApply();
      });

      dom.layoutGrid.appendChild(card);
    });
  }

  function renderAssignmentList() {
    const boxes = getActiveBoxes();
    dom.clipCountVal.textContent = String(state.assignedClips.length);

    if (state.assignedClips.length === 0) {
      dom.frameAssignmentList.innerHTML =
        '<div class="empty-msg">Selecciona 2–8 clips en la línea de tiempo o sitúa el cabezal encima.</div>';
      return;
    }

    dom.frameAssignmentList.innerHTML = "";
    const slotCount = Math.max(boxes.length, state.assignedClips.length);
    const maxRender = Math.min(8, slotCount);

    for (let i = 0; i < maxRender; i++) {
      const clip = state.assignedClips[i];
      const row = document.createElement("div");
      row.className =
        "assign-row" +
        (i === state.activeCellIndex ? " active" : "") +
        (state.swapMode && state.swapSourceIndex === i ? " swap-source" : "");

      const badge = document.createElement("span");
      badge.className = "slot-badge";
      badge.textContent = `F${i + 1}`;
      row.appendChild(badge);

      const sel = document.createElement("select");
      sel.className = "slot-select";
      if (state.detectedClips.length === 0) {
        const opt = document.createElement("option");
        opt.textContent = "Sin clip";
        sel.appendChild(opt);
      } else {
        state.assignedClips.forEach((cand, idx) => {
          const opt = document.createElement("option");
          opt.value = String(idx);
          const dims = (cand.sourceWidth && cand.sourceHeight) ? ` (${cand.sourceWidth}×${cand.sourceHeight})` : "";
          opt.textContent = `${cand.trackLabel}: ${cand.name}${dims}`;
          if (idx === i) opt.selected = true;
          sel.appendChild(opt);
        });
        if (!clip) {
          const optEmpty = document.createElement("option");
          optEmpty.value = "-1";
          optEmpty.textContent = "-- Vacío --";
          optEmpty.selected = true;
          sel.appendChild(optEmpty);
        }
      }

      sel.addEventListener("change", (e) => {
        const targetIdx = Number(e.target.value);
        if (!isNaN(targetIdx) && targetIdx >= 0 && i < state.assignedClips.length) {
          swapSlots(i, targetIdx);
        }
      });

      row.addEventListener("click", (e) => {
        if (e.target === sel) return;
        if (state.swapMode) {
          if (state.swapSourceIndex === null) {
            state.swapSourceIndex = i;
            state.activeCellIndex = i;
            renderAssignmentList();
            renderPreviewCanvas();
            setStatus(`Swap: elige el segundo frame para intercambiar con F${i + 1}.`, "busy");
          } else {
            const src = state.swapSourceIndex;
            state.swapSourceIndex = null;
            state.activeCellIndex = i;
            swapSlots(src, i);
          }
          return;
        }
        state.activeCellIndex = i;
        renderAssignmentList();
        renderTransformPanel();
        renderPreviewCanvas();
      });

      row.appendChild(sel);
      dom.frameAssignmentList.appendChild(row);
    }
  }

  function renderTransformPanel() {
    const boxes = getActiveBoxes();
    const count = Math.min(8, Math.max(boxes.length, state.assignedClips.length || 2));
    if (state.activeCellIndex >= count) {
      state.activeCellIndex = 0;
    }

    dom.cellTabs.innerHTML = "";
    for (let i = 0; i < count; i++) {
      const btn = document.createElement("button");
      btn.className = "cell-tab-btn" + (i === state.activeCellIndex ? " active" : "");
      btn.textContent = `F${i + 1}`;
      btn.addEventListener("click", () => {
        state.activeCellIndex = i;
        renderAssignmentList();
        renderTransformPanel();
        renderPreviewCanvas();
      });
      dom.cellTabs.appendChild(btn);
    }

    const idx = state.activeCellIndex;
    const fr = state.cellFramings[idx] || createDefaultFraming();
    state.cellFramings[idx] = fr;
    const clip = state.assignedClips[idx];

    dom.activeCellClipLabel.textContent = clip
      ? `F${idx + 1} • ${clip.trackLabel} (${clip.name}${(clip.sourceWidth && clip.sourceHeight) ? " • " + clip.sourceWidth + "×" + clip.sourceHeight : ""})`
      : `Celda F${idx + 1}`;
    dom.selectCellShape.value = fr.shape || "inherit";

    dom.rangePosX.value = String(Math.round(fr.offsetX));
    dom.valPosX.textContent = `${Math.round(fr.offsetX)} px`;

    dom.rangePosY.value = String(Math.round(fr.offsetY));
    dom.valPosY.textContent = `${Math.round(fr.offsetY)} px`;

    const zoomPct = Math.round((fr.zoom || 1) * 100);
    dom.rangeZoom.value = String(zoomPct);
    dom.valZoom.textContent = `${zoomPct}%`;

    dom.rangeRotation.value = String(Math.round(fr.rotation || 0));
    dom.valRotation.textContent = `${Math.round(fr.rotation || 0)}°`;

    const op = fr.opacity !== undefined ? Math.round(fr.opacity) : 100;
    dom.rangeOpacity.value = String(op);
    dom.valOpacity.textContent = `${op}%`;
  }

  function syncStyleUI() {
    const st = state.style;
    dom.rangeGap.value = String(st.gap);
    dom.valGap.textContent = `${st.gap} px`;

    dom.rangePadding.value = String(st.padding);
    dom.valPadding.textContent = `${st.padding} px`;

    dom.rangeRadius.value = String(st.cornerRadius);
    dom.valRadius.textContent = `${st.cornerRadius} px`;

    dom.rangeBorder.value = String(st.borderWidth);
    dom.valBorder.textContent = `${st.borderWidth} px`;

    dom.rangeShadow.value = String(st.shadowBlur);
    dom.valShadow.textContent = `${st.shadowBlur} px`;

    dom.inputBorderColor.value = st.borderColor;
    dom.valBorderHex.textContent = st.borderColor.toUpperCase();

    dom.inputBgColor1.value = st.bgColor1;
    dom.inputBgColor2.value = st.bgColor2;

    dom.globalShapeGroup.querySelectorAll(".seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.shape === st.shape);
    });

    dom.bgModeGroup.querySelectorAll(".seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.bgmode === st.bgMode);
    });

    dom.bgColorsRow.style.display = st.bgMode === "transparent" ? "none" : "flex";
    dom.bgColor2Wrap.style.display = st.bgMode === "gradient" ? "inline-flex" : "none";

    updateEngineBadge();
  }

  // =========================================================================
  // 12. PRESETS PERSONALIZADOS (localStorage + JSON)
  // =========================================================================
  function loadCustomPresets() {
    try {
      const raw = localStorage.getItem(STORAGE_PRESETS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) state.customPresets = parsed;
      }
    } catch (e) {}
    renderCustomPresets();
  }

  function saveCustomPresetsToStorage() {
    try {
      localStorage.setItem(STORAGE_PRESETS_KEY, JSON.stringify(state.customPresets));
    } catch (e) {}
  }

  function renderCustomPresets() {
    dom.customPresetsList.innerHTML = "";
    if (state.customPresets.length === 0) {
      dom.customPresetsList.innerHTML =
        '<span style="font-size:10px;color:#64748b;">Aún no guardaste presets personalizados.</span>';
      return;
    }

    state.customPresets.forEach((p, idx) => {
      const chip = document.createElement("div");
      chip.className = "preset-chip";
      chip.title = `Aplicar preset "${p.name}"`;

      const txt = document.createElement("span");
      txt.textContent = p.name;
      txt.addEventListener("click", () => applyCustomPreset(p));

      const del = document.createElement("span");
      del.className = "preset-chip-del";
      del.textContent = "×";
      del.title = "Eliminar preset";
      del.addEventListener("click", (e) => {
        e.stopPropagation();
        state.customPresets.splice(idx, 1);
        saveCustomPresetsToStorage();
        renderCustomPresets();
      });

      chip.appendChild(txt);
      chip.appendChild(del);
      dom.customPresetsList.appendChild(chip);
    });
  }

  function applyCustomPreset(preset) {
    state.activeLayoutId = preset.activeLayoutId || state.activeLayoutId;
    state.customBoxes = preset.customBoxes ? cloneBoxes(preset.customBoxes) : null;
    if (preset.style) {
      state.style = { ...state.style, ...preset.style };
    }
    if (preset.frameFilter) {
      state.frameFilter = preset.frameFilter;
    }
    syncStyleUI();
    renderLayoutGrid();
    renderAssignmentList();
    renderTransformPanel();
    renderPreviewCanvas();
    setStatus(`Preset "${preset.name}" cargado.`, "ok");
    scheduleLiveApply();
  }

  // =========================================================================
  // 13. EVENTOS DE INTERFAZ
  // =========================================================================
  function bindEvents() {
    // Workspace Tabs
    dom.wsTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        dom.wsTabs.forEach((t) => t.classList.remove("active"));
        dom.tabPanes.forEach((p) => p.classList.remove("active"));
        tab.classList.add("active");
        const target = document.getElementById(tab.dataset.tab);
        if (target) target.classList.add("active");
      });
    });

    // Header Actions
    dom.btnRefreshState.addEventListener("click", () => refreshFromPremiere(true));
    dom.btnCaptureFrames.addEventListener("click", capturePreviewFrames);

    dom.btnPrevCut.addEventListener("click", async () => {
      const res = await evalExtendScript('$.global.SplitzPro.navigateCut("prev")');
      if (res && res.ok) {
        state.sequence = res.sequence;
        state.detectedClips = res.clips || [];
        state.assignedClips = state.detectedClips.slice();
        updateHeaderUI();
        renderAssignmentList();
        renderPreviewCanvas();
        setStatus("Saltado al corte anterior.", "ok");
      }
    });

    dom.btnNextCut.addEventListener("click", async () => {
      const res = await evalExtendScript('$.global.SplitzPro.navigateCut("next")');
      if (res && res.ok) {
        state.sequence = res.sequence;
        state.detectedClips = res.clips || [];
        state.assignedClips = state.detectedClips.slice();
        updateHeaderUI();
        renderAssignmentList();
        renderPreviewCanvas();
        setStatus("Saltado al siguiente corte.", "ok");
      }
    });

    // Rebuild Aspect Ratio buttons
    dom.aspectBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const w = Number(btn.dataset.w);
        const h = Number(btn.dataset.h);
        handleRebuildSequence(w, h);
      });
    });

    // Canvas Mode Switch
    dom.btnModeReframe.addEventListener("click", () => {
      state.canvasMode = "reframe";
      dom.btnModeReframe.classList.add("active");
      dom.btnModeSplitEdit.classList.remove("active");
      dom.canvasHintText.textContent = "Clic: elegir • Arrastra: X/Y • Rueda: Zoom • Doble clic: centrar";
      renderPreviewCanvas();
    });

    dom.btnModeSplitEdit.addEventListener("click", () => {
      state.canvasMode = "split";
      state.swapMode = false;
      state.swapSourceIndex = null;
      dom.btnToggleSwap.classList.remove("active");
      dom.btnModeSplitEdit.classList.add("active");
      dom.btnModeReframe.classList.remove("active");
      dom.canvasHintText.textContent = "Arrastra las líneas cian para personalizar las divisiones";
      renderPreviewCanvas();
    });

    dom.btnToggleSwap.addEventListener("click", () => {
      state.swapMode = !state.swapMode;
      state.swapSourceIndex = null;
      dom.btnToggleSwap.classList.toggle("active", state.swapMode);
      if (state.swapMode) {
        state.canvasMode = "reframe";
        dom.btnModeReframe.classList.add("active");
        dom.btnModeSplitEdit.classList.remove("active");
        setStatus("Modo Swap activo: haz clic en 2 celdas para intercambiar sus clips.", "busy");
      } else {
        setStatus("Modo Swap desactivado.", "");
      }
      renderAssignmentList();
      renderPreviewCanvas();
    });

    dom.btnRotateOrder.addEventListener("click", () => {
      if (state.assignedClips.length < 2) return;
      const first = state.assignedClips.shift();
      state.assignedClips.push(first);
      renderAssignmentList();
      renderTransformPanel();
      renderPreviewCanvas();
      setStatus("Orden de clips rotado.", "ok");
      scheduleLiveApply();
    });

    dom.btnInvertOrder.addEventListener("click", () => {
      if (state.assignedClips.length < 2) return;
      state.assignedClips.reverse();
      renderAssignmentList();
      renderTransformPanel();
      renderPreviewCanvas();
      setStatus("Orden de clips invertido.", "ok");
      scheduleLiveApply();
    });

    // Frame Count Filter
    dom.frameCountFilter.querySelectorAll(".fc-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        dom.frameCountFilter.querySelectorAll(".fc-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.frameFilter = btn.dataset.count;
        if (state.frameFilter !== "auto") {
          const n = Number(state.frameFilter);
          if (getActiveLayout().count !== n) {
            const firstMatch = BUILTIN_LAYOUTS.find((l) => l.count === n);
            if (firstMatch) {
              state.activeLayoutId = firstMatch.id;
              state.customBoxes = null;
            }
          }
        }
        renderLayoutGrid();
        renderAssignmentList();
        renderTransformPanel();
        renderPreviewCanvas();
        updateEngineBadge();
      });
    });

    // Custom Presets UI
    dom.btnOpenSavePreset.addEventListener("click", () => {
      const open = dom.savePresetForm.style.display === "none";
      dom.savePresetForm.style.display = open ? "flex" : "none";
      if (open) dom.customPresetNameInput.focus();
    });

    dom.btnConfirmSavePreset.addEventListener("click", () => {
      const name = dom.customPresetNameInput.value.trim();
      if (!name) return;
      state.customPresets.unshift({
        id: "cp_" + Date.now(),
        name: name,
        activeLayoutId: state.activeLayoutId,
        customBoxes: state.customBoxes ? cloneBoxes(state.customBoxes) : null,
        frameFilter: state.frameFilter,
        style: { ...state.style }
      });
      saveCustomPresetsToStorage();
      renderCustomPresets();
      dom.customPresetNameInput.value = "";
      dom.savePresetForm.style.display = "none";
      setStatus(`Preset "${name}" guardado.`, "ok");
    });

    dom.btnExportPresets.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state.customPresets, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "splitz_pro_presets.json";
      a.click();
      URL.revokeObjectURL(url);
      setStatus("Presets exportados a JSON.", "ok");
    });

    dom.btnImportPresets.addEventListener("click", () => dom.fileImportPresets.click());
    dom.fileImportPresets.addEventListener("change", (ev) => {
      const file = ev.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(reader.result);
          if (Array.isArray(imported)) {
            state.customPresets = [...imported, ...state.customPresets];
            saveCustomPresetsToStorage();
            renderCustomPresets();
            setStatus(`Importados ${imported.length} preset(s).`, "ok");
          }
        } catch (err) {
          setStatus("Archivo JSON inválido.", "err");
        }
      };
      reader.readAsText(file);
      ev.target.value = "";
    });

    // Style Controls
    dom.globalShapeGroup.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sh = btn.dataset.shape;
        state.style.shape = sh;
        if (sh === "rect") {
          state.style.cornerRadius = 0;
        } else if (sh === "rounded" && state.style.cornerRadius === 0) {
          state.style.cornerRadius = 28;
        }
        syncStyleUI();
        renderPreviewCanvas();
        scheduleLiveApply();
      });
    });

    dom.bgModeGroup.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.style.bgMode = btn.dataset.bgmode;
        syncStyleUI();
        renderPreviewCanvas();
        scheduleLiveApply();
      });
    });

    const bindStyleRange = (el, key, labelEl, suffix = " px", extraCb) => {
      el.addEventListener("input", () => {
        const v = Number(el.value);
        state.style[key] = v;
        labelEl.textContent = `${v}${suffix}`;
        if (extraCb) extraCb(v);
        updateEngineBadge();
        renderPreviewCanvas();
        scheduleLiveApply();
      });
    };

    bindStyleRange(dom.rangeGap, "gap", dom.valGap);
    bindStyleRange(dom.rangePadding, "padding", dom.valPadding);
    bindStyleRange(dom.rangeRadius, "cornerRadius", dom.valRadius, " px", (v) => {
      if (v > 0 && state.style.shape === "rect") {
        state.style.shape = "rounded";
        syncStyleUI();
      } else if (v === 0 && state.style.shape === "rounded") {
        state.style.shape = "rect";
        syncStyleUI();
      }
    });
    bindStyleRange(dom.rangeBorder, "borderWidth", dom.valBorder);
    bindStyleRange(dom.rangeShadow, "shadowBlur", dom.valShadow);

    dom.inputBorderColor.addEventListener("input", () => {
      state.style.borderColor = dom.inputBorderColor.value;
      dom.valBorderHex.textContent = state.style.borderColor.toUpperCase();
      renderPreviewCanvas();
      scheduleLiveApply();
    });

    dom.inputBgColor1.addEventListener("input", () => {
      state.style.bgColor1 = dom.inputBgColor1.value;
      renderPreviewCanvas();
      scheduleLiveApply();
    });

    dom.inputBgColor2.addEventListener("input", () => {
      state.style.bgColor2 = dom.inputBgColor2.value;
      renderPreviewCanvas();
      scheduleLiveApply();
    });

    document.querySelectorAll(".dot-swatch").forEach((dot) => {
      dot.addEventListener("click", () => {
        const c = dot.dataset.color;
        if (dot.dataset.target === "border") {
          state.style.borderColor = c;
          if (state.style.borderWidth === 0) state.style.borderWidth = 6;
        } else if (dot.dataset.target === "bg1") {
          state.style.bgColor1 = c;
        }
        syncStyleUI();
        renderPreviewCanvas();
        scheduleLiveApply();
      });
    });

    dom.btnResetStyle.addEventListener("click", () => {
      state.style = {
        gap: 12,
        padding: 0,
        cornerRadius: 0,
        shape: "rect",
        borderWidth: 0,
        borderColor: "#ffffff",
        shadowBlur: 0,
        bgMode: "transparent",
        bgColor1: "#09090b",
        bgColor2: "#1e1b4b"
      };
      state.cellFramings.forEach((f) => { f.shape = "inherit"; });
      syncStyleUI();
      renderTransformPanel();
      renderPreviewCanvas();
      scheduleLiveApply();
    });

    // Individual Cell Transform Controls
    const bindTransformRange = (el, prop, transformFn, labelEl, formatFn) => {
      el.addEventListener("input", () => {
        const idx = state.activeCellIndex;
        const fr = state.cellFramings[idx] || createDefaultFraming();
        state.cellFramings[idx] = fr;
        const val = transformFn(Number(el.value));
        fr[prop] = val;
        labelEl.textContent = formatFn(Number(el.value));
        renderPreviewCanvas();
        scheduleLiveApply();
      });
    };

    bindTransformRange(dom.rangePosX, "offsetX", (v) => v, dom.valPosX, (v) => `${v} px`);
    bindTransformRange(dom.rangePosY, "offsetY", (v) => v, dom.valPosY, (v) => `${v} px`);
    bindTransformRange(dom.rangeZoom, "zoom", (v) => v / 100, dom.valZoom, (v) => `${v}%`);
    bindTransformRange(dom.rangeRotation, "rotation", (v) => v, dom.valRotation, (v) => `${v}°`);
    bindTransformRange(dom.rangeOpacity, "opacity", (v) => v, dom.valOpacity, (v) => `${v}%`);

    dom.selectCellShape.addEventListener("change", () => {
      const idx = state.activeCellIndex;
      const fr = state.cellFramings[idx] || createDefaultFraming();
      state.cellFramings[idx] = fr;
      fr.shape = dom.selectCellShape.value;
      updateEngineBadge();
      renderPreviewCanvas();
      scheduleLiveApply();
    });

    document.querySelectorAll(".btn-prop-reset").forEach((btn) => {
      btn.addEventListener("click", () => {
        const prop = btn.dataset.prop;
        const fr = state.cellFramings[state.activeCellIndex] || createDefaultFraming();
        if (prop === "zoom") fr.zoom = 1.0;
        else if (prop === "opacity") fr.opacity = 100;
        else fr[prop] = 0;
        renderTransformPanel();
        renderPreviewCanvas();
        scheduleLiveApply();
      });
    });

    dom.btnResetActiveCell.addEventListener("click", () => {
      state.cellFramings[state.activeCellIndex] = createDefaultFraming();
      renderTransformPanel();
      renderPreviewCanvas();
      updateEngineBadge();
      scheduleLiveApply();
    });

    // Footer Actions
    dom.chkAutoLive.addEventListener("change", () => {
      state.autoLive = dom.chkAutoLive.checked;
      if (state.autoLive) applySplitToPremiere({ silentStatus: true });
    });

    if (dom.chkScaleToFrameSize) {
      dom.chkScaleToFrameSize.addEventListener("change", () => {
        state.scaleToFrameSize = dom.chkScaleToFrameSize.checked;
        if (state.autoLive) applySplitToPremiere({ silentStatus: true });
      });
    }

    dom.btnResetCustomSplits.addEventListener("click", () => {
      state.customBoxes = null;
      updateEngineBadge();
      renderPreviewCanvas();
      scheduleLiveApply();
    });

    dom.btnSplitApply.addEventListener("click", () => applySplitToPremiere());
    dom.btnRebuild.addEventListener("click", () => handleRebuildSequence(0, 0));
    dom.btnResetAll.addEventListener("click", handleResetAll);

    window.addEventListener("resize", () => renderPreviewCanvas());
  }

  // =========================================================================
  // 14. INICIALIZACIÓN
  // =========================================================================
  function init() {
    loadCustomPresets();
    syncStyleUI();
    renderLayoutGrid();
    renderAssignmentList();
    renderTransformPanel();
    initCanvasInteractions();
    bindEvents();
    renderPreviewCanvas();
    refreshFromPremiere(true);
    startAutoSync();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
