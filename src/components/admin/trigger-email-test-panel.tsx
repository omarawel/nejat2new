"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  Timestamp,
  where,
} from "firebase/firestore";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Mail,
  RefreshCw,
  Send,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { auth, db } from "@/lib/firebase";
import { useLanguage } from "@/components/language-provider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";

const OFFICIAL_EMAIL = "contact@nejatpro.com";
const DEFAULT_FROM = `Nejat Pro <${OFFICIAL_EMAIL}>`;

interface AdminConfigInfo {
  officialEmail: string;
  adminCollectionEmails: string[];
  recipients: string[];
  usedFallbackAdmin: boolean;
}

interface MailQueueItem {
  id: string;
  to: string[];
  subject: string;
  eventType: string;
  createdAtMs: number | null;
  deliveryState: string;
  deliveryError: string | null;
  attempts: number | null;
  endTimeMs: number | null;
}

function escapeClientHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function serializeClientDoc(id: string, data: Record<string, unknown>): MailQueueItem {
  const rawTo = data.to;
  const toList = Array.isArray(rawTo)
    ? rawTo.filter((v): v is string => typeof v === "string")
    : typeof rawTo === "string"
    ? [rawTo]
    : [];
  const msg = (data.message && typeof data.message === "object" ? data.message : {}) as Record<
    string,
    unknown
  >;
  const delivery = (
    data.delivery && typeof data.delivery === "object" ? data.delivery : null
  ) as Record<string, unknown> | null;
  const createdAt = data.createdAt as { toMillis?: () => number } | undefined;
  const endTime = delivery?.endTime as { toMillis?: () => number } | undefined;

  return {
    id,
    to: toList,
    subject: typeof msg.subject === "string" ? msg.subject : "(No subject)",
    eventType: typeof data.eventType === "string" ? data.eventType : "mail",
    createdAtMs: createdAt?.toMillis ? createdAt.toMillis() : null,
    deliveryState:
      delivery && typeof delivery.state === "string" ? delivery.state.toUpperCase() : "PENDING",
    deliveryError: delivery && typeof delivery.error === "string" ? delivery.error : null,
    attempts: delivery && typeof delivery.attempts === "number" ? delivery.attempts : null,
    endTimeMs: endTime?.toMillis ? endTime.toMillis() : null,
  };
}

const copy = {
  de: {
    title: "Trigger Email from Firestore Test",
    description:
      "Prüfe live, ob die Firebase-Extension E-Mails über die 'mail'-Collection zuverlässig zustellt.",
    senderLabel: "Offizieller Absender",
    adminRecipientsLabel: "Admin-Benachrichtigungsempfänger",
    fallbackNote: "Hinweis: Kein users-Dokument mit isAdmin=true hatte eine E-Mail; Fallback aktiv.",
    toLabel: "Empfänger E-Mail",
    subjectLabel: "Betreff",
    messageLabel: "Testnachricht",
    defaultSubject: "Nejat Pro — Trigger Email from Firestore Test",
    defaultMessage:
      "Dies ist eine Test-E-Mail vom Nejat Pro Admin Dashboard, um den Versand über 'Trigger Email from Firestore' zu prüfen.",
    sendBtn: "Test-E-Mail senden",
    sendingBtn: "Wird gesendet...",
    useAdminBtn: "Meine Admin-E-Mail",
    useOfficialBtn: "contact@nejatpro.com",
    openFullPage: "Vollansicht",
    refresh: "Aktualisieren",
    queueTitle: "Letzte E-Mail-Aufträge (mail Collection)",
    emptyQueue: "Noch keine E-Mail-Aufträge in der Queue.",
    queuedSuccess: "Test-E-Mail eingereiht",
    queuedSuccessDesc: "Status wird live von Firestore aktualisiert:",
    deliverySuccess: "Erfolgreich zugestellt (SUCCESS)!",
    deliveryError: "Versandfehler (ERROR)",
    deliveryPending: "Wartet auf Firebase Extension (PENDING)...",
    deliveryProcessing: "Wird verarbeitet (PROCESSING)...",
    sendError: "Fehler beim Einreihen der Test-E-Mail",
    statusCol: "Status",
    recipientCol: "Empfänger",
    subjectCol: "Betreff",
    typeCol: "Ereignis",
    timeCol: "Zeitpunkt",
  },
  en: {
    title: "Trigger Email from Firestore Test",
    description:
      "Verify live that the Firebase Extension is delivering emails reliably through the 'mail' collection.",
    senderLabel: "Official Sender",
    adminRecipientsLabel: "Admin Notification Recipients",
    fallbackNote: "Note: No users document with isAdmin=true had an email; fallback active.",
    toLabel: "Recipient Email",
    subjectLabel: "Subject",
    messageLabel: "Test Message",
    defaultSubject: "Nejat Pro — Trigger Email from Firestore Test",
    defaultMessage:
      "This is a test email from the Nejat Pro Admin Dashboard to verify delivery via 'Trigger Email from Firestore'.",
    sendBtn: "Send Test Email",
    sendingBtn: "Sending...",
    useAdminBtn: "My Admin Email",
    useOfficialBtn: "contact@nejatpro.com",
    openFullPage: "Full View",
    refresh: "Refresh",
    queueTitle: "Recent Email Jobs (mail Collection)",
    emptyQueue: "No email jobs queued yet.",
    queuedSuccess: "Test Email Queued",
    queuedSuccessDesc: "Delivery status is updating live from Firestore:",
    deliverySuccess: "Delivered successfully (SUCCESS)!",
    deliveryError: "Delivery failed (ERROR)",
    deliveryPending: "Waiting for Firebase Extension (PENDING)...",
    deliveryProcessing: "Processing (PROCESSING)...",
    sendError: "Failed to queue test email",
    statusCol: "Status",
    recipientCol: "Recipient",
    subjectCol: "Subject",
    typeCol: "Event",
    timeCol: "Time",
  },
};

