"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useLanguage } from "@/components/language-provider";
import { useToast } from "@/hooks/use-toast";
import {
  KHUTBAH_SOURCE_LANGUAGES,
  KHUTBAH_TARGET_LANGUAGES,
  KHUTBAH_QUICK_PRESETS,
  extractIsoFromBcp47,
  getSpeechLangForIso,
  isRtlLanguage,
  translateKhutbahText,
} from "@/lib/khutbah-translate";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Mic,
  Square,
  Languages,
  Copy,
  Download,
  Trash2,
  Save,
  RefreshCw,
  ArrowLeftRight,
  Bookmark,
  Clock,
  AlertCircle,
  AlertTriangle,
  Send,
  FolderOpen,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { cn } from "@/lib/utils";

const DRAFT_STORAGE_KEY = "nejat_khutbah_live_draft_v1";
const SESSIONS_STORAGE_KEY = "nejat_khutbah_saved_sessions_v1";

interface TranscriptSegment {
  id: string;
  timestampSec: number;
  originalText: string;
  translatedText: string;
  sourceIso: string;
  targetIso: string;
  status: "idle" | "translating" | "done" | "error";
}

interface SavedKhutbahSession {
  id: string;
  title: string;
  speaker: string;
  savedAtIso: string;
  durationSec: number;
  sourceBcp47: string;
  targetIso: string;
  segments: TranscriptSegment[];
}

