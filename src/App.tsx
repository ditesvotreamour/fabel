import React, { useEffect, useRef, useState } from "react";
import { StoryEditorModal } from "./components/StoryEditorModal";
import { VideoExportModal } from "./components/VideoExportModal";
import {
  ALL_FABLE_STORYBOOKS,
  buildFableCommissionPrompt,
  FABLE_CATALOG_ITEMS,
  FABLE_COLLECTION_META,
  FABLE_THEMES,
  FableCatalogItem,
  FableStatus,
  FEATURED_FABLE_ITEM,
  INITIAL_FABLE_STORYBOOK,
} from "./data/fableCatalog";
import {
  LOCAL_EDITION_PALETTES,
  LOCAL_GEMINI_TTS_VOICES,
  LOCAL_VISUAL_STYLE_PRESETS,
} from "./data/localStories";
import {
  AGENTS_MD_CONTENT,
  DEFAULT_MANAGED_AGENT_ID,
  DEFAULT_MANAGED_AGENT_MODEL,
  GEMINI_API_CLI_INSTALL_CMD,
} from "./services/inlineAgentBundle";
import {
  generateStudioIllustration,
  runManagedAgentStorybook,
  synthesizeStudioPageAudio,
} from "./services/storybookAgentService";
import { synthesizeFullBookAudioOnServer } from "./services/videoExporter";
import { AgentLogEntry, Storybook, StorybookPalette } from "./types";

const ROMAN_NUMERALS = ["I", "II", "III", "IV", "V", "VI"];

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

const PIPELINE_STAGES = [
  {
    index: 0,
    code: "TAHAP I · MENYIAPKAN STUDIO CERITA",
    title:
      "Menyiapkan ruang kerja agen untuk menyusun naskah cerita rakyat lokal Nusantara.",
  },
  {
    index: 1,
    code: "TAHAP II · DRAMATURGI & NASKAH FOLIO",
    title:
      "Menyusun kisah lokal ke dalam tiga folio berimbang berisi narasi sastra dan dialog multi-tokoh berbahasa Indonesia.",
  },
  {
    index: 2,
    code: "TAHAP III · PELAT ILUSTRASI CAT AIR 16:9",
    title:
      "Melukis lembar referensi tokoh dan tiga pelat ilustrasi tinta pena & cat air Nusantara di atas kertas arsip #F6F2EA.",
  },
  {
    index: 3,
    code: "TAHAP IV · NARASI MULTI-SUARA 24 KHZ",
    title:
      "Mensintesis dan menyelaraskan suara narator serta dialog tiap tokoh dengan jeda napas alami.",
  },
  {
    index: 4,
    code: "TAHAP V · MUSIK LATAR & PENJILIDAN",
    title:
      "Menggubah iringan akustik Nusantara dan menjilid ketiga folio agar siap diputar maupun diekspor ke video MP4.",
  },
];

// Persistent Audio elements stored outside #root so VDOM re-renders never interrupt playback
function getMasterAudioEl(): HTMLAudioElement | null {
  if (typeof window === "undefined" || typeof Audio === "undefined") return null;
  const w = window as any;
  if (!w.__folioMasterAudioEl) {
    const el = new Audio();
    el.preload = "auto";
    w.__folioMasterAudioEl = el;
  }
  return w.__folioMasterAudioEl;
}

function getMusicAudioEl(): HTMLAudioElement | null {
  if (typeof window === "undefined" || typeof Audio === "undefined") return null;
  const w = window as any;
  if (!w.__folioMusicAudioEl) {
    const el = new Audio();
    el.preload = "auto";
    el.loop = true;
    w.__folioMusicAudioEl = el;
  }
  return w.__folioMusicAudioEl;
}

// Ensures any storybook (including newly commissioned Managed Agent books) has exact startSec/endSec
function ensureBookTimeline(book: Storybook): Storybook {
  const firstTurn = book.pages?.[0]?.dialogueLines?.[0];
  if (typeof firstTurn?.startSec === "number" && typeof firstTurn?.endSec === "number") {
    return book;
  }

  const titleEnd = book.titleCardEndSec ?? 2.6;
  let cursor = titleEnd + 2.8; // 5.4s first speech start (after 2.6s title card + 2.8s page turn & pop-up unfold)

  const pages = (book.pages || []).map((page, pIdx) => {
    const folioStart = pIdx === 0 ? titleEnd : cursor;
    if (pIdx > 0) {
      cursor += 0.85; // Folio crossfade / page-turn beat before first turn on new folio
    }
    const lines = (page.dialogueLines || []).map((line) => {
      const dur = Math.max(
        3.2,
        Number(line.durationSeconds || Math.max(4.5, (line.text || "").length / 11.5))
      );
      const startSec = Number(cursor.toFixed(3));
      const endSec = Number((cursor + dur).toFixed(3));
      cursor = endSec + (line.isDialogue ? 0.52 : 0.68);
      return {
        ...line,
        durationSeconds: dur,
        startSec,
        endSec,
      };
    });
    const folioEnd = Number((cursor + 0.65).toFixed(3));
    cursor = folioEnd;
    return {
      ...page,
      sceneIdx: typeof page.sceneIdx === "number" ? page.sceneIdx : pIdx,
      startSec: Number(folioStart.toFixed(3)),
      endSec: folioEnd,
      dialogueLines: lines,
    };
  });

  const totalDurationSeconds = Number(Math.max(book.totalDurationSeconds || 0, cursor + 2.0).toFixed(2));
  return {
    ...book,
    titleCardEndSec: titleEnd,
    totalDurationSeconds,
    pages,
  };
}

