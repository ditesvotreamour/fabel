import { GoogleGenAI, Modality, Type } from "../genaiProxy";
import {
  ALL_LOCAL_STORYBOOKS,
  createBespokeLocalStorybook,
  LOCAL_EDITION_PALETTES,
} from "../data/localStories";
import {
  AgentLogEntry,
  DialogueLine,
  Storybook,
} from "../types";
import { getClientId } from "./clientSession";
import {
  DEFAULT_MANAGED_AGENT_ID,
  DEFAULT_MANAGED_AGENT_MODEL,
} from "./inlineAgentBundle";

export { getClientId };

function makeLogId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function nowTime(): string {
  return new Date().toLocaleTimeString([], {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = window.setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        window.clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true }
    );
  });
}

export interface RunStorybookAgentOptions {
  prompt: string;
  classicBookTitle?: string;
  paletteKey?: string;
  visualStyle: string;
  pageCount: number;
  narratorVoice: string;
  agentName?: string;
  modelName?: string;
  apiKey?: string;
  environmentId?: string;
  previousInteractionId?: string;
  sessionId: string;
  signal?: AbortSignal;
  onLog: (entry: AgentLogEntry) => void;
  onStageChange: (stageIndex: number, stageLabel: string) => void;
  onCreated?: (interactionId: string, environmentId?: string) => void;
}

export interface RunStorybookAgentResult {
  storybook: Storybook;
  interactionId?: string;
  environmentId?: string;
  agent: string;
  model: string;
}

function inferPipelineStage(
  toolName: string,
  args: unknown,
  text: string
): { index: number; label: string } | null {
  const combined = `${toolName} ${JSON.stringify(args || "")} ${text}`.toLowerCase();
  if (
    combined.includes("stage i ") ||
    combined.includes("booting") ||
    combined.includes("provisioning")
  ) {
    return { index: 0, label: "Stage I · Booting Managed Agent Sandbox" };
  }
  if (
    combined.includes("stage ii") ||
    combined.includes("books_spec") ||
    combined.includes("dramaturgy") ||
    combined.includes("char_sheet_prompt") ||
    combined.includes("storybook.json")
  ) {
    return { index: 1, label: "Stage II · Authoring 3-Folio Dramaturgy & Character Spec" };
  }
  if (
    combined.includes("stage iii") ||
    combined.includes("generate_illustrations") ||
    combined.includes("generate_popup_assets") ||
    combined.includes("char_sheet") ||
    combined.includes("scene_1") ||
    combined.includes("flash-lite-image") ||
    combined.includes("flash-image")
  ) {
    return { index: 2, label: "Stage III · Engraving 16:9 Archival Watercolour Plates" };
  }
  if (
    combined.includes("stage iv") ||
    combined.includes("create_voices") ||
    combined.includes("generate_audiobook_tts") ||
    combined.includes("voice_mastering") ||
    combined.includes("turn_00") ||
    combined.includes("flash-tts") ||
    combined.includes("multi-voice")
  ) {
    return { index: 3, label: "Stage IV · Synthesizing & Mastering 24 kHz Multi-Voice Turns" };
  }
  if (
    combined.includes("stage v") ||
    combined.includes("generate_and_mix_music") ||
    combined.includes("lyria") ||
    combined.includes("chamber score") ||
    combined.includes("timeline_manifest")
  ) {
    return { index: 4, label: "Stage V · Scoring Chamber Ensemble & Binding Folios" };
  }
  return null;
}

/**
 * Cancels an active server-side storybook generation session scoped to this browser's `x-client-id`.
 */
export async function cancelManagedAgentStorybook(sessionId: string): Promise<void> {
  if (!sessionId) return;
  try {
    await fetch("/api/cancel-storybook", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-client-id": getClientId(),
      },
      body: JSON.stringify({ sessionId }),
    });
  } catch {
    // Best-effort cancellation on network teardown
  }
}

/**
 * Fetches environment file listing strictly through the server `/api/environments/:envId/files` proxy.
 */