type ViewMode = "bilingual" | "translation" | "original";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionInstance;
}

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function formatTimerHMS(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) {
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const copy = {
  de: {
    title: "Live Jumu'ah-Khutbah Transkription & Übersetzung",
    subtitle:
      "Nimm lange Freitagsansprachen kostenlos direkt im Browser auf (z. B. Arabisch oder Türkisch) und lies die Live-Übersetzung sofort auf Deutsch, Englisch oder Türkisch mit — ohne KI-Kosten.",
    quickPresets: "Beliebte Khutbah-Sprachpaare",
    sourceLabel: "Gesprochene Sprache (Imam)",
    targetLabel: "Übersetzen in",
    noTranslation: "Keine Übersetzung (nur Original)",
    swapLanguages: "Sprachen tauschen",
    startRecording: "Live-Aufnahme starten",
    stopRecording: "Aufnahme stoppen",
    recordingActive: "Aufnahme läuft (Dauerbetrieb aktiv)",
    sessionTitlePlaceholder: "Titel der Khutbah (z. B. Geduld & Dankbarkeit)",
    speakerPlaceholder: "Moschee oder Imam (optional)",
    viewBilingual: "Zweisprachig",
    viewTranslation: "Nur Übersetzung",
    viewOriginal: "Nur Original",
    autoScroll: "Auto-Scroll",
    retranslateAll: "Alle neu übersetzen",
    retranslating: "Übersetze...",
    saveSession: "Speichern",
    copyAll: "Kopieren",
    downloadTxt: "Als .txt exportieren",
    clearDraft: "Leeren",
    listeningLive: "Hört zu...",
    emptyHint:
      "Tippe auf „Live-Aufnahme starten“, um die Khutbah live mitzuschreiben und sofort zu übersetzen — oder füge unten einen arabischen/türkischen Text zum Übersetzen ein.",
    translatingSegment: "Wird übersetzt...",
    translationError: "Übersetzung fehlgeschlagen",
    retrySegment: "Erneut",
    manualLabel: "Text einfügen oder manuell übersetzen (auch zum Testen ohne Mikrofon)",
    manualPlaceholder:
      "Arabischen oder türkischen Khutbah-Satz einfügen (z. B. السلام عليكم ورحمة الله وبركاته)...",
    manualAddBtn: "Übersetzen & hinzufügen",
    unsupportedBrowser:
      "Dein Browser unterstützt die kostenlose Live-Spracherkennung nicht (am besten funktioniert Chrome oder Edge auf Android & Desktop). Du kannst unten aber jederzeit Texte einfügen und übersetzen.",
    micDenied:
      "Mikrofonzugriff wurde blockiert. Bitte erlaube das Mikrofon in den Browser-Einstellungen.",
    micError:
      "Spracherkennung kurz unterbrochen — automatischer Neustart läuft...",
    savedTitle: "Gespeicherte Khutbahs",
    savedEmpty: "Noch keine gespeicherten Khutbahs vorhanden.",
    loadSession: "Öffnen",
    deleteSession: "Löschen",
    toastCopied: "Transkript in die Zwischenablage kopiert.",
    toastSaved: "Khutbah wurde lokal gespeichert.",
    toastExported: "Transkript als Textdatei heruntergeladen.",
    toastNothingToSave: "Noch kein Text zum Speichern vorhanden.",
    segmentsLabel: "Abschnitte",
    wordsLabel: "Wörter",
    defaultSessionTitle: "Jumu'ah Khutbah",
    originalTag: "Original",
    translationTag: "Übersetzung",
    noteLongSession:
      "Automatische Wiederverbindung & Display-Wachhaltefunktion sind aktiv — ideal für 30–45 Minuten lange Freitagsansprachen.",
    accuracyNoticeTitle: "Hinweis zur kostenlosen Live-Übersetzung",
    accuracyNoticeBody:
      "Die kostenlose Live-Spracherkennung und automatische Übersetzung (z. B. aus dem Arabischen oder Türkischen) erfolgt in Echtzeit. Gerade bei einigen Sprachen, Raumhall in der Moschee, Dialekten oder klassischen Koran- und Hadith-Begriffen können gelegentlich Übersetzungsfehler auftreten. Wir geben jedoch stets unser Bestes, dir die bestmögliche Qualität bereitzustellen — prüfe religiöse Zitate im Zweifel bitte anhand authentischer Quellen.",
    micActiveLevel: "Mikrofon aktiv",
    listenBtn: "Vorlesen",
    stopListenBtn: "Stopp",
  },
  en: {
    title: "Live Jumu'ah Khutbah Transcription & Translation",
    subtitle:
      "Record long Friday sermons free directly in your browser (e.g. Arabic or Turkish) and follow the live translation in English, German, or Turkish — with zero AI API costs.",
    quickPresets: "Popular Khutbah Language Pairs",
    sourceLabel: "Spoken Language (Imam)",
    targetLabel: "Translate Into",
    noTranslation: "No translation (Original only)",
    swapLanguages: "Swap languages",
    startRecording: "Start Live Recording",
    stopRecording: "Stop Recording",
    recordingActive: "Recording live (continuous mode active)",
    sessionTitlePlaceholder: "Khutbah title (e.g. Patience & Gratitude)",
    speakerPlaceholder: "Mosque or speaker (optional)",
    viewBilingual: "Bilingual",
    viewTranslation: "Translation only",
    viewOriginal: "Original only",
    autoScroll: "Auto-scroll",
    retranslateAll: "Re-translate all",
    retranslating: "Translating...",
    saveSession: "Save",
    copyAll: "Copy",
    downloadTxt: "Export .txt",
    clearDraft: "Clear",
    listeningLive: "Listening...",
    emptyHint:
      "Tap 'Start Live Recording' to transcribe and translate the Khutbah live — or paste an Arabic/Turkish passage below to translate right away.",
    translatingSegment: "Translating...",
    translationError: "Translation failed",
    retrySegment: "Retry",
    manualLabel: "Paste or type text to translate (great for testing without a microphone)",
    manualPlaceholder:
      "Paste an Arabic or Turkish Khutbah sentence (e.g. السلام عليكم ورحمة الله وبركاته)...",
    manualAddBtn: "Translate & Add",
    unsupportedBrowser:
      "Your browser does not support free live speech recognition (Chrome or Edge on Android & desktop works best). You can still paste and translate text below.",
    micDenied:
      "Microphone permission was denied. Please allow microphone access in your browser settings.",
    micError:
      "Speech recognition paused briefly — auto-reconnecting...",
    savedTitle: "Saved Khutbahs",
    savedEmpty: "No saved Khutbah sessions yet.",
    loadSession: "Open",
    deleteSession: "Delete",
    toastCopied: "Transcript copied to clipboard.",
    toastSaved: "Khutbah saved locally.",
    toastExported: "Transcript downloaded as .txt file.",
    toastNothingToSave: "No transcript text to save yet.",
    segmentsLabel: "Segments",
    wordsLabel: "Words",
    defaultSessionTitle: "Jumu'ah Khutbah",
    originalTag: "Original",
    translationTag: "Translation",
    noteLongSession:
      "Auto-reconnect and screen wake lock stay active automatically — built for 30–45 minute Friday sermons.",
    accuracyNoticeTitle: "Free Live Translation Notice",
    accuracyNoticeBody:
      "Free live voice recognition and automatic translation (e.g. from Arabic or Turkish) run in real time. Depending on the language, mosque acoustics, accents, or classical Quranic and Hadith expressions, occasional translation mistakes may happen. We always strive to give you our very best — please use this as a helpful comprehension aid and verify religious rulings or verses against authentic sources.",
    micActiveLevel: "Microphone active",
    listenBtn: "Listen",
    stopListenBtn: "Stop",
  },
};

export function KhutbahLiveTranscriber() {
  const { language } = useLanguage();
  const langKey = language === "en" ? "en" : "de";
  const c = copy[langKey];
  const { toast } = useToast();

  const [sourceBcp47, setSourceBcp47] = useState<string>("ar-SA");
  const [targetIso, setTargetIso] = useState<string>(langKey === "en" ? "en" : "de");
  const [viewMode, setViewMode] = useState<ViewMode>("bilingual");
  const [fontScale, setFontScale] = useState<0 | 1 | 2>(1);
  const [autoScroll, setAutoScroll] = useState<boolean>(true);

  const [sessionTitle, setSessionTitle] = useState<string>("");
  const [speaker, setSpeaker] = useState<string>("");
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [interimText, setInterimText] = useState<string>("");
  const [manualInput, setManualInput] = useState<string>("");

  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [speechSupported, setSpeechSupported] = useState<boolean>(true);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [isRetranslating, setIsRetranslating] = useState<boolean>(false);

  const [savedSessions, setSavedSessions] = useState<SavedKhutbahSession[]>([]);
  const [hydrated, setHydrated] = useState<boolean>(false);
  const [micLevel, setMicLevel] = useState<number>(0);
  const [speakingSegmentId, setSpeakingSegmentId] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const isRecordingIntentRef = useRef<boolean>(false);
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const meterFrameRef = useRef<number | null>(null);
  const elapsedSecRef = useRef<number>(0);
  const sourceBcp47Ref = useRef<string>(sourceBcp47);
  const targetIsoRef = useRef<string>(targetIso);
  const segmentsRef = useRef<TranscriptSegment[]>(segments);
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    segmentsRef.current = segments;
  }, [segments]);

  useEffect(() => {
    elapsedSecRef.current = elapsedSec;
  }, [elapsedSec]);

  useEffect(() => {
    sourceBcp47Ref.current = sourceBcp47;
  }, [sourceBcp47]);

  useEffect(() => {
    targetIsoRef.current = targetIso;
  }, [targetIso]);

  useEffect(() => {
    setSpeechSupported(Boolean(getSpeechRecognitionCtor()));
    try {
      const draftRaw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (draftRaw) {
        const draft = JSON.parse(draftRaw) as Partial<{
          sourceBcp47: string;
          targetIso: string;
          sessionTitle: string;
          speaker: string;
          elapsedSec: number;
          segments: TranscriptSegment[];
        }>;
        if (draft.sourceBcp47) setSourceBcp47(draft.sourceBcp47);
        if (draft.targetIso) setTargetIso(draft.targetIso);
        if (typeof draft.sessionTitle === "string") setSessionTitle(draft.sessionTitle);
        if (typeof draft.speaker === "string") setSpeaker(draft.speaker);
        if (typeof draft.elapsedSec === "number") setElapsedSec(draft.elapsedSec);
        if (Array.isArray(draft.segments)) setSegments(draft.segments);
      }

      const sessionsRaw = localStorage.getItem(SESSIONS_STORAGE_KEY);
      if (sessionsRaw) {
        const parsed = JSON.parse(sessionsRaw);
        if (Array.isArray(parsed)) setSavedSessions(parsed);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          sourceBcp47,
          targetIso,
          sessionTitle,
          speaker,
          elapsedSec,
          segments,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [hydrated, sourceBcp47, targetIso, sessionTitle, speaker, elapsedSec, segments]);

  useEffect(() => {
    if (!isRecording) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRecording]);

  useEffect(() => {
    if (autoScroll && feedEndRef.current) {
      feedEndRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [segments, interimText, autoScroll]);

  const releaseWakeLock = useCallback(async () => {
    if (wakeLockRef.current) {
      try {
        await wakeLockRef.current.release();
      } catch {
        // Ignore wake lock release errors
      }
      wakeLockRef.current = null;
    }
  }, []);

  const requestWakeLock = useCallback(async () => {
    try {
      const nav = navigator as Navigator & {
        wakeLock?: { request: (type: "screen") => Promise<{ release: () => Promise<void> }> };
      };
      if (nav.wakeLock && typeof nav.wakeLock.request === "function") {
        wakeLockRef.current = await nav.wakeLock.request("screen");
      }
    } catch {
      // Screen Wake Lock is optional
    }
  }, []);

  const translateSegmentById = useCallback(
    async (segmentId: string, originalText: string, srcIso: string, tgtIso: string) => {
      if (!tgtIso || tgtIso === "none" || srcIso === tgtIso) {
        setSegments((prev) =>
          prev.map((seg) =>
            seg.id === segmentId
              ? {
                  ...seg,
                  targetIso: tgtIso,
                  translatedText: srcIso === tgtIso ? originalText : "",
                  status: "done",
                }
              : seg
          )
        );
        return;
      }

      setSegments((prev) =>
        prev.map((seg) =>
          seg.id === segmentId
            ? { ...seg, targetIso: tgtIso, status: "translating" }
            : seg
        )
      );

      try {
        const res = await translateKhutbahText(originalText, srcIso, tgtIso);
        setSegments((prev) =>
          prev.map((seg) =>
            seg.id === segmentId
              ? {
                  ...seg,
                  translatedText: res.translatedText,
                  targetIso: tgtIso,
                  status: "done",
                }
              : seg
          )
        );
      } catch {
        setSegments((prev) =>
          prev.map((seg) =>
            seg.id === segmentId ? { ...seg, status: "error" } : seg
          )
        );
      }
    },
    []
  );

  const appendSegment = useCallback(
    (rawText: string) => {
      const text = rawText.trim();
      if (!text) return;

      const srcIso = extractIsoFromBcp47(sourceBcp47Ref.current);
      const tgtIso = targetIsoRef.current;
      const segId = `seg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

      const shouldTranslate = Boolean(tgtIso && tgtIso !== "none" && tgtIso !== srcIso);

      const newSeg: TranscriptSegment = {
        id: segId,
        timestampSec: elapsedSecRef.current,
        originalText: text,
        translatedText: tgtIso === srcIso ? text : "",
        sourceIso: srcIso,
        targetIso: tgtIso,
        status: shouldTranslate ? "translating" : "done",
      };

      setSegments((prev) => [...prev, newSeg]);

      if (shouldTranslate) {
        void translateSegmentById(segId, text, srcIso, tgtIso);
      }
    },
    [translateSegmentById]
  );

  const stopMicLevelMeter = useCallback(() => {
    if (meterFrameRef.current !== null) {
      cancelAnimationFrame(meterFrameRef.current);
      meterFrameRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setMicLevel(0);
  }, []);

  const startMicLevelMeter = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!isRecordingIntentRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      mediaStreamRef.current = stream;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        if (!isRecordingIntentRef.current) return;
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        const normalized = Math.min(100, Math.round((avg / 75) * 100));
        setMicLevel(normalized);
        meterFrameRef.current = requestAnimationFrame(tick);
      };
      meterFrameRef.current = requestAnimationFrame(tick);
    } catch {
      // Optional visual meter; SpeechRecognition handles its own mic permission
    }
  }, []);

  const stopRecording = useCallback(() => {
    isRecordingIntentRef.current = false;
    setIsRecording(false);
    setInterimText("");
    setStatusNotice(null);

    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }

    stopMicLevelMeter();
    void releaseWakeLock();
  }, [releaseWakeLock, stopMicLevelMeter]);

  const startRecognitionInstance = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setSpeechSupported(false);
      isRecordingIntentRef.current = false;
      setIsRecording(false);
      return;
    }

    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.lang = sourceBcp47Ref.current;

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let liveInterim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = result?.[0]?.transcript || "";
        if (result.isFinal) {
          appendSegment(transcript);
        } else {
          liveInterim += transcript;
        }
      }
      setInterimText(liveInterim.trim());
      setStatusNotice(null);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setStatusNotice(c.micDenied);
        stopRecording();
        return;
      }
      if (event.error === "no-speech" || event.error === "aborted") {
        return;
      }
      setStatusNotice(c.micError);
    };

    recognition.onend = () => {
      recognitionRef.current = null;
      setInterimText("");
      if (!isRecordingIntentRef.current) return;

      restartTimerRef.current = setTimeout(() => {
        if (isRecordingIntentRef.current) {
          startRecognitionInstance();
        }
      }, 260);
    };

    try {
      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      if (isRecordingIntentRef.current) {
        restartTimerRef.current = setTimeout(() => {
          if (isRecordingIntentRef.current) {
            startRecognitionInstance();
          }
        }, 600);
      }
    }
  }, [appendSegment, c.micDenied, c.micError, stopRecording]);

  const handleStartRecording = useCallback(() => {
    if (!getSpeechRecognitionCtor()) {
      setSpeechSupported(false);
      return;
    }
    setStatusNotice(null);
    isRecordingIntentRef.current = true;
    setIsRecording(true);
    void requestWakeLock();
    void startMicLevelMeter();
    startRecognitionInstance();
  }, [requestWakeLock, startMicLevelMeter, startRecognitionInstance]);

  const handleSourceLanguageChange = useCallback((nextBcp47: string) => {
    setSourceBcp47(nextBcp47);
    sourceBcp47Ref.current = nextBcp47;
    setInterimText("");
    if (isRecordingIntentRef.current && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // onend will restart with new sourceBcp47Ref
      }
    }
  }, []);

  const retranslateSegmentsToTarget = useCallback(
    async (nextTargetIso: string) => {
      const current = segmentsRef.current;
      if (current.length === 0) return;
      setIsRetranslating(true);
      try {
        for (const seg of current) {
          await translateSegmentById(seg.id, seg.originalText, seg.sourceIso, nextTargetIso);
        }
      } finally {
        setIsRetranslating(false);
      }
    },
    [translateSegmentById]
  );

  const handleTargetLanguageChange = useCallback(
    (nextTargetIso: string) => {
      setTargetIso(nextTargetIso);
      targetIsoRef.current = nextTargetIso;
      if (segmentsRef.current.length > 0) {
        void retranslateSegmentsToTarget(nextTargetIso);
      }
    },
    [retranslateSegmentsToTarget]
  );

  const handleSpeakSegment = useCallback(
    (segmentId: string, text: string, iso: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      if (speakingSegmentId === segmentId) {
        window.speechSynthesis.cancel();
        setSpeakingSegmentId(null);
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = getSpeechLangForIso(iso);
      utterance.onend = () => setSpeakingSegmentId(null);
      utterance.onerror = () => setSpeakingSegmentId(null);
      setSpeakingSegmentId(segmentId);
      window.speechSynthesis.speak(utterance);
    },
    [speakingSegmentId]
  );

  useEffect(() => {
    return () => {
      isRecordingIntentRef.current = false;
      if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.onend = null;
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      stopMicLevelMeter();
      void releaseWakeLock();
    };
  }, [releaseWakeLock, stopMicLevelMeter]);

  const handleApplyPreset = (presetSource: string, presetTarget: string) => {
    handleSourceLanguageChange(presetSource);
    handleTargetLanguageChange(presetTarget);
  };

  const handleSwapLanguages = () => {
    if (targetIso === "none") return;
    const currentSrcIso = extractIsoFromBcp47(sourceBcp47);
    const matchingSource = KHUTBAH_SOURCE_LANGUAGES.find((l) => l.iso === targetIso);
    if (!matchingSource) return;
    handleSourceLanguageChange(matchingSource.bcp47);
    handleTargetLanguageChange(currentSrcIso);
  };

  const handleRetranslateAll = async () => {
    if (segments.length === 0 || targetIso === "none") return;
    await retranslateSegmentsToTarget(targetIso);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = manualInput.trim();
    if (!cleaned) return;
    appendSegment(cleaned);
    setManualInput("");
  };

  const buildPlainTextExport = useCallback(() => {
    const headerTitle = sessionTitle.trim() || c.defaultSessionTitle;
    const dateLine = new Date().toLocaleDateString(langKey === "de" ? "de-DE" : "en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const lines: string[] = [
      headerTitle,
      speaker.trim() ? `${speaker.trim()} · ${dateLine}` : dateLine,
      `${sourceBcp47} -> ${targetIso === "none" ? "-" : targetIso} | ${formatTimerHMS(elapsedSec)}`,
      "=".repeat(48),
      "",
    ];

    for (const seg of segments) {
      const ts = `[${formatTimerHMS(seg.timestampSec)}]`;
      if (viewMode === "translation" && seg.translatedText) {
        lines.push(`${ts} ${seg.translatedText}`);
      } else if (viewMode === "original") {
        lines.push(`${ts} ${seg.originalText}`);
      } else {
        lines.push(`${ts} ${seg.originalText}`);
        if (seg.translatedText && seg.translatedText !== seg.originalText) {
          lines.push(`    → ${seg.translatedText}`);
        }
      }
      lines.push("");
    }
    return lines.join("\n").trim();
  }, [sessionTitle, speaker, sourceBcp47, targetIso, elapsedSec, segments, viewMode, langKey, c.defaultSessionTitle]);

  const handleCopyAll = async () => {
    if (segments.length === 0) {
      toast({ description: c.toastNothingToSave });
      return;
    }
    try {
      await navigator.clipboard.writeText(buildPlainTextExport());
      toast({ description: c.toastCopied });
    } catch {
      toast({ variant: "destructive", description: c.translationError });
    }
  };

  const handleDownloadTxt = () => {
    if (segments.length === 0) {
      toast({ description: c.toastNothingToSave });
      return;
    }
    const text = buildPlainTextExport();
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const slug = (sessionTitle.trim() || "khutbah")
      .toLowerCase()
      .replace(/[^a-z0-9äöüß]+/gi, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40);
    a.href = url;
    a.download = `${slug || "khutbah"}-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ description: c.toastExported });
  };

  const handleSaveSession = () => {
    if (segments.length === 0) {
      toast({ description: c.toastNothingToSave });
      return;
    }
    const entry: SavedKhutbahSession = {
      id: `khutbah_${Date.now()}`,
      title:
        sessionTitle.trim() ||
        `${c.defaultSessionTitle} (${new Date().toLocaleDateString(langKey === "de" ? "de-DE" : "en-US")})`,
      speaker: speaker.trim(),
      savedAtIso: new Date().toISOString(),
      durationSec: elapsedSec,
      sourceBcp47,
      targetIso,
      segments,
    };
    const next = [entry, ...savedSessions].slice(0, 40);
    setSavedSessions(next);
    try {
      localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    toast({ description: c.toastSaved });
  };

  const handleLoadSession = (session: SavedKhutbahSession) => {
    stopRecording();
    setSessionTitle(session.title);
    setSpeaker(session.speaker);
    setSourceBcp47(session.sourceBcp47);
    setTargetIso(session.targetIso);
    setElapsedSec(session.durationSec);
    setSegments(session.segments);
  };

  const handleDeleteSession = (id: string) => {
    const next = savedSessions.filter((s) => s.id !== id);
    setSavedSessions(next);
    try {
      localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleClearDraft = () => {
    stopRecording();
    setSegments([]);
    setInterimText("");
    setElapsedSec(0);
    setSessionTitle("");
    setSpeaker("");
  };

  const totalWords = useMemo(() => {
    return segments.reduce((acc, s) => {
      const count = s.originalText.trim().split(/\s+/).filter(Boolean).length;
      return acc + count;
    }, 0);
  }, [segments]);

  const sourceRtl = isRtlLanguage(sourceBcp47);

  const fontSizeClass =
    fontScale === 0
      ? "text-sm leading-relaxed"
      : fontScale === 1
      ? "text-base sm:text-lg leading-relaxed"
      : "text-lg sm:text-xl leading-relaxed";

  const arabicFontClass =
    fontScale === 0
      ? "text-lg leading-loose"
      : fontScale === 1
      ? "text-xl sm:text-2xl leading-loose"
      : "text-2xl sm:text-3xl leading-loose";

  return (
    <div className="space-y-6">
      <Card className="border-border/80 bg-card shadow-sm overflow-hidden">
        <CardHeader className="pb-4 border-b border-border/60">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="space-y-1">
              <CardTitle className="text-xl sm:text-2xl font-bold text-primary flex items-center gap-2">
                <Languages className="h-5 w-5 shrink-0" />
                <span>{c.title}</span>
              </CardTitle>
              <CardDescription className="max-w-3xl text-sm sm:text-base">
                {c.subtitle}
              </CardDescription>
            </div>

            <div className="flex items-center gap-3 self-start md:self-auto rounded-xl border border-border/80 bg-background/70 px-3.5 py-2 shrink-0">
              <Clock className="h-4 w-4 text-primary shrink-0" />
              <div className="font-mono tabular-nums">
                <p className="text-lg font-bold text-foreground leading-none">
                  {formatTimerHMS(elapsedSec)}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {segments.length} {c.segmentsLabel} · {totalWords} {c.wordsLabel}
                </p>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-4 sm:p-6 space-y-5">
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">
              {c.quickPresets}
            </Label>
            <div className="flex flex-wrap gap-2">
              {KHUTBAH_QUICK_PRESETS.map((preset) => {
                const active =
                  sourceBcp47 === preset.sourceBcp47 && targetIso === preset.targetIso;
                return (
                  <Button
                    key={preset.id}
                    type="button"
                    size="sm"
                    variant={active ? "default" : "outline"}
                    onClick={() => handleApplyPreset(preset.sourceBcp47, preset.targetIso)}
                    className="h-9 text-xs sm:text-sm"
                  >
                    {langKey === "de" ? preset.labelDe : preset.labelEn}
                  </Button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-end">
            <div className="md:col-span-5 space-y-1.5">
              <Label htmlFor="khutbah-source-lang" className="text-xs text-muted-foreground">
                {c.sourceLabel}
              </Label>
              <Select value={sourceBcp47} onValueChange={handleSourceLanguageChange}>
                <SelectTrigger id="khutbah-source-lang" className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {KHUTBAH_SOURCE_LANGUAGES.map((lang) => (
                    <SelectItem key={lang.bcp47} value={lang.bcp47}>
                      {langKey === "de" ? lang.labelDe : lang.labelEn} ({lang.nativeLabel})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-1 flex justify-center">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleSwapLanguages}
                disabled={targetIso === "none"}
                aria-label={c.swapLanguages}
                title={c.swapLanguages}
                className="h-10 w-10"
              >
                <ArrowLeftRight className="h-4 w-4 text-primary" />
              </Button>
            </div>

            <div className="md:col-span-5 space-y-1.5">
              <Label htmlFor="khutbah-target-lang" className="text-xs text-muted-foreground">
                {c.targetLabel}
              </Label>
              <Select value={targetIso} onValueChange={handleTargetLanguageChange}>
                <SelectTrigger id="khutbah-target-lang" className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  <SelectItem value="none">{c.noTranslation}</SelectItem>
                  {KHUTBAH_TARGET_LANGUAGES.map((lang) => (
                    <SelectItem key={lang.iso} value={lang.iso}>
                      {langKey === "de" ? lang.labelDe : lang.labelEn} ({lang.nativeLabel})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              value={sessionTitle}
              onChange={(e) => setSessionTitle(e.target.value)}
              placeholder={c.sessionTitlePlaceholder}
              className="h-10"
            />
            <Input
              value={speaker}
              onChange={(e) => setSpeaker(e.target.value)}
              placeholder={c.speakerPlaceholder}
              className="h-10"
            />
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2.5">
              {!isRecording ? (
                <Button
                  type="button"
                  size="lg"
                  onClick={handleStartRecording}
                  disabled={!speechSupported}
                  className="min-h-[46px] px-6 font-semibold gap-2"
                >
                  <Mic className="h-5 w-5" />
                  <span>{c.startRecording}</span>
                </Button>
              ) : (
                <Button
                  type="button"
                  size="lg"
                  variant="destructive"
                  onClick={stopRecording}
                  className="min-h-[46px] px-6 font-semibold gap-2"
                >
                  <Square className="h-4 w-4 fill-current" />
                  <span>{c.stopRecording}</span>
                </Button>
              )}

              {segments.length > 0 && targetIso !== "none" && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleRetranslateAll}
                  disabled={isRetranslating}
                  className="h-10 gap-1.5"
                >
                  <RefreshCw className={cn("h-4 w-4 text-primary", isRetranslating && "animate-spin")} />
                  <span>{isRetranslating ? c.retranslating : c.retranslateAll}</span>
                </Button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSaveSession}
                disabled={segments.length === 0}
                className="h-9 gap-1.5"
              >
                <Save className="h-3.5 w-3.5 text-primary" />
                <span>{c.saveSession}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyAll}
                disabled={segments.length === 0}
                className="h-9 gap-1.5"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>{c.copyAll}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleDownloadTxt}
                disabled={segments.length === 0}
                className="h-9 gap-1.5"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{c.downloadTxt}</span>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearDraft}
                disabled={segments.length === 0 && !interimText}
                className="h-9 gap-1.5 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{c.clearDraft}</span>
              </Button>
            </div>
          </div>

          {!speechSupported && (
            <div className="rounded-xl border border-primary/35 bg-primary/10 p-3.5 text-xs sm:text-sm flex items-start gap-2.5 text-foreground">
              <AlertCircle className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <span>{c.unsupportedBrowser}</span>
            </div>
          )}

          {statusNotice && (
            <div className="rounded-xl border border-destructive/35 bg-destructive/10 p-3 text-xs sm:text-sm flex items-start gap-2.5 text-foreground">
              <AlertCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
              <span>{statusNotice}</span>
            </div>
          )}

          <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs sm:text-sm flex items-start gap-2.5 text-foreground">
            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-semibold text-foreground">{c.accuracyNoticeTitle}</p>
              <p className="text-muted-foreground leading-relaxed">{c.accuracyNoticeBody}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/60">
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: "bilingual", label: c.viewBilingual },
                  { id: "translation", label: c.viewTranslation },
                  { id: "original", label: c.viewOriginal },
                ] as { id: ViewMode; label: string }[]
              ).map((tab) => (
                <Button
                  key={tab.id}
                  type="button"
                  size="sm"
                  variant={viewMode === tab.id ? "default" : "outline"}
                  onClick={() => setViewMode(tab.id)}
                  className="h-8 px-3 text-xs"
                >
                  {tab.label}
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center rounded-lg border border-border/80 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setFontScale((prev) => (prev > 0 ? ((prev - 1) as 0 | 1 | 2) : 0))}
                  className="px-2.5 py-1 text-xs font-semibold hover:bg-muted transition-colors"
                  aria-label="Smaller text"
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={() => setFontScale((prev) => (prev < 2 ? ((prev + 1) as 0 | 1 | 2) : 2))}
                  className="px-2.5 py-1 text-xs font-semibold border-l border-border/80 hover:bg-muted transition-colors"
                  aria-label="Larger text"
                >
                  A+
                </button>
              </div>
              <Button
                type="button"
                size="sm"
                variant={autoScroll ? "secondary" : "outline"}
                onClick={() => setAutoScroll((v) => !v)}
                className="h-8 text-xs"
              >
                {c.autoScroll}: {autoScroll ? "ON" : "OFF"}
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-background/70 p-4 sm:p-5 min-h-[260px] max-h-[540px] overflow-y-auto space-y-4">
            {segments.length === 0 && !interimText ? (
              <div className="h-[220px] flex flex-col items-center justify-center text-center px-4 gap-3">
                <Mic className="h-9 w-9 text-primary/45" />
                <p className="text-sm text-muted-foreground max-w-lg leading-relaxed">
                  {c.emptyHint}
                </p>
                <p className="text-xs text-muted-foreground/80 max-w-lg">
                  {c.noteLongSession}
                </p>
              </div>
            ) : (
              <>
                {segments.map((seg) => {
                  const segSrcRtl = isRtlLanguage(seg.sourceIso);
                  const segTgtRtl = seg.targetIso !== "none" && isRtlLanguage(seg.targetIso);
                  const showOriginal = viewMode === "bilingual" || viewMode === "original";
                  const showTranslation =
                    (viewMode === "bilingual" || viewMode === "translation") &&
                    seg.targetIso !== "none";

                  return (
                    <div
                      key={seg.id}
                      className="rounded-xl border border-border/70 bg-card p-3.5 sm:p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <span className="font-mono tabular-nums font-semibold text-primary">
                            [{formatTimerHMS(seg.timestampSec)}]
                          </span>
                          <span className="uppercase tracking-wider">
                            {seg.sourceIso}
                            {seg.targetIso !== "none" ? ` → ${seg.targetIso}` : ""}
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            handleSpeakSegment(
                              seg.id,
                              seg.translatedText || seg.originalText,
                              seg.targetIso !== "none" ? seg.targetIso : seg.sourceIso
                            )
                          }
                          className="h-7 px-2 text-[11px] gap-1 text-muted-foreground hover:text-primary"
                          aria-label={speakingSegmentId === seg.id ? c.stopListenBtn : c.listenBtn}
                        >
                          {speakingSegmentId === seg.id ? (
                            <VolumeX className="h-3.5 w-3.5 text-primary" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {speakingSegmentId === seg.id ? c.stopListenBtn : c.listenBtn}
                          </span>
                        </Button>
                      </div>

                      {showOriginal && (
                        <div className="space-y-1">
                          {viewMode === "bilingual" && (
                            <p className="text-[11px] font-medium text-muted-foreground">
                              {c.originalTag}
                            </p>
                          )}
                          <p
                            dir={segSrcRtl ? "rtl" : "ltr"}
                            className={cn(
                              "text-foreground/90 whitespace-pre-wrap",
                              segSrcRtl ? cn("font-quranic text-right", arabicFontClass) : fontSizeClass
                            )}
                          >
                            {seg.originalText}
                          </p>
                        </div>
                      )}

                      {showTranslation && (
                        <div
                          className={cn(
                            "space-y-1",
                            viewMode === "bilingual" && "pt-2.5 border-t border-border/60"
                          )}
                        >
                          {viewMode === "bilingual" && (
                            <p className="text-[11px] font-semibold text-primary">
                              {c.translationTag}
                            </p>
                          )}

                          {seg.status === "translating" ? (
                            <p className="text-xs sm:text-sm text-muted-foreground italic">
                              {c.translatingSegment}
                            </p>
                          ) : seg.status === "error" ? (
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs text-destructive">
                                {c.translationError}
                              </span>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-7 px-2.5 text-xs gap-1"
                                onClick={() =>
                                  translateSegmentById(
                                    seg.id,
                                    seg.originalText,
                                    seg.sourceIso,
                                    seg.targetIso
                                  )
                                }
                              >
                                <RotateCcw className="h-3 w-3" />
                                <span>{c.retrySegment}</span>
                              </Button>
                            </div>
                          ) : (
                            <p
                              dir={segTgtRtl ? "rtl" : "ltr"}
                              className={cn(
                                "font-medium text-foreground whitespace-pre-wrap",
                                segTgtRtl
                                  ? cn("font-quranic text-right", arabicFontClass)
                                  : fontSizeClass
                              )}
                            >
                              {seg.translatedText || seg.originalText}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {(isRecording || interimText) && (
                  <div className="rounded-xl border border-primary/40 bg-primary/10 p-3.5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-primary">
                        {isRecording ? c.recordingActive : c.listeningLive}
                      </p>
                      {isRecording && (
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-muted-foreground">
                            {c.micActiveLevel}
                          </span>
                          <div className="w-20 h-2 rounded-full bg-background/80 overflow-hidden border border-border/60">
                            <div
                              className="h-full bg-primary transition-[width] duration-100"
                              style={{ width: `${Math.max(8, micLevel)}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                    <p
                      dir={sourceRtl ? "rtl" : "ltr"}
                      className={cn(
                        "text-foreground/85 italic",
                        sourceRtl ? cn("font-quranic text-right", arabicFontClass) : fontSizeClass
                      )}
                    >
                      {interimText || c.listeningLive}
                    </p>
                  </div>
                )}
              </>
            )}
            <div ref={feedEndRef} />
          </div>

          <form onSubmit={handleManualSubmit} className="space-y-2 pt-2">
            <Label htmlFor="khutbah-manual-text" className="text-xs text-muted-foreground">
              {c.manualLabel}
            </Label>
            <div className="flex flex-col sm:flex-row gap-2">
              <Textarea
                id="khutbah-manual-text"
                dir={sourceRtl ? "rtl" : "ltr"}
                rows={2}
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder={c.manualPlaceholder}
                className={cn("resize-none flex-1", sourceRtl && "text-right")}
              />
              <Button
                type="submit"
                variant="outline"
                disabled={!manualInput.trim()}
                className="sm:self-end h-10 gap-1.5 shrink-0 border-primary/40 hover:border-primary"
              >
                <Send className="h-4 w-4 text-primary" />
                <span>{c.manualAddBtn}</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-border/80 bg-card shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-primary" />
            <span>{c.savedTitle}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {savedSessions.length === 0 ? (
            <p className="text-sm text-muted-foreground">{c.savedEmpty}</p>
          ) : (
            <div className="space-y-2.5">
              {savedSessions.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border/75 bg-background/60 p-3.5"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-sm sm:text-base text-foreground truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                      {item.speaker ? `${item.speaker} · ` : ""}
                      {new Date(item.savedAtIso).toLocaleDateString(
                        langKey === "de" ? "de-DE" : "en-US"
                      )}{" "}
                      · {formatTimerHMS(item.durationSec)} ·{" "}
                      {extractIsoFromBcp47(item.sourceBcp47).toUpperCase()}
                      {item.targetIso !== "none" ? ` → ${item.targetIso.toUpperCase()}` : ""} (
                      {item.segments.length} {c.segmentsLabel})
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => handleLoadSession(item)}
                      className="h-8 gap-1.5"
                    >
                      <FolderOpen className="h-3.5 w-3.5 text-primary" />
                      <span>{c.loadSession}</span>
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => handleDeleteSession(item.id)}
                      aria-label={c.deleteSession}
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
