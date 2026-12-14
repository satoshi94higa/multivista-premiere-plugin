/**
 * Splitz Pro - Host ExtendScript (ES3) para Adobe Premiere Pro
 * Motor de Split Screen sin secuencias anidadas (Motion + Opacity + Crop + Overlay PNG)
 * Compatible con Premiere Pro en Español e Inglés.
 */

(function () {
    if (typeof $.global.SplitzPro === "undefined") {
        $.global.SplitzPro = {};
    }

    var SP = $.global.SplitzPro;
    SP.VERSION = "1.0.0";
    SP.OVERLAY_PREFIX = "SPLITZ_Overlay_";
    SP.ASSET_BIN_NAME = "_Splitz_Assets";
    SP.TICKS_PER_SECOND = 254016000000;

    /**
     * Escapa cadenas para JSON en ES3
     */
    SP.escapeStr = function (str) {
        return String(str)
            .replace(/\\/g, "\\\\")
            .replace(/"/g, '\\"')
            .replace(/\r/g, "\\r")
            .replace(/\n/g, "\\n")
            .replace(/\t/g, "\\t");
    };

    /**
     * Serializador JSON puro en ES3 (sin depender de objeto JSON global)
     */
    SP.toJSON = function (val) {
        if (val === null || val === undefined) {
            return "null";
        }
        var t = typeof val;
        if (t === "number") {
            return isFinite(val) ? String(val) : "null";
        }
        if (t === "boolean") {
            return val ? "true" : "false";
        }
        if (t === "string") {
            return '"' + SP.escapeStr(val) + '"';
        }
        if (t === "object") {
            if (val instanceof Array || typeof val.splice === "function") {
                var arrParts = [];
                for (var i = 0; i < val.length; i++) {
                    arrParts.push(SP.toJSON(val[i]));
                }
                return "[" + arrParts.join(",") + "]";
            }
            var objParts = [];
            for (var k in val) {
                if (val.hasOwnProperty(k) && typeof val[k] !== "function" && val[k] !== undefined) {
                    objParts.push('"' + SP.escapeStr(k) + '":' + SP.toJSON(val[k]));
                }
            }
            return "{" + objParts.join(",") + "}";
        }
        return "null";
    };

    /**
     * Calcula una etiqueta legible de Aspect Ratio a partir de ancho y alto
     */
    SP.getAspectLabel = function (w, h) {
        if (!w || !h) return "--";
        var ratio = w / h;
        if (Math.abs(ratio - (16 / 9)) < 0.05) return "16:9";
        if (Math.abs(ratio - (9 / 16)) < 0.05) return "9:16";
        if (Math.abs(ratio - 1.0) < 0.04) return "1:1";
        if (Math.abs(ratio - (4 / 5)) < 0.04) return "4:5";
        if (Math.abs(ratio - (4 / 3)) < 0.04) return "4:3";
        if (Math.abs(ratio - (21 / 9)) < 0.08) return "21:9";
        return w > h ? "Horizontal" : "Vertical";
    };

    /**
     * Encuentra en qué pista de vídeo (0 = V1, 1 = V2...) está un clip
     */
    SP.findVideoTrackForClip = function (seq, targetClip) {
        var numTracks = seq.videoTracks.numTracks;
        var targetNodeId = "";
        try {
            targetNodeId = String(targetClip.nodeId || "");
        } catch (e) {}
        var targetStart = parseFloat(targetClip.start.ticks);

        if (targetNodeId) {
            for (var t = 0; t < numTracks; t++) {
                var track = seq.videoTracks[t];
                var numClips = track.clips.numItems;
                for (var c = 0; c < numClips; c++) {
                    var cand = track.clips[c];
                    if (!cand) continue;
                    var candNodeId = "";
                    try {
                        candNodeId = String(cand.nodeId || "");
                    } catch (e2) {}
                    if (candNodeId && targetNodeId === candNodeId) {
                        return {
                            trackIndex: t,
                            trackName: String(track.name || ("V" + (t + 1))),
                            clipIndex: c,
                            clip: cand
                        };
                    }
                }
            }
        }

        for (var t2 = 0; t2 < numTracks; t2++) {
            var track2 = seq.videoTracks[t2];
            var numClips2 = track2.clips.numItems;
            for (var c2 = 0; c2 < numClips2; c2++) {
                var cand2 = track2.clips[c2];
                if (!cand2) continue;
                if (cand2 === targetClip) {
                    return {
                        trackIndex: t2,
                        trackName: String(track2.name || ("V" + (t2 + 1))),
                        clipIndex: c2,
                        clip: cand2
                    };
                }
                if (
                    Math.abs(parseFloat(cand2.start.ticks) - targetStart) < (SP.TICKS_PER_SECOND * 0.06) &&
                    String(cand2.name) === String(targetClip.name)
                ) {
                    return {
                        trackIndex: t2,
                        trackName: String(track2.name || ("V" + (t2 + 1))),
                        clipIndex: c2,
                        clip: cand2
                    };
                }
            }
        }

        return { trackIndex: -1, trackName: "V?", clipIndex: -1, clip: targetClip };
    };

    /**
     * Busca un clip en la secuencia priorizando nodeId y usando trackIndex + startTicks como respaldo
     */
    SP.resolveTimelineClip = function (seq, trackIndex, nodeId, startTicks) {
        if (nodeId) {
            if (trackIndex >= 0 && trackIndex < seq.videoTracks.numTracks) {
                var trackById = seq.videoTracks[trackIndex];
                for (var c = 0; c < trackById.clips.numItems; c++) {
                    var cand = trackById.clips[c];
                    if (cand && String(cand.nodeId || "") === String(nodeId)) {
                        return { clip: cand, trackIndex: trackIndex };
                    }
                }
            }
            for (var t = 0; t < seq.videoTracks.numTracks; t++) {
                var tr = seq.videoTracks[t];
                for (var i = 0; i < tr.clips.numItems; i++) {
                    var item = tr.clips[i];
                    if (item && String(item.nodeId || "") === String(nodeId)) {
                        return { clip: item, trackIndex: t };
                    }
                }
            }
        }

        if (trackIndex >= 0 && trackIndex < seq.videoTracks.numTracks && startTicks) {
            var trackByStart = seq.videoTracks[trackIndex];
            for (var k = 0; k < trackByStart.clips.numItems; k++) {
                var candStart = trackByStart.clips[k];
                if (
                    candStart &&
                    Math.abs(parseFloat(candStart.start.ticks) - parseFloat(startTicks)) < (SP.TICKS_PER_SECOND * 0.06)
                ) {
                    return { clip: candStart, trackIndex: trackIndex };
                }
            }
        }

        return null;
    };

    /**
     * Obtiene dimensiones reales del medio de origen (VideoInfo, XMP, PAR o secuencia anidada)
     */
    SP.getSourceDimensions = function (clip, seqWidth, seqHeight, useSequencePrescale) {
        if (useSequencePrescale === true) {
            return { width: seqWidth, height: seqHeight };
        }
        var defaultW = seqWidth >= seqHeight ? seqWidth : 1920;
        var defaultH = seqWidth >= seqHeight ? seqHeight : 1080;
        try {
            var item = clip.projectItem;
            if (item) {
                var par = 1;
                try {
                    if (typeof item.getFootageInterpretation === "function") {
                        var interp = item.getFootageInterpretation();
                        if (interp && isFinite(interp.pixelAspectRatio) && Number(interp.pixelAspectRatio) > 0) {
                            par = Number(interp.pixelAspectRatio);
                        }
                    }
                } catch (eInterp) {}

                var meta = "";
                try { meta = String(item.getProjectMetadata() || ""); } catch (eMeta) {}
                var match = meta.match(/VideoInfo[^>]*>\s*(\d+)\s*x\s*(\d+)/i);
                if (match) {
                    var w = Number(match[1]);
                    var h = Number(match[2]);
                    if (w > 0 && h > 0) {
                        return {
                            width: Math.abs(par - 1) > 0.001 ? Math.round(w * par) : w,
                            height: h
                        };
                    }
                }

                var xmp = "";
                try { xmp = String(item.getXMPMetadata() || ""); } catch (eXmp) {}
                if (xmp) {
                    var xw = xmp.match(/(?:stDim:w|exif:PixelXDimension|tiff:ImageWidth)[^0-9]{1,40}(\d+)/i);
                    var xh = xmp.match(/(?:stDim:h|exif:PixelYDimension|tiff:ImageLength)[^0-9]{1,40}(\d+)/i);
                    if (xw && xh) {
                        var xWidth = Number(xw[1]);
                        var xHeight = Number(xh[1]);
                        if (xWidth > 0 && xHeight > 0) {
                            return {
                                width: Math.abs(par - 1) > 0.001 ? Math.round(xWidth * par) : xWidth,
                                height: xHeight
                            };
                        }
                    }
                }

                if (typeof item.isSequence === "function" && item.isSequence()) {
                    var seqName = String(item.name || "");
                    for (var s = 0; s < app.project.sequences.numSequences; s++) {
                        var candidateSeq = app.project.sequences[s];
                        if (candidateSeq && String(candidateSeq.name) === seqName) {
                            var sw = Number(candidateSeq.frameSizeHorizontal);
                            var sh = Number(candidateSeq.frameSizeVertical);
                            if (sw > 0 && sh > 0) {
                                return { width: sw, height: sh };
                            }
                        }
                    }
                }
            }
        } catch (e) {}
        return { width: defaultW, height: defaultH };
    };

    /**
     * Busca un componente por matchNames o displayNames (soporte ES/EN)
     */
    SP.findComponent = function (clip, matchNames, displayNames) {
        if (!clip || !clip.components) return null;
        for (var i = 0; i < clip.components.numItems; i++) {
            var comp = clip.components[i];
            if (!comp) continue;
            var mName = String(comp.matchName || "");
            var dName = String(comp.displayName || "").toLowerCase();

            if (matchNames) {
                for (var m = 0; m < matchNames.length; m++) {
                    if (mName === matchNames[m]) {
                        return comp;
                    }
                }
            }
            if (displayNames) {
                for (var d = 0; d < displayNames.length; d++) {
                    if (dName === displayNames[d].toLowerCase()) {
                        return comp;
                    }
                }
            }
        }
        return null;
    };

    SP.getMotionComponent = function (clip) {
        return SP.findComponent(clip, ["AE.ADBE Motion"], ["Motion", "Movimiento"]);
    };

    SP.getOpacityComponent = function (clip) {
        return SP.findComponent(clip, ["AE.ADBE Opacity"], ["Opacity", "Opacidad"]);
    };

    SP.getCropComponent = function (clip) {
        return SP.findComponent(
            clip,
            ["AE.ADBE AECrop", "AE.ADBE Crop"],
            ["Crop", "Recortar", "Recorte", "Recorte (heredado)", "Crop (Legacy)"]
        );
    };

    /**
     * Obtiene las 4 propiedades de recorte intrínseco en Motion (Premiere Pro 2025/2026/2027)
     */
    SP.getIntrinsicMotionCropProps = function (motion) {
        if (!motion || !motion.properties || motion.properties.numItems < 11) {
            return null;
        }
        var pLeft = SP.findProperty(motion, ["Recortar hacia la izquierda", "Crop Left"], 7);
        var pTop = SP.findProperty(motion, ["Recortar hacia arriba", "Crop Top"], 8);
        var pRight = SP.findProperty(motion, ["Recortar hacia la derecha", "Crop Right"], 9);
        var pBottom = SP.findProperty(motion, ["Recortar hacia abajo", "Crop Bottom"], 10);
        if (!pLeft || !pTop || !pRight || !pBottom) {
            return null;
        }
        var ln = String(pLeft.displayName || "").toLowerCase();
        if (ln.indexOf("recort") === -1 && ln.indexOf("crop") === -1) {
            return null;
        }
        return { left: pLeft, top: pTop, right: pRight, bottom: pBottom };
    };

    /**
     * Busca una propiedad dentro de un componente por lista de displayNames o índice de respaldo
     */
    SP.findProperty = function (component, possibleNames, fallbackIndex) {
        if (!component || !component.properties) return null;
        var numProps = component.properties.numItems;
        for (var i = 0; i < numProps; i++) {
            var prop = component.properties[i];
            if (!prop) continue;
            var dName = String(prop.displayName || "").toLowerCase();
            for (var j = 0; j < possibleNames.length; j++) {
                if (dName === possibleNames[j].toLowerCase()) {
                    return prop;
                }
            }
        }
        if (fallbackIndex !== undefined && fallbackIndex >= 0 && fallbackIndex < numProps) {
            return component.properties[fallbackIndex];
        }
        return null;
    };

    /**
     * Encuentra el QEClip correspondiente en la pista QE por start.ticks
     */
    SP.findQeClip = function (qeTrack, clip) {
        if (!qeTrack || !clip) return null;
        var wantedStart = parseFloat(clip.start.ticks);
        var wantedSec = Number(clip.start.seconds || 0);
        var targetQeClip = null;
        var bestTickDiff = Infinity;

        for (var qi = 0; qi < qeTrack.numItems; qi++) {
            var cand = null;
            try {
                cand = qeTrack.getItemAt(qi);
            } catch (eItem) {}
            if (!cand || String(cand.type) !== "Clip") continue;
            try {
                if (cand.start && cand.start.ticks !== undefined) {
                    var diff = Math.abs(parseFloat(cand.start.ticks) - wantedStart);
                    if (diff < (SP.TICKS_PER_SECOND * 0.1) && diff < bestTickDiff) {
                        bestTickDiff = diff;
                        targetQeClip = cand;
                    }
                } else if (cand.start && cand.start.secs !== undefined) {
                    if (Math.abs(Number(cand.start.secs) - wantedSec) < 0.15) {
                        targetQeClip = cand;
                        break;
                    }
                }
            } catch (eTick) {}
        }
        return targetQeClip;
    };

    /**
     * Asegura que el clip tenga el efecto Crop / Recorte (heredado) mediante QE DOM
     */
    SP.ensureCropComponent = function (clip, trackIndex) {
        var existing = SP.getCropComponent(clip);
        if (existing) {
            return { comp: existing, error: null };
        }

        try {
            app.enableQE();
            var qeSeq = qe.project.getActiveSequence();
            if (!qeSeq) {
                return { comp: null, error: "QE no devolvió secuencia activa." };
            }

            var qeTrack = qeSeq.getVideoTrackAt(trackIndex);
            if (!qeTrack) {
                return { comp: null, error: "No se encontró pista QE V" + (trackIndex + 1) + "." };
            }

            var targetQeClip = SP.findQeClip(qeTrack, clip);
            if (!targetQeClip) {
                return { comp: null, error: "No se encontró el clip en QE por tiempo de inicio." };
            }

            var qeEffect = null;
            var tryNames = ["Recorte (heredado)", "Crop (Legacy)", "Recortar", "Crop", "Recorte"];
            for (var n = 0; n < tryNames.length; n++) {
                try {
                    qeEffect = qe.project.getVideoEffectByName(tryNames[n]);
                    if (qeEffect) break;
                } catch (eByName) {}
            }

            if (!qeEffect) {
                try {
                    var list = qe.project.getVideoEffectList();
                    var count = list && (typeof list.numItems !== "undefined" ? list.numItems : list.length);
                    for (var k = 0; k < count; k++) {
                        var entry = list[k];
                        var eName = typeof entry === "string" ? entry : (entry && entry.name ? String(entry.name) : "");
                        var lower = eName.toLowerCase();
                        if (
                            lower === "recortar" ||
                            lower === "crop" ||
                            lower === "recorte" ||
                            lower.indexOf("recorte (heredado)") !== -1 ||
                            lower.indexOf("crop (legacy)") !== -1
                        ) {
                            qeEffect = qe.project.getVideoEffectByName(eName);
                            if (qeEffect) break;
                        }
                    }
                } catch (eList) {}
            }

            if (!qeEffect) {
                return { comp: null, error: "No se encontró el efecto 'Recortar' / 'Recorte (heredado)' / 'Crop' en Premiere." };
            }

            targetQeClip.addVideoEffect(qeEffect);
        } catch (err) {
            return { comp: null, error: "Excepción al añadir Recortar: " + String(err) };
        }

        var added = SP.getCropComponent(clip);
        if (!added) {
            return { comp: null, error: "El efecto Recortar no apareció en el clip tras añadirlo." };
        }
        return { comp: added, error: null };
    };

    /**
     * Aplica recorte usando prioridad 1 (propiedades intrínsecas de Motion en Premiere 2025/2026/2027)
     * o prioridad 2 (efecto externo Crop / Recorte (heredado) en versiones anteriores).
     */
    SP.applyCropValues = function (clip, motion, trackIndex, cropLeft, cropTop, cropRight, cropBottom) {
        var intrinsic = SP.getIntrinsicMotionCropProps(motion);
        if (intrinsic) {
            intrinsic.left.setValue(cropLeft, true);
            intrinsic.top.setValue(cropTop, true);
            intrinsic.right.setValue(cropRight, true);
            intrinsic.bottom.setValue(cropBottom, true);

            // Si el clip tenía un componente externo AE.ADBE AECrop previo, ponerlo en 0 para no recortar dos veces
            var legacyComp = SP.getCropComponent(clip);
            if (legacyComp) {
                var pLegL = SP.findProperty(legacyComp, ["Left", "Izquierda"], 0);
                var pLegT = SP.findProperty(legacyComp, ["Top", "Arriba", "Superior"], 1);
                var pLegR = SP.findProperty(legacyComp, ["Right", "Derecha"], 2);
                var pLegB = SP.findProperty(legacyComp, ["Bottom", "Abajo", "Inferior"], 3);
                try { if (pLegL) pLegL.setValue(0, true); } catch (e0) {}
                try { if (pLegT) pLegT.setValue(0, true); } catch (e1) {}
                try { if (pLegR) pLegR.setValue(0, true); } catch (e2) {}
                try { if (pLegB) pLegB.setValue(0, true); } catch (e3) {}
            }

            return { ok: true, cropMode: "motion_intrinsic" };
        }

        var cropRes = SP.ensureCropComponent(clip, trackIndex);
        if (!cropRes.comp) {
            return {
                ok: false,
                error: cropRes.error || "No se pudo aplicar el efecto Recortar."
            };
        }

        var cropComp = cropRes.comp;
        var pCropLeft = SP.findProperty(cropComp, ["Left", "Izquierda"], 0);
        var pCropTop = SP.findProperty(cropComp, ["Top", "Arriba", "Superior"], 1);
        var pCropRight = SP.findProperty(cropComp, ["Right", "Derecha"], 2);
        var pCropBottom = SP.findProperty(cropComp, ["Bottom", "Abajo", "Inferior"], 3);
        var pCropZoom = SP.findProperty(cropComp, ["Zoom"], 4);

        if (pCropZoom) {
            try { pCropZoom.setValue(false, true); } catch (eZ) {}
        }
        if (pCropLeft) pCropLeft.setValue(cropLeft, true);
        if (pCropTop) pCropTop.setValue(cropTop, true);
        if (pCropRight) pCropRight.setValue(cropRight, true);
        if (pCropBottom) pCropBottom.setValue(cropBottom, true);

        return { ok: true, cropMode: "crop_effect" };
    };

    /**
     * Aplica la geometría exacta de una Caja [left, top, right, bottom] (0..1) a un clip
     * sin crear secuencias anidadas, incluyendo zoom, offsetX, offsetY, rotation y opacity.
     */
    SP.fitClipToBox = function (clip, trackIndex, seqW, seqH, box, framing) {
        var motion = SP.getMotionComponent(clip);
        if (!motion) {
            return { ok: false, error: "El clip no tiene componente Movimiento/Motion." };
        }

        var useSequencePrescale = Boolean(framing && framing.useSequencePrescale === true);
        var src = SP.getSourceDimensions(clip, seqW, seqH, useSequencePrescale);
        var srcW = src.width;
        var srcH = src.height;

        var extraZoom = (framing && framing.zoom !== undefined && Number(framing.zoom) >= 1.0) ? Number(framing.zoom) : 1.0;
        var offsetX = (framing && framing.offsetX !== undefined) ? Number(framing.offsetX) : 0;
        var offsetY = (framing && framing.offsetY !== undefined) ? Number(framing.offsetY) : 0;
        var rotation = (framing && framing.rotation !== undefined) ? Number(framing.rotation) : 0;
        var opacityVal = (framing && framing.opacity !== undefined) ? Math.max(0, Math.min(100, Number(framing.opacity))) : undefined;

        var boxLeftPx = Number(box.left) * seqW;
        var boxTopPx = Number(box.top) * seqH;
        var boxRightPx = Number(box.right) * seqW;
        var boxBottomPx = Number(box.bottom) * seqH;

        var boxW = Math.max(2, boxRightPx - boxLeftPx);
        var boxH = Math.max(2, boxBottomPx - boxTopPx);
        var centerX = (boxLeftPx + boxRightPx) * 0.5;
        var centerY = (boxTopPx + boxBottomPx) * 0.5;

        // Escala base para cubrir la celda
        var baseScaleX = (boxW / srcW) * 100;
        var baseScaleY = (boxH / srcH) * 100;
        var baseScale = Math.max(baseScaleX, baseScaleY) * extraZoom;

        // Compensación por paneo (offsetX, offsetY) para no dejar huecos negros en el borde opuesto
        var neededForPanX = ((boxW + (2 * Math.abs(offsetX))) / srcW) * 100;
        var neededForPanY = ((boxH + (2 * Math.abs(offsetY))) / srcH) * 100;
        var scale = Math.max(baseScale, neededForPanX, neededForPanY);

        // Compensación por rotación si rotation !== 0
        if (Math.abs(rotation) > 0.01) {
            var rad = (rotation * Math.PI) / 180;
            var cosA = Math.cos(rad);
            var sinA = Math.sin(rad);
            var rotFactor = 1 / Math.max(0.2, (Math.abs(cosA) * 0.7) + 0.3);
            var posXRot = centerX + offsetX;
            var posYRot = centerY + offsetY;
            var corners = [
                [boxLeftPx - posXRot, boxTopPx - posYRot],
                [boxRightPx - posXRot, boxTopPx - posYRot],
                [boxLeftPx - posXRot, boxBottomPx - posYRot],
                [boxRightPx - posXRot, boxBottomPx - posYRot]
            ];
            var maxHalfW = 0;
            var maxHalfH = 0;
            for (var c = 0; c < corners.length; c++) {
                var dx = corners[c][0];
                var dy = corners[c][1];
                var rx = Math.abs((dx * cosA) + (dy * sinA));
                var ry = Math.abs((-dx * sinA) + (dy * cosA));
                if (rx > maxHalfW) maxHalfW = rx;
                if (ry > maxHalfH) maxHalfH = ry;
            }
            var rotScaleX = ((2 * maxHalfW) / srcW) * 100;
            var rotScaleY = ((2 * maxHalfH) / srcH) * 100;
            scale = Math.max(scale * rotFactor, rotScaleX, rotScaleY);
        }

        var renderedW = srcW * (scale / 100);
        var renderedH = srcH * (scale / 100);

        var posX = centerX + offsetX;
        var posY = centerY + offsetY;

        var clipLeftPx = posX - (renderedW * 0.5);
        var clipRightPx = posX + (renderedW * 0.5);
        var clipTopPx = posY - (renderedH * 0.5);
        var clipBottomPx = posY + (renderedH * 0.5);

        var cropLeft = Math.max(0, Math.min(100, ((boxLeftPx - clipLeftPx) / renderedW) * 100));
        var cropRight = Math.max(0, Math.min(100, ((clipRightPx - boxRightPx) / renderedW) * 100));
        var cropTop = Math.max(0, Math.min(100, ((boxTopPx - clipTopPx) / renderedH) * 100));
        var cropBottom = Math.max(0, Math.min(100, ((clipBottomPx - boxBottomPx) / renderedH) * 100));

        // 1. Uniform Scale = true
        var pUniform = SP.findProperty(motion, ["Uniform Scale", "Escala uniforme"], 3);
        if (pUniform) {
            try { pUniform.setValue(true, true); } catch (eUni) {}
        }

        // 2. Anchor Point = [0.5, 0.5]
        var pAnchor = SP.findProperty(motion, ["Anchor Point", "Punto de anclaje"], 5);
        if (pAnchor) {
            try { pAnchor.setValue([0.5, 0.5], true); } catch (eAnc) {}
        }

        // 3. Position normalizada y Scale (Escala + Anchura de escala para evitar deformaciones)
        var normX = posX / seqW;
        var normY = posY / seqH;

        var pPos = SP.findProperty(motion, ["Position", "Posición"], 0);
        if (pPos) {
            pPos.setValue([normX, normY], true);
        }

        var pScale = SP.findProperty(motion, ["Scale", "Escala", "Scale Height", "Altura de escala"], 1);
        if (pScale) {
            pScale.setValue(scale, true);
        }

        var pScaleWidth = SP.findProperty(motion, ["Scale Width", "Anchura de escala"], 2);
        if (pScaleWidth) {
            try { pScaleWidth.setValue(scale, true); } catch (eSw) {}
        }

        // 4. Rotation
        var pRot = SP.findProperty(motion, ["Rotation", "Rotación"], 4);
        if (pRot) {
            try { pRot.setValue(rotation, true); } catch (eRot) {}
        }

        // 5. Opacity
        if (opacityVal !== undefined) {
            var opacityComp = SP.getOpacityComponent(clip);
            if (opacityComp) {
                var pOp = SP.findProperty(opacityComp, ["Opacity", "Opacidad"], 0);
                if (pOp) {
                    try { pOp.setValue(opacityVal, true); } catch (eOp) {}
                }
            }
        }

        // 6. Crop / Recorte (intrínseco en Motion o efecto heredado)
        var cropApply = SP.applyCropValues(clip, motion, trackIndex, cropLeft, cropTop, cropRight, cropBottom);
        if (!cropApply.ok) {
            return {
                ok: false,
                error: cropApply.error || "No se pudo aplicar el recorte."
            };
        }

        return {
            ok: true,
            srcW: srcW,
            srcH: srcH,
            cropMode: cropApply.cropMode,
            scale: Math.round(scale * 10) / 10,
            pos: [Math.round(normX * 1000) / 1000, Math.round(normY * 1000) / 1000],
            rotation: rotation,
            crop: {
                left: Math.round(cropLeft * 10) / 10,
                top: Math.round(cropTop * 10) / 10,
                right: Math.round(cropRight * 10) / 10,
                bottom: Math.round(cropBottom * 10) / 10
            }
        };
    };

    /**
     * Construye el descriptor completo de un clip
     */
    SP.buildClipDescriptor = function (item, trackIndex, trackName, seqW, seqH, playheadSec) {
        var startSec = Number(item.start.seconds || 0);
        var endSec = Number(item.end.seconds || 0);
        var inPointSec = 0;
        try { inPointSec = Number(item.inPoint.seconds || 0); } catch (eIn) {}

        var mediaPath = "";
        try {
            if (item.projectItem && typeof item.projectItem.getMediaPath === "function") {
                mediaPath = String(item.projectItem.getMediaPath() || "");
            }
        } catch (eMp) {}

        var srcDims = SP.getSourceDimensions(item, seqW || 1920, seqH || 1080, false);
        var relSec = (playheadSec >= startSec && playheadSec <= endSec)
            ? (playheadSec - startSec)
            : Math.min(1.0, Math.max(0, (endSec - startSec) * 0.5));
        var sourceTimeSec = Math.round((inPointSec + relSec) * 100) / 100;

        return {
            nodeId: String(item.nodeId || ""),
            name: String(item.name || "Clip"),
            trackIndex: trackIndex,
            trackLabel: "V" + (trackIndex + 1),
            trackName: trackName,
            startTicks: String(item.start.ticks),
            endTicks: String(item.end.ticks),
            durationSec: Math.round((endSec - startSec) * 10) / 10,
            mediaPath: mediaPath,
            sourceTimeSec: sourceTimeSec,
            sourceWidth: srcDims.width,
            sourceHeight: srcDims.height
        };
    };

    /**
     * Obtiene los clips de vídeo activos bajo el Playhead
     */
    SP.getClipsUnderPlayhead = function (seq, seqW, seqH, playheadSec) {
        var playheadTicks = parseFloat(seq.getPlayerPosition().ticks);
        var eps = 100;
        var found = [];

        for (var t = 0; t < seq.videoTracks.numTracks; t++) {
            var track = seq.videoTracks[t];
            var trackName = String(track.name || ("V" + (t + 1)));
            for (var c = 0; c < track.clips.numItems; c++) {
                var item = track.clips[c];
                if (!item || Number(item.type) === 2) continue;
                try {
                    if (item.disabled === true) continue;
                } catch (eDis) {}

                var clipName = String(item.name || "Clip");
                if (clipName.indexOf(SP.OVERLAY_PREFIX) === 0) continue;

                var sTicks = parseFloat(item.start.ticks);
                var eTicks = parseFloat(item.end.ticks);
                if (playheadTicks >= (sTicks - eps) && playheadTicks < (eTicks - eps)) {
                    found.push(SP.buildClipDescriptor(item, t, trackName, seqW, seqH, playheadSec));
                }
            }
        }
        return found;
    };

    /**
     * Lee la secuencia activa y devuelve hasta 8 clips de vídeo (selección manual o bajo cabezal)
     */
    SP.getSelectionState = function (allowPlayhead) {
        try {
            if (!app.project || !app.project.activeSequence) {
                return SP.toJSON({
                    ok: false,
                    error: "No hay ninguna secuencia activa en Premiere Pro."
                });
            }

            var seq = app.project.activeSequence;
            var width = Number(seq.frameSizeHorizontal);
            var height = Number(seq.frameSizeVertical);
            var isVertical = height > width;
            var aspectLabel = SP.getAspectLabel(width, height);

            var playheadSec = 0;
            try {
                playheadSec = Math.round(Number(seq.getPlayerPosition().seconds) * 100) / 100;
            } catch (ePh) {}

            var rawSelection = seq.getSelection();
            var videoClips = [];
            var sourceMode = "selection";

            if (rawSelection && rawSelection.length > 0) {
                for (var i = 0; i < rawSelection.length; i++) {
                    var item = rawSelection[i];
                    if (!item) continue;
                    var clipName = String(item.name || "Clip");
                    if (clipName.indexOf(SP.OVERLAY_PREFIX) === 0) continue;

                    if (String(item.mediaType) === "Video" && Number(item.type) !== 2) {
                        var trackInfo = SP.findVideoTrackForClip(seq, item);
                        videoClips.push(
                            SP.buildClipDescriptor(item, trackInfo.trackIndex, trackInfo.trackName, width, height, playheadSec)
                        );
                    }
                }
            }

            if (videoClips.length === 0 && allowPlayhead !== false) {
                videoClips = SP.getClipsUnderPlayhead(seq, width, height, playheadSec);
                sourceMode = videoClips.length > 0 ? "playhead" : "none";
            } else if (videoClips.length === 0) {
                sourceMode = "none";
            }

            videoClips.sort(function (a, b) {
                if (b.trackIndex !== a.trackIndex) {
                    return b.trackIndex - a.trackIndex;
                }
                return parseFloat(a.startTicks) - parseFloat(b.startTicks);
            });

            var totalDetected = videoClips.length;
            if (videoClips.length > 8) {
                videoClips = videoClips.slice(0, 8);
            }

            return SP.toJSON({
                ok: true,
                version: SP.VERSION,
                sourceMode: sourceMode,
                playheadSeconds: Math.round(playheadSec * 10) / 10,
                sequence: {
                    name: String(seq.name),
                    width: width,
                    height: height,
                    isVertical: isVertical,
                    aspectLabel: aspectLabel,
                    videoTrackCount: Number(seq.videoTracks.numTracks)
                },
                selectedCount: videoClips.length,
                totalDetectedCount: totalDetected,
                clips: videoClips
            });
        } catch (err) {
            return SP.toJSON({
                ok: false,
                error: "Error leyendo selección: " + String(err)
            });
        }
    };

    /**
     * Salta el cabezal al corte anterior ("prev") o siguiente ("next")
     */
    SP.navigateCut = function (direction) {
        try {
            if (!app.project || !app.project.activeSequence) {
                return SP.toJSON({ ok: false, error: "Sin secuencia activa." });
            }

            var seq = app.project.activeSequence;
            var curTicks = parseFloat(seq.getPlayerPosition().ticks);
            var minGapTicks = SP.TICKS_PER_SECOND * 0.04;

            var cutPoints = [0];
            for (var t = 0; t < seq.videoTracks.numTracks; t++) {
                var track = seq.videoTracks[t];
                for (var c = 0; c < track.clips.numItems; c++) {
                    var clip = track.clips[c];
                    if (!clip || Number(clip.type) === 2) continue;
                    var cName = String(clip.name || "");
                    if (cName.indexOf(SP.OVERLAY_PREFIX) === 0) continue;

                    var sTicks = parseFloat(clip.start.ticks);
                    var eTicks = parseFloat(clip.end.ticks);
                    if (isFinite(sTicks)) cutPoints.push(sTicks);
                    if (isFinite(eTicks)) cutPoints.push(eTicks);

                    try { clip.setSelected(false, false); } catch (eDesel) {}
                }
            }

            cutPoints.sort(function (a, b) { return a - b; });

            var uniqueCuts = [];
            for (var i = 0; i < cutPoints.length; i++) {
                if (uniqueCuts.length === 0 || Math.abs(cutPoints[i] - uniqueCuts[uniqueCuts.length - 1]) > minGapTicks) {
                    uniqueCuts.push(cutPoints[i]);
                }
            }

            var targetTicks = curTicks;
            if (direction === "next") {
                for (var n = 0; n < uniqueCuts.length; n++) {
                    if (uniqueCuts[n] > curTicks + minGapTicks) {
                        targetTicks = uniqueCuts[n];
                        break;
                    }
                }
            } else {
                for (var p = uniqueCuts.length - 1; p >= 0; p--) {
                    if (uniqueCuts[p] < curTicks - minGapTicks) {
                        targetTicks = uniqueCuts[p];
                        break;
                    }
                }
            }

            seq.setPlayerPosition(String(Math.round(targetTicks + 500)));
            return SP.getSelectionState(true);
        } catch (err) {
            return SP.toJSON({ ok: false, error: "Error navegando al corte: " + String(err) });
        }
    };

    /**
     * Busca o crea la bandeja _Splitz_Assets en el panel de Proyecto
     */
    SP.getOrCreateAssetBin = function () {
        var root = app.project.rootItem;
        for (var i = 0; i < root.children.numItems; i++) {
            var child = root.children[i];
            if (child && Number(child.type) === 2 && String(child.name) === SP.ASSET_BIN_NAME) {
                return child;
            }
        }
        try {
            return root.createBin(SP.ASSET_BIN_NAME);
        } catch (e) {
            return root;
        }
    };

    /**
     * Asegura que exista la pista de vídeo con índice targetTrackIndex
     */
    SP.ensureVideoTrackExists = function (seq, targetTrackIndex) {
        while (seq.videoTracks.numTracks <= targetTrackIndex) {
            var beforeCount = seq.videoTracks.numTracks;
            try {
                if (typeof seq.addTracks === "function") {
                    seq.addTracks(1, 0);
                }
            } catch (eDomAdd) {}

            if (seq.videoTracks.numTracks <= beforeCount) {
                try {
                    app.enableQE();
                    var qeSeq = qe.project.getActiveSequence();
                    if (qeSeq && typeof qeSeq.addTracks === "function") {
                        qeSeq.addTracks(1, seq.videoTracks.numTracks, 0, 1, seq.audioTracks.numTracks, 0, 0);
                    }
                } catch (eQeAdd) {}
            }

            if (seq.videoTracks.numTracks <= beforeCount) {
                break;
            }
        }
        return seq.videoTracks.numTracks > targetTrackIndex;
    };

    /**
     * Busca un ProjectItem dentro de una bandeja por ruta o nombre
     */
    SP.findProjectItemInBin = function (bin, filePath, fileName) {
        var normTarget = String(filePath).replace(/\\/g, "/").toLowerCase();
        for (var i = bin.children.numItems - 1; i >= 0; i--) {
            var item = bin.children[i];
            if (!item) continue;
            try {
                var mp = String(item.getMediaPath() || "").replace(/\\/g, "/").toLowerCase();
                if (mp && mp === normTarget) return item;
            } catch (eMp) {}
            if (fileName && String(item.name) === fileName) {
                return item;
            }
        }
        return null;
    };

    /**
     * Elimina cualquier clip SPLITZ_Overlay_ que solape [minStartTicks, maxEndTicks]
     */
    SP.clearExistingOverlaysInRange = function (seq, minStartTicks, maxEndTicks) {
        var removed = 0;
        for (var t = 0; t < seq.videoTracks.numTracks; t++) {
            var track = seq.videoTracks[t];
            for (var c = track.clips.numItems - 1; c >= 0; c--) {
                var clip = track.clips[c];
                if (!clip) continue;
                var cName = String(clip.name || "");
                if (cName.indexOf(SP.OVERLAY_PREFIX) !== 0) continue;

                var cStart = parseFloat(clip.start.ticks);
                var cEnd = parseFloat(clip.end.ticks);
                if (cStart < (maxEndTicks - 1) && cEnd > (minStartTicks + 1)) {
                    try {
                        clip.remove(false, false);
                        removed++;
                    } catch (eRem) {}
                }
            }
        }
        return removed;
    };

    /**
     * Calcula rango [minStartTicks, maxEndTicks] y pista más alta ocupada por los targets
     */
    SP.computeRangeFromTargets = function (seq, targets) {
        var minStartTicks = Infinity;
        var maxEndTicks = -Infinity;
        var maxCamTrack = -1;
        var resolvedCount = 0;

        for (var i = 0; i < targets.length; i++) {
            var t = targets[i];
            var res = SP.resolveTimelineClip(seq, t.trackIndex, t.nodeId, t.startTicks);
            if (res && res.clip) {
                var sTicks = parseFloat(res.clip.start.ticks);
                var eTicks = parseFloat(res.clip.end.ticks);
                if (sTicks < minStartTicks) minStartTicks = sTicks;
                if (eTicks > maxEndTicks) maxEndTicks = eTicks;
                if (res.trackIndex > maxCamTrack) maxCamTrack = res.trackIndex;
                resolvedCount++;
            }
        }

        if (resolvedCount > 0 && isFinite(minStartTicks) && isFinite(maxEndTicks)) {
            for (var vt = 0; vt < seq.videoTracks.numTracks; vt++) {
                var tr = seq.videoTracks[vt];
                for (var cc = 0; cc < tr.clips.numItems; cc++) {
                    var cl = tr.clips[cc];
                    if (!cl) continue;
                    if (String(cl.name || "").indexOf(SP.OVERLAY_PREFIX) === 0) continue;
                    var cs = parseFloat(cl.start.ticks);
                    var ce = parseFloat(cl.end.ticks);
                    if (cs < (maxEndTicks - 100) && ce > (minStartTicks + 100)) {
                        if (vt > maxCamTrack) maxCamTrack = vt;
                    }
                }
            }
        }

        return {
            ok: resolvedCount > 0 && isFinite(minStartTicks) && isFinite(maxEndTicks),
            minStartTicks: minStartTicks,
            maxEndTicks: maxEndTicks,
            maxCamTrack: maxCamTrack
        };
    };

    /**
     * Importa y coloca el PNG de bordes/esquinas redondeadas/fondo sobre las pistas activas
     */
    SP.applyStyleOverlayInternal = function (seq, payload) {
        var pngPath = payload && payload.overlayPngPath ? String(payload.overlayPngPath) : "";
        var fileName = payload && payload.overlayFileName ? String(payload.overlayFileName) : "";
        var targets = payload && payload.targets ? payload.targets : [];

        if (!pngPath) {
            return { ok: false, error: "Ruta de overlay PNG vacía." };
        }
        if (!targets.length) {
            return { ok: false, error: "No hay clips destino para el overlay." };
        }

        var range = SP.computeRangeFromTargets(seq, targets);
        if (!range.ok) {
            return { ok: false, error: "No se pudo resolver el rango temporal de los clips." };
        }

        var assetBin = SP.getOrCreateAssetBin();
        var projectItem = SP.findProjectItemInBin(assetBin, pngPath, fileName);
        if (!projectItem) {
            var importOk = app.project.importFiles([pngPath], true, assetBin, false);
            if (!importOk) {
                return { ok: false, error: "Premiere no pudo importar el overlay PNG." };
            }
            projectItem = SP.findProjectItemInBin(assetBin, pngPath, fileName);
        } else {
            try { projectItem.refreshMedia(); } catch (eRef) {}
        }

        if (!projectItem) {
            return { ok: false, error: "No se encontró el overlay importado en la bandeja." };
        }

        var overlayTrackIndex = range.maxCamTrack + 1;
        var trackReady = SP.ensureVideoTrackExists(seq, overlayTrackIndex);
        if (!trackReady) {
            return { ok: false, error: "No se pudo crear la pista V" + (overlayTrackIndex + 1) + "." };
        }

        SP.clearExistingOverlaysInRange(seq, range.minStartTicks, range.maxEndTicks);

        var overlayTrack = seq.videoTracks[overlayTrackIndex];
        var startTicksStr = String(Math.round(range.minStartTicks));
        var endTicksStr = String(Math.round(range.maxEndTicks));

        overlayTrack.overwriteClip(projectItem, startTicksStr);

        var placedClip = null;
        for (var c = 0; c < overlayTrack.clips.numItems; c++) {
            var cand = overlayTrack.clips[c];
            if (!cand) continue;
            if (Math.abs(parseFloat(cand.start.ticks) - range.minStartTicks) < (SP.TICKS_PER_SECOND * 0.2)) {
                if (String(cand.name || "").indexOf(SP.OVERLAY_PREFIX) === 0 || cand.projectItem === projectItem) {
                    placedClip = cand;
                    break;
                }
            }
        }

        if (placedClip) {
            try {
                var newEnd = new Time();
                newEnd.ticks = endTicksStr;
                placedClip.end = newEnd;
            } catch (eTime) {
                try { placedClip.end = endTicksStr; } catch (eTime2) {}
            }

            var motion = SP.getMotionComponent(placedClip);
            if (motion) {
                var pPos = SP.findProperty(motion, ["Position", "Posición"], 0);
                if (pPos) pPos.setValue([0.5, 0.5], true);
                var pScale = SP.findProperty(motion, ["Scale", "Escala", "Scale Height", "Altura de escala"], 1);
                if (pScale) pScale.setValue(100, true);
            }

            try { placedClip.setSelected(false, true); } catch (eSel0) {}
        }

        return {
            ok: true,
            trackLabel: "V" + (overlayTrackIndex + 1)
        };
    };

    /**
     * Endpoint público para aplicar solo overlay PNG
     */
    SP.applyStyleOverlay = function (payload) {
        try {
            if (!app.project || !app.project.activeSequence) {
                return SP.toJSON({ ok: false, error: "Sin secuencia activa." });
            }
            var seq = app.project.activeSequence;
            var res = SP.applyStyleOverlayInternal(seq, payload);
            if (!res.ok) {
                return SP.toJSON(res);
            }
            return SP.toJSON({
                ok: true,
                trackLabel: res.trackLabel,
                message: "Overlay de estilo aplicado en " + res.trackLabel + "."
            });
        } catch (err) {
            return SP.toJSON({ ok: false, error: "Error aplicando overlay: " + String(err) });
        }
    };

    /**
     * Endpoint público para eliminar overlays en el rango de los clips (o bajo playhead)
     */
    SP.removeStyleOverlay = function (targets) {
        try {
            if (!app.project || !app.project.activeSequence) {
                return SP.toJSON({ ok: false, error: "Sin secuencia activa." });
            }
            var seq = app.project.activeSequence;
            var minStartTicks = Infinity;
            var maxEndTicks = -Infinity;

            if (targets && targets.length > 0) {
                var range = SP.computeRangeFromTargets(seq, targets);
                if (range.ok) {
                    minStartTicks = range.minStartTicks;
                    maxEndTicks = range.maxEndTicks;
                }
            }

            if (!isFinite(minStartTicks) || !isFinite(maxEndTicks)) {
                var phTicks = parseFloat(seq.getPlayerPosition().ticks);
                minStartTicks = phTicks - 100;
                maxEndTicks = phTicks + 100;
            }

            var removedCount = SP.clearExistingOverlaysInRange(seq, minStartTicks, maxEndTicks);
            return SP.toJSON({
                ok: true,
                removedCount: removedCount,
                message: removedCount > 0 ? ("Overlay eliminado (" + removedCount + ").") : "No había overlays activos."
            });
        } catch (err) {
            return SP.toJSON({ ok: false, error: String(err) });
        }
    };

    /**
     * Aplica el Split completo: ajusta cada clip a su box y sincroniza/limpia el overlay PNG
     */
    SP.applySplit = function (payload) {
        try {
            if (!app.project || !app.project.activeSequence) {
                return SP.toJSON({ ok: false, error: "Sin secuencia activa." });
            }

            var seq = app.project.activeSequence;
            var seqW = Number(seq.frameSizeHorizontal);
            var seqH = Number(seq.frameSizeVertical);

            var targets = payload && payload.targets ? payload.targets : [];
            if (!targets.length) {
                return SP.toJSON({ ok: false, error: "No se recibieron clips para aplicar el Split." });
            }

            var details = [];
            for (var i = 0; i < targets.length; i++) {
                var t = targets[i];
                var resolved = SP.resolveTimelineClip(seq, t.trackIndex, t.nodeId, t.startTicks);
                if (!resolved || !resolved.clip) {
                    return SP.toJSON({
                        ok: false,
                        error: "No se encontró el clip del Frame " + (i + 1) + " en la pista V" + (t.trackIndex + 1) + "."
                    });
                }

                var fit = SP.fitClipToBox(resolved.clip, resolved.trackIndex, seqW, seqH, t.box, t.framing);
                if (!fit.ok) {
                    return SP.toJSON({
                        ok: false,
                        error: "Frame " + (i + 1) + ": " + fit.error
                    });
                }
                details.push(fit);
            }

            var overlayTrackLabel = null;
            var overlayPngPath = payload && payload.overlayPngPath ? String(payload.overlayPngPath) : "";
            if (overlayPngPath) {
                var ovRes = SP.applyStyleOverlayInternal(seq, payload);
                if (!ovRes.ok) {
                    return SP.toJSON({
                        ok: false,
                        error: "Clips ajustados, pero falló el overlay: " + ovRes.error
                    });
                }
                overlayTrackLabel = ovRes.trackLabel;
            } else {
                var range = SP.computeRangeFromTargets(seq, targets);
                if (range.ok) {
                    SP.clearExistingOverlaysInRange(seq, range.minStartTicks, range.maxEndTicks);
                }
            }

            return SP.toJSON({
                ok: true,
                appliedCount: details.length,
                overlayTrackLabel: overlayTrackLabel,
                sequence: {
                    name: String(seq.name),
                    width: seqW,
                    height: seqH,
                    isVertical: seqH > seqW,
                    aspectLabel: SP.getAspectLabel(seqW, seqH)
                },
                details: details,
                message: overlayTrackLabel
                    ? ("Split aplicado a " + details.length + " clips + estilo en " + overlayTrackLabel + ".")
                    : ("Split aplicado a " + details.length + " clips (Modo Recorte Puro).")
            });
        } catch (err) {
            return SP.toJSON({
                ok: false,
                error: "Error aplicando Split: " + String(err)
            });
        }
    };

    /**
     * Cambia la resolución de la secuencia activa (si se indica targetWidth/targetHeight)
     * y opcionalmente reconstruye el Split al nuevo aspect ratio (Función REBUILD).
     */
    SP.rebuildForAspectRatio = function (payload) {
        try {
            if (!app.project || !app.project.activeSequence) {
                return SP.toJSON({ ok: false, error: "Sin secuencia activa." });
            }

            var seq = app.project.activeSequence;
            var curW = Number(seq.frameSizeHorizontal);
            var curH = Number(seq.frameSizeVertical);

            var targetW = payload && payload.targetWidth ? Number(payload.targetWidth) : 0;
            var targetH = payload && payload.targetHeight ? Number(payload.targetHeight) : 0;

            if (targetW > 0 && targetH > 0 && (curW !== targetW || curH !== targetH)) {
                var settings = seq.getSettings();
                if (!settings) {
                    return SP.toJSON({ ok: false, error: "No se pudieron leer los ajustes de secuencia." });
                }
                settings.videoFrameWidth = targetW;
                settings.videoFrameHeight = targetH;
                seq.setSettings(settings);
            }

            var newW = Number(seq.frameSizeHorizontal);
            var newH = Number(seq.frameSizeVertical);

            if (payload && payload.targets && payload.targets.length > 0 && !payload.resizeOnly) {
                return SP.applySplit(payload);
            }

            return SP.toJSON({
                ok: true,
                sequence: {
                    name: String(seq.name),
                    width: newW,
                    height: newH,
                    isVertical: newH > newW,
                    aspectLabel: SP.getAspectLabel(newW, newH)
                },
                message: "Secuencia actualizada a " + newW + "x" + newH + " (" + SP.getAspectLabel(newW, newH) + ")."
            });
        } catch (err) {
            return SP.toJSON({
                ok: false,
                error: "Error en Rebuild de secuencia: " + String(err)
            });
        }
    };

    SP.rebuildSequenceAspect = SP.rebuildForAspectRatio;

    /**
     * Restablece Motion (escala ajustada a secuencia para 4K/1080p, centrado, rotación 0),
     * Opacity (100%) y Crop intrínseco/heredado (0%) en los clips y elimina overlays en su rango.
     */
    SP.resetClips = function (targets) {
        try {
            if (!app.project || !app.project.activeSequence) {
                return SP.toJSON({ ok: false, error: "Sin secuencia activa." });
            }

            var seq = app.project.activeSequence;
            var seqW = Number(seq.frameSizeHorizontal);
            var seqH = Number(seq.frameSizeVertical);
            var count = 0;

            if (targets && targets.length) {
                for (var i = 0; i < targets.length; i++) {
                    var t = targets[i];
                    var resolved = SP.resolveTimelineClip(seq, t.trackIndex, t.nodeId, t.startTicks);
                    if (!resolved || !resolved.clip) continue;

                    var srcDims = SP.getSourceDimensions(resolved.clip, seqW, seqH, false);
                    var fitScale = Math.min((seqW / srcDims.width) * 100, (seqH / srcDims.height) * 100);

                    var motion = SP.getMotionComponent(resolved.clip);
                    if (motion) {
                        var pUniform = SP.findProperty(motion, ["Uniform Scale", "Escala uniforme"], 3);
                        if (pUniform) { try { pUniform.setValue(true, true); } catch (eU) {} }
                        var pAnchor = SP.findProperty(motion, ["Anchor Point", "Punto de anclaje"], 5);
                        if (pAnchor) { try { pAnchor.setValue([0.5, 0.5], true); } catch (eA) {} }
                        var pPos = SP.findProperty(motion, ["Position", "Posición"], 0);
                        if (pPos) pPos.setValue([0.5, 0.5], true);
                        var pScale = SP.findProperty(motion, ["Scale", "Escala", "Scale Height", "Altura de escala"], 1);
                        if (pScale) pScale.setValue(fitScale, true);
                        var pScaleW = SP.findProperty(motion, ["Scale Width", "Anchura de escala"], 2);
                        if (pScaleW) { try { pScaleW.setValue(fitScale, true); } catch (eSw) {} }
                        var pRot = SP.findProperty(motion, ["Rotation", "Rotación"], 4);
                        if (pRot) { try { pRot.setValue(0, true); } catch (eR) {} }

                        var intrinsicCrop = SP.getIntrinsicMotionCropProps(motion);
                        if (intrinsicCrop) {
                            try { intrinsicCrop.left.setValue(0, true); } catch (eIc0) {}
                            try { intrinsicCrop.top.setValue(0, true); } catch (eIc1) {}
                            try { intrinsicCrop.right.setValue(0, true); } catch (eIc2) {}
                            try { intrinsicCrop.bottom.setValue(0, true); } catch (eIc3) {}
                        }
                    }

                    var opComp = SP.getOpacityComponent(resolved.clip);
                    if (opComp) {
                        var pOp = SP.findProperty(opComp, ["Opacity", "Opacidad"], 0);
                        if (pOp) { try { pOp.setValue(100, true); } catch (eO) {} }
                    }

                    var cropComp = SP.getCropComponent(resolved.clip);
                    if (cropComp) {
                        for (var p = 0; p < 4 && p < cropComp.properties.numItems; p++) {
                            try { cropComp.properties[p].setValue(0, true); } catch (eC) {}
                        }
                    }
                    count++;
                }

                var range = SP.computeRangeFromTargets(seq, targets);
                if (range.ok) {
                    SP.clearExistingOverlaysInRange(seq, range.minStartTicks, range.maxEndTicks);
                }
            }

            return SP.toJSON({
                ok: true,
                resetCount: count,
                message: count + " clip(s) restablecido(s) a pantalla completa sin recorte."
            });
        } catch (err) {
            return SP.toJSON({ ok: false, error: String(err) });
        }
    };

    /**
     * Exporta miniaturas PNG limpias de los clips usando QE exportFramePNG
     * (respaldo infalible para ProRes/MXF/BRAW/secuencias anidadas/gráficos).
     */
    SP.exportThumbnails = function (payload) {
        try {
            if (!app.project || !app.project.activeSequence) {
                return SP.toJSON({ ok: false, error: "Sin secuencia activa." });
            }

            var seq = app.project.activeSequence;
            var seqW = Number(seq.frameSizeHorizontal);
            var seqH = Number(seq.frameSizeVertical);

            app.enableQE();
            var qeSeq = qe.project.getActiveSequence();
            if (!qeSeq || !qeSeq.CTI) {
                return SP.toJSON({ ok: false, error: "QE no disponible." });
            }

            var savedPlayheadTicks = String(seq.getPlayerPosition().ticks);
            var targets = (payload && payload.targets) ? payload.targets : [];
            var exported = [];

            for (var i = 0; i < targets.length; i++) {
                var t = targets[i];
                var res = SP.resolveTimelineClip(seq, t.trackIndex, t.nodeId, t.startTicks);
                if (!res || !res.clip) continue;

                var clip = res.clip;
                var trIdx = res.trackIndex;
                var outPath = String(t.outPath || "");
                if (!outPath) continue;

                // Si el cabezal está fuera del clip, mover temporalmente al punto medio del clip
                var curPh = parseFloat(seq.getPlayerPosition().ticks);
                var cStart = parseFloat(clip.start.ticks);
                var cEnd = parseFloat(clip.end.ticks);
                if (curPh < cStart || curPh >= cEnd) {
                    var midTicks = Math.round(cStart + ((cEnd - cStart) * 0.5));
                    seq.setPlayerPosition(String(midTicks));
                }

                var ctiTimecode = String(qeSeq.CTI.timecode);

                // Silenciar temporalmente pistas superiores
                var savedMute = [];
                for (var vt = trIdx + 1; vt < seq.videoTracks.numTracks; vt++) {
                    try {
                        savedMute[vt] = seq.videoTracks[vt].isMuted();
                        seq.videoTracks[vt].setMute(1);
                    } catch (eM) {}
                }

                // Guardar Motion, Opacity y Crop actuales (incluyendo recorte intrínseco en Motion)
                var motion = SP.getMotionComponent(clip);
                var pPos = motion ? SP.findProperty(motion, ["Position", "Posición"], 0) : null;
                var pScale = motion ? SP.findProperty(motion, ["Scale", "Escala", "Scale Height", "Altura de escala"], 1) : null;
                var pScaleW = motion ? SP.findProperty(motion, ["Scale Width", "Anchura de escala"], 2) : null;
                var pRot = motion ? SP.findProperty(motion, ["Rotation", "Rotación"], 4) : null;
                var savedPos = pPos ? pPos.getValue() : null;
                var savedScale = pScale ? pScale.getValue() : null;
                var savedScaleW = pScaleW ? pScaleW.getValue() : null;
                var savedRot = pRot ? pRot.getValue() : null;

                var intrinsicCrop = motion ? SP.getIntrinsicMotionCropProps(motion) : null;
                var savedICL = intrinsicCrop ? intrinsicCrop.left.getValue() : 0;
                var savedICT = intrinsicCrop ? intrinsicCrop.top.getValue() : 0;
                var savedICR = intrinsicCrop ? intrinsicCrop.right.getValue() : 0;
                var savedICB = intrinsicCrop ? intrinsicCrop.bottom.getValue() : 0;

                var opComp = SP.getOpacityComponent(clip);
                var pOp = opComp ? SP.findProperty(opComp, ["Opacity", "Opacidad"], 0) : null;
                var savedOp = pOp ? pOp.getValue() : null;

                var cropComp = SP.getCropComponent(clip);
                var pCL = cropComp ? SP.findProperty(cropComp, ["Left", "Izquierda"], 0) : null;
                var pCT = cropComp ? SP.findProperty(cropComp, ["Top", "Arriba", "Superior"], 1) : null;
                var pCR = cropComp ? SP.findProperty(cropComp, ["Right", "Derecha"], 2) : null;
                var pCB = cropComp ? SP.findProperty(cropComp, ["Bottom", "Abajo", "Inferior"], 3) : null;
                var savedCL = pCL ? pCL.getValue() : 0;
                var savedCT = pCT ? pCT.getValue() : 0;
                var savedCR = pCR ? pCR.getValue() : 0;
                var savedCB = pCB ? pCB.getValue() : 0;

                var srcDims = SP.getSourceDimensions(clip, seqW, seqH, false);
                var fitScale = Math.min((seqW / srcDims.width) * 100, (seqH / srcDims.height) * 100);

                try {
                    if (pPos) pPos.setValue([0.5, 0.5], true);
                    if (pScale) pScale.setValue(fitScale, true);
                    if (pScaleW) { try { pScaleW.setValue(fitScale, true); } catch (eSw0) {} }
                    if (pRot) pRot.setValue(0, true);
                    if (pOp) pOp.setValue(100, true);
                    if (intrinsicCrop) {
                        intrinsicCrop.left.setValue(0, true);
                        intrinsicCrop.top.setValue(0, true);
                        intrinsicCrop.right.setValue(0, true);
                        intrinsicCrop.bottom.setValue(0, true);
                    }
                    if (pCL) pCL.setValue(0, true);
                    if (pCT) pCT.setValue(0, true);
                    if (pCR) pCR.setValue(0, true);
                    if (pCB) pCB.setValue(0, true);

                    qeSeq.exportFramePNG(ctiTimecode, outPath);
                    exported.push({
                        slot: t.slot,
                        outPath: outPath,
                        sourceWidth: srcDims.width,
                        sourceHeight: srcDims.height
                    });
                } catch (eExp) {} finally {
                    try {
                        if (pPos && savedPos) pPos.setValue(savedPos, true);
                        if (pScale && savedScale !== null) pScale.setValue(savedScale, true);
                        if (pScaleW && savedScaleW !== null) { try { pScaleW.setValue(savedScaleW, true); } catch (eSwR) {} }
                        if (pRot && savedRot !== null) pRot.setValue(savedRot, true);
                        if (pOp && savedOp !== null) pOp.setValue(savedOp, true);
                        if (intrinsicCrop) {
                            intrinsicCrop.left.setValue(savedICL, true);
                            intrinsicCrop.top.setValue(savedICT, true);
                            intrinsicCrop.right.setValue(savedICR, true);
                            intrinsicCrop.bottom.setValue(savedICB, true);
                        }
                        if (pCL) pCL.setValue(savedCL, true);
                        if (pCT) pCT.setValue(savedCT, true);
                        if (pCR) pCR.setValue(savedCR, true);
                        if (pCB) pCB.setValue(savedCB, true);
                    } catch (eRest) {}

                    for (var vt2 = trIdx + 1; vt2 < seq.videoTracks.numTracks; vt2++) {
                        try {
                            seq.videoTracks[vt2].setMute(savedMute[vt2] ? 1 : 0);
                        } catch (eM2) {}
                    }
                }
            }

            try {
                seq.setPlayerPosition(savedPlayheadTicks);
            } catch (ePhRest) {}

            return SP.toJSON({
                ok: true,
                exported: exported
            });
        } catch (err) {
            return SP.toJSON({ ok: false, error: String(err) });
        }
    };

    // Funciones puente globales para invocación directa
    $.global.Splitz_getSelectionState = SP.getSelectionState;
    $.global.Splitz_applySplit = SP.applySplit;
    $.global.Splitz_resetClips = SP.resetClips;
    $.global.Splitz_applyStyleOverlay = SP.applyStyleOverlay;
    $.global.Splitz_removeStyleOverlay = SP.removeStyleOverlay;
    $.global.Splitz_rebuildSequenceAspect = SP.rebuildForAspectRatio;
    $.global.Splitz_exportThumbnails = SP.exportThumbnails;
    $.global.Splitz_navigateCut = SP.navigateCut;
})();
