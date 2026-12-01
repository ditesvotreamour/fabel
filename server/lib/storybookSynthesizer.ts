import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import util from "node:util";
import { GoogleGenAI, Modality } from "@google/genai";

const execFileAsync = util.promisify(execFile);

const SAMPLE_RATE = 24000;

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

const VALID_GEMINI_VOICES = [
  "Kore",
  "Aoede",
  "Charon",
  "Fenrir",
  "Orus",
  "Leda",
  "Puck",
  "Zephyr",
  "Iapetus",
] as const;

export interface SynthesizeStorybookOptions {
  storybook: Record<string, any>;
  apiKey: string;
  visualStyle?: string;
  narratorVoice?: string;
  skipIllustrations?: boolean;
  signal?: AbortSignal;
  onProgress?: (stageIndex: number, stageLabel: string, message: string) => void;
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    const err = new Error("Storybook synthesis aborted");
    err.name = "AbortError";
    throw err;
  }
}

function isDataOrHostedAsset(url: unknown): boolean {
  if (typeof url !== "string" || !url.trim()) return false;
  return (
    url.startsWith("data:") ||
    url.startsWith("/api/environments/") ||
    url.startsWith("/assets/") ||
    url.startsWith("/src/assets/") ||
    url.startsWith("https://www.gstatic.com/")
  );
}

function escapeXml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildArchivalSvgFallbackDataUri(
  title: string,
  subtitle: string,
  palette?: Record<string, string>
): string {
  const paper = palette?.paper || "#F6F2EA";
  const card = palette?.card || "#EFE9DC";
  const ink = palette?.ink || "#1E1B18";
  const muted = palette?.muted || "#7A7267";
  const accent = palette?.accent || "#4A6B53";
  const rule = palette?.rule || "#D5CBB8";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
    <rect width="1280" height="720" fill="${escapeXml(paper)}"/>
    <rect x="48" y="42" width="1184" height="636" fill="${escapeXml(card)}" stroke="${escapeXml(rule)}" stroke-width="2"/>
    <rect x="74" y="68" width="1132" height="584" fill="${escapeXml(paper)}" stroke="${escapeXml(accent)}" stroke-opacity="0.45" stroke-width="1.5"/>
    <circle cx="640" cy="290" r="110" fill="none" stroke="${escapeXml(accent)}" stroke-opacity="0.35" stroke-width="2"/>
    <circle cx="640" cy="290" r="76" fill="none" stroke="${escapeXml(rule)}" stroke-width="1.5"/>
    <path d="M585 305 Q640 225 695 305 Z" fill="none" stroke="${escapeXml(accent)}" stroke-width="2.5"/>
    <line x1="460" y1="455" x2="820" y2="455" stroke="${escapeXml(rule)}" stroke-width="1.5"/>
    <text x="640" y="510" text-anchor="middle" fill="${escapeXml(ink)}" font-family="Georgia, serif" font-size="34" font-style="italic">${escapeXml(title.slice(0, 56))}</text>
    <text x="640" y="555" text-anchor="middle" fill="${escapeXml(muted)}" font-family="Georgia, serif" font-size="18" letter-spacing="3">${escapeXml(subtitle.slice(0, 68).toUpperCase())}</text>
  </svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg, "utf-8").toString("base64")}`;
}

function parseDataUriImage(dataUri: string): { mimeType: string; data: string } | null {
  const m = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/.exec(dataUri || "");
  if (!m) return null;
  if (m[1].includes("svg")) return null;
  return { mimeType: m[1], data: m[2] };
}

async function generateIllustrationDataUri(
  ai: GoogleGenAI,
  prompt: string,
  aspectRatio: "16:9" | "4:3" | "3:4" | "1:1" = "16:9",
  referenceImage?: { mimeType: string; data: string } | null,
  signal?: AbortSignal
): Promise<string | null> {
  const candidateModels = ["gemini-3.1-flash-lite-image", "gemini-2.5-flash-image"];
  for (const model of candidateModels) {
    throwIfAborted(signal);
    try {
      const contents: any = referenceImage
        ? [
            {
              role: "user",
              parts: [
                { inlineData: { mimeType: referenceImage.mimeType, data: referenceImage.data } },
                {
                  text: `Keep the character attire, faces, linework, and warm cream archival paper (#F6F2EA) aesthetic consistent with the reference sheet above.\n\n${prompt}`,
                },
              ],
            },
          ]
        : prompt;

      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          responseModalities: [Modality.IMAGE],
          imageConfig: { aspectRatio },
        },
      });

      const parts = response.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        if (part?.inlineData?.data) {
          const mime = part.inlineData.mimeType || "image/png";
          return `data:${mime};base64,${part.inlineData.data}`;
        }
      }
    } catch (err: any) {
      if (signal?.aborted || err?.name === "AbortError") throw err;
      console.warn(`[storybookSynthesizer] Image model ${model} warning:`, err?.message || err);
    }
  }
  return null;
}

/**
 * Generates a single 16:9 Nusantara fine-press watercolour scene illustration on the server.
 */