function formatTimecode(sec: number): string {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem < 10 ? "0" : ""}${rem}`;
}

export default function App() {
  // Primary folio view state:
  // "cover" = Open-Book Title & Commission Folio Spread (Home Page)
  // "crafting" = Open-Book Illuminator's Progress Spread while Managed Agent crafts the edition
  // "reader" = Open-Book Literary & Plate Spread (matches classic_novels_opening_chapters.mp4)
  const [viewMode, setViewMode] = useState<"cover" | "crafting" | "reader">("cover");
  const [isPageTurning, setIsPageTurning] = useState<boolean>(false);
  const [isRightFolioFading, setIsRightFolioFading] = useState<boolean>(false);
  const [isDioramaUnfolding, setIsDioramaUnfolding] = useState<boolean>(false);
  const [showOpeningTitleCard, setShowOpeningTitleCard] = useState<boolean>(false);
  const [showTitleCardModal, setShowTitleCardModal] = useState<boolean>(false);
  const [showAgentSpecModal, setShowAgentSpecModal] = useState<boolean>(false);
  const [showVideoExportModal, setShowVideoExportModal] = useState<boolean>(false);
  const [showStoryEditorModal, setShowStoryEditorModal] = useState<boolean>(false);

  // Active Storybook & 25-Title Fabel Klasik Nusantara Library
  const [storybook, setStorybook] = useState<Storybook>(() =>
    ensureBookTimeline(INITIAL_FABLE_STORYBOOK)
  );
  const [library, setLibrary] = useState<Storybook[]>(() =>
    ALL_FABLE_STORYBOOKS.map(ensureBookTimeline)
  );
  const [selectedTheme, setSelectedTheme] = useState<string>("Semua Tema");
  const [selectedFableId, setSelectedFableId] = useState<number>(FEATURED_FABLE_ITEM.id);
  const [fableStatuses, setFableStatuses] = useState<Record<number, FableStatus>>(() => {
    const initial: Record<number, FableStatus> = {};
    for (const item of FABLE_CATALOG_ITEMS) {
      initial[item.id] = item.status;
    }
    try {
      const saved = window.localStorage.getItem("nusantara_fable_statuses_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          for (const [k, v] of Object.entries(parsed)) {
            const num = Number(k);
            if (!Number.isNaN(num) && (v === "done" || v === "pending")) {
              initial[num] = v;
            }
          }
        }
      }
    } catch {}
    return initial;
  });

  const selectedFableItem: FableCatalogItem =
    FABLE_CATALOG_ITEMS.find((item) => item.id === selectedFableId) || FEATURED_FABLE_ITEM;

  const filteredFables =
    selectedTheme === "Semua Tema"
      ? FABLE_CATALOG_ITEMS
      : FABLE_CATALOG_ITEMS.filter((item) => item.theme === selectedTheme);

  const doneCount = FABLE_CATALOG_ITEMS.filter(
    (item) => (fableStatuses[item.id] || item.status) === "done"
  ).length;

  const updateFableStatus = (id: number, status: FableStatus) => {
    setFableStatuses((prev) => {
      const next = { ...prev, [id]: status };
      try {
        window.localStorage.setItem("nusantara_fable_statuses_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const markBookDoneIfCatalogFable = (bookId: string) => {
    const m = /^fabel_(\d+)$/.exec(bookId || "");
    if (m) {
      updateFableStatus(Number(m[1]), "done");
    }
  };

  const [currentPageIdx, setCurrentPageIdx] = useState<number>(0);
  // activeLineIdx: -1 = pre-speech (all turns on folio in state-future 38% ink),
  // 0..N-1 = currently spoken turn in state-active 100% ink,
  // 999 = post-speech on folio (all turns on folio settled into state-past 50% ink)
  const [activeLineIdx, setActiveLineIdx] = useState<number>(-1);
  const [playbackTimeSec, setPlaybackTimeSec] = useState<number>(0);
  const [manualPlateIdx, setManualPlateIdx] = useState<number | null>(null);

  // Commission Folio State (pre-filled with currently selected fable from the 25-title collection)
  const [commissionPrompt, setCommissionPrompt] = useState<string>(() =>
    buildFableCommissionPrompt(FEATURED_FABLE_ITEM)
  );
  const [selectedPaletteKey, setSelectedPaletteKey] = useState<string>(
    FEATURED_FABLE_ITEM.paletteKey
  );
  const [visualStyle, setVisualStyle] = useState<string>(LOCAL_VISUAL_STYLE_PRESETS[0].value);
  const [narratorVoice, setNarratorVoice] = useState<string>("Kore");
  const [agentName, setAgentName] = useState<string>(DEFAULT_MANAGED_AGENT_ID);
  const [modelName, setModelName] = useState<string>(DEFAULT_MANAGED_AGENT_MODEL);

  // Managed Agent Execution State
  const [isRunningAgent, setIsRunningAgent] = useState<boolean>(false);
  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);
  const [activeStageLabel, setActiveStageLabel] = useState<string>("Siap");
  const [agentLogs, setAgentLogs] = useState<AgentLogEntry[]>([]);
  const [environmentId, setEnvironmentId] = useState<string | undefined>(undefined);
  const [interactionId, setInteractionId] = useState<string | undefined>(undefined);
  const [agentError, setAgentError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Audio Playback & Chamber Score State
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [isMusicEnabled, setIsMusicEnabled] = useState<boolean>(true);
  const [isSynthesizingAudio, setIsSynthesizingAudio] = useState<boolean>(false);
  const [isRegeneratingPlate, setIsRegeneratingPlate] = useState<boolean>(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  // Mutable refs for 60fps/80ms timeline loop so closures never read stale state
  const virtualClockRef = useRef<number>(0);
  const lastWallClockMsRef = useRef<number>(0);
  const currentPageIdxRef = useRef<number>(0);
  const activeLineIdxRef = useRef<number>(-1);
  const showOpeningTitleCardRef = useRef<boolean>(false);
  const lastSpokenTurnKeyRef = useRef<string>("");
  // Prevents virtual clock from EVER cutting off an active turn before its audio finishes speaking
  const isTurnAudioBusyRef = useRef<boolean>(false);
  const autoSynthTokenRef = useRef<number>(0);

  currentPageIdxRef.current = currentPageIdx;
  activeLineIdxRef.current = activeLineIdx;
  showOpeningTitleCardRef.current = showOpeningTitleCard;

  // Active Palette CSS Variables
  const activePalette: StorybookPalette =
    viewMode === "cover"
      ? LOCAL_EDITION_PALETTES[selectedPaletteKey]?.palette || LOCAL_EDITION_PALETTES.regency.palette
      : storybook.palette || LOCAL_EDITION_PALETTES.regency.palette;

  const paletteCssVars = {
    "--folio-paper": activePalette.paper,
    "--folio-card": activePalette.card,
    "--folio-ink": activePalette.ink,
    "--folio-muted": activePalette.muted,
    "--folio-accent": activePalette.accent,
    "--folio-rule": activePalette.rule,
  } as React.CSSProperties;

  const currentPage = storybook.pages[currentPageIdx] || storybook.pages[0];
  const dialogueLines = currentPage?.dialogueLines || [];
  const resolvedActiveLineIdx =
    activeLineIdx >= 0 && activeLineIdx < dialogueLines.length
      ? activeLineIdx
      : activeLineIdx >= 999 && dialogueLines.length > 0
      ? dialogueLines.length - 1
      : 0;
  const activeLine = dialogueLines[resolvedActiveLineIdx] || dialogueLines[0];

  const totalScenesRoman = toRoman(Math.max(1, storybook.pages.length));
  const currentSceneIdx =
    typeof currentPage?.sceneIdx === "number" ? currentPage.sceneIdx : currentPageIdx;
  const currentSceneRoman = toRoman(currentSceneIdx + 1);

  const plates =
    currentPage?.plates && currentPage.plates.length > 0
      ? currentPage.plates
      : [
          {
            plateNumberRoman: currentSceneRoman,
            plateLabel: `PLATE ${currentSceneRoman} OF ${totalScenesRoman}`,
            title: currentPage?.imageCaption || storybook.title,
            illustrationPrompt:
              currentPage?.illustrationPrompt || storybook.coverImagePrompt,
            imageUrl:
              currentPage?.dioramaUrl ||
              currentPage?.imageUrl ||
              storybook.coverImageUrl,
          },
        ];

  const resolvedPlateIdx =
    manualPlateIdx !== null
      ? Math.min(manualPlateIdx, plates.length - 1)
      : Math.min(activeLine?.plateIndex ?? 0, plates.length - 1);
  const currentPlate = plates[resolvedPlateIdx] || plates[0];
  const activeShotImageUrl =
    (manualPlateIdx === null && activeLine?.imageUrl) ||
    currentPlate?.imageDataUrl ||
    currentPlate?.imageUrl ||
    currentPage?.dioramaUrl ||
    currentPage?.imageUrl ||
    storybook.coverImageUrl;
  const activeShotCaption =
    (manualPlateIdx === null && activeLine?.shotCaption) ||
    currentPlate?.title ||
    currentPage?.imageCaption;

  const canonicalPlateLabel =
    currentPlate?.plateLabel &&
    (currentPlate.plateLabel.startsWith("PELAT ") || currentPlate.plateLabel.startsWith("PLATE ")) &&
    !currentPlate.plateLabel.endsWith("OF I")
      ? currentPlate.plateLabel
      : `PELAT ${currentSceneRoman} DARI ${totalScenesRoman}`;

  // Calculate continuous chapter reading progress [0..1] for the 2px right-page footer filament
  const titleEndSec = storybook.titleCardEndSec ?? 2.6;
  const totalDurSec = storybook.totalDurationSeconds || 113.25;
  const chapterProgress = Math.max(
    0,
    Math.min(1, (playbackTimeSec - titleEndSec) / Math.max(1, totalDurSec - titleEndSec))
  );

  // Stop all active audio & timers cleanly
  const stopAllPlayback = () => {
    autoSynthTokenRef.current += 1;
    isTurnAudioBusyRef.current = false;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    const masterEl = getMasterAudioEl();
    if (masterEl) {
      masterEl.onended = null;
      masterEl.onerror = null;
      masterEl.pause();
    }
    const musicEl = getMusicAudioEl();
    if (musicEl) {
      musicEl.pause();
    }
    setIsPlayingAudio(false);
  };

  useEffect(() => {
    return () => {
      stopAllPlayback();
    };
  }, []);

  // Synchronize audio source & start auto-narration at `startAtSec`
  const startBookNarration = (
    targetBook: Storybook,
    startAtSec: number = 0,
    withOpeningTitleCard: boolean = true
  ) => {
    const normalized = ensureBookTimeline(targetBook);
    const masterEl = getMasterAudioEl();
    const musicEl = getMusicAudioEl();

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    virtualClockRef.current = startAtSec;
    lastWallClockMsRef.current = typeof performance !== "undefined" ? performance.now() : Date.now();
    lastSpokenTurnKeyRef.current = "";
    setPlaybackTimeSec(startAtSec);

    const shouldShowIntroTitle = withOpeningTitleCard && startAtSec < 1.8;
    setShowOpeningTitleCard(shouldShowIntroTitle);
    showOpeningTitleCardRef.current = shouldShowIntroTitle;

    if (!shouldShowIntroTitle) {
      setIsDioramaUnfolding(true);
      setTimeout(() => setIsDioramaUnfolding(false), 1350);
    }

    // Play the mastered multi-voice + Lyria 3.5 MP4/WAV track if available
    if (normalized.masterAudioUrl && masterEl) {
      if (musicEl) musicEl.pause();
      const currentSrc = masterEl.getAttribute("data-book-src") || "";
      if (currentSrc !== normalized.masterAudioUrl) {
        masterEl.src = normalized.masterAudioUrl;
        masterEl.setAttribute("data-book-src", normalized.masterAudioUrl);
      }
      try {
        masterEl.currentTime = startAtSec;
      } catch {
        // Seek applied on loadedmetadata if not yet buffered
        masterEl.onloadedmetadata = () => {
          try {
            masterEl.currentTime = startAtSec;
          } catch {}
        };
      }
      masterEl.volume = 1.0;
      masterEl.play().catch(() => {
        // If browser autoplay blocks unmuted playback before gesture, virtualClockRef still drives visual highlighting
      });
    } else if (musicEl && isMusicEnabled && normalized.backgroundMusicUrl) {
      if (masterEl) masterEl.pause();
      musicEl.src = normalized.backgroundMusicUrl;
      musicEl.volume = 0.16;
      musicEl.play().catch(() => {});
    }

    setIsPlayingAudio(true);
  };

  // Master 80ms timeline loop: drives Opening Title Card -> 3D Page Turn & Pop-Up Unfold ->
  // 3-State Paragraph Highlighting -> Same-Scene Right-Page Folio Crossfades
  useEffect(() => {
    if (!isPlayingAudio || viewMode !== "reader") return;

    lastWallClockMsRef.current = typeof performance !== "undefined" ? performance.now() : Date.now();

    const intervalId = setInterval(() => {
      const nowMs = typeof performance !== "undefined" ? performance.now() : Date.now();
      const dtSec = Math.min(0.25, Math.max(0, (nowMs - lastWallClockMsRef.current) / 1000));
      lastWallClockMsRef.current = nowMs;

      const masterEl = getMasterAudioEl();
      let tSec = virtualClockRef.current;

      if (storybook.masterAudioUrl && masterEl) {
        if (!masterEl.paused && !masterEl.ended && Number.isFinite(masterEl.currentTime)) {
          tSec = masterEl.currentTime;
          virtualClockRef.current = tSec;
        } else if (masterEl.ended) {
          stopAllPlayback();
          return;
        } else {
          // Master audio is still buffering or waiting for playback start; avoid rushing ahead
          return;
        }
      } else {
        // Non-master turn-by-turn mode: NEVER advance past the active turn's endSec while audio is still speaking!
        const activePageLines = storybook.pages?.[currentPageIdxRef.current]?.dialogueLines || [];
        const currentTurnObj =
          activeLineIdxRef.current >= 0 && activeLineIdxRef.current < activePageLines.length
            ? activePageLines[activeLineIdxRef.current]
            : null;
        const proposedNext = virtualClockRef.current + dtSec;
        if (
          isTurnAudioBusyRef.current &&
          currentTurnObj &&
          typeof currentTurnObj.endSec === "number"
        ) {
          // Hold virtual clock gently just before endSec until the spoken sentence completely finishes
          tSec = Math.min(proposedNext, Math.max(virtualClockRef.current, currentTurnObj.endSec - 0.08));
        } else {
          tSec = proposedNext;
        }
        virtualClockRef.current = tSec;
      }

      setPlaybackTimeSec(tSec);

      const totalDur = storybook.totalDurationSeconds || 113.25;
      const titleTurnStartSec = Math.max(1.45, (storybook.titleCardEndSec ?? 2.6) - 0.4);

      // 1. Opening Title Card (0.0s .. 2.2s) -> Spine-Hinged Page Turn & Pop-Up Diorama Unfold
      if (tSec < titleTurnStartSec) {
        if (!showOpeningTitleCardRef.current) {
          showOpeningTitleCardRef.current = true;
          setShowOpeningTitleCard(true);
        }
        return;
      } else if (showOpeningTitleCardRef.current) {
        showOpeningTitleCardRef.current = false;
        setShowOpeningTitleCard(false);
        setIsPageTurning(true);
        setIsDioramaUnfolding(true);
        setTimeout(() => setIsPageTurning(false), 650);
        setTimeout(() => setIsDioramaUnfolding(false), 1350);
      }

      // 2. Determine active folio index `targetPageIdx` from `pages[pIdx].startSec`
      const pages = storybook.pages || [];
      let targetPageIdx = 0;
      for (let pIdx = 0; pIdx < pages.length; pIdx++) {
        const pStart = pages[pIdx].startSec ?? 0;
        if (tSec >= pStart) {
          targetPageIdx = pIdx;
        } else {
          break;
        }
      }

      if (targetPageIdx !== currentPageIdxRef.current) {
        const prevPage = pages[currentPageIdxRef.current];
        const nextPage = pages[targetPageIdx];
        const prevSceneIdx = prevPage?.sceneIdx ?? currentPageIdxRef.current;
        const nextSceneIdx = nextPage?.sceneIdx ?? targetPageIdx;

        currentPageIdxRef.current = targetPageIdx;
        setCurrentPageIdx(targetPageIdx);
        setManualPlateIdx(null);

        if (prevSceneIdx === nextSceneIdx) {
          setIsRightFolioFading(true);
          setTimeout(() => setIsRightFolioFading(false), 450);
        } else {
          setIsPageTurning(true);
          setIsDioramaUnfolding(true);
          setTimeout(() => setIsPageTurning(false), 650);
          setTimeout(() => setIsDioramaUnfolding(false), 1350);
        }
      }

      // 3. Determine active turn index `targetLineIdx` within `pages[targetPageIdx]`
      const fLines = pages[targetPageIdx]?.dialogueLines || [];
      let targetLineIdx = -1;

      if (fLines.length > 0) {
        const firstStart = fLines[0].startSec ?? 5.4;
        if (tSec >= firstStart) {
          let kActive = 0;
          for (let k = 0; k < fLines.length; k++) {
            if (tSec >= (fLines[k].startSec ?? 0)) {
              kActive = k;
            } else {
              break;
            }
          }
          const curTurn = fLines[kActive];
          if (kActive === fLines.length - 1 && tSec >= (curTurn.endSec ?? 99999)) {
            targetLineIdx = 999;
          } else {
            targetLineIdx = kActive;
          }
        }
      }

      if (targetLineIdx !== activeLineIdxRef.current) {
        activeLineIdxRef.current = targetLineIdx;
        setActiveLineIdx(targetLineIdx);

        // If playing without a single masterAudioUrl, speak the active turn and wait for full completion
        if (
          !storybook.masterAudioUrl &&
          targetLineIdx >= 0 &&
          targetLineIdx < fLines.length
        ) {
          const turnKey = `${storybook.id}_${targetPageIdx}_${targetLineIdx}`;
          if (lastSpokenTurnKeyRef.current !== turnKey) {
            lastSpokenTurnKeyRef.current = turnKey;
            const line = fLines[targetLineIdx];
            if (line.audioDataUrl && masterEl) {
              isTurnAudioBusyRef.current = true;
              masterEl.onended = () => {
                isTurnAudioBusyRef.current = false;
                if (typeof line.endSec === "number") {
                  virtualClockRef.current = Math.max(virtualClockRef.current, line.endSec + 0.05);
                }
              };
              masterEl.onerror = () => {
                isTurnAudioBusyRef.current = false;
              };
              masterEl.src = line.audioDataUrl;
              masterEl.play().catch(() => {
                isTurnAudioBusyRef.current = false;
              });
            } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
              try {
                isTurnAudioBusyRef.current = true;
                const utter = new SpeechSynthesisUtterance(
                  line.ttsText || line.text.replace(/[“”"]/g, "")
                );
                utter.lang = "id-ID";
                utter.rate = 0.94;
                utter.onend = () => {
                  isTurnAudioBusyRef.current = false;
                  if (typeof line.endSec === "number") {
                    virtualClockRef.current = Math.max(virtualClockRef.current, line.endSec + 0.05);
                  }
                };
                utter.onerror = () => {
                  isTurnAudioBusyRef.current = false;
                };
                window.speechSynthesis.speak(utter);
              } catch {
                isTurnAudioBusyRef.current = false;
              }
            }
          }
        }
      }

      // 4. Stop cleanly ONLY after master audio finishes (never clip the final sentence)
      if (!storybook.masterAudioUrl && !isTurnAudioBusyRef.current && tSec >= totalDur) {
        stopAllPlayback();
      } else if (
        storybook.masterAudioUrl &&
        masterEl &&
        Number.isFinite(masterEl.duration) &&
        masterEl.duration > 1 &&
        tSec >= masterEl.duration - 0.05
      ) {
        // Wait for native masterEl.ended check above so final decay plays out fully
      }
    }, 80);

    return () => clearInterval(intervalId);
  }, [isPlayingAudio, viewMode, storybook]);

  // Seek directly to a specific folio & turn (and continue auto-narrating from there)
  const seekToFolioAndTurn = (pageIdx: number, lineIdx: number) => {
    const pages = storybook.pages || [];
    const targetPage = pages[pageIdx] || pages[0];
    const lines = targetPage?.dialogueLines || [];
    const safeLineIdx = Math.max(0, Math.min(lineIdx, Math.max(0, lines.length - 1)));
    const targetLine = lines[safeLineIdx];
    const targetSec = targetLine?.startSec ?? targetPage?.startSec ?? 5.4;

    const prevSceneIdx = pages[currentPageIdx]?.sceneIdx ?? currentPageIdx;
    const nextSceneIdx = targetPage?.sceneIdx ?? pageIdx;

    setShowOpeningTitleCard(false);
    showOpeningTitleCardRef.current = false;
    setManualPlateIdx(null);

    if (pageIdx !== currentPageIdx) {
      if (prevSceneIdx === nextSceneIdx) {
        setIsRightFolioFading(true);
        setTimeout(() => setIsRightFolioFading(false), 450);
      } else {
        setIsPageTurning(true);
        setIsDioramaUnfolding(true);
        setTimeout(() => setIsPageTurning(false), 650);
        setTimeout(() => setIsDioramaUnfolding(false), 1350);
      }
    }

    currentPageIdxRef.current = pageIdx;
    activeLineIdxRef.current = safeLineIdx;
    isTurnAudioBusyRef.current = false;
    lastSpokenTurnKeyRef.current = "";
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setCurrentPageIdx(pageIdx);
    setActiveLineIdx(safeLineIdx);

    virtualClockRef.current = targetSec;
    lastWallClockMsRef.current = typeof performance !== "undefined" ? performance.now() : Date.now();
    setPlaybackTimeSec(targetSec);

    const masterEl = getMasterAudioEl();
    if (storybook.masterAudioUrl && masterEl) {
      const currentSrc = masterEl.getAttribute("data-book-src") || "";
      if (currentSrc !== storybook.masterAudioUrl) {
        masterEl.src = storybook.masterAudioUrl;
        masterEl.setAttribute("data-book-src", storybook.masterAudioUrl);
      }
      try {
        masterEl.currentTime = targetSec;
      } catch {}
      masterEl.play().catch(() => {});
    } else if (targetLine?.audioDataUrl && masterEl) {
      isTurnAudioBusyRef.current = true;
      lastSpokenTurnKeyRef.current = `${storybook.id}_${pageIdx}_${safeLineIdx}`;
      masterEl.onended = () => {
        isTurnAudioBusyRef.current = false;
        if (typeof targetLine.endSec === "number") {
          virtualClockRef.current = Math.max(virtualClockRef.current, targetLine.endSec + 0.05);
        }
      };
      masterEl.onerror = () => {
        isTurnAudioBusyRef.current = false;
      };
      masterEl.src = targetLine.audioDataUrl;
      masterEl.play().catch(() => {
        isTurnAudioBusyRef.current = false;
      });
    }
    setIsPlayingAudio(true);
  };

  // Synthesizes studio-grade Gemini 3.8 multi-voice TTS for a book and immediately starts synchronized playback
  const ensureMasterAudioAndPlay = async (
    targetBook: Storybook,
    startFromTitleCard: boolean = true
  ) => {
    const normalized = ensureBookTimeline(targetBook);
    if (normalized.masterAudioUrl) {
      startBookNarration(normalized, startFromTitleCard ? 0 : 5.4, startFromTitleCard);
      return;
    }

    const myToken = ++autoSynthTokenRef.current;
    setIsSynthesizingAudio(true);
    setStatusNote("Menyiapkan narasi multi-suara Gemini 3.8 TTS (24 kHz) agar tuntas tanpa terpotong…");

    try {
      const synthesized = ensureBookTimeline(
        await synthesizeFullBookAudioOnServer(normalized, narratorVoice)
      );
      if (autoSynthTokenRef.current !== myToken) return;
      setStorybook(synthesized);
      setLibrary((prev) => prev.map((b) => (b.id === synthesized.id ? synthesized : b)));
      setStatusNote("Audio Gemini 3.8 TTS siap — memutar narasi lengkap");
      startBookNarration(synthesized, startFromTitleCard ? 0 : 5.4, startFromTitleCard);
      setTimeout(() => setStatusNote(null), 3500);
    } catch {
      if (autoSynthTokenRef.current !== myToken) return;
      setStatusNote("Gagal menghubungi TTS server — memutar narasi cadangan utuh per kalimat");
      startBookNarration(normalized, startFromTitleCard ? 0 : 5.4, startFromTitleCard);
      setTimeout(() => setStatusNote(null), 4000);
    } finally {
      if (autoSynthTokenRef.current === myToken) {
        setIsSynthesizingAudio(false);
      }
    }
  };

  // Turn the leaf from the Title & Contents Folio directly into a bound volume AND auto-narrate with Gemini 3.8 TTS!
  const handleOpenExistingBook = (book: Storybook, startFromTitleCard: boolean = true) => {
    stopAllPlayback();
    const normalized = ensureBookTimeline(book);
    setStorybook(normalized);
    setCurrentPageIdx(0);
    setActiveLineIdx(-1);
    setManualPlateIdx(null);
    setPlaybackTimeSec(0);
    setIsPageTurning(true);
    setViewMode("reader");
    setTimeout(() => {
      setIsPageTurning(false);
    }, 650);

    // Automatically prepare Gemini 3.8 TTS master track (if not cached yet) and begin narrating!
    void ensureMasterAudioAndPlay(normalized, startFromTitleCard);
  };

  // Turn back to the Title & Commission Folio
  const handleCloseBookToCover = () => {
    stopAllPlayback();
    setShowOpeningTitleCard(false);
    setShowTitleCardModal(false);
    setIsPageTurning(true);
    setViewMode("cover");
    setTimeout(() => {
      setIsPageTurning(false);
    }, 650);
  };

  // Toggle Pause / Resume Narration
  const handleToggleNarration = () => {
    const masterEl = getMasterAudioEl();
    if (isPlayingAudio) {
      stopAllPlayback();
    } else if (!storybook.masterAudioUrl && !isSynthesizingAudio) {
      void ensureMasterAudioAndPlay(storybook, playbackTimeSec < 1.5);
    } else {
      const resumeSec =
        playbackTimeSec >= (storybook.totalDurationSeconds || 113) - 1
          ? 0
          : playbackTimeSec;
      if (storybook.masterAudioUrl && masterEl) {
        const currentSrc = masterEl.getAttribute("data-book-src") || "";
        if (currentSrc !== storybook.masterAudioUrl) {
          masterEl.src = storybook.masterAudioUrl;
          masterEl.setAttribute("data-book-src", storybook.masterAudioUrl);
        }
        try {
          masterEl.currentTime = resumeSec;
        } catch {}
        masterEl.play().catch(() => {});
      }
      virtualClockRef.current = resumeSec;
      lastWallClockMsRef.current = typeof performance !== "undefined" ? performance.now() : Date.now();
      setIsPlayingAudio(true);
    }
  };

  // Cycle through the current folio's plates (3D pop-up diorama -> 2D watercolour plate -> character sheet)
  const handleCyclePlate = () => {
    if (plates.length <= 1) return;
    setManualPlateIdx((resolvedPlateIdx + 1) % plates.length);
  };

  // Commission a new Storybook via the Gemini Managed Agent (`antigravity-preview-09-2026` / `gemini-4-neon`)
  const handleCommissionStorybook = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    stopAllPlayback();
    setAgentError(null);
    setAgentLogs([]);
    setActiveStageIdx(0);
    setActiveStageLabel("Booting Managed Agent Sandbox");

    setIsPageTurning(true);
    setViewMode("crafting");
    setIsRunningAgent(true);
    setTimeout(() => {
      setIsPageTurning(false);
    }, 650);

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    try {
      const result = await runManagedAgentStorybook({
        prompt: commissionPrompt,
        paletteKey: selectedPaletteKey,
        visualStyle,
        pageCount: 3,
        narratorVoice,
        agentName,
        modelName,
        environmentId,
        previousInteractionId: interactionId,
        sessionId,
        signal: controller.signal,
        onLog: (entry) => {
          setAgentLogs((prev) => [...prev, entry]);
        },
        onStageChange: (stageIdx, stageLabel) => {
          setActiveStageIdx(stageIdx);
          setActiveStageLabel(stageLabel);
        },
        onCreated: (id, envId) => {
          setInteractionId(id);
          if (envId) setEnvironmentId(envId);
        },
      });

      const normalized = ensureBookTimeline({
        ...result.storybook,
        id: `fabel_${String(selectedFableItem.id).padStart(2, "0")}`,
        roman: String(selectedFableItem.id).padStart(2, "0"),
      });
      setStorybook(normalized);
      setLibrary((prev) => {
        const exists = prev.some((b) => b.id === normalized.id);
        return exists
          ? prev.map((b) => (b.id === normalized.id ? normalized : b))
          : [normalized, ...prev];
      });
      updateFableStatus(selectedFableItem.id, "done");
      setCurrentPageIdx(0);
      setActiveLineIdx(-1);
      setManualPlateIdx(null);
      setIsRunningAgent(false);
      setIsPageTurning(true);
      setViewMode("reader");
      setTimeout(() => {
        setIsPageTurning(false);
      }, 650);

      // Automatically begin narrating the newly commissioned edition!
      void ensureMasterAudioAndPlay(normalized, true);
    } catch (err: any) {
      if (err?.name === "AbortError") {
        setIsRunningAgent(false);
        setViewMode("cover");
        return;
      }
      setAgentError(err?.message || "Failed to run Managed Agent");
      setIsRunningAgent(false);
    }
  };

  // Synthesize full multi-voice 24 kHz Indonesian audio + chamber score for the entire storybook
  const handleSynthesizeFullAudio = async () => {
    setIsSynthesizingAudio(true);
    setStatusNote("Mensintesis narasi multi-suara Bahasa Indonesia & musik latar...");
    try {
      const updated = ensureBookTimeline(
        await synthesizeFullBookAudioOnServer(storybook, narratorVoice)
      );
      setStorybook(updated);
      setLibrary((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      setStatusNote("Audio multi-suara selesai — memutar dari awal");
      startBookNarration(updated, 0, true);
      setTimeout(() => setStatusNote(null), 4000);
    } catch {
      try {
        const wavDataUri = await synthesizeStudioPageAudio(
          dialogueLines,
          currentPage.narrativeText,
          narratorVoice
        );
        const masterEl = getMasterAudioEl();
        if (masterEl) {
          masterEl.src = wavDataUri;
          masterEl.setAttribute("data-book-src", wavDataUri);
          masterEl.play().catch(() => {});
        }
        setIsPlayingAudio(true);
        setStatusNote("Memutar audio halaman Gemini TTS 24 kHz");
      } catch {
        setStatusNote("Memutar narasi dengan suara perangkat");
        handleToggleNarration();
      }
      setTimeout(() => setStatusNote(null), 4000);
    } finally {
      setIsSynthesizingAudio(false);
    }
  };

  // Repaint current plate using `gemini-3.1-flash-lite-image`
  const handleRepaintCurrentPlate = async () => {
    setIsRegeneratingPlate(true);
    setStatusNote("Melukis ulang pelat ilustrasi 16:9 di kertas #F6F2EA...");
    try {
      const newDataUrl = await generateStudioIllustration(
        `${currentPlate.illustrationPrompt}. ${storybook.visualStyle}. Flat 2D Indonesian heritage book illustration on warm cream archival paper (#F6F2EA), 16:9, no text, no borders.`,
        "16:9"
      );
      const updatedPages = storybook.pages.map((p, idx) => {
        if (idx !== currentPageIdx) return p;
        const updatedPlates = (p.plates || []).map((pl, pIdx) =>
          pIdx === resolvedPlateIdx ? { ...pl, imageUrl: newDataUrl } : pl
        );
        return {
          ...p,
          imageUrl: newDataUrl,
          dioramaUrl: newDataUrl,
          plates: updatedPlates,
        };
      });
      const updatedBook = { ...storybook, pages: updatedPages };
      setStorybook(updatedBook);
      setLibrary((prev) => prev.map((b) => (b.id === updatedBook.id ? updatedBook : b)));
      setStatusNote("Pelat ilustrasi baru telah terpasang");
      setTimeout(() => setStatusNote(null), 3500);
    } catch {
      setStatusNote("Gagal melukis ulang pelat ilustrasi saat ini");
      setTimeout(() => setStatusNote(null), 3500);
    } finally {
      setIsRegeneratingPlate(false);
    }
  };

  // Apply edits from the Story Editor modal
  const handleSaveEditedStory = (editedBook: Storybook) => {
    stopAllPlayback();
    const normalized = ensureBookTimeline(editedBook);
    setStorybook(normalized);
    setLibrary((prev) => prev.map((b) => (b.id === normalized.id ? normalized : b)));
    setCurrentPageIdx(0);
    setActiveLineIdx(-1);
    setPlaybackTimeSec(0);
    setShowStoryEditorModal(false);
    setStatusNote("Naskah cerita lokal disimpan — siap dinarasikan atau diekspor ke MP4");
    setTimeout(() => setStatusNote(null), 4000);
  };

  // Keyboard navigation in Reader mode (←/→/↑/↓ for turns & folios, Space for play/pause)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        viewMode !== "reader" ||
        showTitleCardModal ||
        showAgentSpecModal ||
        showVideoExportModal ||
        showStoryEditorModal
      ) {
        return;
      }
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA" ||
        document.activeElement?.tagName === "SELECT"
      ) {
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        if (showOpeningTitleCard) {
          seekToFolioAndTurn(0, 0);
        } else if (activeLineIdx < dialogueLines.length - 1) {
          seekToFolioAndTurn(currentPageIdx, Math.max(0, activeLineIdx + 1));
        } else if (currentPageIdx < storybook.pages.length - 1) {
          seekToFolioAndTurn(currentPageIdx + 1, 0);
        }
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        if (activeLineIdx > 0 && activeLineIdx < 999) {
          seekToFolioAndTurn(currentPageIdx, activeLineIdx - 1);
        } else if (currentPageIdx > 0) {
          const prevLines = storybook.pages[currentPageIdx - 1]?.dialogueLines || [];
          seekToFolioAndTurn(currentPageIdx - 1, Math.max(0, prevLines.length - 1));
        }
      } else if (e.key === " ") {
        e.preventDefault();
        handleToggleNarration();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    viewMode,
    activeLineIdx,
    currentPageIdx,
    dialogueLines.length,
    storybook,
    isPlayingAudio,
    showOpeningTitleCard,
    showTitleCardModal,
    showAgentSpecModal,
    showVideoExportModal,
    showStoryEditorModal,
  ]);

  const formattedBookHeaderLeft = (
    storybook.bookHeaderLeft ||
    `BUKU ${storybook.roman || "I"}  ·  ${storybook.author.toUpperCase()}`
  ).replace(/\s*·\s*/g, "  ·  ");

  const latestLogs = agentLogs.slice(-6);

  return (
    <div style={paletteCssVars} className="archival-paper-surface">
      {/* ====================================================================
          STATE 1: OPEN-BOOK TITLE & COMMISSION FOLIO SPREAD (HOME PAGE)
          Uses the exact #F6F2EA cream paper, #D5CBB8 1px rules, and 52.917%
          spine geometry as the finished agent output (zero pills or boxes)
          ==================================================================== */}
      {viewMode === "cover" && (
        <div className="austen-spread-viewport">
          <div
            className={`austen-open-book ${
              isPageTurning ? "folio-page-turning" : ""
            }`}
          >
            {/* ==============================================================
                VERSO (LEFT PAGE): 25 JUDUL FABEL KLASIK NUSANTARA & KEBIJAKSANAAN KUNO
                ============================================================== */}
            <div className="austen-left-page">
              <div className="austen-running-bar">
                <span>PANCHATANTRA  ·  KALILAH &amp; DIMNAH  ·  TANTRI KAMANDAKA</span>
                <span>{doneCount} / 25 SELESAI</span>
              </div>

              <div className="folio-title-verso">
                <div className="folio-title-block">
                  <div
                    style={{
                      fontFamily: "var(--font-cinzel)",
                      fontSize: "12.5px",
                      letterSpacing: "0.145em",
                      color: "var(--folio-accent)",
                      textTransform: "uppercase",
                      marginBottom: "6px",
                    }}
                  >
                    KOLEKSI 25 FABEL KLASIK &amp; KEBIJAKSANAAN KUNO
                  </div>

                  <h1
                    style={{
                      fontFamily: "var(--font-cormorant)",
                      fontSize: "clamp(34px, 3vw, 48px)",
                      fontWeight: 500,
                      color: "var(--folio-ink)",
                      margin: "0 0 6px 0",
                      lineHeight: 1.06,
                    }}
                  >
                    Fabel Klasik Nusantara
                  </h1>

                  <div className="folio-diamond-rule">
                    <div className="folio-diamond-rule-line" />
                    <div className="folio-diamond-rule-gem" />
                    <div className="folio-diamond-rule-line" />
                  </div>
                </div>

                {/* 25-Title Scrollable Fine-Press Table of Contents with Theme Filters */}
                <div className="folio-contents-section">
                  <div className="folio-theme-tabs" role="tablist" aria-label="Filter tema fabel">
                    {FABLE_THEMES.map((theme) => {
                      const shortLabel =
                        theme === "Semua Tema"
                          ? "Semua (25)"
                          : theme === "Kecerdikan Mengalahkan Kekuatan"
                          ? "Kecerdikan"
                          : theme === "Salah Pilih Teman & Bahaya Keserakahan"
                          ? "Keserakahan"
                          : theme === "Pengkhianatan, Fitnah, dan Intrik Kekuasaan"
                          ? "Intrik & Fitnah"
                          : theme === "Kebijaksanaan Hidup & Keputusan Tergesa-gesa"
                          ? "Kebijaksanaan"
                          : "Tantri Kamandaka";
                      return (
                        <button
                          key={theme}
                          type="button"
                          role="tab"
                          aria-selected={selectedTheme === theme}
                          onClick={() => setSelectedTheme(theme)}
                          className={`folio-theme-tab ${
                            selectedTheme === theme ? "is-active" : ""
                          }`}
                        >
                          {shortLabel}
                        </button>
                      );
                    })}
                  </div>

                  <div className="folio-contents-list">
                    {filteredFables.map((item) => {
                      const status = fableStatuses[item.id] || item.status;
                      const isSelected = selectedFableId === item.id;
                      const numStr = String(item.id).padStart(2, "0");
                      const bookObj =
                        library.find((b) => b.id === `fabel_${numStr}`) ||
                        ALL_FABLE_STORYBOOKS.find((b) => b.id === `fabel_${numStr}`);
                      return (
                        <div
                          key={item.id}
                          onClick={() => {
                            setSelectedFableId(item.id);
                            setCommissionPrompt(buildFableCommissionPrompt(item));
                            setSelectedPaletteKey(item.paletteKey);
                          }}
                          onDoubleClick={() => {
                            if (bookObj) handleOpenExistingBook(bookObj, true);
                          }}
                          className={`folio-contents-row ${isSelected ? "is-selected" : ""}`}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedFableId(item.id);
                              setCommissionPrompt(buildFableCommissionPrompt(item));
                              setSelectedPaletteKey(item.paletteKey);
                            }
                          }}
                        >
                          <span className="folio-contents-roman">{numStr}</span>
                          <span className="folio-contents-title">
                            {item.title}
                            {item.folder && (
                              <span
                                style={{
                                  display: "block",
                                  fontStyle: "italic",
                                  fontSize: "13.5px",
                                  color: "var(--folio-muted)",
                                }}
                              >
                                {item.folder}
                              </span>
                            )}
                          </span>
                          <span className="folio-contents-leader" />
                          <span
                            className={`folio-contents-meta ${
                              status === "done" ? "is-done" : ""
                            }`}
                            title="Klik untuk ubah status selesai/menunggu"
                            onClick={(e) => {
                              e.stopPropagation();
                              updateFableStatus(
                                item.id,
                                status === "done" ? "pending" : "done"
                              );
                            }}
                          >
                            {status === "done" ? "✓ SELESAI" : "MENUNGGU"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="austen-footer-bar">
                <span>{FABLE_COLLECTION_META.outputBaseDir}</span>
                <button
                  type="button"
                  onClick={() => {
                    const exportPayload = {
                      ...FABLE_COLLECTION_META,
                      items: FABLE_CATALOG_ITEMS.map((it) => ({
                        id: it.id,
                        theme: it.theme,
                        title: it.title,
                        status: fableStatuses[it.id] || it.status,
                        ...(it.folder ? { folder: it.folder } : {}),
                      })),
                    };
                    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
                      type: "application/json",
                    });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "25_fabel_klasik_nusantara.json";
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="austen-footer-link"
                >
                  UNDUH JSON PROGRES
                </button>
              </div>
            </div>

            {/* ==============================================================
                RECTO (RIGHT PAGE): STUDIO PRODUKSI FABEL TERPILIH
                ============================================================== */}
            <div className="austen-right-page">
              <div className="austen-running-bar">
                <span>
                  FABEL #{String(selectedFableItem.id).padStart(2, "0")}  ·  {selectedFableItem.source.toUpperCase()}
                </span>
                <span>
                  {(fableStatuses[selectedFableItem.id] || selectedFableItem.status) === "done"
                    ? "SELESAI"
                    : "MENUNGGU"}
                </span>
              </div>

              <div className="austen-speaker-band">
                <div>
                  <span
                    className="austen-speaker-name"
                    style={{ color: "var(--folio-accent)" }}
                  >
                    {selectedFableItem.title.toUpperCase()}
                  </span>
                  <span className="austen-speaker-role">
                    {`  —  ${selectedFableItem.theme}`}
                  </span>
                </div>
              </div>

              <form
                onSubmit={handleCommissionStorybook}
                className="austen-folio-body"
              >
                {/* Turn 1: Borderless Manuscript Inscription Surface */}
                <div className="austen-turn-block state-active">
                  <label
                    htmlFor="fairytale-prompt"
                    className="austen-turn-rubric"
                    style={{ display: "block", cursor: "pointer" }}
                  >
                    ARAHAN NASKAH &amp; PRODUKSI VIDEO ({selectedFableItem.folder || selectedFableItem.title})
                  </label>
                  <textarea
                    id="fairytale-prompt"
                    rows={4}
                    value={commissionPrompt}
                    onChange={(e) => setCommissionPrompt(e.target.value)}
                    placeholder="Pilih salah satu dari 25 judul fabel di halaman kiri, atau ubah ringkasan kisah di sini…"
                    className="folio-manuscript-textarea"
                  />
                </div>

                {/* Turn 2: Hikmah & Ringkasan Fabel */}
                <div className="austen-turn-block state-past">
                  <div className="austen-turn-rubric">HIKMAH &amp; CATATAN EDISI</div>
                  <p className="austen-turn-text" style={{ lineHeight: 1.48, fontStyle: "italic" }}>
                    “{selectedFableItem.moral}”
                  </p>
                </div>

                {/* Turn 3: Inline Colophon Settings & Direct Actions */}
                <div className="austen-turn-block state-active">
                  <div className="austen-turn-rubric">PENGATURAN SUARA GEMINI 3.8 TTS &amp; ILUSTRASI</div>
                  <p
                    className="austen-turn-text"
                    style={{
                      fontStyle: "italic",
                      fontSize: "clamp(17.5px, 1.15vw, 20px)",
                      color: "var(--folio-muted)",
                    }}
                  >
                    Palet warna{" "}
                    <select
                      aria-label="Palet warna edisi"
                      value={selectedPaletteKey}
                      onChange={(e) => setSelectedPaletteKey(e.target.value)}
                      className="folio-inline-select"
                    >
                      {Object.entries(LOCAL_EDITION_PALETTES).map(([key, info]) => (
                        <option key={key} value={key}>
                          {info.label}
                        </option>
                      ))}
                    </select>
                    {"  ·  narator "}
                    <select
                      aria-label="Suara narator utama"
                      value={narratorVoice}
                      onChange={(e) => setNarratorVoice(e.target.value)}
                      className="folio-inline-select"
                    >
                      {LOCAL_GEMINI_TTS_VOICES.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                    {"  ·  gaya "}
                    <select
                      aria-label="Gaya ilustrasi"
                      value={visualStyle}
                      onChange={(e) => setVisualStyle(e.target.value)}
                      className="folio-inline-select"
                    >
                      {LOCAL_VISUAL_STYLE_PRESETS.map((preset) => (
                        <option key={preset.id} value={preset.value}>
                          {preset.label}
                        </option>
                      ))}
                    </select>
                    .
                  </p>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "12px",
                      marginTop: "18px",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        const numStr = String(selectedFableItem.id).padStart(2, "0");
                        const targetBook =
                          library.find((b) => b.id === `fabel_${numStr}`) ||
                          INITIAL_FABLE_STORYBOOK;
                        handleOpenExistingBook(targetBook, true);
                      }}
                      className="folio-commission-link"
                    >
                      BUKA NASKAH &amp; PUTAR SUARA &nbsp;&rarr;
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCommissionStorybook()}
                      className="austen-footer-link"
                      style={{ color: "var(--folio-muted)", fontSize: "12px" }}
                    >
                      GENERASI ULANG ILUSTRASI AI
                    </button>
                  </div>
                </div>
              </form>

              <div className="austen-footer-bar">
                <div
                  className="austen-progress-filament"
                  style={{ width: `${Math.max(4, Math.round((doneCount / 25) * 100))}%` }}
                />
                <span>GEMINI 3.8 TTS  ·  MP4 16:9 / 9:16</span>
                <span>PROGRES {doneCount}/25</span>
              </div>
            </div>
          </div>

          {/* Subtle Outer Margin Line below the bottom rule */}
          <div className="austen-margin-bar">
            <div style={{ fontFamily: "var(--font-garamond)", fontStyle: "italic", fontSize: "15px", color: "var(--folio-muted)" }}>
              Klik judul fabel di daftar kiri untuk memilih, atau klik ganda untuk langsung membuka &amp; memutar suara.
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <button
                type="button"
                onClick={() => {
                  const nextPending = FABLE_CATALOG_ITEMS.find(
                    (it) => (fableStatuses[it.id] || it.status) === "pending"
                  );
                  const targetItem = nextPending || FEATURED_FABLE_ITEM;
                  const numStr = String(targetItem.id).padStart(2, "0");
                  setSelectedFableId(targetItem.id);
                  setCommissionPrompt(buildFableCommissionPrompt(targetItem));
                  const bookObj =
                    library.find((b) => b.id === `fabel_${numStr}`) ||
                    INITIAL_FABLE_STORYBOOK;
                  handleOpenExistingBook(bookObj, true);
                }}
                className="austen-margin-link"
              >
                LANJUTKAN FABEL BERIKUTNYA &rarr;
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          STATE 2: ILLUMINATOR'S OPEN FOLIO SPREAD WHILE MANAGED AGENT CRAFTS
          Uses the exact same two-page spread and 3-state paragraph ink
          ==================================================================== */}
      {viewMode === "crafting" && (
        <div className="austen-spread-viewport">
          <div
            className={`austen-open-book ${
              isPageTurning ? "folio-page-turning" : ""
            }`}
          >
            {/* LEFT PAGE: Matted 16:9 Stage Box being engraved */}
            <div className="austen-left-page">
              <div className="austen-running-bar">
                <span>BUKU VI  ·  PROSES PENYUSUNAN</span>
                <span>MMXXVI</span>
              </div>

              <div className="austen-plate-mat">
                <div
                  className="austen-plate-stage"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "24px 28px",
                    textAlign: "center",
                    overflow: "hidden",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: "var(--font-cinzel)",
                        fontSize: "12px",
                        letterSpacing: "0.153em",
                        color: "var(--folio-accent)",
                        textTransform: "uppercase",
                        marginBottom: "8px",
                      }}
                    >
                      STUDIO BUKU CERITA NUSANTARA
                    </div>

                    <div
                      style={{
                        fontFamily: "var(--font-garamond)",
                        fontStyle: "italic",
                        fontSize: "clamp(19px, 1.35vw, 23px)",
                        color: "var(--folio-ink)",
                        maxWidth: "560px",
                        lineHeight: 1.32,
                      }}
                    >
                      {activeStageLabel || "Menyusun naskah & melukis pelat ilustrasi di kertas arsip…"}
                    </div>

                    <div
                      className="folio-diamond-rule"
                      style={{ maxWidth: "240px", margin: "12px auto" }}
                    >
                      <div className="folio-diamond-rule-line" />
                      <div className="folio-diamond-rule-gem" />
                      <div className="folio-diamond-rule-line" />
                    </div>
                  </div>

                  <div
                    style={{
                      width: "100%",
                      textAlign: "left",
                      display: "flex",
                      flexDirection: "column",
                      gap: "5px",
                      borderTop: "1px solid var(--folio-rule)",
                      paddingTop: "10px",
                    }}
                  >
                    {latestLogs.map((log) => (
                      <div
                        key={log.id}
                        style={{
                          fontFamily: "var(--font-garamond)",
                          fontSize: "14px",
                          lineHeight: 1.28,
                          color: "var(--folio-ink)",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        <span
                          style={{
                            fontFamily: "var(--font-cinzel)",
                            fontSize: "10.5px",
                            letterSpacing: "0.08em",
                            color: "var(--folio-accent)",
                            marginRight: "8px",
                          }}
                        >
                          {log.timestamp}
                        </span>
                        <span style={{ fontWeight: 500 }}>{log.title}</span>
                        {log.detail ? (
                          <span
                            style={{
                              fontStyle: "italic",
                              color: "var(--folio-muted)",
                            }}
                          >
                            {"  —  "}
                            {log.detail.replace(/\s+/g, " ").slice(0, 110)}
                          </span>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="austen-plate-caption-row">
                  <span className="austen-plate-number">
                    TAHAP {ROMAN_NUMERALS[activeStageIdx] || "I"} DARI V
                  </span>
                  <span className="austen-plate-caption">
                    Menyiapkan ilustrasi, suara, &amp; musik latar
                  </span>
                </div>
              </div>

              <div className="austen-footer-bar">
                <span>EDISI CERITA RAKYAT LOKAL</span>
                <span>SIAP EKSPOR MP4</span>
              </div>
            </div>

            {/* RIGHT PAGE: 5 Pipeline Stages as 3-State Literary Paragraphs */}
            <div className="austen-right-page">
              <div className="austen-running-bar">
                <span>KISAH LOKAL BARU</span>
                <span>BAGIAN I</span>
              </div>

              <div className="austen-speaker-band">
                <div>
                  <span
                    className="austen-speaker-name"
                    style={{ color: "var(--folio-accent)" }}
                  >
                    ILUSTRATOR &amp; PENYUSUN
                  </span>
                  <span className="austen-speaker-role">
                    {`  —  Tahap ${ROMAN_NUMERALS[activeStageIdx] || "I"} dari V`}
                  </span>
                </div>
              </div>

              <div className="austen-folio-body">
                {PIPELINE_STAGES.map((st) => {
                  const turnStateClass =
                    st.index === activeStageIdx
                      ? "state-active"
                      : st.index < activeStageIdx
                      ? "state-past"
                      : "state-future";
                  return (
                    <div
                      key={st.index}
                      className={`austen-turn-block ${turnStateClass}`}
                    >
                      <div className="austen-turn-rubric">{st.code}</div>
                      <p className="austen-turn-text">{st.title}</p>
                    </div>
                  );
                })}

                {agentError && (
                  <div className="austen-turn-block state-active">
                    <div
                      className="austen-turn-rubric"
                      style={{ color: "#9E332B" }}
                    >
                      CATATAN PROSES
                    </div>
                    <p
                      className="austen-turn-text"
                      style={{ color: "#9E332B", fontStyle: "italic" }}
                    >
                      {agentError}
                    </p>
                  </div>
                )}
              </div>

              <div className="austen-footer-bar">
                <div
                  className="austen-progress-filament"
                  style={{ width: `${((activeStageIdx + 1) / 5) * 100}%` }}
                />
                <span>ADEGAN I</span>
                <span>FOLIO VI.1</span>
              </div>
            </div>
          </div>

          <div className="austen-margin-bar">
            <span>MENYUSUN BUKU CERITA LOKAL</span>
            <button
              type="button"
              onClick={() => abortControllerRef.current?.abort()}
              className="austen-margin-link"
            >
              TUTUP &amp; BATALKAN
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          STATE 3: THE JANE AUSTEN TWO-PAGE OPEN FOLIO SPREAD (READER & PLAYER)
          Pixel-faithful to classic_novels_opening_chapters.mp4:
          - 0.0s .. 2.2s: Full-Frame Fine-Press Chapter Title Card with Character Sheet
          - 2.2s .. 5.4s: 3D Spine-Hinged Page Turn & Pop-Up Diorama Unfold (all turns in state-future)
          - 5.4s .. end: Real-Time Synchronized 3-State Paragraph Highlighting & Automatic Folio Crossfades
          ==================================================================== */}
      {viewMode === "reader" && (
        <div className="austen-spread-viewport">
          {showOpeningTitleCard ? (
            /* ================================================================
               STAGE A (0.0s .. 2.2s): FULL-FRAME CHAPTER TITLE CARD
               Matches render_title_card in render_audiobook_video.py
               ================================================================ */
            <div
              className="austen-opening-title-card"
              onClick={() => seekToFolioAndTurn(0, 0)}
              title="Click to turn immediately to Folio I.1"
            >
              <div className="austen-opening-title-inner">
                <div>
                  <div
                    style={{
                      fontFamily: "var(--font-cinzel)",
                      fontSize: "15px",
                      letterSpacing: "0.153em",
                      color: "var(--folio-accent)",
                      textTransform: "uppercase",
                      marginBottom: "10px",
                    }}
                  >
                    BUKU {storybook.roman || "I"} &nbsp;·&nbsp;{" "}
                    {storybook.genreFooterLeft || "CERITA RAKYAT NUSANTARA"}
                  </div>

                  <h1
                    style={{
                      fontFamily: "var(--font-cormorant)",
                      fontSize: "clamp(46px, 4.1vw, 66px)",
                      fontWeight: 500,
                      color: "var(--folio-ink)",
                      margin: "0 0 8px 0",
                      lineHeight: 1.04,
                    }}
                  >
                    {storybook.title}
                  </h1>

                  <div
                    style={{
                      fontFamily: "var(--font-cinzel)",
                      fontSize: "16px",
                      letterSpacing: "0.12em",
                      color: "var(--folio-muted)",
                      textTransform: "uppercase",
                    }}
                  >
                    {storybook.author} &nbsp;·&nbsp; {storybook.year || "NUSANTARA"}
                  </div>

                  <div
                    className="folio-diamond-rule"
                    style={{ maxWidth: "420px", margin: "16px auto" }}
                  >
                    <div className="folio-diamond-rule-line" />
                    <div className="folio-diamond-rule-gem" />
                    <div className="folio-diamond-rule-line" />
                  </div>

                  <div
                    style={{
                      fontFamily: "var(--font-garamond)",
                      fontStyle: "italic",
                      fontSize: "clamp(21px, 1.5vw, 25px)",
                      color: "var(--folio-ink)",
                    }}
                  >
                    {storybook.subtitle} &mdash;{" "}
                    {storybook.settingFooterRight || "Nusantara"}
                  </div>
                </div>

                {/* Matted 16:9 Character Reference / Cover Plate */}
                <div
                  style={{
                    backgroundColor: "var(--folio-card)",
                    border: "1px solid var(--folio-rule)",
                    padding: "14px 12px",
                    maxWidth: "740px",
                    width: "100%",
                    margin: "14px auto",
                  }}
                >
                  <div
                    style={{
                      aspectRatio: "16 / 9",
                      border: "1px solid var(--folio-rule)",
                      overflow: "hidden",
                      backgroundColor: "var(--folio-paper)",
                    }}
                  >
                    <img
                      src={
                        storybook.charSheetImageUrl ||
                        storybook.coverImageUrl ||
                        storybook.pages[0]?.imageUrl ||
                        ""
                      }
                      alt={`Ilustrasi ${storybook.title}`}
                      referrerPolicy="no-referrer"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      fontFamily: "var(--font-cinzel)",
                      fontSize: "13px",
                      letterSpacing: "0.129em",
                      color: "var(--folio-muted)",
                      textTransform: "uppercase",
                      marginBottom: "6px",
                    }}
                  >
                    EDISI CERITA BERGAMBAR &nbsp;·&nbsp; NARASI MULTI-SUARA &nbsp;·&nbsp; EKSPOR VIDEO MP4
                  </div>

                  <div
                    style={{
                      fontFamily: "var(--font-garamond)",
                      fontStyle: "italic",
                      fontSize: "19.5px",
                      color: "var(--folio-ink)",
                    }}
                  >
                    {storybook.characters
                      .map((c) => `${c.name} (${c.voiceName})`)
                      .join("   ·   ")}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div
              className={`austen-open-book ${
                isPageTurning ? "folio-page-turning" : ""
              }`}
            >
              {/* LEFT PAGE: VISUAL PLATE FOLIO */}
              <div className="austen-left-page">
                <div className="austen-running-bar">
                  <span>{formattedBookHeaderLeft}</span>
                  <span>{storybook.year || "NUSANTARA"}</span>
                </div>

                {/* Centered Matted 16:9 Stage Box */}
                <div className="austen-plate-mat">
                  <div
                    className={`austen-plate-stage ${
                      isDioramaUnfolding ? "folio-diorama-unfolding" : ""
                    }`}
                    onClick={handleCyclePlate}
                    title="Klik pelat untuk mengganti tampilan ilustrasi"
                  >
                    <img
                      src={activeShotImageUrl}
                      alt={activeShotCaption}
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="austen-plate-caption-row">
                    <button
                      type="button"
                      onClick={handleCyclePlate}
                      className="austen-plate-number"
                      title="Klik untuk mengganti pelat ilustrasi"
                    >
                      {canonicalPlateLabel}
                    </button>
                    <span className="austen-plate-caption">
                      {activeShotCaption}
                    </span>
                  </div>
                </div>

                <div className="austen-footer-bar">
                  <span>
                    {storybook.genreFooterLeft || "CERITA RAKYAT NUSANTARA"}
                  </span>
                  <span>
                    {storybook.settingFooterRight || "NUSANTARA"}
                  </span>
                </div>
              </div>

              {/* RIGHT PAGE: LITERARY NARRATION & DIALOGUE FOLIO */}
              <div
                className={`austen-right-page ${
                  isRightFolioFading ? "folio-right-page-fading" : ""
                }`}
              >
                <div className="austen-running-bar">
                  <span>{storybook.title.toUpperCase()}</span>
                  <span>{currentPage?.chapterTitle || "BAGIAN I"}</span>
                </div>

                {/* Active Speaker Subheader Band */}
                <div className="austen-speaker-band">
                  <div>
                    <span
                      className="austen-speaker-name"
                      style={{
                        color:
                          activeLineIdx >= 0 &&
                          activeLineIdx < 999 &&
                          activeLine?.isDialogue
                            ? "var(--folio-accent)"
                            : "var(--folio-muted)",
                      }}
                    >
                      {activeLineIdx >= 0 && activeLineIdx < 999
                        ? activeLine?.speakerLabel ||
                          activeLine?.speaker?.toUpperCase() ||
                          "NARATOR"
                        : "NARATOR"}
                    </span>
                    <span className="austen-speaker-role">
                      {"  —  "}
                      {activeLineIdx >= 0 && activeLineIdx < 999
                        ? activeLine?.voiceRoleLabel ||
                          (activeLine?.isDialogue
                            ? "Dialog Tokoh"
                            : "Narasi Sastra")
                        : "Narasi Sastra"}
                    </span>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                    <button
                      type="button"
                      onClick={() => {
                        stopAllPlayback();
                        setShowVideoExportModal(true);
                      }}
                      className="austen-margin-link is-active"
                      style={{ fontSize: "11px" }}
                      title="Render dan unduh cerita ini menjadi video MP4"
                    >
                      EKSPOR VIDEO MP4
                    </button>
                    <span style={{ color: "var(--folio-rule)" }}>·</span>
                    <button
                      type="button"
                      onClick={handleToggleNarration}
                      className={`austen-margin-link ${
                        isPlayingAudio ? "is-active" : ""
                      }`}
                      style={{ fontSize: "11px" }}
                      title="Putar atau jeda narasi audio tersinkronisasi"
                    >
                      {formatTimecode(playbackTimeSec)} / {formatTimecode(totalDurSec)}{" "}
                      &nbsp;·&nbsp; {isPlayingAudio ? "JEDA" : "PUTAR"}
                    </button>
                  </div>
                </div>

                {/* Right-Page Literary Body: 3-State Paragraph Ink Highlighting */}
                <div className="austen-folio-body">
                  {dialogueLines.map((line, idx) => {
                    const prevSpeaker =
                      idx > 0 ? dialogueLines[idx - 1]?.speaker : null;
                    const showRubric =
                      Boolean(line.isDialogue) && line.speaker !== prevSpeaker;

                    const turnStateClass =
                      activeLineIdx === -1
                        ? "state-future"
                        : activeLineIdx === 999
                        ? "state-past"
                        : idx === activeLineIdx
                        ? "state-active"
                        : idx < activeLineIdx
                        ? "state-past"
                        : "state-future";

                    return (
                      <div
                        key={idx}
                        onClick={() => seekToFolioAndTurn(currentPageIdx, idx)}
                        className={`austen-turn-block ${turnStateClass}`}
                        title="Klik paragraf untuk memutar dari bagian ini"
                      >
                        {showRubric && (
                          <div className="austen-turn-rubric">
                            {line.speakerLabel || line.speaker.toUpperCase()}
                          </div>
                        )}
                        <p className="austen-turn-text">{line.text}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Right Page Running Footer with 2px Accent Reading Progress Filament */}
                <div className="austen-footer-bar">
                  <div
                    className="austen-progress-filament"
                    style={{
                      width: `${Math.min(100, Math.max(0, chapterProgress * 100))}%`,
                    }}
                  />
                  <span>{currentPage?.sceneLabel || "ADEGAN I"}</span>
                  <span
                    onClick={() =>
                      seekToFolioAndTurn(
                        (currentPageIdx + 1) % storybook.pages.length,
                        0
                      )
                    }
                    style={{ cursor: "pointer" }}
                    title="Klik untuk membuka folio berikutnya"
                  >
                    {currentPage?.folioLabel ||
                      `FOLIO ${storybook.roman || "I"}.${currentPageIdx + 1}`}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Ghosted Outer Margin Line */}
          <div className="austen-margin-bar">
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <button
                type="button"
                onClick={handleCloseBookToCover}
                className="austen-margin-link"
              >
                &larr; DAFTAR ISI &amp; BUAT BARU
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => {
                  stopAllPlayback();
                  setShowVideoExportModal(true);
                }}
                className="austen-margin-link is-active"
              >
                EKSPOR VIDEO MP4
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => {
                  stopAllPlayback();
                  setShowStoryEditorModal(true);
                }}
                className="austen-margin-link"
              >
                SUNTING CERITA
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={handleSynthesizeFullAudio}
                disabled={isSynthesizingAudio}
                className="austen-margin-link"
              >
                {isSynthesizingAudio ? "MENSINTESIS AUDIO..." : "AUDIO MULTI-SUARA"}
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={handleRepaintCurrentPlate}
                disabled={isRegeneratingPlate}
                className="austen-margin-link"
              >
                {isRegeneratingPlate ? "MELUKIS PELAT..." : "LUKIS ULANG PELAT"}
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => startBookNarration(storybook, 0, true)}
                className="austen-margin-link"
              >
                ULANGI DARI JUDUL
              </button>
              {statusNote && (
                <>
                  <span>·</span>
                  <span
                    style={{
                      fontFamily: "var(--font-garamond)",
                      fontStyle: "italic",
                      textTransform: "none",
                      letterSpacing: "normal",
                      fontSize: "14px",
                      color: "var(--folio-accent)",
                    }}
                  >
                    {statusNote}
                  </span>
                </>
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <button
                type="button"
                onClick={() =>
                  currentPageIdx > 0 &&
                  seekToFolioAndTurn(currentPageIdx - 1, 0)
                }
                disabled={currentPageIdx === 0 && !showOpeningTitleCard}
                className="austen-margin-link"
              >
                &lsaquo; SEBELUMNYA
              </button>
              <span>
                {storybook.pages.map((p, pIdx) => (
                  <React.Fragment key={p.pageNumber}>
                    {pIdx > 0 && " · "}
                    <button
                      type="button"
                      onClick={() => seekToFolioAndTurn(pIdx, 0)}
                      className={`austen-margin-link ${
                        pIdx === currentPageIdx && !showOpeningTitleCard
                          ? "is-active"
                          : ""
                      }`}
                    >
                      {`${storybook.roman || "I"}.${pIdx + 1}`}
                    </button>
                  </React.Fragment>
                ))}
              </span>
              <button
                type="button"
                onClick={() =>
                  currentPageIdx < storybook.pages.length - 1 &&
                  seekToFolioAndTurn(currentPageIdx + 1, 0)
                }
                disabled={currentPageIdx >= storybook.pages.length - 1}
                className="austen-margin-link"
              >
                BERIKUTNYA &rsaquo;
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => setShowTitleCardModal(true)}
                className="austen-margin-link"
              >
                LEMBAR JUDUL
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => setShowAgentSpecModal(true)}
                className="austen-margin-link"
              >
                KOLOFON
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          LEAF OVERLAY 1: FINE-PRESS CHAPTER TITLE CARD & CHARACTER SHEET
          (Matches 01_pride_and_prejudice_preview_title.png / render_title_card)
          ==================================================================== */}
      {showTitleCardModal && (
        <div
          className="folio-modal-backdrop"
          onClick={() => setShowTitleCardModal(false)}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(30, 27, 24, 0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
            zIndex: 50,
          }}
        >
          <div
            className="folio-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: "var(--folio-paper)",
              border: "1px solid var(--folio-rule)",
              padding: "6px",
              maxWidth: "1020px",
              width: "100%",
            }}
          >
            <div
              className="folio-modal-inner"
              style={{
                border: "1px solid var(--folio-rule)",
                padding: "28px 36px",
                textAlign: "center",
                position: "relative",
              }}
            >
              <button
                type="button"
                onClick={() => setShowTitleCardModal(false)}
                className="austen-margin-link"
                style={{
                  position: "absolute",
                  top: "16px",
                  right: "20px",
                }}
              >
                TUTUP &times;
              </button>

              <div
                style={{
                  fontFamily: "var(--font-cinzel)",
                  fontSize: "14px",
                  letterSpacing: "0.153em",
                  color: "var(--folio-accent)",
                  textTransform: "uppercase",
                  marginBottom: "8px",
                }}
              >
                BUKU {storybook.roman || "I"} &nbsp;·&nbsp;{" "}
                {storybook.genreFooterLeft || "CERITA RAKYAT NUSANTARA"}
              </div>

              <h2
                style={{
                  fontFamily: "var(--font-cormorant)",
                  fontSize: "52px",
                  fontWeight: 500,
                  color: "var(--folio-ink)",
                  margin: "0 0 8px 0",
                }}
              >
                {storybook.title}
              </h2>

              <div
                style={{
                  fontFamily: "var(--font-cinzel)",
                  fontSize: "15px",
                  letterSpacing: "0.12em",
                  color: "var(--folio-muted)",
                  textTransform: "uppercase",
                }}
              >
                {storybook.author} &nbsp;·&nbsp; {storybook.year || "NUSANTARA"}
              </div>

              <div className="folio-diamond-rule" style={{ maxWidth: "360px" }}>
                <div className="folio-diamond-rule-line" />
                <div className="folio-diamond-rule-gem" />
                <div className="folio-diamond-rule-line" />
              </div>

              <div
                style={{
                  fontFamily: "var(--font-garamond)",
                  fontStyle: "italic",
                  fontSize: "22px",
                  color: "var(--folio-ink)",
                  marginBottom: "18px",
                }}
              >
                {storybook.subtitle} &mdash;{" "}
                {storybook.settingFooterRight || "Nusantara"}
              </div>

              {/* Matted 16:9 Character Reference / Cover Plate */}
              <div
                style={{
                  backgroundColor: "var(--folio-card)",
                  border: "1px solid var(--folio-rule)",
                  padding: "14px 12px",
                  maxWidth: "680px",
                  margin: "0 auto 18px",
                }}
              >
                <div
                  style={{
                    aspectRatio: "16 / 9",
                    border: "1px solid var(--folio-rule)",
                    overflow: "hidden",
                    backgroundColor: "var(--folio-paper)",
                  }}
                >
                  <img
                    src={
                      storybook.charSheetImageUrl ||
                      storybook.coverImageUrl ||
                      storybook.pages[0]?.imageUrl ||
                      ""
                    }
                    alt={`Ilustrasi ${storybook.title}`}
                    referrerPolicy="no-referrer"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                    }}
                  />
                </div>
              </div>

              <div
                style={{
                  fontFamily: "var(--font-cinzel)",
                  fontSize: "12px",
                  letterSpacing: "0.129em",
                  color: "var(--folio-muted)",
                  textTransform: "uppercase",
                  marginBottom: "6px",
                }}
              >
                EDISI CERITA BERGAMBAR &nbsp;·&nbsp; NARASI MULTI-SUARA &nbsp;·&nbsp; EKSPOR VIDEO MP4
              </div>

              <div
                style={{
                  fontFamily: "var(--font-garamond)",
                  fontStyle: "italic",
                  fontSize: "18.5px",
                  color: "var(--folio-ink)",
                }}
              >
                {storybook.characters
                  .map((c) => `${c.name} (${c.voiceName})`)
                  .join("   ·   ")}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          LEAF OVERLAY 2: EDITION COLOPHON & MANAGED AGENT CONFIGURATION
          ==================================================================== */}
      {showAgentSpecModal && (
        <div
          className="folio-modal-backdrop"
          onClick={() => setShowAgentSpecModal(false)}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(30, 27, 24, 0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
            zIndex: 50,
          }}
        >
          <div
            className="folio-modal-sheet"
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: "var(--folio-paper)",
              border: "1px solid var(--folio-rule)",
              padding: "24px 32px",
              maxWidth: "860px",
              width: "100%",
              maxHeight: "88vh",
              overflowY: "auto",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                borderBottom: "1px solid var(--folio-rule)",
                paddingBottom: "12px",
                marginBottom: "18px",
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: "var(--font-cinzel)",
                    fontSize: "12px",
                    letterSpacing: "0.129em",
                    color: "var(--folio-accent)",
                  }}
                >
                  COLOPHON &amp; GEMINI MANAGED AGENT ARCHITECTURE
                </div>
                <h3
                  style={{
                    fontFamily: "var(--font-cormorant)",
                    fontSize: "28px",
                    fontWeight: 500,
                    margin: "4px 0 0",
                  }}
                >
                  {agentName} ({modelName}) + classic-audiobooks Pipeline
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setShowAgentSpecModal(false)}
                className="austen-margin-link"
              >
                CLOSE &times;
              </button>
            </div>

            <div
              className="folio-colophon-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: "16px",
                marginBottom: "18px",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontFamily: "var(--font-cinzel)",
                    fontSize: "11px",
                    letterSpacing: "0.114em",
                    color: "var(--folio-muted)",
                    marginBottom: "4px",
                  }}
                >
                  MANAGED AGENT ID
                </label>
                <input
                  type="text"
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                  style={{
                    width: "100%",
                    backgroundColor: "transparent",
                    border: "none",
                    borderBottom: "1px solid var(--folio-rule)",
                    padding: "6px 2px",
                    fontFamily: "var(--font-mono)",
                    fontSize: "12px",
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
                    letterSpacing: "0.114em",
                    color: "var(--folio-muted)",
                    marginBottom: "4px",
                  }}
                >
                  AGENT MODEL (Neon)
                </label>
                <input
                  type="text"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  style={{
                    width: "100%",
                    backgroundColor: "transparent",
                    border: "none",
                    borderBottom: "1px solid var(--folio-rule)",
                    padding: "6px 2px",
                    fontFamily: "var(--font-mono)",
                    fontSize: "12px",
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
                    letterSpacing: "0.114em",
                    color: "var(--folio-muted)",
                    marginBottom: "4px",
                  }}
                >
                  CREDENTIAL &amp; SANDBOX ISOLATION
                </label>
                <div
                  style={{
                    width: "100%",
                    borderBottom: "1px solid var(--folio-rule)",
                    padding: "6px 2px",
                    fontFamily: "var(--font-mono)",
                    fontSize: "11.5px",
                    color: "var(--folio-muted)",
                  }}
                >
                  Server-side only (sandbox network disabled)
                </div>
              </div>
            </div>

            <div style={{ marginBottom: "14px" }}>
              <div
                style={{
                  fontFamily: "var(--font-cinzel)",
                  fontSize: "11px",
                  letterSpacing: "0.114em",
                  color: "var(--folio-muted)",
                  marginBottom: "6px",
                }}
              >
                GEMINI-API-CLI BOOTSTRAP COMMAND IN SANDBOX
              </div>
              <pre
                style={{
                  backgroundColor: "var(--folio-card)",
                  border: "1px solid var(--folio-rule)",
                  padding: "10px 12px",
                  fontFamily: "var(--font-mono)",
                  fontSize: "11.5px",
                  color: "var(--folio-muted)",
                  overflowX: "auto",
                  margin: 0,
                }}
              >
                {GEMINI_API_CLI_INSTALL_CMD}
              </pre>
            </div>

            <div>
              <div
                style={{
                  fontFamily: "var(--font-cinzel)",
                  fontSize: "11px",
                  letterSpacing: "0.114em",
                  color: "var(--folio-muted)",
                  marginBottom: "6px",
                }}
              >
                MOUNTED /.AGENTS/AGENTS.MD &amp; CLASSIC-AUDIOBOOKS SCRIPTS
              </div>
              <pre
                style={{
                  backgroundColor: "var(--folio-card)",
                  border: "1px solid var(--folio-rule)",
                  padding: "12px",
                  fontFamily: "var(--font-mono)",
                  fontSize: "11.5px",
                  color: "var(--folio-muted)",
                  whiteSpace: "pre-wrap",
                  maxHeight: "280px",
                  overflowY: "auto",
                  margin: 0,
                }}
              >
                {AGENTS_MD_CONTENT}
              </pre>
            </div>
          </div>
        </div>
      )}

      {showVideoExportModal && (
        <VideoExportModal
          storybook={storybook}
          onClose={() => setShowVideoExportModal(false)}
          onStorybookUpdated={(updated) => {
            const norm = ensureBookTimeline(updated);
            setStorybook(norm);
            setLibrary((prev) => prev.map((b) => (b.id === norm.id ? norm : b)));
            markBookDoneIfCatalogFable(norm.id);
          }}
        />
      )}

      {showStoryEditorModal && (
        <StoryEditorModal
          storybook={storybook}
          onClose={() => setShowStoryEditorModal(false)}
          onSave={handleSaveEditedStory}
        />
      )}
    </div>
  );
}