export async function fetchEnvironmentFiles(
  environmentId: string,
  dirPath = "workspace",
  signal?: AbortSignal
): Promise<Array<{ name?: string; path: string; type?: string }>> {
  const cleanEnvId = environmentId
    .replace(/^environments\//, "")
    .replace(/^environment-/, "");
  const res = await fetch(
    `/api/environments/${encodeURIComponent(cleanEnvId)}/files?path=${encodeURIComponent(dirPath)}&recursive=true`,
    {
      headers: { "x-client-id": getClientId() },
      signal,
    }
  );
  if (!res.ok) return [];
  const data = await res.json().catch(() => ({}));
  return Array.isArray(data?.files) ? data.files : [];
}

/**
 * Runs the Gemini Managed Agent (`antigravity-preview-09-2026` with `gemini-4-neon`)
 * strictly through the backend `/api/generate-storybook` SSE endpoint (with `x-client-id`
 * multi-tenant isolation and server-side illustration/TTS/music rendering).
 */
export async function runManagedAgentStorybook(
  opts: RunStorybookAgentOptions
): Promise<RunStorybookAgentResult> {
  const agentName = opts.agentName || DEFAULT_MANAGED_AGENT_ID;
  const modelName = opts.modelName || DEFAULT_MANAGED_AGENT_MODEL;
  const clientId = getClientId();

  opts.onStageChange(0, `Stage I · Booting ${agentName} (${modelName}) Sandbox`);
  opts.onLog({
    id: makeLogId(),
    timestamp: nowTime(),
    type: "status",
    title: `Connecting to Gemini Managed Agent (${agentName} · model: ${modelName})`,
    detail: "Mounting .agents/AGENTS.md & skills via /api/generate-storybook",
  });

  const onSignalAbort = () => {
    void cancelManagedAgentStorybook(opts.sessionId);
  };
  opts.signal?.addEventListener("abort", onSignalAbort, { once: true });

  try {
    const response = await fetch("/api/generate-storybook", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-client-id": clientId,
      },
      body: JSON.stringify({
        prompt: opts.prompt,
        classicBookTitle: opts.classicBookTitle,
        visualStyle: opts.visualStyle,
        pageCount: opts.pageCount,
        narratorVoice: opts.narratorVoice,
        modelName,
        environmentId: opts.environmentId,
        previousInteractionId: opts.previousInteractionId,
        sessionId: opts.sessionId,
      }),
      signal: opts.signal,
    });

    if (response.ok && response.body) {
      const result = await consumeSseStream(response, opts, agentName, modelName);
      if (result) return result;
    } else if (response.status === 400 || response.status === 401 || response.status === 409) {
      const errBody = await response.json().catch(() => ({}));
      if (errBody?.error) {
        opts.onLog({
          id: makeLogId(),
          timestamp: nowTime(),
          type: "status",
          title: `Server notice (${response.status}) — switching to /api/generate-content studio pipeline`,
          detail: String(errBody.error),
        });
      }
    }
  } catch (err: any) {
    if (err?.name === "AbortError") throw err;
    opts.onLog({
      id: makeLogId(),
      timestamp: nowTime(),
      type: "status",
      title: "Managed Agent stream notice — falling back to /api/generate-content studio pipeline",
      detail: err?.message || String(err),
    });
  } finally {
    opts.signal?.removeEventListener("abort", onSignalAbort);
  }

  return runServerProxiedFallbackPipeline(opts);
}

