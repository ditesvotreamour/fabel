import React, { useEffect, useMemo, useState } from "react";
import {
  exportStorybookToMp4,
  ExportVideoResult,
  VideoAspectRatio,
} from "../services/videoExporter";
import { Storybook } from "../types";

interface VideoExportModalProps {
  storybook: Storybook;
  onClose: () => void;
  onStorybookUpdated: (updated: Storybook) => void;
}

export const VideoExportModal: React.FC<VideoExportModalProps> = ({
  storybook,
  onClose,
  onStorybookUpdated,
}) => {
  const [aspectRatio, setAspectRatio] = useState<VideoAspectRatio>("16:9");
  const [includeAudio, setIncludeAudio] = useState<boolean>(true);
  const [maxShotDurationSec, setMaxShotDurationSec] = useState<number>(4);
  const [exportScope, setExportScope] = useState<string>("all");
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [progressLabel, setProgressLabel] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<ExportVideoResult | null>(null);

  // Build chunked part options when storybook has > 3 folios (e.g. 10-babak epic 15-20 min)
  const scopeOptions = useMemo(() => {
    const total = storybook.pages.length;
    const opts: Array<{ id: string; label: string; indices?: number[] }> = [
      { id: "all", label: `Seluruh Cerita (${total} Babak)` },
    ];
    if (total > 3) {
      const chunkSize = 3;
      let part = 1;
      for (let start = 0; start < total; start += chunkSize) {
        const end = Math.min(total - 1, start + chunkSize - 1);
        const indices: number[] = [];
        for (let i = start; i <= end; i++) indices.push(i);
        opts.push({
          id: `part-${part}`,
          label: `Bagian ${part} (Babak ${start + 1}–${end + 1})`,
          indices,
        });
        part++;
      }
    }
    return opts;
  }, [storybook.pages.length]);

  const selectedScopeObj =
    scopeOptions.find((o) => o.id === exportScope) || scopeOptions[0];

  const visualStats = useMemo(() => {
    const targetPages = selectedScopeObj?.indices
      ? selectedScopeObj.indices.map((i) => storybook.pages[i]).filter(Boolean)
      : storybook.pages;
    const imgs = new Set<string>();
    let lines = 0;
    for (const p of targetPages) {
      if (p.imageUrl) imgs.add(p.imageUrl);
      for (const pl of p.plates || []) {
        if (pl.imageUrl) imgs.add(pl.imageUrl);
      }
      for (const l of p.dialogueLines || []) {
        lines++;
        if (l.imageUrl) imgs.add(l.imageUrl);
      }
    }
    return {
      folios: targetPages.length,
      lines,
      uniqueImages: imgs.size,
    };
  }, [storybook.pages, selectedScopeObj]);

  useEffect(() => {
    return () => {
      if (result?.objectUrl) {
        URL.revokeObjectURL(result.objectUrl);
      }
    };
  }, [result]);

  const handleStartExport = async () => {
    setIsExporting(true);
    setErrorMsg(null);
    setProgressPercent(6);
    setProgressLabel("Menyiapkan proyek video buku cerita...");

    if (result?.objectUrl) {
      URL.revokeObjectURL(result.objectUrl);
      setResult(null);
    }

    try {
      const exported = await exportStorybookToMp4({
        storybook,
        aspectRatio,
        includeAudio,
        maxShotDurationSec,
        folioIndices: selectedScopeObj?.indices,
        onProgress: (label, percent) => {
          setProgressLabel(label);
          setProgressPercent(percent);
        },
      });
      setResult(exported);
      onStorybookUpdated(exported.updatedStorybook);
    } catch (err: any) {
      setErrorMsg(err?.message || "Gagal merender video MP4.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const a = document.createElement("a");
    a.href = result.objectUrl;
    a.download = result.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div
      className="folio-modal-backdrop"
      onClick={() => !isExporting && onClose()}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(30, 27, 24, 0.42)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        zIndex: 60,
      }}
    >
      <div
        className="folio-modal-sheet"
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "var(--folio-paper)",
          border: "1px solid var(--folio-rule)",
          padding: "6px",
          maxWidth: "840px",
          width: "100%",
          maxHeight: "90vh",
          overflowY: "auto",
        }}
      >
        <div
          style={{
            border: "1px solid var(--folio-rule)",
            padding: "24px 30px",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              borderBottom: "1px solid var(--folio-rule)",
              paddingBottom: "14px",
              marginBottom: "18px",
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: "var(--font-cinzel)",
                  fontSize: "12px",
                  letterSpacing: "0.14em",
                  color: "var(--folio-accent)",
                  textTransform: "uppercase",
                }}
              >
                EKSPOR VIDEO MP4 (H.264 · AAC STEREO · SHOT DINAMIS ≤ 4 DETIK)
              </div>
              <h3
                style={{
                  fontFamily: "var(--font-cormorant)",
                  fontSize: "32px",
                  fontWeight: 500,
                  margin: "4px 0 0",
                  color: "var(--folio-ink)",
                }}
              >
                {storybook.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isExporting}
              className="austen-margin-link"
            >
              TUTUP &times;
            </button>
          </div>

          {/* Aspect Ratio Options */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "14px",
              marginBottom: "16px",
            }}
          >
            <button
              type="button"
              disabled={isExporting}
              onClick={() => setAspectRatio("16:9")}
              style={{
                textAlign: "left",
                padding: "13px 16px",
                backgroundColor:
                  aspectRatio === "16:9" ? "var(--folio-card)" : "transparent",
                border:
                  aspectRatio === "16:9"
                    ? "1px solid var(--folio-accent)"
                    : "1px solid var(--folio-rule)",
                cursor: isExporting ? "default" : "pointer",
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-cinzel)",
                  fontSize: "12px",
                  letterSpacing: "0.12em",
                  color:
                    aspectRatio === "16:9"
                      ? "var(--folio-accent)"
                      : "var(--folio-muted)",
                  marginBottom: "4px",
                }}
              >
                16:9 LANSKAP (1280 × 720)
              </div>
              <div
                style={{
                  fontFamily: "var(--font-garamond)",
                  fontSize: "17.5px",
                  color: "var(--folio-ink)",
                }}
              >
                Format buku terbuka dua halaman — ideal untuk YouTube video panjang.
              </div>
            </button>

            <button
              type="button"
              disabled={isExporting}
              onClick={() => setAspectRatio("9:16")}
              style={{
                textAlign: "left",
                padding: "13px 16px",
                backgroundColor:
                  aspectRatio === "9:16" ? "var(--folio-card)" : "transparent",
                border:
                  aspectRatio === "9:16"
                    ? "1px solid var(--folio-accent)"
                    : "1px solid var(--folio-rule)",
                cursor: isExporting ? "default" : "pointer",
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-cinzel)",
                  fontSize: "12px",
                  letterSpacing: "0.12em",
                  color:
                    aspectRatio === "9:16"
                      ? "var(--folio-accent)"
                      : "var(--folio-muted)",
                  marginBottom: "4px",
                }}
              >
                9:16 VERTIKAL (720 × 1280)
              </div>
              <div
                style={{
                  fontFamily: "var(--font-garamond)",
                  fontSize: "17.5px",
                  color: "var(--folio-ink)",
                }}
              >
                Format vertikal bergambar &amp; teks — ideal untuk Reels, TikTok, &amp; Shorts.
              </div>
            </button>
          </div>

          {/* Dynamic Visual Pacing & Scope Controls */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: scopeOptions.length > 1 ? "1fr 1fr" : "1fr",
              gap: "14px",
              marginBottom: "16px",
            }}
          >
            <div
              style={{
                border: "1px solid var(--folio-rule)",
                backgroundColor: "var(--folio-card)",
                padding: "12px 14px",
              }}
            >
              <label
                style={{
                  display: "block",
                  fontFamily: "var(--font-cinzel)",
                  fontSize: "11px",
                  letterSpacing: "0.11em",
                  color: "var(--folio-accent)",
                  marginBottom: "6px",
                }}
              >
                RITME PERGANTIAN GAMBAR / SHOT
              </label>
              <select
                value={maxShotDurationSec}
                disabled={isExporting}
                onChange={(e) => setMaxShotDurationSec(Number(e.target.value))}
                style={{
                  width: "100%",
                  backgroundColor: "var(--folio-paper)",
                  border: "1px solid var(--folio-rule)",
                  padding: "7px 10px",
                  fontFamily: "var(--font-garamond)",
                  fontSize: "17px",
                  color: "var(--folio-ink)",
                }}
              >
                <option value={3}>Maks. 3 Detik / Shot (Sangat Dinamis)</option>
                <option value={4}>Maks. 4 Detik / Shot (Anti-Statis · Direkomendasikan)</option>
                <option value={0}>Ikuti Panjang Paragraf (Klasik)</option>
              </select>
              <div
                style={{
                  fontFamily: "var(--font-garamond)",
                  fontStyle: "italic",
                  fontSize: "14.5px",
                  color: "var(--folio-muted)",
                  marginTop: "5px",
                }}
              >
                Otomatis mengganti ilustrasi per baris/galeri &amp; variasi zoom kamera agar tidak ada adegan statis &gt; 4 detik.
              </div>
            </div>

            {scopeOptions.length > 1 && (
              <div
                style={{
                  border: "1px solid var(--folio-rule)",
                  backgroundColor: "var(--folio-card)",
                  padding: "12px 14px",
                }}
              >
                <label
                  style={{
                    display: "block",
                    fontFamily: "var(--font-cinzel)",
                    fontSize: "11px",
                    letterSpacing: "0.11em",
                    color: "var(--folio-accent)",
                    marginBottom: "6px",
                  }}
                >
                  CAKUPAN BABAK EKSPOR
                </label>
                <select
                  value={exportScope}
                  disabled={isExporting}
                  onChange={(e) => setExportScope(e.target.value)}
                  style={{
                    width: "100%",
                    backgroundColor: "var(--folio-paper)",
                    border: "1px solid var(--folio-rule)",
                    padding: "7px 10px",
                    fontFamily: "var(--font-garamond)",
                    fontSize: "17px",
                    color: "var(--folio-ink)",
                  }}
                >
                  {scopeOptions.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <div
                  style={{
                    fontFamily: "var(--font-garamond)",
                    fontStyle: "italic",
                    fontSize: "14.5px",
                    color: "var(--folio-muted)",
                    marginTop: "5px",
                  }}
                >
                  Untuk cerita epik 15–20 menit, Anda bisa ekspor utuh atau per bagian (3 babak).
                </div>
              </div>
            )}
          </div>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "12px 0",
              borderTop: "1px solid var(--folio-rule)",
              borderBottom: "1px solid var(--folio-rule)",
              marginBottom: "18px",
              cursor: isExporting ? "default" : "pointer",
              fontFamily: "var(--font-garamond)",
              fontSize: "19px",
              color: "var(--folio-ink)",
            }}
          >
            <input
              type="checkbox"
              checked={includeAudio}
              disabled={isExporting}
              onChange={(e) => setIncludeAudio(e.target.checked)}
              style={{ accentColor: "var(--folio-accent)", width: "16px", height: "16px" }}
            />
            <span>
              Sertakan narasi audio multi-suara &amp; musik latar{" "}
              <span style={{ fontStyle: "italic", color: "var(--folio-muted)" }}>
                ({storybook.masterAudioUrl && exportScope === "all"
                  ? "audio sudah siap"
                  : "otomatis disintesis dalam Bahasa Indonesia"})
              </span>
            </span>
          </label>

          {/* Progress Bar */}
          {isExporting && (
            <div style={{ marginBottom: "20px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontFamily: "var(--font-garamond)",
                  fontStyle: "italic",
                  fontSize: "18px",
                  color: "var(--folio-ink)",
                  marginBottom: "8px",
                }}
              >
                <span>{progressLabel}</span>
                <span style={{ fontVariantNumeric: "tabular-nums" }}>
                  {progressPercent}%
                </span>
              </div>
              <div
                style={{
                  height: "4px",
                  width: "100%",
                  backgroundColor: "var(--folio-rule)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${progressPercent}%`,
                    backgroundColor: "var(--folio-accent)",
                    transition: "width 0.3s ease",
                  }}
                />
              </div>
            </div>
          )}

          {/* Error Notice */}
          {errorMsg && (
            <div
              style={{
                padding: "12px 14px",
                border: "1px solid #9E332B",
                color: "#9E332B",
                fontFamily: "var(--font-garamond)",
                fontSize: "18px",
                marginBottom: "18px",
              }}
            >
              {errorMsg}
            </div>
          )}

          {/* Live Video Preview when Finished */}
          {result && (
            <div
              style={{
                backgroundColor: "var(--folio-card)",
                border: "1px solid var(--folio-rule)",
                padding: "14px",
                marginBottom: "20px",
              }}
            >
              <video
                src={result.objectUrl}
                controls
                playsInline
                style={{
                  width: "100%",
                  maxHeight: aspectRatio === "9:16" ? "440px" : "380px",
                  backgroundColor: "#1E1B18",
                  display: "block",
                  margin: "0 auto",
                }}
              />
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "8px",
                  marginTop: "10px",
                  fontFamily: "var(--font-cinzel)",
                  fontSize: "11px",
                  letterSpacing: "0.09em",
                  color: "var(--folio-muted)",
                }}
              >
                <span>
                  {result.filename.toUpperCase()} · {result.totalShots} SHOT ·{" "}
                  {result.hasAudio ? "AUDIO AAC STEREO" : "TANPA AUDIO"}
                </span>
                <span style={{ fontVariantNumeric: "tabular-nums" }}>
                  DURASI {result.durationSec} DETIK · {(result.blob.size / (1024 * 1024)).toFixed(2)} MB
                </span>
              </div>
            </div>
          )}

          {/* Footer Action Buttons */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-garamond)",
                fontStyle: "italic",
                fontSize: "16.5px",
                color: "var(--folio-muted)",
              }}
            >
              {visualStats.folios} babak · {visualStats.lines} baris · {visualStats.uniqueImages} gambar unik
            </span>

            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              {result && (
                <button
                  type="button"
                  onClick={handleDownload}
                  style={{
                    backgroundColor: "var(--folio-accent)",
                    color: "#F6F2EA",
                    border: "1px solid var(--folio-accent)",
                    padding: "10px 22px",
                    fontFamily: "var(--font-cinzel)",
                    fontSize: "12.5px",
                    letterSpacing: "0.12em",
                    cursor: "pointer",
                  }}
                >
                  UNDUH VIDEO (.MP4)
                </button>
              )}

              <button
                type="button"
                onClick={handleStartExport}
                disabled={isExporting}
                style={{
                  backgroundColor: result ? "transparent" : "var(--folio-accent)",
                  color: result ? "var(--folio-ink)" : "#F6F2EA",
                  border: result
                    ? "1px solid var(--folio-rule)"
                    : "1px solid var(--folio-accent)",
                  padding: "10px 22px",
                  fontFamily: "var(--font-cinzel)",
                  fontSize: "12.5px",
                  letterSpacing: "0.12em",
                  cursor: isExporting ? "wait" : "pointer",
                  opacity: isExporting ? 0.65 : 1,
                }}
              >
                {isExporting
                  ? "MERENDER VIDEO..."
                  : result
                  ? "RENDER ULANG"
                  : "MULAI EKSPOR VIDEO"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
