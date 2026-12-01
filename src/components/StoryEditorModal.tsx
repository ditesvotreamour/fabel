import React, { useMemo, useRef, useState } from "react";
import { LOCAL_GEMINI_TTS_VOICES } from "../data/localStories";
import { DialogueLine, Storybook, StorybookPage, StoryPlate } from "../types";

interface StoryEditorModalProps {
  storybook: Storybook;
  onClose: () => void;
  onSave: (updated: Storybook) => void;
}

type ExpandLengthOption = "medium" | "long" | "epic";

function toRoman(num: number): string {
  const n = Math.max(1, Math.floor(num));
  const table: Array<[number, string]> = [
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let rem = n;
  let out = "";
  for (const [val, sym] of table) {
    while (rem >= val) {
      out += sym;
      rem -= val;
    }
  }
  return out;
}

/** Resize an uploaded image file to a clean 16:9-friendly JPEG data URI (max 1280px wide). */
async function readFileAsCompressedDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = () => {
      const src = String(reader.result || "");
      const img = new Image();
      img.onerror = () => resolve(src);
      img.onload = () => {
        const maxW = 1280;
        const maxH = 720;
        let w = img.naturalWidth || 1280;
        let h = img.naturalHeight || 720;
        const scale = Math.min(1, maxW / w, maxH / h);
        w = Math.max(2, Math.round((w * scale) / 2) * 2);
        h = Math.max(2, Math.round((h * scale) / 2) * 2);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.86));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

export const StoryEditorModal: React.FC<StoryEditorModalProps> = ({
  storybook,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState<string>(storybook.title);
  const [subtitle, setSubtitle] = useState<string>(storybook.subtitle || "Bagian I");
  const [author, setAuthor] = useState<string>(storybook.author || "Cerita Rakyat Nusantara");
  const [setting, setSetting] = useState<string>(storybook.settingFooterRight || "NUSANTARA");
  const [activeFolioTab, setActiveFolioTab] = useState<number>(0);
  const [pages, setPages] = useState<StorybookPage[]>(() =>
    JSON.parse(JSON.stringify(storybook.pages || []))
  );

  // Story Expansion AI state
  const [expandLength, setExpandLength] = useState<ExpandLengthOption>("epic");
  const [expandDirection, setExpandDirection] = useState<string>("");
  const [isExpanding, setIsExpanding] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Per-line & batch image generation state
  const [generatingLineKey, setGeneratingLineKey] = useState<string | null>(null);
  const [isBatchGenerating, setIsBatchGenerating] = useState<boolean>(false);
  const [batchProgress, setBatchProgress] = useState<string>("");
  const batchCancelRef = useRef<boolean>(false);

  const folioUploadInputRef = useRef<HTMLInputElement | null>(null);
  const lineUploadInputRef = useRef<HTMLInputElement | null>(null);
  const pendingLineUploadIdxRef = useRef<number | null>(null);

  const activePage = pages[activeFolioTab] || pages[0];

  // Live metrics across the entire storybook
  const metrics = useMemo(() => {
    let totalTurns = 0;
    let totalWords = 0;
    const uniqueImgs = new Set<string>();
    for (const p of pages) {
      if (p.imageUrl) uniqueImgs.add(p.imageUrl);
      for (const pl of p.plates || []) {
        if (pl.imageUrl) uniqueImgs.add(pl.imageUrl);
      }
      for (const l of p.dialogueLines || []) {
        if (l.text.trim()) {
          totalTurns++;
          totalWords += l.text.trim().split(/\s+/).length;
        }
        if (l.imageUrl) uniqueImgs.add(l.imageUrl);
      }
    }
    // ~135 spoken words/min + natural dramatic pauses between lines
    const estSeconds = Math.round((totalWords / 135) * 60 + totalTurns * 0.65 + pages.length * 1.4 + 4);
    const estMinutes = (estSeconds / 60).toFixed(1);
    return {
      folios: pages.length,
      totalTurns,
      totalWords,
      estSeconds,
      estMinutes,
      uniqueImages: uniqueImgs.size,
    };
  }, [pages]);

  const updatePageField = (patch: Partial<StorybookPage>) => {
    setPages((prev) =>
      prev.map((p, idx) => (idx === activeFolioTab ? { ...p, ...patch } : p))
    );
  };

  const updatePageCaption = (caption: string) => {
    setPages((prev) =>
      prev.map((p, idx) =>
        idx === activeFolioTab
          ? {
              ...p,
              imageCaption: caption,
              plates: (p.plates || []).map((pl, plIdx) =>
                plIdx === 0 ? { ...pl, title: caption } : pl
              ),
            }
          : p
      )
    );
  };

  const addFolio = () => {
    const newIdx = pages.length;
    const rom = toRoman(newIdx + 1);
    const fallbackImg =
      activePage?.imageUrl ||
      activePage?.plates?.[0]?.imageUrl ||
      storybook.coverImageUrl ||
      "";
    const newFolio: StorybookPage = {
      pageNumber: newIdx + 1,
      sceneIdx: newIdx,
      sceneLabel: `ADEGAN ${rom}`,
      folioLabel: `FOLIO ${storybook.roman || "I"}.${newIdx + 1}`,
      chapterTitle: `BABAK ${rom}`,
      narrativeText: "",
      imageCaption: `Adegan Babak ${rom}`,
      illustrationPrompt: `${title} — adegan babak ${rom}`,
      imageUrl: fallbackImg,
      dioramaUrl: fallbackImg,
      plates: fallbackImg
        ? [
            {
              plateNumberRoman: rom,
              plateLabel: `PELAT ${rom}`,
              title: `Adegan Babak ${rom}`,
              illustrationPrompt: `${title} — adegan babak ${rom}`,
              imageUrl: fallbackImg,
            },
          ]
        : [],
      dialogueLines: [
        {
          speaker: "Narator",
          speakerLabel: "NARATOR",
          voiceRoleLabel: "Narasi Sastra",
          isDialogue: false,
          voiceName: storybook.characters?.[0]?.voiceName || "Kore",
          text: "",
          imagePrompt: `Wide establishing shot of ${title} chapter ${newIdx + 1}`,
          durationSeconds: 4.0,
        },
      ],
    };
    setPages((prev) => [...prev, newFolio]);
    setActiveFolioTab(newIdx);
  };

  const removeActiveFolio = () => {
    if (pages.length <= 1) return;
    setPages((prev) => {
      const next = prev.filter((_, idx) => idx !== activeFolioTab);
      return next.map((p, idx) => ({
        ...p,
        pageNumber: idx + 1,
        sceneIdx: idx,
        sceneLabel: `ADEGAN ${toRoman(idx + 1)}`,
        folioLabel: `FOLIO ${storybook.roman || "I"}.${idx + 1}`,
      }));
    });
    setActiveFolioTab((prev) => Math.max(0, prev - 1));
  };

  const updateTurn = (turnIdx: number, patch: Partial<DialogueLine>, targetFolioIdx?: number) => {
    const fIdx = targetFolioIdx ?? activeFolioTab;
    setPages((prev) =>
      prev.map((p, idx) => {
        if (idx !== fIdx) return p;
        const nextLines = (p.dialogueLines || []).map((l, lIdx) => {
          if (lIdx !== turnIdx) return l;
          const updated = { ...l, ...patch };
          if (patch.speaker !== undefined) {
            updated.speakerLabel = patch.speaker.toUpperCase();
          }
          if (patch.isDialogue !== undefined) {
            updated.voiceRoleLabel = patch.isDialogue
              ? "Dialog Tokoh"
              : "Narasi Sastra";
          }
          if (patch.text !== undefined) {
            const words = patch.text.trim().split(/\s+/).filter(Boolean).length;
            updated.durationSeconds = Math.max(2.2, Number((words / 2.25).toFixed(1)));
          }
          return updated;
        });
        return {
          ...p,
          narrativeText: nextLines[0]?.text || p.narrativeText,
          dialogueLines: nextLines,
        };
      })
    );
  };

  const addTurn = () => {
    setPages((prev) =>
      prev.map((p, idx) => {
        if (idx !== activeFolioTab) return p;
        const newLine: DialogueLine = {
          speaker: "Narator",
          speakerLabel: "NARATOR",
          voiceRoleLabel: "Narasi Sastra",
          isDialogue: false,
          voiceName: storybook.characters?.[0]?.voiceName || "Kore",
          text: "",
          imagePrompt: `Atmospheric illustration for ${title}, ${p.chapterTitle || "scene"}`,
          durationSeconds: 3.8,
        };
        return { ...p, dialogueLines: [...(p.dialogueLines || []), newLine] };
      })
    );
  };

  const removeTurn = (turnIdx: number) => {
    setPages((prev) =>
      prev.map((p, idx) => {
        if (idx !== activeFolioTab) return p;
        if ((p.dialogueLines || []).length <= 1) return p;
        return {
          ...p,
          dialogueLines: p.dialogueLines.filter((_, lIdx) => lIdx !== turnIdx),
        };
      })
    );
  };

  const handleExpandStoryAI = async () => {
    setIsExpanding(true);
    setErrorNotice(null);
    setStatusNotice(
      expandLength === "epic"
        ? "Sedang mengembangkan naskah epik 10 babak (15–20 menit) lengkap dengan prompt visual tiap adegan..."
        : expandLength === "long"
        ? "Sedang mengembangkan naskah panjang 7 babak (10–12 menit) lengkap dengan prompt visual..."
        : "Sedang mengembangkan naskah detail 5 babak (5–7 menit)..."
    );

    try {
      const resp = await fetch("/api/expand-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storybook: {
            ...storybook,
            title,
            subtitle,
            author,
            settingFooterRight: setting,
            pages,
          },
          targetLength: expandLength,
          customDirection: expandDirection.trim() || undefined,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data?.storybook?.pages) {
        throw new Error(data?.error || `Gagal mengembangkan cerita (${resp.status}).`);
      }
      const nextPages = data.storybook.pages as StorybookPage[];
      setPages(nextPages);
      if (data.storybook.subtitle) {
        setSubtitle(data.storybook.subtitle);
      }
      setActiveFolioTab(0);
      const totalLines = nextPages.reduce((acc, p) => acc + (p.dialogueLines?.length || 0), 0);
      setStatusNotice(
        `Berhasil! Cerita dikembangkan menjadi ${nextPages.length} babak (${totalLines} adegan narasi & dialog). Anda dapat menambahkan atau membuat gambar per adegan di bawah sebelum menyimpan.`
      );
    } catch (err: any) {
      setErrorNotice(err?.message || "Gagal mengembangkan cerita.");
      setStatusNotice(null);
    } finally {
      setIsExpanding(false);
    }
  };

  const handleUploadFolioGallery = async (files: FileList | null) => {
    if (!files || files.length === 0 || !activePage) return;
    setErrorNotice(null);
    try {
      const uploadedUrls: string[] = [];
      for (const f of Array.from(files)) {
        if (!f.type.startsWith("image/")) continue;
        const dataUrl = await readFileAsCompressedDataUrl(f);
        uploadedUrls.push(dataUrl);
      }
      if (uploadedUrls.length === 0) return;

      setPages((prev) =>
        prev.map((p, idx) => {
          if (idx !== activeFolioTab) return p;
          const existingPlates: StoryPlate[] =
            p.plates && p.plates.length > 0
              ? [...p.plates]
              : p.imageUrl
              ? [
                  {
                    plateNumberRoman: toRoman(idx + 1),
                    plateLabel: `PELAT ${toRoman(idx + 1)}`,
                    title: p.imageCaption || `Babak ${idx + 1}`,
                    illustrationPrompt: p.illustrationPrompt || title,
                    imageUrl: p.imageUrl,
                  },
                ]
              : [];
          for (const url of uploadedUrls) {
            const pNum = existingPlates.length + 1;
            existingPlates.push({
              plateNumberRoman: toRoman(pNum),
              plateLabel: `SHOT ${pNum}`,
              title: `${p.imageCaption || title} (${pNum})`,
              illustrationPrompt: p.illustrationPrompt || title,
              imageUrl: url,
            });
          }
          return {
            ...p,
            imageUrl: p.imageUrl || uploadedUrls[0],
            plates: existingPlates,
          };
        })
      );
      setStatusNotice(
        `${uploadedUrls.length} gambar ditambahkan ke galeri Babak ${activeFolioTab + 1}. Video akan otomatis memutar galeri ini setiap ≤ 4 detik.`
      );
    } catch (err: any) {
      setErrorNotice(err?.message || "Gagal mengunggah gambar.");
    }
  };

  const removeFolioPlate = (plateIdx: number) => {
    setPages((prev) =>
      prev.map((p, idx) => {
        if (idx !== activeFolioTab) return p;
        const plates = p.plates || [];
        if (plates.length <= 1) return p;
        const nextPlates = plates.filter((_, i) => i !== plateIdx);
        return {
          ...p,
          imageUrl: nextPlates[0]?.imageUrl || p.imageUrl,
          plates: nextPlates,
        };
      })
    );
  };

  const triggerLineUpload = (lineIdx: number) => {
    pendingLineUploadIdxRef.current = lineIdx;
    lineUploadInputRef.current?.click();
  };

  const handleLineFileSelected = async (files: FileList | null) => {
    const lineIdx = pendingLineUploadIdxRef.current;
    if (!files || files.length === 0 || lineIdx === null) return;
    try {
      const dataUrl = await readFileAsCompressedDataUrl(files[0]);
      updateTurn(lineIdx, { imageUrl: dataUrl });
      setStatusNotice(`Gambar khusus untuk Baris ${lineIdx + 1} berhasil dipasang.`);
    } catch (err: any) {
      setErrorNotice(err?.message || "Gagal memasang gambar baris.");
    } finally {
      pendingLineUploadIdxRef.current = null;
      if (lineUploadInputRef.current) lineUploadInputRef.current.value = "";
    }
  };

  const generateImageForLine = async (folioIdx: number, lineIdx: number, line: DialogueLine) => {
    const key = `${folioIdx}:${lineIdx}`;
    setGeneratingLineKey(key);
    setErrorNotice(null);
    try {
      const prompt =
        (line.imagePrompt || "").trim() ||
        `Archival Nusantara storybook scene illustrating: ${line.text}. Speaker: ${line.speaker}. Story: ${title}.`;
      const refImg =
        storybook.charSheetImageUrl && storybook.charSheetImageUrl.startsWith("data:image/")
          ? storybook.charSheetImageUrl
          : undefined;
      const resp = await fetch("/api/generate-scene-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          visualStyle: storybook.visualStyle,
          referenceImageDataUrl: refImg,
          aspectRatio: "16:9",
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data?.imageDataUrl) {
        throw new Error(data?.error || `Gagal membuat gambar (${resp.status}).`);
      }
      updateTurn(lineIdx, { imageUrl: data.imageDataUrl, imagePrompt: prompt }, folioIdx);
      return true;
    } catch (err: any) {
      setErrorNotice(err?.message || "Gagal membuat gambar adegan AI.");
      return false;
    } finally {
      setGeneratingLineKey(null);
    }
  };

  const handleBatchGenerateFolioImages = async () => {
    if (!activePage || isBatchGenerating) return;
    const fIdx = activeFolioTab;
    const lines = activePage.dialogueLines || [];
    const targets = lines
      .map((l, idx) => ({ l, idx }))
      .filter(({ l }) => l.text.trim().length > 0 && !l.imageUrl);

    if (targets.length === 0) {
      setStatusNotice(`Semua baris di Babak ${fIdx + 1} sudah memiliki gambar khusus.`);
      return;
    }

    batchCancelRef.current = false;
    setIsBatchGenerating(true);
    setErrorNotice(null);
    let doneCount = 0;

    for (let i = 0; i < targets.length; i++) {
      if (batchCancelRef.current) break;
      const { l, idx } = targets[i];
      setBatchProgress(`Membuat ilustrasi ${i + 1} / ${targets.length} (Baris ${idx + 1})...`);
      const ok = await generateImageForLine(fIdx, idx, l);
      if (ok) doneCount++;
    }

    setIsBatchGenerating(false);
    setBatchProgress("");
    setStatusNotice(
      batchCancelRef.current
        ? `Batch dihentikan. ${doneCount} gambar baru berhasil dibuat di Babak ${fIdx + 1}.`
        : `Selesai! ${doneCount} ilustrasi baru dibuat untuk Babak ${fIdx + 1}.`
    );
  };

  const handleSave = () => {
    // Strip old timings and masterAudioUrl so audio & video export rebuild cleanly from edited text
    const totalRom = toRoman(Math.max(1, pages.length));
    const cleanPages = pages.map((p, idx) => {
      const rom = toRoman(idx + 1);
      const validLines = (p.dialogueLines || [])
        .filter((l) => l.text.trim().length > 0)
        .map((l) => ({
          ...l,
          startSec: undefined,
          endSec: undefined,
          audioDataUrl: undefined,
        }));
      const firstLineImg = validLines.find((l) => l.imageUrl)?.imageUrl;
      const primaryImg = p.plates?.[0]?.imageUrl || p.imageUrl || firstLineImg || storybook.coverImageUrl;

      return {
        ...p,
        pageNumber: idx + 1,
        sceneIdx: idx,
        sceneLabel: `ADEGAN ${rom}`,
        folioLabel: `FOLIO ${storybook.roman || "I"}.${idx + 1}`,
        imageUrl: primaryImg,
        dioramaUrl: primaryImg,
        plates:
          p.plates && p.plates.length > 0
            ? p.plates.map((pl, plIdx) =>
                plIdx === 0
                  ? { ...pl, plateNumberRoman: rom, plateLabel: `PELAT ${rom} DARI ${totalRom}` }
                  : pl
              )
            : primaryImg
            ? [
                {
                  plateNumberRoman: rom,
                  plateLabel: `PELAT ${rom} DARI ${totalRom}`,
                  title: p.imageCaption || `Babak ${rom}`,
                  illustrationPrompt: p.illustrationPrompt || title,
                  imageUrl: primaryImg,
                },
              ]
            : [],
        startSec: undefined,
        endSec: undefined,
        audioDataUrl: undefined,
        audioUrl: undefined,
        dialogueLines: validLines,
      };
    });

    const updatedBook: Storybook = {
      ...storybook,
      title: title.trim() || storybook.title,
      subtitle: subtitle.trim() || storybook.subtitle,
      author: author.trim() || storybook.author,
      bookHeaderLeft: `BUKU ${storybook.roman || "I"}  ·  ${(author.trim() || storybook.author).toUpperCase()}`,
      settingFooterRight: (setting.trim() || "NUSANTARA").toUpperCase(),
      masterAudioUrl: undefined,
      fullAudiobookUrl: undefined,
      fullAudiobookDataUrl: undefined,
      totalDurationSeconds: undefined,
      pages: cleanPages,
    };
    onSave(updatedBook);
  };

  const activeFolioPlates = activePage?.plates || [];
  const activeFolioFallbackImg =
    activeFolioPlates[0]?.imageUrl || activePage?.imageUrl || storybook.coverImageUrl || "";

  return (
    <div
      className="folio-modal-backdrop"
      onClick={() => !isExpanding && !isBatchGenerating && onClose()}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(30, 27, 24, 0.48)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        zIndex: 60,
      }}
    >
      <div
        className="folio-modal-sheet"
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "var(--folio-paper)",
          border: "1px solid var(--folio-rule)",
          padding: "22px 28px",
          maxWidth: "1020px",
          width: "100%",
          maxHeight: "92vh",
          overflowY: "auto",
        }}
      >
        {/* Hidden file inputs for gallery & per-line uploads */}
        <input
          ref={folioUploadInputRef}
          type="file"
          accept="image/*"
          multiple
          style={{ display: "none" }}
          onChange={(e) => {
            handleUploadFolioGallery(e.target.files);
            e.target.value = "";
          }}
        />
        <input
          ref={lineUploadInputRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={(e) => handleLineFileSelected(e.target.files)}
        />

        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            borderBottom: "1px solid var(--folio-rule)",
            paddingBottom: "12px",
            marginBottom: "16px",
            gap: "12px",
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "var(--font-cinzel)",
                fontSize: "12px",
                letterSpacing: "0.14em",
                color: "var(--folio-accent)",
              }}
            >
              STUDIO NASKAH PANJANG &amp; GALERI ADEGAN
            </div>
            <h3
              style={{
                fontFamily: "var(--font-cormorant)",
                fontSize: "28px",
                fontWeight: 500,
                margin: "4px 0 0",
              }}
            >
              Kembangkan Cerita 5–20 Menit &amp; Atur Gambar per Adegan
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isExpanding || isBatchGenerating}
            className="austen-margin-link"
          >
            TUTUP &times;
          </button>
        </div>

        {/* Live Story Metrics Strip */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "18px",
            padding: "10px 14px",
            backgroundColor: "var(--folio-card)",
            border: "1px solid var(--folio-rule)",
            marginBottom: "16px",
            fontFamily: "var(--font-cinzel)",
            fontSize: "11.5px",
            letterSpacing: "0.1em",
            color: "var(--folio-ink)",
          }}
        >
          <span>{metrics.folios} BABAK</span>
          <span style={{ color: "var(--folio-rule)" }}>·</span>
          <span>{metrics.totalTurns} BARIS NARASI/DIALOG</span>
          <span style={{ color: "var(--folio-rule)" }}>·</span>
          <span>{metrics.totalWords.toLocaleString("id-ID")} KATA</span>
          <span style={{ color: "var(--folio-rule)" }}>·</span>
          <span style={{ color: "var(--folio-accent)" }}>
            ESTIMASI ~{metrics.estMinutes} MENIT
          </span>
          <span style={{ color: "var(--folio-rule)" }}>·</span>
          <span>{metrics.uniqueImages} GAMBAR UNIK</span>
        </div>

        {/* AI Long-Story Expander Studio Bar */}
        <div
          style={{
            border: "1px solid var(--folio-accent)",
            backgroundColor: "rgba(74, 107, 83, 0.05)",
            padding: "14px 16px",
            marginBottom: "18px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "8px",
              marginBottom: "10px",
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-cinzel)",
                fontSize: "12px",
                letterSpacing: "0.12em",
                color: "var(--folio-accent)",
              }}
            >
              KEMBANGKAN CERITA DETAIL DENGAN AI (OTOMATIS MULTI-BABAK + PROMPT VISUAL TIAP BARIS)
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(210px, 260px) 1fr auto",
              gap: "10px",
              alignItems: "center",
            }}
          >
            <select
              value={expandLength}
              disabled={isExpanding || isBatchGenerating}
              onChange={(e) => setExpandLength(e.target.value as ExpandLengthOption)}
              style={{
                backgroundColor: "var(--folio-paper)",
                border: "1px solid var(--folio-rule)",
                padding: "8px 10px",
                fontFamily: "var(--font-garamond)",
                fontSize: "17px",
                color: "var(--folio-ink)",
              }}
            >
              <option value="medium">5–7 Menit (5 Babak Detail)</option>
              <option value="long">10–12 Menit (7 Babak Panjang)</option>
              <option value="epic">15–20 Menit (10 Babak Epik YouTube)</option>
            </select>

            <input
              type="text"
              value={expandDirection}
              disabled={isExpanding || isBatchGenerating}
              onChange={(e) => setExpandDirection(e.target.value)}
              placeholder="Arahan tambahan (opsional): misal perdalam konflik batin, dialog tajam, & hikmah modern..."
              style={{
                width: "100%",
                backgroundColor: "var(--folio-paper)",
                border: "1px solid var(--folio-rule)",
                padding: "8px 12px",
                fontFamily: "var(--font-garamond)",
                fontSize: "17px",
                color: "var(--folio-ink)",
              }}
            />

            <button
              type="button"
              onClick={handleExpandStoryAI}
              disabled={isExpanding || isBatchGenerating}
              style={{
                backgroundColor: "var(--folio-accent)",
                color: "#F6F2EA",
                border: "1px solid var(--folio-accent)",
                padding: "9px 16px",
                fontFamily: "var(--font-cinzel)",
                fontSize: "11.5px",
                letterSpacing: "0.11em",
                cursor: isExpanding ? "wait" : "pointer",
                opacity: isExpanding ? 0.7 : 1,
                whiteSpace: "nowrap",
              }}
            >
              {isExpanding ? "MENGEMBANGKAN..." : "KEMBANGKAN CERITA (AI)"}
            </button>
          </div>
        </div>

        {/* Status / Error Notifications */}
        {statusNotice && (
          <div
            style={{
              padding: "10px 14px",
              border: "1px solid var(--folio-accent)",
              backgroundColor: "var(--folio-card)",
              color: "var(--folio-ink)",
              fontFamily: "var(--font-garamond)",
              fontSize: "17px",
              marginBottom: "14px",
            }}
          >
            {statusNotice}
          </div>
        )}

        {errorNotice && (
          <div
            style={{
              padding: "10px 14px",
              border: "1px solid #9E332B",
              color: "#9E332B",
              fontFamily: "var(--font-garamond)",
              fontSize: "17px",
              marginBottom: "14px",
            }}
          >
            {errorNotice}
          </div>
        )}

        {/* Metadata fields */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "12px 20px",
            marginBottom: "16px",
          }}
        >
          <div>
            <label
              style={{
                display: "block",
                fontFamily: "var(--font-cinzel)",
                fontSize: "11px",
                letterSpacing: "0.11em",
                color: "var(--folio-muted)",
                marginBottom: "4px",
              }}
            >
              JUDUL CERITA
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{
                width: "100%",
                backgroundColor: "transparent",
                border: "none",
                borderBottom: "1px solid var(--folio-rule)",
                padding: "5px 2px",
                fontFamily: "var(--font-garamond)",
                fontSize: "19px",
                color: "var(--folio-ink)",
                outline: "none",
              }}
            />
          </div>
          <div>
            <label
              style={{
                display: "block",
                fontFamily: "var(--font-cinzel)",
                fontSize: "11px",
                letterSpacing: "0.11em",
                color: "var(--folio-muted)",
                marginBottom: "4px",
              }}
            >
              SUBJUDUL / EDISI
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              style={{
                width: "100%",
                backgroundColor: "transparent",
                border: "none",
                borderBottom: "1px solid var(--folio-rule)",
                padding: "5px 2px",
                fontFamily: "var(--font-garamond)",
                fontSize: "19px",
                color: "var(--folio-ink)",
                outline: "none",
              }}
            />
          </div>
          <div>
            <label
              style={{
                display: "block",
                fontFamily: "var(--font-cinzel)",
                fontSize: "11px",
                letterSpacing: "0.11em",
                color: "var(--folio-muted)",
                marginBottom: "4px",
              }}
            >
              SUMBER / PENGARANG
            </label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              style={{
                width: "100%",
                backgroundColor: "transparent",
                border: "none",
                borderBottom: "1px solid var(--folio-rule)",
                padding: "5px 2px",
                fontFamily: "var(--font-garamond)",
                fontSize: "18px",
                color: "var(--folio-ink)",
                outline: "none",
              }}
            />
          </div>
          <div>
            <label
              style={{
                display: "block",
                fontFamily: "var(--font-cinzel)",
                fontSize: "11px",
                letterSpacing: "0.11em",
                color: "var(--folio-muted)",
                marginBottom: "4px",
              }}
            >
              LATAR TEMPAT
            </label>
            <input
              type="text"
              value={setting}
              onChange={(e) => setSetting(e.target.value)}
              style={{
                width: "100%",
                backgroundColor: "transparent",
                border: "none",
                borderBottom: "1px solid var(--folio-rule)",
                padding: "5px 2px",
                fontFamily: "var(--font-garamond)",
                fontSize: "18px",
                color: "var(--folio-ink)",
                outline: "none",
              }}
            />
          </div>
        </div>

        {/* Unlimited Scrollable Folio Tabs + Add/Remove Folio */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            borderBottom: "1px solid var(--folio-rule)",
            marginBottom: "16px",
            overflowX: "auto",
            paddingBottom: "2px",
          }}
        >
          {pages.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveFolioTab(idx)}
              style={{
                background: "transparent",
                border: "none",
                borderBottom:
                  activeFolioTab === idx
                    ? "2px solid var(--folio-accent)"
                    : "2px solid transparent",
                padding: "8px 6px",
                fontFamily: "var(--font-cinzel)",
                fontSize: "11.5px",
                letterSpacing: "0.11em",
                color:
                  activeFolioTab === idx
                    ? "var(--folio-accent)"
                    : "var(--folio-muted)",
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              BABAK {toRoman(idx + 1)} ({p.dialogueLines.length})
            </button>
          ))}

          <button
            type="button"
            onClick={addFolio}
            disabled={isExpanding || isBatchGenerating}
            className="austen-margin-link is-active"
            style={{ marginLeft: "auto", whiteSpace: "nowrap", padding: "6px 4px" }}
          >
            + TAMBAH BABAK
          </button>

          {pages.length > 1 && (
            <button
              type="button"
              onClick={removeActiveFolio}
              disabled={isExpanding || isBatchGenerating}
              className="austen-margin-link"
              style={{ whiteSpace: "nowrap", padding: "6px 4px", color: "#9E332B" }}
            >
              HAPUS BABAK
            </button>
          )}
        </div>

        {/* Active Folio Editor */}
        {activePage && (
          <div>
            {/* Folio Chapter Title & Caption */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "14px",
                marginBottom: "14px",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontFamily: "var(--font-cinzel)",
                    fontSize: "11px",
                    letterSpacing: "0.11em",
                    color: "var(--folio-muted)",
                    marginBottom: "4px",
                  }}
                >
                  JUDUL BABAK
                </label>
                <input
                  type="text"
                  value={activePage.chapterTitle || ""}
                  onChange={(e) => updatePageField({ chapterTitle: e.target.value })}
                  style={{
                    width: "100%",
                    backgroundColor: "transparent",
                    border: "none",
                    borderBottom: "1px solid var(--folio-rule)",
                    padding: "5px 2px",
                    fontFamily: "var(--font-garamond)",
                    fontSize: "18px",
                    color: "var(--folio-ink)",
                    outline: "none",
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontFamily: "var(--font-cinzel)",
                    fontSize: "11px",
                    letterSpacing: "0.11em",
                    color: "var(--folio-muted)",
                    marginBottom: "4px",
                  }}
                >
                  KETERANGAN PELAT UTAMA (CAPTION)
                </label>
                <input
                  type="text"
                  value={activePage.imageCaption || ""}
                  onChange={(e) => updatePageCaption(e.target.value)}
                  style={{
                    width: "100%",
                    backgroundColor: "transparent",
                    border: "none",
                    borderBottom: "1px solid var(--folio-rule)",
                    padding: "5px 2px",
                    fontFamily: "var(--font-garamond)",
                    fontStyle: "italic",
                    fontSize: "18px",
                    color: "var(--folio-ink)",
                    outline: "none",
                  }}
                />
              </div>
            </div>

            {/* Folio Image Gallery & Batch Visual Generator */}
            <div
              style={{
                backgroundColor: "var(--folio-card)",
                border: "1px solid var(--folio-rule)",
                padding: "12px 14px",
                marginBottom: "16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "10px",
                  marginBottom: "10px",
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: "var(--font-cinzel)",
                      fontSize: "11px",
                      letterSpacing: "0.11em",
                      color: "var(--folio-accent)",
                    }}
                  >
                    GALERI GAMBAR BABAK {toRoman(activeFolioTab + 1)} ({activeFolioPlates.length} PELAT)
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-garamond)",
                      fontStyle: "italic",
                      fontSize: "15.5px",
                      color: "var(--folio-muted)",
                    }}
                  >
                    Tambahkan banyak gambar di galeri ini atau di tiap baris agar visual terus berganti ≤ 4 detik saat ekspor video.
                  </div>
                </div>

                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    disabled={isExpanding || isBatchGenerating}
                    onClick={() => folioUploadInputRef.current?.click()}
                    style={{
                      backgroundColor: "var(--folio-paper)",
                      color: "var(--folio-ink)",
                      border: "1px solid var(--folio-rule)",
                      padding: "6px 12px",
                      fontFamily: "var(--font-cinzel)",
                      fontSize: "11px",
                      letterSpacing: "0.1em",
                      cursor: "pointer",
                    }}
                  >
                    + UPLOAD BANYAK GAMBAR
                  </button>

                  {isBatchGenerating ? (
                    <button
                      type="button"
                      onClick={() => {
                        batchCancelRef.current = true;
                      }}
                      style={{
                        backgroundColor: "#9E332B",
                        color: "#F6F2EA",
                        border: "1px solid #9E332B",
                        padding: "6px 12px",
                        fontFamily: "var(--font-cinzel)",
                        fontSize: "11px",
                        letterSpacing: "0.1em",
                        cursor: "pointer",
                      }}
                    >
                      HENTIKAN ({batchProgress})
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isExpanding}
                      onClick={handleBatchGenerateFolioImages}
                      style={{
                        backgroundColor: "var(--folio-accent)",
                        color: "#F6F2EA",
                        border: "1px solid var(--folio-accent)",
                        padding: "6px 12px",
                        fontFamily: "var(--font-cinzel)",
                        fontSize: "11px",
                        letterSpacing: "0.1em",
                        cursor: "pointer",
                      }}
                    >
                      GENERATE GAMBAR TIAP BARIS (AI)
                    </button>
                  )}
                </div>
              </div>

              {/* Thumbnail Strip of Folio Plates */}
              {activeFolioPlates.length > 0 && (
                <div style={{ display: "flex", gap: "10px", overflowX: "auto", paddingBottom: "4px" }}>
                  {activeFolioPlates.map((pl, plIdx) => (
                    <div
                      key={plIdx}
                      style={{
                        position: "relative",
                        flexShrink: 0,
                        width: "128px",
                        border: "1px solid var(--folio-rule)",
                        backgroundColor: "var(--folio-paper)",
                        padding: "3px",
                      }}
                    >
                      <img
                        src={pl.imageDataUrl || pl.imageUrl}
                        alt={pl.title}
                        style={{
                          width: "100%",
                          height: "68px",
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          paddingTop: "3px",
                          fontFamily: "var(--font-cinzel)",
                          fontSize: "9.5px",
                          color: "var(--folio-muted)",
                        }}
                      >
                        <span>PELAT {plIdx + 1}</span>
                        {activeFolioPlates.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeFolioPlate(plIdx)}
                            style={{
                              background: "none",
                              border: "none",
                              color: "#9E332B",
                              cursor: "pointer",
                              fontSize: "12px",
                              lineHeight: 1,
                              padding: "0 2px",
                            }}
                            title="Hapus gambar dari galeri"
                          >
                            &times;
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Per-Line Narration & Visual Shot Cards */}
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {(activePage.dialogueLines || []).map((line, lIdx) => {
                const lineKey = `${activeFolioTab}:${lIdx}`;
                const isGeneratingThis = generatingLineKey === lineKey;
                const previewSrc = line.imageUrl || activeFolioFallbackImg;
                const estSec = Math.max(
                  2.2,
                  line.durationSeconds ||
                    Number(((line.text.trim().split(/\s+/).filter(Boolean).length || 5) / 2.25).toFixed(1))
                );
                const estSubShots = Math.max(1, Math.ceil(estSec / 4));

                return (
                  <div
                    key={lIdx}
                    style={{
                      backgroundColor: "var(--folio-card)",
                      border: "1px solid var(--folio-rule)",
                      padding: "12px 14px",
                    }}
                  >
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "156px 1fr",
                        gap: "14px",
                        alignItems: "start",
                      }}
                    >
                      {/* Left: Per-Line 16:9 Shot Preview & Controls */}
                      <div>
                        <div
                          style={{
                            border: line.imageUrl
                              ? "1px solid var(--folio-accent)"
                              : "1px solid var(--folio-rule)",
                            backgroundColor: "var(--folio-paper)",
                            padding: "3px",
                            marginBottom: "6px",
                          }}
                        >
                          {previewSrc ? (
                            <img
                              src={previewSrc}
                              alt={`Shot baris ${lIdx + 1}`}
                              style={{
                                width: "100%",
                                height: "82px",
                                objectFit: "cover",
                                display: "block",
                                opacity: line.imageUrl ? 1 : 0.72,
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: "100%",
                                height: "82px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontFamily: "var(--font-cinzel)",
                                fontSize: "10px",
                                color: "var(--folio-muted)",
                              }}
                            >
                              BELUM ADA GAMBAR
                            </div>
                          )}
                          <div
                            style={{
                              fontFamily: "var(--font-cinzel)",
                              fontSize: "9.5px",
                              letterSpacing: "0.08em",
                              color: line.imageUrl ? "var(--folio-accent)" : "var(--folio-muted)",
                              textAlign: "center",
                              paddingTop: "3px",
                            }}
                          >
                            {line.imageUrl ? "GAMBAR KHUSUS BARIS" : "IKUT GALERI BABAK"}
                          </div>
                        </div>

                        <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                          <button
                            type="button"
                            disabled={isGeneratingThis || isBatchGenerating || isExpanding}
                            onClick={() => generateImageForLine(activeFolioTab, lIdx, line)}
                            style={{
                              flex: 1,
                              backgroundColor: "var(--folio-accent)",
                              color: "#F6F2EA",
                              border: "1px solid var(--folio-accent)",
                              padding: "4px 6px",
                              fontFamily: "var(--font-cinzel)",
                              fontSize: "9.5px",
                              letterSpacing: "0.08em",
                              cursor: isGeneratingThis ? "wait" : "pointer",
                            }}
                          >
                            {isGeneratingThis ? "..." : "AI GAMBAR"}
                          </button>
                          <button
                            type="button"
                            disabled={isGeneratingThis || isBatchGenerating || isExpanding}
                            onClick={() => triggerLineUpload(lIdx)}
                            style={{
                              backgroundColor: "var(--folio-paper)",
                              color: "var(--folio-ink)",
                              border: "1px solid var(--folio-rule)",
                              padding: "4px 7px",
                              fontFamily: "var(--font-cinzel)",
                              fontSize: "9.5px",
                              letterSpacing: "0.08em",
                              cursor: "pointer",
                            }}
                          >
                            UPLOAD
                          </button>
                          {line.imageUrl && (
                            <button
                              type="button"
                              onClick={() => updateTurn(lIdx, { imageUrl: undefined })}
                              style={{
                                background: "none",
                                border: "1px solid var(--folio-rule)",
                                color: "#9E332B",
                                padding: "4px 6px",
                                fontFamily: "var(--font-cinzel)",
                                fontSize: "9.5px",
                                cursor: "pointer",
                              }}
                              title="Hapus gambar khusus baris"
                            >
                              &times;
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Right: Speaker, Voice, Narration Text, and Visual Shot Prompt */}
                      <div>
                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                            alignItems: "center",
                            flexWrap: "wrap",
                            marginBottom: "8px",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "var(--font-cinzel)",
                              fontSize: "10.5px",
                              color: "var(--folio-muted)",
                              minWidth: "24px",
                            }}
                          >
                            #{lIdx + 1}
                          </span>

                          <input
                            type="text"
                            value={line.speaker}
                            onChange={(e) => updateTurn(lIdx, { speaker: e.target.value })}
                            placeholder="Nama Tokoh / Narator"
                            style={{
                              backgroundColor: "var(--folio-paper)",
                              border: "1px solid var(--folio-rule)",
                              padding: "4px 8px",
                              fontFamily: "var(--font-cinzel)",
                              fontSize: "11.5px",
                              color: "var(--folio-ink)",
                              width: "160px",
                            }}
                          />

                          <select
                            value={line.isDialogue ? "dialogue" : "narration"}
                            onChange={(e) =>
                              updateTurn(lIdx, { isDialogue: e.target.value === "dialogue" })
                            }
                            style={{
                              backgroundColor: "var(--folio-paper)",
                              border: "1px solid var(--folio-rule)",
                              padding: "4px 8px",
                              fontFamily: "var(--font-garamond)",
                              fontSize: "15px",
                              color: "var(--folio-ink)",
                            }}
                          >
                            <option value="narration">Narasi</option>
                            <option value="dialogue">Dialog Tokoh</option>
                          </select>

                          <select
                            value={line.voiceName || "Kore"}
                            onChange={(e) => updateTurn(lIdx, { voiceName: e.target.value })}
                            style={{
                              backgroundColor: "var(--folio-paper)",
                              border: "1px solid var(--folio-rule)",
                              padding: "4px 8px",
                              fontFamily: "var(--font-garamond)",
                              fontSize: "15px",
                              color: "var(--folio-ink)",
                            }}
                          >
                            {LOCAL_GEMINI_TTS_VOICES.map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.id}
                              </option>
                            ))}
                          </select>

                          <span
                            style={{
                              fontFamily: "var(--font-garamond)",
                              fontStyle: "italic",
                              fontSize: "14.5px",
                              color: "var(--folio-muted)",
                            }}
                          >
                            ~{estSec.toFixed(1)} dtk ({estSubShots} shot ≤4 dtk)
                          </span>

                          <button
                            type="button"
                            onClick={() => removeTurn(lIdx)}
                            disabled={activePage.dialogueLines.length <= 1}
                            className="austen-margin-link"
                            style={{ marginLeft: "auto" }}
                          >
                            HAPUS
                          </button>
                        </div>

                        <textarea
                          rows={2}
                          value={line.text}
                          onChange={(e) => updateTurn(lIdx, { text: e.target.value })}
                          placeholder="Tulis kalimat narasi atau dialog di sini..."
                          style={{
                            width: "100%",
                            backgroundColor: "var(--folio-paper)",
                            border: "1px solid var(--folio-rule)",
                            padding: "7px 10px",
                            fontFamily: "var(--font-garamond)",
                            fontSize: "17.5px",
                            lineHeight: 1.42,
                            color: "var(--folio-ink)",
                            resize: "vertical",
                            marginBottom: "6px",
                          }}
                        />

                        <input
                          type="text"
                          value={line.imagePrompt || ""}
                          onChange={(e) => updateTurn(lIdx, { imagePrompt: e.target.value })}
                          placeholder="Prompt visual adegan untuk baris ini (opsional, untuk AI Gambar)..."
                          style={{
                            width: "100%",
                            backgroundColor: "transparent",
                            border: "none",
                            borderBottom: "1px solid var(--folio-rule)",
                            padding: "3px 2px",
                            fontFamily: "var(--font-garamond)",
                            fontStyle: "italic",
                            fontSize: "15px",
                            color: "var(--folio-muted)",
                            outline: "none",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: "12px" }}>
              <button
                type="button"
                onClick={addTurn}
                className="austen-margin-link is-active"
              >
                + TAMBAH PARAGRAF / DIALOG DI BABAK INI
              </button>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            marginTop: "20px",
            paddingTop: "14px",
            borderTop: "1px solid var(--folio-rule)",
            flexWrap: "wrap",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-garamond)",
              fontStyle: "italic",
              fontSize: "16px",
              color: "var(--folio-muted)",
            }}
          >
            Setelah disimpan, audio narasi akan otomatis disintesis ulang mengikuti naskah &amp; gambar baru.
          </span>

          <div style={{ display: "flex", gap: "12px" }}>
            <button
              type="button"
              onClick={onClose}
              disabled={isExpanding || isBatchGenerating}
              style={{
                backgroundColor: "transparent",
                color: "var(--folio-muted)",
                border: "1px solid var(--folio-rule)",
                padding: "9px 18px",
                fontFamily: "var(--font-cinzel)",
                fontSize: "12px",
                letterSpacing: "0.12em",
                cursor: "pointer",
              }}
            >
              BATAL
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isExpanding || isBatchGenerating}
              style={{
                backgroundColor: "var(--folio-accent)",
                color: "#F6F2EA",
                border: "1px solid var(--folio-accent)",
                padding: "9px 22px",
                fontFamily: "var(--font-cinzel)",
                fontSize: "12px",
                letterSpacing: "0.12em",
                cursor: "pointer",
              }}
            >
              SIMPAN PERUBAHAN
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