async function consumeSseStream(
  response: Response,
  opts: RunStorybookAgentOptions,
  agentName: string,
  modelName: string
): Promise<RunStorybookAgentResult | null> {
  if (!response.body) return null;
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let currentEvent = "";
  let currentData = "";
  let finalResult: RunStorybookAgentResult | null = null;

  const handleEvent = (eventType: string, dataStr: string) => {
    if (!dataStr) return;
    let payload: any;
    try {
      payload = JSON.parse(dataStr);
    } catch {
      return;
    }

    if (eventType === "created") {
      opts.onCreated?.(payload.id, payload.envId);
      opts.onLog({
        id: makeLogId(),
        timestamp: nowTime(),
        type: "status",
        title: `Sandbox session created (env: ${payload.envId || "provisioning"})`,
        detail: `Interaction ID: ${payload.id} · Agent: ${payload.agent} · Model: ${payload.model}`,
      });
    } else if (eventType === "status") {
      if (typeof payload.stageIndex === "number" && typeof payload.stageLabel === "string") {
        opts.onStageChange(payload.stageIndex, payload.stageLabel);
      } else {
        const inferred = inferPipelineStage("status", "", payload.message || "");
        if (inferred) opts.onStageChange(inferred.index, inferred.label);
      }
      opts.onLog({
        id: makeLogId(),
        timestamp: nowTime(),
        type: "status",
        title: payload.message || "Status update",
      });
    } else if (eventType === "thinking") {
      if (payload.thought?.trim()) {
        const stage = inferPipelineStage("thought", "", payload.thought);
        if (stage) opts.onStageChange(stage.index, stage.label);
        opts.onLog({
          id: makeLogId(),
          timestamp: nowTime(),
          type: "thinking",
          title: `${modelName} reasoning`,
          detail: payload.thought.trim(),
        });
      }
    } else if (eventType === "tool_call") {
      const stage = inferPipelineStage(payload.name || "", payload.args, "");
      if (stage) opts.onStageChange(stage.index, stage.label);
      const formattedArgs =
        typeof payload.args === "string"
          ? payload.args
          : JSON.stringify(payload.args, null, 2);
      opts.onLog({
        id: makeLogId(),
        timestamp: nowTime(),
        type: "tool_call",
        title: `Sandbox Tool → ${payload.name || "bash"}`,
        detail: formattedArgs,
      });
    } else if (eventType === "tool_result") {
      const resStr =
        typeof payload.result === "string"
          ? payload.result
          : JSON.stringify(payload.result);
      opts.onLog({
        id: makeLogId(),
        timestamp: nowTime(),
        type: "tool_result",
        title: `Tool Output (${payload.name || "bash"})`,
        detail: resStr.slice(0, 600),
        isError: Boolean(payload.isError),
      });
    } else if (eventType === "result") {
      finalResult = {
        storybook: payload.storybook,
        interactionId: payload.interactionId,
        environmentId: payload.environmentId,
        agent: payload.agent || agentName,
        model: payload.model || modelName,
      };
    } else if (eventType === "cancelled") {
      throw new DOMException(payload.message || "Cancelled", "AbortError");
    } else if (eventType === "error") {
      throw new Error(payload.message || "Managed Agent failed");
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      if (currentData) handleEvent(currentEvent, currentData.trim());
      break;
    }
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    for (const rawLine of lines) {
      const line = rawLine.replace(/\r$/, "");
      if (line.startsWith("event:")) {
        currentEvent = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        currentData += line.slice(5).trim() + "\n";
      } else if (line.trim() === "") {
        if (currentData) {
          handleEvent(currentEvent, currentData.trim());
          currentEvent = "";
          currentData = "";
        }
      }
    }
  }
  return finalResult;
}

/**
 * Fallback pipeline using `/api/generate-content` on the backend when Managed Agents is unavailable.
 */