function DeliveryBadge({ state }: { state: string }) {
  const s = state.toUpperCase();
  if (s === "SUCCESS") {
    return (
      <Badge className="bg-emerald-700 hover:bg-emerald-800 text-white gap-1">
        <CheckCircle2 className="h-3 w-3" /> SUCCESS
      </Badge>
    );
  }
  if (s === "ERROR" || s === "FAILED") {
    return (
      <Badge variant="destructive" className="gap-1">
        <XCircle className="h-3 w-3" /> {s}
      </Badge>
    );
  }
  if (s === "PROCESSING" || s === "RETRY") {
    return (
      <Badge variant="secondary" className="gap-1">
        <Loader2 className="h-3 w-3 animate-spin" /> {s}
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="gap-1 border-amber-500/50 text-amber-700 dark:text-amber-400">
      <Clock className="h-3 w-3" /> {s || "PENDING"}
    </Badge>
  );
}

interface TriggerEmailTestPanelProps {
  compact?: boolean;
}

export function TriggerEmailTestPanel({ compact = false }: TriggerEmailTestPanelProps) {
  const { language } = useLanguage();
  const c = copy[language === "de" ? "de" : "en"];
  const { toast } = useToast();
  const [user] = useAuthState(auth);

  const [adminConfig, setAdminConfig] = useState<AdminConfigInfo>({
    officialEmail: OFFICIAL_EMAIL,
    adminCollectionEmails: [],
    recipients: [OFFICIAL_EMAIL],
    usedFallbackAdmin: false,
  });
  const [recent, setRecent] = useState<MailQueueItem[]>([]);
  const [loadingStatus, setLoadingStatus] = useState(false);

  const [to, setTo] = useState(OFFICIAL_EMAIL);
  const [subject, setSubject] = useState(c.defaultSubject);
  const [message, setMessage] = useState(c.defaultMessage);
  const [isSending, setIsSending] = useState(false);
  const [errorDetails, setErrorDetails] = useState<string | null>(null);
  const [activeTest, setActiveTest] = useState<MailQueueItem | null>(null);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const unsubRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setSubject(c.defaultSubject);
    setMessage(c.defaultMessage);
  }, [c.defaultSubject, c.defaultMessage]);

  const stopTracking = useCallback(() => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
    if (unsubRef.current) {
      unsubRef.current();
      unsubRef.current = null;
    }
  }, []);

  useEffect(() => stopTracking, [stopTracking]);

  const loadClientFallbackStatus = useCallback(async () => {
    const emailSet = new Set<string>([OFFICIAL_EMAIL]);
    const fromCollection: string[] = [];
    try {
      const adminSnap = await getDocs(query(collection(db, "users"), where("isAdmin", "==", true)));
      adminSnap.docs.forEach((d) => {
        const em = d.data()?.email;
        if (typeof em === "string" && em.includes("@")) {
          const norm = em.trim().toLowerCase();
          if (!fromCollection.includes(norm)) fromCollection.push(norm);
          emailSet.add(norm);
        }
      });
    } catch {
      // ignore if restricted
    }
    setAdminConfig({
      officialEmail: OFFICIAL_EMAIL,
      adminCollectionEmails: fromCollection,
      recipients: Array.from(emailSet),
      usedFallbackAdmin: fromCollection.length === 0,
    });

    try {
      const mailSnap = await getDocs(
        query(collection(db, "mail"), orderBy("createdAt", "desc"), limit(10))
      );
      setRecent(
        mailSnap.docs.map((d) => serializeClientDoc(d.id, d.data() as Record<string, unknown>))
      );
    } catch {
      // ignore if list is empty or index missing
    }
  }, []);

  const refreshStatus = useCallback(async () => {
    if (!user) return;
    setLoadingStatus(true);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch("/api/admin/email-test", {
        headers: { Authorization: `Bearer ${idToken}` },
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        if (data.adminConfig) setAdminConfig(data.adminConfig);
        if (Array.isArray(data.recent)) setRecent(data.recent);
      } else {
        await loadClientFallbackStatus();
      }
    } catch {
      await loadClientFallbackStatus();
    } finally {
      setLoadingStatus(false);
    }
  }, [user, loadClientFallbackStatus]);

  useEffect(() => {
    if (user) {
      void refreshStatus();
    }
  }, [user, refreshStatus]);

  const trackMailDoc = useCallback(
    (docId: string, initialRecipient: string, initialSubject: string) => {
      stopTracking();
      setActiveTest({
        id: docId,
        to: [initialRecipient],
        subject: initialSubject,
        eventType: "admin_test",
        createdAtMs: Date.now(),
        deliveryState: "PENDING",
        deliveryError: null,
        attempts: 0,
        endTimeMs: null,
      });

      // Real-time Firestore listener (fast feedback for authenticated admins)
      try {
        unsubRef.current = onSnapshot(
          doc(db, "mail", docId),
          (snap) => {
            if (!snap.exists()) return;
            const item = serializeClientDoc(snap.id, snap.data() as Record<string, unknown>);
            setActiveTest(item);
            if (
              item.deliveryState === "SUCCESS" ||
              item.deliveryState === "ERROR" ||
              item.deliveryState === "FAILED"
            ) {
              stopTracking();
              void refreshStatus();
            }
          },
          () => {
            // Fall back silently to API polling below
          }
        );
      } catch {
        // ignore listener setup errors
      }

      // Server polling backup every 3s for up to 36s
      let ticks = 0;
      pollTimerRef.current = setInterval(async () => {
        ticks += 1;
        if (ticks > 12 || !user) {
          stopTracking();
          return;
        }
        try {
          const idToken = await user.getIdToken();
          const res = await fetch(`/api/admin/email-test?docId=${encodeURIComponent(docId)}`, {
            headers: { Authorization: `Bearer ${idToken}` },
            cache: "no-store",
          });
          if (!res.ok) return;
          const data = await res.json();
          if (data.item) {
            const item = data.item as MailQueueItem;
            setActiveTest(item);
            if (
              item.deliveryState === "SUCCESS" ||
              item.deliveryState === "ERROR" ||
              item.deliveryState === "FAILED"
            ) {
              stopTracking();
              void refreshStatus();
            }
          }
        } catch {
          // ignore transient poll error
        }
      }, 3000);
    },
    [stopTracking, user, refreshStatus]
  );

  const handleSendTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !to.trim() || !subject.trim() || !message.trim()) return;

    setIsSending(true);
    setErrorDetails(null);
    const trimmedTo = to.trim().toLowerCase();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    try {
      let createdDocId: string | null = null;

      // Primary path: validated Admin API route
      const idToken = await user.getIdToken();
      const res = await fetch("/api/admin/email-test", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          to: trimmedTo,
          subject: trimmedSubject,
          message: trimmedMessage,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        createdDocId = data.docId;
        if (data.adminConfig) setAdminConfig(data.adminConfig);
      } else if (res.status === 503) {
        // Fallback path when Admin SDK IAM is not granted in preview: write directly as authenticated Admin
        const docId = `admin_test_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const safeMsgHtml = escapeClientHtml(trimmedMessage);
        const safeSubjHtml = escapeClientHtml(trimmedSubject);
        const safeToHtml = escapeClientHtml(trimmedTo);
        await setDoc(doc(db, "mail", docId), {
          to: trimmedTo,
          from: DEFAULT_FROM,
          replyTo: OFFICIAL_EMAIL,
          eventType: "admin_test",
          message: {
            subject: trimmedSubject,
            text: `${trimmedMessage}\n\nFrom: ${DEFAULT_FROM}\nTo: ${trimmedTo}\nDoc ID: ${docId}`,
            html: `<div style="font-family:sans-serif;max-width:600px;margin:auto;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;">
              <div style="background:#064E2B;color:#fff;padding:18px 22px;border-bottom:4px solid #D89E28;">
                <div style="color:#D89E28;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;">Nejat Pro</div>
                <h2 style="margin:4px 0 0;font-size:18px;">${safeSubjHtml}</h2>
              </div>
              <div style="padding:20px 22px;font-size:14px;color:#1f2937;white-space:pre-wrap;">${safeMsgHtml}</div>
              <div style="padding:12px 22px;background:#f9fafb;border-top:1px solid #e5e7eb;font-size:12px;color:#6b7280;">
                From: ${escapeClientHtml(DEFAULT_FROM)} · To: ${safeToHtml} · ID: ${escapeClientHtml(docId)}
              </div>
            </div>`,
          },
          createdAt: Timestamp.now(),
        });
        createdDocId = docId;
      } else {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error?.message || `HTTP ${res.status}`);
      }

      if (createdDocId) {
        toast({
          title: c.queuedSuccess,
          description: `${c.queuedSuccessDesc} mail/${createdDocId}`,
        });
        trackMailDoc(createdDocId, trimmedTo, trimmedSubject);
        void refreshStatus();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorDetails(msg);
      toast({
        variant: "destructive",
        title: c.sendError,
        description: msg,
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Card className="border-primary/25 shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-primary/10 p-2.5 text-primary shrink-0">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-xl flex items-center gap-2 flex-wrap">
                {c.title}
                <Badge variant="outline" className="font-normal text-xs gap-1">
                  <ShieldCheck className="h-3 w-3 text-emerald-600" />
                  {OFFICIAL_EMAIL}
                </Badge>
              </CardTitle>
              <CardDescription className="mt-1">{c.description}</CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refreshStatus()}
              disabled={loadingStatus}
            >
              <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loadingStatus ? "animate-spin" : ""}`} />
              {c.refresh}
            </Button>
            {compact && (
              <Button asChild variant="ghost" size="sm">
                <Link href="/admin/email-test">
                  {c.openFullPage}
                  <ExternalLink className="h-3.5 w-3.5 ml-1.5" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs rounded-lg border bg-muted/40 p-3.5">
          <div>
            <span className="font-semibold text-foreground">{c.senderLabel}:</span>
            <p className="font-mono text-muted-foreground mt-0.5">{DEFAULT_FROM}</p>
          </div>
          <div>
            <span className="font-semibold text-foreground">{c.adminRecipientsLabel}:</span>
            <p className="font-mono text-muted-foreground mt-0.5 break-all">
              {adminConfig.recipients.join(", ")}
            </p>
            {adminConfig.usedFallbackAdmin && (
              <p className="text-amber-600 dark:text-amber-400 mt-1">{c.fallbackNote}</p>
            )}
          </div>
        </div>

        <form onSubmit={handleSendTest} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="email-test-to">{c.toLabel}</Label>
                <div className="flex gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setTo(OFFICIAL_EMAIL)}
                    className="text-[11px] underline text-primary hover:opacity-80"
                  >
                    {c.useOfficialBtn}
                  </button>
                  {user?.email && (
                    <button
                      type="button"
                      onClick={() => setTo(user.email!)}
                      className="text-[11px] underline text-primary hover:opacity-80"
                    >
                      {c.useAdminBtn}
                    </button>
                  )}
                </div>
              </div>
              <Input
                id="email-test-to"
                type="email"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="contact@nejatpro.com"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email-test-subject">{c.subjectLabel}</Label>
              <Input
                id="email-test-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email-test-message">{c.messageLabel}</Label>
            <Textarea
              id="email-test-message"
              rows={compact ? 2 : 4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>

          <Button type="submit" disabled={isSending} className="w-full sm:w-auto">
            {isSending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Send className="mr-2 h-4 w-4" />
            )}
            {isSending ? c.sendingBtn : c.sendBtn}
          </Button>
        </form>

        {errorDetails && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{c.sendError}</AlertTitle>
            <AlertDescription className="text-xs font-mono mt-1 break-all">
              {errorDetails}
            </AlertDescription>
          </Alert>
        )}

        {activeTest && (
          <Alert
            className={
              activeTest.deliveryState === "SUCCESS"
                ? "border-emerald-500/40 bg-emerald-500/5"
                : activeTest.deliveryState === "ERROR" || activeTest.deliveryState === "FAILED"
                ? "border-destructive/40 bg-destructive/5"
                : "border-amber-500/40 bg-amber-500/5"
            }
          >
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="space-y-1">
                <AlertTitle className="flex items-center gap-2 text-sm">
                  {activeTest.deliveryState === "SUCCESS"
                    ? c.deliverySuccess
                    : activeTest.deliveryState === "ERROR" || activeTest.deliveryState === "FAILED"
                    ? c.deliveryError
                    : activeTest.deliveryState === "PROCESSING"
                    ? c.deliveryProcessing
                    : c.deliveryPending}
                </AlertTitle>
                <AlertDescription className="text-xs space-y-1">
                  <p>
                    <span className="font-mono">mail/{activeTest.id}</span> →{" "}
                    {activeTest.to.join(", ")}
                  </p>
                  {activeTest.deliveryError && (
                    <p className="text-destructive font-mono break-all">
                      {activeTest.deliveryError}
                    </p>
                  )}
                </AlertDescription>
              </div>
              <DeliveryBadge state={activeTest.deliveryState} />
            </div>
          </Alert>
        )}

        <div className="space-y-2 pt-2 border-t">
          <h3 className="text-sm font-semibold">{c.queueTitle}</h3>
          {recent.length === 0 ? (
            <p className="text-xs text-muted-foreground py-3">{c.emptyQueue}</p>
          ) : (
            <div className="overflow-x-auto rounded-md border">
              <table className="w-full text-xs">
                <thead className="bg-muted/50 text-muted-foreground">
                  <tr>
                    <th className="text-left px-3 py-2 font-medium">{c.statusCol}</th>
                    <th className="text-left px-3 py-2 font-medium">{c.typeCol}</th>
                    <th className="text-left px-3 py-2 font-medium">{c.recipientCol}</th>
                    {!compact && <th className="text-left px-3 py-2 font-medium">{c.subjectCol}</th>}
                    <th className="text-left px-3 py-2 font-medium">{c.timeCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {recent.slice(0, compact ? 5 : 10).map((item) => (
                    <tr key={item.id} className="hover:bg-muted/20">
                      <td className="px-3 py-2 whitespace-nowrap">
                        <DeliveryBadge state={item.deliveryState} />
                        {item.deliveryError && (
                          <div className="text-[10px] text-destructive mt-1 max-w-[200px] truncate" title={item.deliveryError}>
                            {item.deliveryError}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2 font-mono text-[11px] whitespace-nowrap">
                        {item.eventType}
                      </td>
                      <td className="px-3 py-2 max-w-[200px] truncate" title={item.to.join(", ")}>
                        {item.to.join(", ")}
                      </td>
                      {!compact && (
                        <td className="px-3 py-2 max-w-[240px] truncate" title={item.subject}>
                          {item.subject}
                        </td>
                      )}
                      <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                        {item.createdAtMs
                          ? new Date(item.createdAtMs).toLocaleString(
                              language === "de" ? "de-DE" : "en-GB",
                              { dateStyle: "short", timeStyle: "short" }
                            )
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