export async function generateSceneIllustrationOnServer(opts: {
  apiKey: string;
  prompt: string;
  visualStyle?: string;
  referenceImageDataUrl?: string;
  aspectRatio?: "16:9" | "4:3" | "3:4" | "1:1";
  signal?: AbortSignal;
}): Promise<{ imageDataUrl: string }> {
  const apiKey = (opts.apiKey || "").trim();
  if (!apiKey) {
    throw new Error("Server GEMINI_API_KEY is required for illustration generation.");
  }
  const ai = new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: {
      apiVersion: "v1beta",
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
  const style =
    (opts.visualStyle || "").trim() ||
    "Ilustrasi pena tinta sepia dan cat air lembut khas Nusantara di atas kertas krem arsip (#F6F2EA)";
  const fullPrompt = `${opts.prompt.trim()}. ${style}. Flat 2D archival fine-press storybook illustration filling the frame edge-to-edge on warm cream paper (#F6F2EA). Rich expressive composition, zero text, zero letters, zero borders, zero watermarks.`;
  const refImg = opts.referenceImageDataUrl
    ? parseDataUriImage(opts.referenceImageDataUrl)
    : null;
  const imgDataUrl = await generateIllustrationDataUri(
    ai,
    fullPrompt,
    opts.aspectRatio || "16:9",
    refImg,
    opts.signal
  );
  if (!imgDataUrl) {
    throw new Error("Model ilustrasi tidak mengembalikan gambar. Silakan coba lagi.");
  }
  return { imageDataUrl: imgDataUrl };
}

export type StoryExpandTargetLength = "medium" | "long" | "epic";

/**
 * Expands a short fable or local story into a richly detailed multi-chapter Indonesian storybook
 * (5–7 min, 10–12 min, or 15–20 min epic) with per-beat dynamic visual prompts for <= 4s shot pacing.
 */
export async function expandStorybookOnServer(opts: {
  apiKey: string;
  storybook: Record<string, any>;
  targetLength: StoryExpandTargetLength;
  customDirection?: string;
  signal?: AbortSignal;
}): Promise<Record<string, any>> {
  const apiKey = (opts.apiKey || "").trim();
  if (!apiKey) {
    throw new Error("Server GEMINI_API_KEY is required for story expansion.");
  }

  const ai = new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: {
      apiVersion: "v1beta",
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  const book = opts.storybook || {};
  const title = String(book.title || "Kisah Fabel Nusantara");
  const author = String(book.author || "Fabel Klasik Nusantara");
  const setting = String(book.settingFooterRight || "Nusantara");
  const visualStyle =
    String(book.visualStyle || "").trim() ||
    "Ilustrasi pena tinta sepia dan cat air lembut khas Nusantara di atas kertas krem arsip (#F6F2EA)";

  const existingChars = Array.isArray(book.characters) ? book.characters : [];
  const charListText =
    existingChars.length > 0
      ? existingChars
          .map((c: any) => `- ${c.name} (suara: ${c.voiceName || "Kore"}, peran: ${c.role || "Tokoh"})`)
          .join("\n")
      : "- Narator (suara: Kore, peran: Pendongeng)\n- Tokoh Utama (suara: Puck, peran: Protagonis)\n- Tokoh Lawan (suara: Charon, peran: Antagonis)";

  const existingSynopsis = Array.isArray(book.pages)
    ? book.pages
        .map((p: any, i: number) => {
          const text = (p.dialogueLines || [])
            .map((l: any) => `${l.speaker}: ${l.text}`)
            .join(" ");
          return `Babak ${i + 1} (${p.imageCaption || ""}): ${text}`;
        })
        .join("\n")
    : "";

  const plan =
    opts.targetLength === "epic"
      ? {
          totalFolios: 10,
          batches: [
            {
              startFolio: 1,
              endFolio: 5,
              arcLabel:
                "PARUH PERTAMA (Babak 1–5): 1. Prolog atmosferik & hook filosofis; 2. Latar kehidupan sehari-hari & karakterisasi mendalam tokoh utama; 3. Awal munculnya ancaman/kesempatan; 4. Bujuk rayu, tipu daya, & dialog berlapis dengan monolog batin; 5. Komplikasi pertama & tanda kecurigaan (foreshadowing).",
              turnsPerFolio: 10,
            },
            {
              startFolio: 6,
              endFolio: 10,
              arcLabel:
                "PARUH KEDUA (Babak 6–10): 6. Ketegangan meningkat & kejadian penguat sebelum klimaks; 7. Rencana cerdik disusun dengan detail langkah demi langkah; 8. Konfrontasi puncak penuh emosi & dialog tajam; 9. Pembalikan keadaan dramatis & penyelesaian konflik; 10. Epilog tenang, latar pustaka klasik, & refleksi hikmah untuk kehidupan modern.",
              turnsPerFolio: 10,
            },
          ],
        }
      : opts.targetLength === "long"
      ? {
          totalFolios: 7,
          batches: [
            {
              startFolio: 1,
              endFolio: 4,
              arcLabel:
                "PARUH PERTAMA (Babak 1–4): 1. Prolog & hook; 2. Pengenalan tokoh & latar dunia Nusantara; 3. Pemicu konflik & tipu daya awal; 4. Komplikasi & ketegangan bertingkat.",
              turnsPerFolio: 9,
            },
            {
              startFolio: 5,
              endFolio: 7,
              arcLabel:
                "PARUH KEDUA (Babak 5–7): 5. Penyusunan siasat & konfrontasi; 6. Klimaks dramatis & pembalikan nasib; 7. Resolusi & refleksi hikmah modern.",
              turnsPerFolio: 9,
            },
          ],
        }
      : {
          totalFolios: 5,
          batches: [
            {
              startFolio: 1,
              endFolio: 5,
              arcLabel:
                "CERITA LENGKAP 5 BABAK: 1. Prolog & hook indrawi; 2. Pengenalan tokoh & awal konflik; 3. Intrik, dialog berlapis, & ketegangan; 4. Klimaks & kecerdikan membalik keadaan; 5. Resolusi & hikmah mendalam.",
              turnsPerFolio: 8,
            },
          ],
        };

  const speakerVoiceMap = new Map<string, string>();
  for (const c of existingChars) {
    if (c?.name && c?.voiceName) {
      speakerVoiceMap.set(String(c.name), String(c.voiceName));
    }
  }
  const defaultNarratorVoice = existingChars[0]?.voiceName || "Kore";

  const generatedPages: any[] = [];
  let runningSummary = "";

  for (const batch of plan.batches) {
    throwIfAborted(opts.signal);
    const folioCount = batch.endFolio - batch.startFolio + 1;
    const prompt = `Anda adalah penulis sastra fabel klasik Nusantara & sutradara visual untuk video storytelling YouTube berkualitas tinggi.
Kembangkan kisah berikut menjadi naskah SANGAT DETAIL, imersif, dan hidup dalam Bahasa Indonesia yang indah, mengalir, serta nyaman dibacakan sebagai drama audio-visual.

JUDUL: ${title}
SUMBER / PENGARANG: ${author}
LATAR: ${setting}
GAYA VISUAL: ${visualStyle}
${opts.customDirection?.trim() ? `ARAHAN KHUSUS PENGGUNA: ${opts.customDirection.trim()}\n` : ""}
DAFTAR TOKOH & SUARA (gunakan nama suara valid hanya dari: Kore, Aoede, Charon, Fenrir, Orus, Leda, Puck, Zephyr, Iapetus):
${charListText}

NASKAH DASAR / SINOPSIS:
${existingSynopsis.slice(0, 3200)}
${runningSummary ? `\nRINGKASAN BABAK SEBELUMNYA (lanjutkan alur secara mulus tanpa mengulang):\n${runningSummary}` : ""}

TUGAS ANDA SEKARANG:
Tulis TEPAT ${folioCount} babak (Folio ${batch.startFolio} sampai Folio ${batch.endFolio} dari total ${plan.totalFolios} babak).
STRUKTUR BABAK INI:
${batch.arcLabel}

ATURAN KETAT PENULISAN & VISUAL:
1. Setiap babak WAJIB memiliki TEPAT ${batch.turnsPerFolio} sampai ${batch.turnsPerFolio + 1} giliran (dialogueLines) yang memadukan narasi indrawi, monolog batin tokoh, dan dialog dramatis antar tokoh.
2. Setiap giliran (text) HARUS sepanjang 18–32 kata (sekitar 2 kalimat kaya makna, ideal dibacakan 6–12 detik agar total cerita benar-benar panjang, mendalam, dan tidak terasa terburu-buru).
3. Setiap giliran WAJIB memiliki "imagePrompt" dalam Bahasa Inggris yang deskriptif, unik, dan menentukan sudut kamera bervariasi (bergantian antara "Wide establishing shot", "Medium two-shot", "Dramatic close-up", "Over-the-shoulder angle", "Low-angle cinematic shot", "Atmospheric detail shot") sesuai momen kalimat itu agar visual selalu berubah mengikuti narasi.
4. Sertakan "stylePrompt" singkat dalam Bahasa Indonesia untuk arahan emosi suara TTS (misal: "hangat berbisik penuh misteri", "licik merayu lembut", "tegas berwibawa").
5. Akhiri setiap teks dengan tanda baca penutup yang jelas (. ! atau ?).

Kembalikan HANYA JSON valid dengan format:
{
  "continuitySummary": "Ringkasan 3 kalimat posisi akhir cerita di akhir babak ini untuk menyambung ke babak berikutnya.",
  "folios": [
    {
      "chapterTitle": "BABAK I — JUDUL SINGKAT BABAK",
      "imageCaption": "Judul lukisan adegan utama babak ini (maks 8 kata)",
      "illustrationPrompt": "English visual prompt for the main establishing plate of this chapter",
      "dialogueLines": [
        {
          "speaker": "Narator atau Nama Tokoh",
          "isDialogue": false,
          "voiceName": "Kore",
          "stylePrompt": "Arahan nada suara singkat",
          "shotCaption": "Keterangan singkat shot visual (3-6 kata)",
          "imagePrompt": "Wide establishing shot of ..., archival fine-press pen-and-ink and muted watercolour on #F6F2EA cream paper",
          "text": "Kalimat narasi atau dialog Bahasa Indonesia 18-32 kata yang kaya detail dan emosi."
        }
      ]
    }
  ]
}`;

    const candidateTextModels = ["gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3-flash-preview"];
    let parsedBatch: any = null;
    let lastErr: any = null;

    for (const modelName of candidateTextModels) {
      throwIfAborted(opts.signal);
      try {
        const resp = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            temperature: 0.82,
          },
        });
        const rawText = resp.text || "";
        const cleanJson = rawText
          .replace(/^```json\s*/i, "")
          .replace(/^```\s*/i, "")
          .replace(/\s*```$/i, "")
          .trim();
        const parsed = JSON.parse(cleanJson);
        if (Array.isArray(parsed?.folios) && parsed.folios.length > 0) {
          parsedBatch = parsed;
          break;
        }
      } catch (err: any) {
        if (opts.signal?.aborted || err?.name === "AbortError") throw err;
        lastErr = err;
        console.warn(`[expandStorybookOnServer] model ${modelName} warning:`, err?.message || err);
      }
    }

    if (!parsedBatch) {
      throw new Error(
        `Gagal mengembangkan babak ${batch.startFolio}–${batch.endFolio}: ${lastErr?.message || "Respons AI tidak valid."}`
      );
    }

    if (typeof parsedBatch.continuitySummary === "string" && parsedBatch.continuitySummary.trim()) {
      runningSummary = parsedBatch.continuitySummary.trim();
    }

    const fallbackPlates = (Array.isArray(book.pages) ? book.pages : [])
      .map((p: any) => p?.plates?.[0]?.imageUrl || p?.imageUrl)
      .filter(Boolean);
    const defaultCoverImg = book.coverImageUrl || fallbackPlates[0] || "";

    for (const f of parsedBatch.folios) {
      const idx = generatedPages.length;
      const rom = toRoman(idx + 1);
      const fallbackImg = fallbackPlates[idx % Math.max(1, fallbackPlates.length)] || defaultCoverImg;
      const rawLines = Array.isArray(f?.dialogueLines) ? f.dialogueLines : [];
      const lines = rawLines
        .filter((l: any) => typeof l?.text === "string" && l.text.trim().length > 0)
        .map((l: any) => {
          const spk = String(l.speaker || "Narator").trim();
          const isDlg = Boolean(l.isDialogue) || !/narator|narrator/i.test(spk);
          const vName = normalizeVoiceName(l.voiceName, spk, speakerVoiceMap, defaultNarratorVoice);
          const textClean = String(l.text).trim();
          return {
            speaker: spk,
            speakerLabel: spk.toUpperCase(),
            voiceRoleLabel: isDlg ? "Dialog Tokoh" : "Narasi Sastra",
            isDialogue: isDlg,
            voiceName: vName,
            stylePrompt: typeof l.stylePrompt === "string" ? l.stylePrompt.trim() : undefined,
            shotCaption: typeof l.shotCaption === "string" ? l.shotCaption.trim() : undefined,
            imagePrompt: typeof l.imagePrompt === "string" ? l.imagePrompt.trim() : undefined,
            text: textClean,
            durationSeconds: Math.max(2.6, Number((textClean.split(/\s+/).length / 2.25).toFixed(1))),
          };
        });

      if (lines.length === 0) continue;

      generatedPages.push({
        pageNumber: idx + 1,
        sceneIdx: idx,
        sceneLabel: `ADEGAN ${rom}`,
        folioLabel: `FOLIO ${book.roman || "I"}.${idx + 1}`,
        chapterTitle: String(f.chapterTitle || `BABAK ${rom}`).trim(),
        narrativeText: lines[0].text,
        dialogueLines: lines,
        illustrationPrompt: String(f.illustrationPrompt || lines[0].imagePrompt || title).trim(),
        imageCaption: String(f.imageCaption || f.chapterTitle || `Adegan ${rom}`).trim(),
        imageUrl: fallbackImg,
        dioramaUrl: fallbackImg,
        plates: fallbackImg
          ? [
              {
                plateNumberRoman: rom,
                plateLabel: `PELAT ${rom}`,
                title: String(f.imageCaption || `Adegan ${rom}`).trim(),
                illustrationPrompt: String(f.illustrationPrompt || title).trim(),
                imageUrl: fallbackImg,
              },
            ]
          : [],
      });
    }
  }

  if (generatedPages.length === 0) {
    throw new Error("Pengembangan cerita tidak menghasilkan babak baru.");
  }

  const totalRoman = toRoman(generatedPages.length);
  for (let i = 0; i < generatedPages.length; i++) {
    const rom = toRoman(i + 1);
    if (generatedPages[i].plates?.[0]) {
      generatedPages[i].plates[0].plateLabel = `PELAT ${rom} DARI ${totalRoman}`;
    }
  }

  return {
    ...book,
    subtitle: `${generatedPages.length} Babak Lengkap (${opts.targetLength === "epic" ? "Edisi Epik 15–20 Menit" : opts.targetLength === "long" ? "Edisi Panjang 10–12 Menit" : "Edisi Detail 5–7 Menit"})`,
    masterAudioUrl: undefined,
    fullAudiobookUrl: undefined,
    fullAudiobookDataUrl: undefined,
    totalDurationSeconds: undefined,
    pages: generatedPages,
  };
}

/**
 * Parses a RIFF/WAV buffer (handling optional LIST/fact chunks) or headerless 24 kHz mono PCM16,
 * returning normalized 24 kHz mono 16-bit signed little-endian PCM bytes.
 */
function extractPcm16Mono24k(rawBytes: Buffer): Buffer {
  if (!rawBytes || rawBytes.length < 4) return Buffer.alloc(0);

  let pcmData = rawBytes;
  let srcRate = SAMPLE_RATE;
  let numChannels = 1;
  let bitsPerSample = 16;

  if (
    rawBytes.length >= 44 &&
    rawBytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    rawBytes.subarray(8, 12).toString("ascii") === "WAVE"
  ) {
    let offset = 12;
    let foundData: Buffer | null = null;
    while (offset + 8 <= rawBytes.length) {
      const chunkId = rawBytes.subarray(offset, offset + 4).toString("ascii");
      const chunkSize = rawBytes.readUInt32LE(offset + 4);
      const chunkStart = offset + 8;
      const chunkEnd = Math.min(rawBytes.length, chunkStart + chunkSize);

      if (chunkId === "fmt " && chunkEnd - chunkStart >= 16) {
        numChannels = Math.max(1, rawBytes.readUInt16LE(chunkStart + 2));
        srcRate = Math.max(8000, rawBytes.readUInt32LE(chunkStart + 4));
        bitsPerSample = rawBytes.readUInt16LE(chunkStart + 14) || 16;
      } else if (chunkId === "data") {
        foundData = rawBytes.subarray(chunkStart, chunkEnd);
        break;
      }

      // RIFF chunks are word-aligned (even byte boundary)
      offset = chunkStart + chunkSize + (chunkSize % 2);
    }

    if (foundData && foundData.length > 0) {
      pcmData = foundData;
    } else {
      pcmData = rawBytes.subarray(44);
    }
  }

  // Ensure even byte length for 16-bit samples
  const bytesPerSample = Math.max(2, Math.floor(bitsPerSample / 8));
  const frameSize = bytesPerSample * numChannels;
  const totalFrames = Math.floor(pcmData.length / frameSize);
  if (totalFrames <= 0) return Buffer.alloc(0);

  // Convert to mono Float64 samples
  const mono = new Float64Array(totalFrames);
  for (let i = 0; i < totalFrames; i++) {
    let sum = 0;
    for (let ch = 0; ch < numChannels; ch++) {
      const bytePos = i * frameSize + ch * bytesPerSample;
      if (bytesPerSample === 2) {
        sum += pcmData.readInt16LE(bytePos) / 32768.0;
      } else if (bytesPerSample === 3) {
        const b0 = pcmData[bytePos];
        const b1 = pcmData[bytePos + 1];
        const b2 = pcmData[bytePos + 2];
        const val = (b2 << 16) | (b1 << 8) | b0;
        const signed = val & 0x800000 ? val | ~0xffffff : val;
        sum += signed / 8388608.0;
      } else {
        sum += pcmData.readInt32LE(bytePos) / 2147483648.0;
      }
    }
    mono[i] = sum / numChannels;
  }

  // Resample linearly to 24 kHz if model returned a different sample rate
  let finalMono = mono;
  if (srcRate !== SAMPLE_RATE) {
    const outLen = Math.max(1, Math.round((totalFrames * SAMPLE_RATE) / srcRate));
    const resampled = new Float64Array(outLen);
    const ratio = (totalFrames - 1) / Math.max(1, outLen - 1);
    for (let i = 0; i < outLen; i++) {
      const pos = i * ratio;
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const s0 = mono[idx] || 0;
      const s1 = mono[Math.min(totalFrames - 1, idx + 1)] || s0;
      resampled[i] = s0 + (s1 - s0) * frac;
    }
    finalMono = resampled;
  }

  const out = Buffer.alloc(finalMono.length * 2);
  for (let i = 0; i < finalMono.length; i++) {
    const clamped = Math.max(-1.0, Math.min(1.0, finalMono[i]));
    out.writeInt16LE(Math.round(clamped * 32767), i * 2);
  }
  return out;
}

/**
 * Applies gentle studio voice mastering designed to NEVER clip sentence endings:
 * - Preserves 90ms leading breath and 280ms trailing decay + 100ms clean room tail
 * - 2nd-order 60 Hz Butterworth high-pass filter to remove sub-bass rumble
 * - Smooth active-speech RMS leveling (`targetRms = 3650 / 32768`, clamped to `[0.72, 1.38]`)
 * - True-peak ceiling at `-1.2 dBFS` (`0.87`) + gentle edge fades only on outer padding
 */
function masterVoiceTurnPcm16(rawPcm: Buffer, sampleRate = SAMPLE_RATE): Buffer {
  const sampleCount = Math.floor(rawPcm.length / 2);
  if (sampleCount < 64) return rawPcm;

  const samples = new Float64Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    samples[i] = rawPcm.readInt16LE(i * 2) / 32768.0;
  }

  // 1. Ultra-gentle silence trim: never touch soft Indonesian final syllables (-h, -s, -ng, -k)
  const leadingThreshold = 0.0035;
  const trailingThreshold = 0.0015;
  const leadPadSamples = Math.floor(sampleRate * 0.09);
  const tailPadSamples = Math.floor(sampleRate * 0.28);

  let firstActive = 0;
  while (firstActive < sampleCount && Math.abs(samples[firstActive]) < leadingThreshold) {
    firstActive++;
  }
  let lastActive = sampleCount - 1;
  while (lastActive > firstActive && Math.abs(samples[lastActive]) < trailingThreshold) {
    lastActive--;
  }

  // Only trim if there is substantial dead air (>160ms start or >360ms end)
  const startIdx =
    firstActive > Math.floor(sampleRate * 0.16)
      ? Math.max(0, firstActive - leadPadSamples)
      : 0;
  const endIdx =
    sampleCount - 1 - lastActive > Math.floor(sampleRate * 0.36)
      ? Math.min(sampleCount, lastActive + tailPadSamples + 1)
      : sampleCount;

  const trimmedLen = Math.max(1, endIdx - startIdx);
  const filtered = new Float64Array(trimmedLen);

  // 2. 2nd-order Butterworth 60 Hz high-pass filter
  const fc = 60.0;
  const w0 = (2.0 * Math.PI * fc) / sampleRate;
  const cosw0 = Math.cos(w0);
  const alpha = Math.sin(w0) / Math.SQRT2;
  const a0 = 1.0 + alpha;
  const b0 = (1.0 + cosw0) / 2.0 / a0;
  const b1 = -(1.0 + cosw0) / a0;
  const b2 = (1.0 + cosw0) / 2.0 / a0;
  const a1 = (-2.0 * cosw0) / a0;
  const a2 = (1.0 - alpha) / a0;

  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < trimmedLen; i++) {
    const x0 = samples[startIdx + i];
    const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
    filtered[i] = y0;
  }

  // 3. Active-speech RMS leveling
  let sumSq = 0;
  let activeCount = 0;
  for (let i = 0; i < trimmedLen; i++) {
    const v = filtered[i];
    if (Math.abs(v) > 0.008) {
      sumSq += v * v;
      activeCount++;
    }
  }
  const rms = activeCount > 0 ? Math.sqrt(sumSq / activeCount) : 0;
  const targetRms = 3650 / 32768;
  let gain = rms > 1e-5 ? targetRms / rms : 1.0;
  gain = Math.max(0.72, Math.min(1.38, gain));

  let peak = 0;
  for (let i = 0; i < trimmedLen; i++) {
    const absV = Math.abs(filtered[i] * gain);
    if (absV > peak) peak = absV;
  }
  if (peak > 0.87) {
    gain *= 0.87 / peak;
  }

  // 4. Gentle 10ms fade-in, 20ms fade-out, plus 100ms clean room air tail
  const fadeInSamples = Math.min(Math.floor(sampleRate * 0.01), Math.floor(trimmedLen / 6));
  const fadeOutSamples = Math.min(Math.floor(sampleRate * 0.02), Math.floor(trimmedLen / 6));
  const extraTailSamples = Math.floor(sampleRate * 0.1);
  const out = Buffer.alloc((trimmedLen + extraTailSamples) * 2);

  for (let i = 0; i < trimmedLen; i++) {
    let env = 1.0;
    if (fadeInSamples > 0 && i < fadeInSamples) {
      env = i / fadeInSamples;
    } else if (fadeOutSamples > 0 && i >= trimmedLen - fadeOutSamples) {
      env = (trimmedLen - 1 - i) / fadeOutSamples;
    }
    const val = Math.max(-1.0, Math.min(1.0, filtered[i] * gain * env));
    out.writeInt16LE(Math.round(val * 32767), i * 2);
  }
  return out;
}

function buildWavBuffer(pcm16Mono: Buffer, sampleRate = SAMPLE_RATE): Buffer {
  const header = Buffer.alloc(44);
  const dataLen = pcm16Mono.length;
  header.write("RIFF", 0, "ascii");
  header.writeUInt32LE(36 + dataLen, 4);
  header.write("WAVE", 8, "ascii");
  header.write("fmt ", 12, "ascii");
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // Mono
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36, "ascii");
  header.writeUInt32LE(dataLen, 40);
  return Buffer.concat([header, pcm16Mono]);
}

function normalizeVoiceName(
  rawVoice: string | undefined,
  speaker: string,
  speakerVoiceMap: Map<string, string>,
  defaultNarratorVoice: string
): string {
  if (rawVoice && (VALID_GEMINI_VOICES as readonly string[]).includes(rawVoice)) {
    speakerVoiceMap.set(speaker, rawVoice);
    return rawVoice;
  }
  const existing = speakerVoiceMap.get(speaker);
  if (existing) return existing;

  if (/narrator|storyteller/i.test(speaker)) {
    const nv = (VALID_GEMINI_VOICES as readonly string[]).includes(defaultNarratorVoice)
      ? defaultNarratorVoice
      : "Kore";
    speakerVoiceMap.set(speaker, nv);
    return nv;
  }

  const usedVoices = new Set(speakerVoiceMap.values());
  const nextVoice =
    VALID_GEMINI_VOICES.find((v) => !usedVoices.has(v) && v !== defaultNarratorVoice) ||
    VALID_GEMINI_VOICES[speakerVoiceMap.size % VALID_GEMINI_VOICES.length];
  speakerVoiceMap.set(speaker, nextVoice);
  return nextVoice;
}

function normalizeSpokenText(rawText: string): string {
  // Clean decorative quote characters while preserving natural Indonesian punctuation and cadence
  let text = String(rawText || "")
    .replace(/[“”"]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return "";
  // Ensure terminal punctuation so Gemini TTS completes the prosodic fall cleanly without clipping
  if (!/[.!?…]$/.test(text)) {
    text = `${text}.`;
  }
  return text;
}

function buildIndonesianDeliveryStyle(stylePrompt?: string, isDialogue?: boolean): string {
  const base = isDialogue
    ? "Aktor pengisi suara drama fabel klasik Nusantara berbahasa Indonesia fasih, artikulasi sangat jernih, ekspresif alami, tempo tenang, menyelesaikan akhir kalimat secara tuntas."
    : "Pendongeng sastra klasik Nusantara berbahasa Indonesia fasih, hangat, berwibawa, artikulasi sangat jernih, tempo tenang dan mengalir, menyelesaikan setiap akhir kalimat secara tuntas.";
  const extra = String(stylePrompt || "").trim();
  return extra ? `${base} Nuansa: ${extra}` : base;
}

async function synthesizeTurnPcm(
  ai: GoogleGenAI,
  text: string,
  voiceName: string,
  stylePrompt?: string,
  signal?: AbortSignal,
  isDialogue?: boolean
): Promise<Buffer | null> {
  const cleanText = normalizeSpokenText(text);
  if (!cleanText) return null;

  const deliveryStyle = buildIndonesianDeliveryStyle(stylePrompt, isDialogue);
  const safeVoice = (VALID_GEMINI_VOICES as readonly string[]).includes(voiceName)
    ? voiceName
    : "Kore";

  // Modern Gemini 3.8 TTS models (high-efficiency lite first, flagship second, plus legacy previews)
  const ttsAttempts: Array<{ model: string; useSpeechMetadata: boolean }> = [
    { model: "gemini-3.8-flash-lite-tts", useSpeechMetadata: true },
    { model: "gemini-3.8-flash-tts", useSpeechMetadata: true },
    { model: "gemini-3.8-flash-lite-tts", useSpeechMetadata: false },
    { model: "gemini-3.1-flash-tts-preview", useSpeechMetadata: false },
    { model: "gemini-2.5-flash-preview-tts", useSpeechMetadata: false },
  ];

  let lastErrMsg = "";
  for (const attempt of ttsAttempts) {
    throwIfAborted(signal);
    try {
      const part: any = attempt.useSpeechMetadata
        ? {
            text: cleanText,
            speechMetadata: {
              style: deliveryStyle,
            },
          }
        : { text: cleanText };

      const response = await ai.models.generateContent({
        model: attempt.model,
        contents: [
          {
            role: "user",
            parts: [part],
          },
        ],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: safeVoice },
            },
          },
        },
      });

      const parts = response.candidates?.[0]?.content?.parts || [];
      let b64: string | undefined;
      for (const p of parts) {
        if (p?.inlineData?.data) {
          b64 = p.inlineData.data;
          break;
        }
      }

      if (b64) {
        const rawBytes = Buffer.from(b64, "base64");
        const pcmBytes = extractPcm16Mono24k(rawBytes);
        if (pcmBytes.length > 64) {
          return masterVoiceTurnPcm16(pcmBytes, SAMPLE_RATE);
        }
      }
    } catch (err: any) {
      if (signal?.aborted || err?.name === "AbortError") throw err;
      lastErrMsg = String(err?.message || err);
      console.warn(
        `[storybookSynthesizer] TTS model ${attempt.model} (meta=${attempt.useSpeechMetadata}) warning:`,
        lastErrMsg
      );
    }
  }
  if (lastErrMsg) {
    console.error("[storybookSynthesizer] All TTS attempts failed. Last error:", lastErrMsg);
  }
  return null;
}

/**
 * Synthesizes a single narration or dialogue turn cleanly on the server using Gemini 3.8 TTS,
 * returning a mastered 24 kHz WAV data URI and its exact duration in seconds.
 */
export async function synthesizeSingleTurnAudio(opts: {
  apiKey: string;
  text: string;
  voiceName?: string;
  stylePrompt?: string;
  isDialogue?: boolean;
  signal?: AbortSignal;
}): Promise<{ audioDataUrl: string; durationSeconds: number }> {
  const apiKey = (opts.apiKey || "").trim();
  if (!apiKey) {
    throw new Error("Server GEMINI_API_KEY is required for TTS synthesis.");
  }
  const ai = new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: {
      apiVersion: "v1beta",
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
  const pcm = await synthesizeTurnPcm(
    ai,
    opts.text,
    opts.voiceName || "Kore",
    opts.stylePrompt,
    opts.signal,
    opts.isDialogue
  );
  if (!pcm || pcm.length === 0) {
    throw new Error("Gemini 3.8 TTS tidak mengembalikan data audio.");
  }
  const wav = buildWavBuffer(pcm, SAMPLE_RATE);
  const durationSeconds = Number((pcm.length / 2 / SAMPLE_RATE).toFixed(3));
  return {
    audioDataUrl: `data:audio/wav;base64,${wav.toString("base64")}`,
    durationSeconds,
  };
}

async function tryGenerateChamberMusicMp3(
  ai: GoogleGenAI,
  musicPrompt: string,
  signal?: AbortSignal
): Promise<Buffer | null> {
  throwIfAborted(signal);
  try {
    const fullPrompt = musicPrompt.toLowerCase().includes("instrumental")
      ? musicPrompt
      : `${musicPrompt}. Period-authentic acoustic chamber ensemble (cello, viola, fortepiano, harp), warm room acoustics, instrumental only, no vocals.`;
    const response = await ai.models.generateContent({
      model: "lyria-3-clip-preview",
      contents: fullPrompt,
      config: {
        responseModalities: [Modality.AUDIO],
      },
    });
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part?.inlineData?.data) {
        return Buffer.from(part.inlineData.data, "base64");
      }
    }
  } catch (err: any) {
    if (signal?.aborted || err?.name === "AbortError") throw err;
    console.warn("[storybookSynthesizer] Optional Lyria score skipped:", err?.message || err);
  }
  return null;
}

async function tryMixWithFfmpeg(
  speechWav: Buffer,
  lyriaMusic: Buffer | null,
  totalSec: number
): Promise<{ buffer: Buffer; mimeType: string } | null> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "folio-mix-"));
  try {
    const speechPath = path.join(tmpDir, "speech.wav");
    const outMp3Path = path.join(tmpDir, "master.mp3");
    fs.writeFileSync(speechPath, speechWav);

    if (lyriaMusic && lyriaMusic.length > 256) {
      const musicPath = path.join(tmpDir, "music.mp3");
      fs.writeFileSync(musicPath, lyriaMusic);
      const fadeOutStart = Math.max(0, totalSec - 1.8).toFixed(2);
      const filterComplex =
        `[1:a]volume=0.14,afade=t=in:st=0:d=1.2,afade=t=out:st=${fadeOutStart}:d=1.8[bed];` +
        `[0:a][bed]amix=inputs=2:duration=first:dropout_transition=2:normalize=0[out]`;
      await execFileAsync(
        "ffmpeg",
        [
          "-y",
          "-i",
          speechPath,
          "-stream_loop",
          "-1",
          "-i",
          musicPath,
          "-filter_complex",
          filterComplex,
          "-map",
          "[out]",
          "-ar",
          "44100",
          "-ac",
          "2",
          "-c:a",
          "libmp3lame",
          "-b:a",
          "192k",
          outMp3Path,
        ],
        { timeout: 30000 }
      );
    } else {
      await execFileAsync(
        "ffmpeg",
        ["-y", "-i", speechPath, "-ar", "44100", "-ac", "2", "-c:a", "libmp3lame", "-b:a", "192k", outMp3Path],
        { timeout: 25000 }
      );
    }

    if (fs.existsSync(outMp3Path)) {
      const buf = fs.readFileSync(outMp3Path);
      if (buf.length > 0) {
        return { buffer: buf, mimeType: "audio/mpeg" };
      }
    }
  } catch {
    // ffmpeg may not be installed in minimal container images; pure-PCM WAV fallback handles this cleanly
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {}
  }
  return null;
}

/**
 * Pure-PCM warm acoustic chamber chord bed mixed gently beneath the Title Card (0..5.4s),
 * inter-folio transitions, and musical outro (ducked automatically whenever speech is active).
 */
function mixChamberHarmonicPadPcm16(speechPcm: Buffer, sampleRate = SAMPLE_RATE): Buffer {
  const totalSamples = Math.floor(speechPcm.length / 2);
  const out = Buffer.alloc(speechPcm.length);
  // Warm D-major / G-major pastoral chamber fifths & thirds (D3, A3, F#4, D4)
  const freqs = [146.83, 220.0, 293.66, 369.99];
  const weights = [0.42, 0.28, 0.18, 0.12];
  const fadeInSamples = Math.floor(sampleRate * 1.2);
  const fadeOutSamples = Math.floor(sampleRate * 1.8);
  const introEndSamples = Math.floor(sampleRate * 5.2);

  let envFollower = 0;
  for (let i = 0; i < totalSamples; i++) {
    const dry = speechPcm.readInt16LE(i * 2) / 32768.0;
    const absDry = Math.abs(dry);
    envFollower = absDry > envFollower ? envFollower * 0.992 + absDry * 0.008 : envFollower * 0.9995;

    const t = i / sampleRate;
    let pad = 0;
    for (let f = 0; f < freqs.length; f++) {
      const slowSwell = 0.85 + 0.15 * Math.sin(2 * Math.PI * (0.11 + f * 0.03) * t);
      pad += weights[f] * slowSwell * Math.sin(2 * Math.PI * freqs[f] * t);
    }

    let fade = 1.0;
    if (i < fadeInSamples) fade = i / fadeInSamples;
    else if (i > totalSamples - fadeOutSamples) fade = Math.max(0, (totalSamples - i) / fadeOutSamples);

    // Richer chamber presence during opening title card & outro, subtle -26dB bed under spoken prose
    const baseLevel = i < introEndSamples || i > totalSamples - Math.floor(sampleRate * 2.2) ? 0.055 : 0.018;
    const duckFactor = 1.0 / (1.0 + envFollower * 14.0);
    const mixed = Math.max(-0.96, Math.min(0.96, dry + pad * fade * baseLevel * duckFactor));
    out.writeInt16LE(Math.round(mixed * 32767), i * 2);
  }
  return out;
}

/**
 * Generates missing illustrations, multi-voice dramatized narration turns, chamber music score,
 * and synchronized master audiobook track strictly on the Node server using `apiKey`.
 */
export async function synthesizeStorybookMediaOnServer(
  opts: SynthesizeStorybookOptions
): Promise<Record<string, any>> {
  const apiKey = (opts.apiKey || "").trim();
  if (!apiKey) {
    throw new Error("Server GEMINI_API_KEY is required for storybook media synthesis.");
  }

  const ai = new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: {
      apiVersion: "v1beta",
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
  const book = { ...opts.storybook };
  const pages: any[] = Array.isArray(book.pages) ? book.pages.map((p: any) => ({ ...p })) : [];
  const defaultStyle =
    opts.visualStyle ||
    book.visualStyle ||
    "Ilustrasi pena tinta sepia dan cat air lembut khas Nusantara di atas kertas krem arsip (#F6F2EA)";
  const defaultNarratorVoice = opts.narratorVoice || "Kore";

  // ── STAGE III: Illustrations (Character Reference Sheet + Scene Plates + Cover) ──
  const needsCharSheet = !opts.skipIllustrations && !isDataOrHostedAsset(book.charSheetImageUrl);
  const pagesMissingImg = !opts.skipIllustrations && pages.some((p) => !isDataOrHostedAsset(p.imageUrl));

  if (needsCharSheet || pagesMissingImg) {
    opts.onProgress?.(
      2,
      "Stage III · Engraving 16:9 Archival Watercolour Plates (gemini-3.1-flash-lite-image)",
      "Stage III · Generating 16:9 Character Reference Sheet & Scene Plates server-side..."
    );
  }

  let charSheetDataUrl: string | undefined = isDataOrHostedAsset(book.charSheetImageUrl)
    ? book.charSheetImageUrl
    : undefined;

  if (!opts.skipIllustrations && !charSheetDataUrl) {
    const rawCharPrompt =
      book.charSheetPrompt ||
      book.char_sheet_prompt ||
      "Two storybook protagonists standing in three-quarter profile facing each other in period attire";
    const fullCharPrompt = `${rawCharPrompt}. Minimalist editorial book illustration character reference sheet on clean warm cream archival paper (#F6F2EA). ${defaultStyle}. Pure flat 2D archival plate, no text, no borders, no watermarks.`;
    charSheetDataUrl =
      (await generateIllustrationDataUri(ai, fullCharPrompt, "16:9", null, opts.signal)) ||
      undefined;
    if (charSheetDataUrl) {
      book.charSheetImageUrl = charSheetDataUrl;
    }
  }

  const charRefInline = charSheetDataUrl ? parseDataUriImage(charSheetDataUrl) : null;

  // Deduplicate scene plate prompts so folios sharing a scene reuse the same plate cleanly
  const scenePromptCache = new Map<string, Promise<string>>();
  await Promise.all(
    pages.map(async (page, idx) => {
      if (opts.skipIllustrations || isDataOrHostedAsset(page.imageUrl)) return;
      const pnum = page.pageNumber || idx + 1;
      const rawPrompt =
        page.illustrationPrompt ||
        page.scenePrompt ||
        page.imageCaption ||
        page.narrativeText ||
        book.title ||
        "Storybook scene";
      const cacheKey = `${page.sceneIdx ?? idx}::${String(rawPrompt).trim().slice(0, 240)}`;

      let platePromise = scenePromptCache.get(cacheKey);
      if (!platePromise) {
        platePromise = (async () => {
          const fullScenePrompt = `${rawPrompt}. ${defaultStyle}. Flat 2D fine-press book illustration directly on warm cream archival paper (#F6F2EA) filling the 16:9 frame edge-to-edge, no text, no typography, no borders.`;
          const generated = await generateIllustrationDataUri(
            ai,
            fullScenePrompt,
            "16:9",
            charRefInline,
            opts.signal
          );
          return (
            generated ||
            charSheetDataUrl ||
            buildArchivalSvgFallbackDataUri(
              book.title || "Illustrated Folio",
              page.imageCaption || `Plate ${toRoman(idx + 1)}`,
              book.palette
            )
          );
        })();
        scenePromptCache.set(cacheKey, platePromise);
      }

      const resolvedPlateUrl = await platePromise;
      const rom = toRoman(idx + 1);
      const caption = page.imageCaption || `Scene ${rom}`;
      page.imageUrl = resolvedPlateUrl;
      page.imageDataUrl = resolvedPlateUrl;
      page.dioramaUrl = resolvedPlateUrl;
      page.plates = [
        {
          plateNumberRoman: rom,
          plateLabel: `PLATE ${rom} OF ${toRoman(Math.max(1, pages.length))}`,
          title: caption,
          illustrationPrompt: rawPrompt,
          imageUrl: resolvedPlateUrl,
          imageDataUrl: resolvedPlateUrl,
        },
        ...(charSheetDataUrl
          ? [
              {
                plateNumberRoman: "I",
                plateLabel: "CHARACTER SHEET",
                title: "Character Reference Sheet",
                illustrationPrompt: book.charSheetPrompt || "",
                imageUrl: charSheetDataUrl,
                imageDataUrl: charSheetDataUrl,
              },
            ]
          : []),
      ];
    })
  );

  if (!charSheetDataUrl && pages[0]?.imageUrl) {
    book.charSheetImageUrl = pages[0].imageUrl;
  }

  if (!isDataOrHostedAsset(book.coverImageUrl)) {
    const coverImg = pages[0]?.imageUrl || book.charSheetImageUrl || buildArchivalSvgFallbackDataUri(book.title || "Folio Edition", book.subtitle || "Chapter I", book.palette);
    book.coverImageUrl = coverImg;
    book.coverImageDataUrl = coverImg;
  }

  // ── STAGE IV: Multi-Voice Dramatized Narration TTS (24 kHz) ──
  const alreadyHasMasterAudio = isDataOrHostedAsset(book.masterAudioUrl);
  if (!alreadyHasMasterAudio && pages.length > 0) {
    const speakerVoiceMap = new Map<string, string>();
    if (Array.isArray(book.characters)) {
      for (const c of book.characters) {
        if (c?.name && c?.voiceName && (VALID_GEMINI_VOICES as readonly string[]).includes(c.voiceName)) {
          speakerVoiceMap.set(String(c.name), String(c.voiceName));
        }
      }
    }

    interface TurnJob {
      pageIdx: number;
      lineIdx: number;
      text: string;
      voiceName: string;
      stylePrompt?: string;
      isDialogue: boolean;
    }

    const jobs: TurnJob[] = [];
    for (let pIdx = 0; pIdx < pages.length; pIdx++) {
      const p = pages[pIdx];
      const rawLines =
        Array.isArray(p.dialogueLines) && p.dialogueLines.length > 0
          ? p.dialogueLines
          : [
              {
                speaker: "Narrator",
                speakerLabel: "NARRATOR",
                voiceRoleLabel: "Literary Narration",
                isDialogue: false,
                voiceName: defaultNarratorVoice,
                text: p.narrativeText || book.title || "",
              },
            ];
      p.dialogueLines = rawLines.map((line: any) => {
        const spk = String(line.speaker || "Narrator");
        const vName = normalizeVoiceName(line.voiceName, spk, speakerVoiceMap, defaultNarratorVoice);
        return { ...line, speaker: spk, voiceName: vName };
      });
      for (let lIdx = 0; lIdx < p.dialogueLines.length; lIdx++) {
        const l = p.dialogueLines[lIdx];
        jobs.push({
          pageIdx: pIdx,
          lineIdx: lIdx,
          text: String(l.ttsText || l.text || ""),
          voiceName: l.voiceName,
          stylePrompt: l.stylePrompt,
          isDialogue: Boolean(l.isDialogue),
        });
      }
    }

    opts.onProgress?.(
      3,
      "Tahap IV · Mensintesis Narasi Multi-Suara 24 kHz (gemini-3.8-flash-tts)",
      `Tahap IV · Mensintesis ${jobs.length} giliran narasi & dialog Bahasa Indonesia (24 kHz)...`
    );

    const musicPrompt =
      book.musicPrompt ||
      `Alunan musik akustik Nusantara lembut (suling bambu, kecapi, gamelan halus) untuk fabel ${book.title || "Nusantara"}, instrumental tanpa vokal`;
    const musicPromise = tryGenerateChamberMusicMp3(ai, musicPrompt, opts.signal);

    const pcmResults = new Array<Buffer | null>(jobs.length).fill(null);
    let cursorIdx = 0;
    const concurrency = Math.min(4, Math.max(1, jobs.length));
    await Promise.all(
      Array.from({ length: concurrency }, async () => {
        while (cursorIdx < jobs.length) {
          const jIdx = cursorIdx++;
          const job = jobs[jIdx];
          pcmResults[jIdx] = await synthesizeTurnPcm(
            ai,
            job.text,
            job.voiceName,
            job.stylePrompt,
            opts.signal,
            job.isDialogue
          );
        }
      })
    );

    // ── STAGE V: Timeline Assembly & Chamber Score Mastering ──
    opts.onProgress?.(
      4,
      "Stage V · Scoring Chamber Ensemble & Binding Folios (lyria-3-clip-preview)",
      "Stage V · Mixing chamber score and binding synchronized folio timeline..."
    );

    const titleCardEndSec = 2.6;
    const openingUnfoldSec = 2.8; // First turn starts at 5.4s, matching App.tsx ensureBookTimeline
    const titleAndUnfoldSilence = Buffer.alloc(
      Math.round((titleCardEndSec + openingUnfoldSec) * SAMPLE_RATE) * 2,
      0
    );

    const masterChunks: Buffer[] = [titleAndUnfoldSilence];
    let elapsedSamples = Math.floor(titleAndUnfoldSilence.length / 2);
    let jobCursor = 0;
    let synthesizedTurnCount = 0;

    for (let pIdx = 0; pIdx < pages.length; pIdx++) {
      const page = pages[pIdx];
      const folioStartSec = pIdx === 0 ? titleCardEndSec : Number((elapsedSamples / SAMPLE_RATE).toFixed(3));
      if (pIdx > 0) {
        const pageTurnSilence = Buffer.alloc(Math.round(0.85 * SAMPLE_RATE) * 2, 0);
        masterChunks.push(pageTurnSilence);
        elapsedSamples += Math.floor(pageTurnSilence.length / 2);
      }

      const pageChunks: Buffer[] = [];
      for (let lIdx = 0; lIdx < page.dialogueLines.length; lIdx++) {
        const line = page.dialogueLines[lIdx];
        const pcm = pcmResults[jobCursor++];
        const startSec = Number((elapsedSamples / SAMPLE_RATE).toFixed(3));

        let turnPcm: Buffer;
        if (pcm && pcm.length > 0) {
          turnPcm = pcm;
          synthesizedTurnCount++;
          const lineWav = buildWavBuffer(pcm, SAMPLE_RATE);
          line.audioDataUrl = `data:audio/wav;base64,${lineWav.toString("base64")}`;
        } else {
          const estSec = Math.max(2.2, Math.round(String(line.text || "").length / 15));
          turnPcm = Buffer.alloc(Math.round(estSec * SAMPLE_RATE) * 2, 0);
        }

        const durSec = Number((turnPcm.length / 2 / SAMPLE_RATE).toFixed(3));
        masterChunks.push(turnPcm);
        pageChunks.push(turnPcm);
        elapsedSamples += Math.floor(turnPcm.length / 2);

        const endSec = Number((elapsedSamples / SAMPLE_RATE).toFixed(3));
        line.durationSeconds = durSec;
        line.startSec = startSec;
        line.endSec = endSec;

        const pauseSec = line.isDialogue ? 0.52 : 0.68;
        const pauseBuf = Buffer.alloc(Math.round(pauseSec * SAMPLE_RATE) * 2, 0);
        masterChunks.push(pauseBuf);
        pageChunks.push(pauseBuf);
        elapsedSamples += Math.floor(pauseBuf.length / 2);
      }

      const folioTail = Buffer.alloc(Math.round(0.65 * SAMPLE_RATE) * 2, 0);
      masterChunks.push(folioTail);
      elapsedSamples += Math.floor(folioTail.length / 2);

      const folioEndSec = Number((elapsedSamples / SAMPLE_RATE).toFixed(3));
      page.startSec = folioStartSec;
      page.endSec = folioEndSec;
      page.durationSeconds = Number((folioEndSec - folioStartSec).toFixed(2));

      if (pageChunks.length > 0 && synthesizedTurnCount > 0) {
        const pageWav = buildWavBuffer(Buffer.concat(pageChunks), SAMPLE_RATE);
        page.audioDataUrl = `data:audio/wav;base64,${pageWav.toString("base64")}`;
        page.audioUrl = page.audioDataUrl;
      }
    }

    const outroSilence = Buffer.alloc(Math.round(2.4 * SAMPLE_RATE) * 2, 0);
    masterChunks.push(outroSilence);
    elapsedSamples += Math.floor(outroSilence.length / 2);

    const totalDurationSeconds = Number((elapsedSamples / SAMPLE_RATE).toFixed(2));
    book.titleCardEndSec = titleCardEndSec;
    book.totalDurationSeconds = totalDurationSeconds;

    const lyriaMp3 = await musicPromise;
    if (lyriaMp3 && lyriaMp3.length > 256) {
      const musicDataUri = `data:audio/mpeg;base64,${lyriaMp3.toString("base64")}`;
      book.backgroundMusicUrl = musicDataUri;
      book.backgroundMusicDataUrl = musicDataUri;
    }

    if (synthesizedTurnCount > 0) {
      const rawMasterPcm = Buffer.concat(masterChunks);
      // If Lyria music isn't available, blend the subtle warm acoustic chamber pad before MP3 encoding
      const pcmForMix =
        lyriaMp3 && lyriaMp3.length > 256
          ? rawMasterPcm
          : mixChamberHarmonicPadPcm16(rawMasterPcm, SAMPLE_RATE);
      const masterWavForMix = buildWavBuffer(pcmForMix, SAMPLE_RATE);
      const ffmpegMixed = await tryMixWithFfmpeg(masterWavForMix, lyriaMp3, totalDurationSeconds);

      let masterDataUri: string;
      if (ffmpegMixed) {
        masterDataUri = `data:${ffmpegMixed.mimeType};base64,${ffmpegMixed.buffer.toString("base64")}`;
      } else {
        masterDataUri = `data:audio/wav;base64,${masterWavForMix.toString("base64")}`;
      }

      book.masterAudioUrl = masterDataUri;
      book.fullAudiobookUrl = masterDataUri;
      book.fullAudiobookDataUrl = masterDataUri;
    } else {
      throw new Error(
        "Sintesis suara Gemini TTS gagal menghasilkan audio untuk semua dialog. Silakan coba lagi."
      );
    }
  }

  book.pages = pages;
  return book;
}