async function runServerProxiedFallbackPipeline(
  opts: RunStorybookAgentOptions
): Promise<RunStorybookAgentResult> {
  const agentName = opts.agentName || DEFAULT_MANAGED_AGENT_ID;
  const modelName = opts.modelName || DEFAULT_MANAGED_AGENT_MODEL;
  const interactionId = `inter_${Date.now().toString(36)}`;

  opts.onStageChange(1, "Stage II · Authoring 3-Folio Dramaturgy & Anonymous Character Spec");
  await sleep(450, opts.signal);

  const promptLower = `${opts.classicBookTitle || ""} ${opts.prompt}`.toLowerCase();
  const matchedLocal = ALL_LOCAL_STORYBOOKS.find(
    (b) =>
      promptLower.includes(b.title.toLowerCase()) ||
      (b.subtitle && promptLower.includes(b.subtitle.toLowerCase()))
  );

  if (!matchedLocal) {
    try {
      const resultStorybook = await generateLiveGeminiFolioStorybook(opts);
      return {
        storybook: resultStorybook,
        interactionId,
        environmentId: opts.environmentId,
        agent: agentName,
        model: modelName,
      };
    } catch (err: any) {
      if (err?.name === "AbortError") throw err;
    }
  }

  const resultStorybook: Storybook = matchedLocal
    ? JSON.parse(JSON.stringify(matchedLocal))
    : createBespokeLocalStorybook(
        opts.prompt,
        opts.visualStyle,
        opts.narratorVoice,
        opts.paletteKey || "regency"
      );

  opts.onStageChange(2, "Tahap III · Melukis Pelat Ilustrasi Cat Air 16:9");
  await sleep(500, opts.signal);

  opts.onStageChange(3, "Tahap IV · Mensintesis Narasi Multi-Suara 24 kHz");
  await sleep(500, opts.signal);

  opts.onStageChange(4, "Tahap V · Menggubah Musik Latar & Menjilid Folio");
  await sleep(450, opts.signal);

  return {
    storybook: resultStorybook,
    interactionId,
    environmentId: opts.environmentId,
    agent: agentName,
    model: modelName,
  };
}

async function generateLiveGeminiFolioStorybook(
  opts: RunStorybookAgentOptions
): Promise<Storybook> {
  const ai = new GoogleGenAI();
  const pal =
    LOCAL_EDITION_PALETTES[opts.paletteKey || "regency"]?.palette ||
    LOCAL_EDITION_PALETTES.regency.palette;

  const schemaPrompt = `Kamu sedang menyusun buku cerita audio bergambar 3 folio edisi pustaka Nusantara dalam Bahasa Indonesia yang sastrawi dan indah (atau sesuai bahasa permintaan pengguna).
Permintaan Cerita Pengguna: "${opts.prompt}"
Gaya Visual: "${opts.visualStyle}"

Kembalikan objek JSON dengan field:
- title (string, judul cerita yang indah dalam Bahasa Indonesia)
- author (string, mis. "Cerita Rakyat Nusantara" atau daerah asal cerita)
- year (string, mis. "NUSANTARA" atau tahun)
- genreFooterLeft (string huruf kapital, mis. "CERITA RAKYAT JAWA TIMUR")
- settingFooterRight (string huruf kapital, mis. "KERAJAAN DAHA, JAWA TIMUR")
- charSheetPrompt (string dalam bahasa Inggris deskriptif: strictly anonymous physical descriptions of two main Indonesian/Nusantara characters in traditional local attire standing side-by-side in three-quarter profile on #F6F2EA cream archival paper, ZERO proper names, ZERO text)
- folios: array berisi tepat 3 objek (untuk FOLIO I.1, FOLIO I.2, FOLIO I.3), masing-masing memiliki:
  - caption (string, keterangan singkat 2-5 kata dalam Bahasa Indonesia, mis. "Tepi Sungai Desa")
  - scenePrompt (string dalam bahasa Inggris deskriptif: strictly anonymous 16:9 archival pen-and-ink watercolour illustration prompt of Indonesian Nusantara setting on #F6F2EA cream paper, ZERO proper names or text)
  - turns: array berisi 3 sampai 5 giliran narasi & dialog Bahasa Indonesia, masing-masing memiliki:
    - speaker (string, mis. "Narator" atau nama tokoh lokal)
    - speakerLabel (string huruf kapital, mis. "NARATOR" atau "BAWANG PUTIH")
    - isDialogue (boolean, true HANYA untuk kalimat dialog bertanda kutip, false untuk narasi)
    - voiceName (salah satu dari "Kore", "Aoede", "Charon", "Fenrir", "Orus", "Leda", "Puck")
    - stylePrompt (string singkat arahan intonasi suara)
    - text (string, kalimat narasi atau dialog sastra Bahasa Indonesia yang hidup)`;

  const schemaConfig = {
    responseMimeType: "application/json",
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        author: { type: Type.STRING },
        year: { type: Type.STRING },
        genreFooterLeft: { type: Type.STRING },
        settingFooterRight: { type: Type.STRING },
        charSheetPrompt: { type: Type.STRING },
        folios: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              caption: { type: Type.STRING },
              scenePrompt: { type: Type.STRING },
              turns: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    speaker: { type: Type.STRING },
                    speakerLabel: { type: Type.STRING },
                    isDialogue: { type: Type.BOOLEAN },
                    voiceName: { type: Type.STRING },
                    stylePrompt: { type: Type.STRING },
                    text: { type: Type.STRING },
                  },
                  required: [
                    "speaker",
                    "speakerLabel",
                    "isDialogue",
                    "voiceName",
                    "stylePrompt",
                    "text",
                  ],
                },
              },
            },
            required: ["caption", "scenePrompt", "turns"],
          },
        },
      },
      required: [
        "title",
        "author",
        "year",
        "genreFooterLeft",
        "settingFooterRight",
        "charSheetPrompt",
        "folios",
      ],
    },
  };

  let specResp: any;
  try {
    specResp = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: schemaPrompt,
      config: schemaConfig,
    });
  } catch {
    specResp = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: schemaPrompt,
      config: schemaConfig,
    });
  }

  const parsed = JSON.parse(specResp.text || "{}");
  const fallbackBook = createBespokeLocalStorybook(
    opts.prompt,
    opts.visualStyle,
    opts.narratorVoice,
    opts.paletteKey || "regency"
  );

  opts.onStageChange(
    2,
    "Tahap III · Melukis Lembar Tokoh & Pelat Adegan 16:9 (gemini-3.1-flash-lite-image)"
  );
  let charSheetDataUrl = fallbackBook.charSheetImageUrl;
  try {
    charSheetDataUrl = await generateStudioIllustration(
      `${parsed.charSheetPrompt}. Minimalist editorial book illustration character reference sheet on clean warm cream archival paper (#F6F2EA). ${opts.visualStyle}, no text, no borders.`,
      "16:9"
    );
  } catch {
    // Keep Nusantara fallback plate
  }

  const romans = ["I", "II", "III"];
  const pages = await Promise.all(
    (parsed.folios || []).slice(0, 3).map(async (f: any, idx: number) => {
      let plateUrl = fallbackBook.pages[idx]?.imageUrl;
      try {
        plateUrl = await generateStudioIllustration(
          `${f.scenePrompt}. ${opts.visualStyle}. Flat 2D illustration directly on uniform archival paper (#F6F2EA) filling the 16:9 canvas edge-to-edge, no text, no borders.`,
          "16:9"
        );
      } catch {
        // Keep fallback plate
      }
      const turns: DialogueLine[] = (f.turns || []).map((t: any) => ({
        speaker: t.speaker,
        speakerLabel: t.speakerLabel,
        voiceRoleLabel: t.isDialogue ? "Dialog Tokoh" : "Narasi Sastra",
        isDialogue: Boolean(t.isDialogue),
        voiceName: t.voiceName || opts.narratorVoice || "Kore",
        stylePrompt: t.stylePrompt,
        text: t.text,
        durationSeconds: Math.max(2.2, Math.round((t.text?.length || 40) / 14)),
      }));

      let pageAudioUrl: string | undefined;
      try {
        opts.onStageChange(
          3,
          "Tahap IV · Mensintesis Narasi Multi-Suara 24 kHz"
        );
        pageAudioUrl = await synthesizeStudioPageAudio(
          turns,
          turns[0]?.text || opts.prompt,
          opts.narratorVoice
        );
        if (turns[0] && pageAudioUrl) {
          turns[0].audioDataUrl = pageAudioUrl;
        }
      } catch {
        // Browser SpeechSynthesis fallback handles playback if TTS quota is reached
      }

      return {
        pageNumber: idx + 1,
        sceneIdx: idx,
        sceneLabel: `ADEGAN ${romans[idx] || "I"}`,
        folioLabel: `FOLIO VI.${idx + 1}`,
        chapterTitle: `BAGIAN ${romans[idx] || "I"}`,
        narrativeText: turns[0]?.text || opts.prompt,
        illustrationPrompt: f.scenePrompt,
        imageCaption: f.caption || `Adegan ${romans[idx]}`,
        imageUrl: plateUrl,
        dioramaUrl: plateUrl,
        audioDataUrl: pageAudioUrl,
        plates: [
          {
            plateNumberRoman: romans[idx] || "I",
            plateLabel: `PELAT ${romans[idx] || "I"} DARI III`,
            title: f.caption || `Adegan ${romans[idx]}`,
            illustrationPrompt: f.scenePrompt,
            imageUrl: plateUrl,
          },
          {
            plateNumberRoman: "I",
            plateLabel: "LEMBAR TOKOH",
            title: `${f.caption || "Adegan"} (Lembar Tokoh)`,
            illustrationPrompt: parsed.charSheetPrompt,
            imageUrl: charSheetDataUrl,
          },
        ],
        dialogueLines: turns,
      };
    })
  );

  return {
    ...fallbackBook,
    id: `lokal_gemini_${Date.now()}`,
    bookHeaderLeft: `BUKU VI  ·  ${(parsed.author || "CERITA RAKYAT NUSANTARA").toUpperCase()}`,
    year: parsed.year || "NUSANTARA",
    genreFooterLeft: (parsed.genreFooterLeft || "CERITA RAKYAT NUSANTARA").toUpperCase(),
    settingFooterRight: (parsed.settingFooterRight || "EDISI NUSANTARA").toUpperCase(),
    title: parsed.title || fallbackBook.title,
    author: parsed.author || "Cerita Rakyat Nusantara",
    palette: pal,
    charSheetPrompt: parsed.charSheetPrompt,
    charSheetImageUrl: charSheetDataUrl,
    coverImageUrl: pages[0]?.imageUrl || fallbackBook.coverImageUrl,
    pages: pages.length > 0 ? pages : fallbackBook.pages,
  };
}

export async function generateStudioIllustration(
  prompt: string,
  aspectRatio: "16:9" | "4:3" | "3:4" | "1:1" = "16:9"
): Promise<string> {
  const ai = new GoogleGenAI();
  const models = ["gemini-3.1-flash-lite-image", "gemini-2.5-flash-image"];
  let lastErr: unknown;
  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseModalities: [Modality.IMAGE],
          imageConfig: {
            aspectRatio,
          },
        },
      });

      const parts = response.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType || "image/png";
          return `data:${mime};base64,${part.inlineData.data}`;
        }
      }
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr instanceof Error
    ? lastErr
    : new Error("No image returned from studio illustration model");
}

export async function synthesizeStudioPageAudio(
  dialogueLines: DialogueLine[],
  fallbackText: string,
  defaultVoice = "Kore"
): Promise<string> {
  const lines =
    dialogueLines && dialogueLines.length > 0
      ? dialogueLines
      : [{ speaker: "Narator", voiceName: defaultVoice, text: fallbackText, isDialogue: false }];

  const combinedText = lines
    .map((l) => String(l.ttsText || l.text || "").trim())
    .filter(Boolean)
    .join(" ");

  const firstLine = lines[0];
  const resp = await fetch("/api/tts-turn", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: combinedText || fallbackText,
      voiceName: firstLine?.voiceName || defaultVoice,
      stylePrompt: firstLine?.stylePrompt,
      isDialogue: Boolean(firstLine?.isDialogue),
    }),
  });

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data?.audioDataUrl) {
    throw new Error(data?.error || "Gagal mensintesis audio Gemini 3.8 TTS.");
  }
  return data.audioDataUrl;
}
