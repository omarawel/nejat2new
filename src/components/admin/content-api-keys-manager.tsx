"use client"

import { useCallback, useEffect, useState } from 'react';
import { format } from 'date-fns';
import { de as deLocale, enUS } from 'date-fns/locale';
import {
  Copy,
  Check,
  KeyRound,
  Loader2,
  Plus,
  RefreshCw,
  ShieldAlert,
  Ban,
  ExternalLink,
  History,
} from 'lucide-react';
import { auth } from '@/lib/firebase';
import { useLanguage } from '@/components/language-provider';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

type KeyStatus = 'active' | 'revoked' | 'expired';

interface ApiKeyRecord {
  id: string;
  name: string;
  prefix: string;
  scopes: string[];
  status: KeyStatus;
  expires_at: string | null;
  last_used_at: string | null;
  request_count: number;
  created_at: string | null;
  created_by: string;
  revoked_at: string | null;
}

interface AuditLogRecord {
  id: string;
  action: string;
  actor_type: string;
  key_id: string | null;
  key_name: string | null;
  method: string;
  path: string;
  resource_type: string | null;
  resource_id: string | null;
  status_code: number;
  note: string | null;
  created_at: string | null;
}

const ALL_SCOPES = [
  { id: 'content:read', labelDe: 'Blog, News, FAQ & Khutbah lesen (GET /api/content)', labelEn: 'Read blog, news, FAQ & khutbah (GET /api/content)' },
  { id: 'content:write', labelDe: 'Blog, News, FAQ & Khutbah erstellen/bearbeiten/löschen', labelEn: 'Create/edit/delete blog, news, FAQ & khutbah' },
  { id: 'content:publish', labelDe: 'Veröffentlichen / Zurückziehen (+ Google Sitemap)', labelEn: 'Publish / Unpublish (+ Google Sitemap)' },
  { id: 'daily:read', labelDe: 'Tagesbeiträge & Khutbah der Woche lesen', labelEn: 'Read daily posts & Weekly Khutbah' },
  { id: 'daily:write', labelDe: 'Hadith/Vers/Propheten-Beitrag des Tages & Khutbah veröffentlichen', labelEn: 'Publish Hadith/Verse/Prophet Post of the Day & Weekly Khutbah' },
  { id: 'media:write', labelDe: 'Bilder hochladen (POST /api/media)', labelEn: 'Upload media (POST /api/media)' },
] as const;

const copy = {
  de: {
    title: 'Content REST API – Schlüsselverwaltung',
    desc: 'Erstelle berechtigte API-Schlüssel für autonome Redaktions-Agenten wie Muse. Bestehende und neue Schlüssel erlauben das Veröffentlichen von Hadith/Vers/Propheten-Beitrag des Tages, Khutbah der Woche, News, FAQ, SEO-Blogartikeln und Bildern – niemals Zugriff auf Nutzerdaten, Zahlungen oder Admin-Einstellungen.',
    baseUrlLabel: 'Basis-URL & OpenAPI für Muse',
    openApiLink: 'OpenAPI-Spezifikation öffnen',
    museBadge: 'Muse Auto-Publishing aktiv: Hadith/Vers/Propheten-Beitrag (/api/content/daily), Khutbah (/api/content/khutbah-weekly), SEO Blog & News (/api/content)',
    tabKeys: 'API-Schlüssel',
    tabAudit: 'Audit-Log',
    createKey: 'Neuen Schlüssel erstellen',
    keyNameLabel: 'Name des Schlüssels',
    keyNamePlaceholder: 'z. B. Muse Content',
    expiryLabel: 'Ablaufdatum (optional)',
    expiryNever: 'Kein Ablaufdatum',
    expiry30: 'In 30 Tagen',
    expiry90: 'In 90 Tagen',
    expiry365: 'In 1 Jahr',
    expiryCustom: 'Eigenes Datum',
    scopesLabel: 'Berechtigungen (nur Content-API)',
    createSubmit: 'Schlüssel generieren',
    creating: 'Wird erstellt...',
    revealTitle: 'API-Schlüssel einmalig sichern',
    revealDesc: 'Kopiere diesen Schlüssel jetzt und speichere ihn sicher (z. B. in einem Passwort-Manager). Aus Sicherheitsgründen wird nur ein SHA-256-Hash gespeichert – der vollständige Schlüssel wird danach nie wieder angezeigt.',
    copied: 'Kopiert!',
    copyBtn: 'Schlüssel kopieren',
    understood: 'Ich habe den Schlüssel gesichert',
    colName: 'Name',
    colPrefix: 'Schlüssel-Präfix',
    colStatus: 'Status',
    colUsage: 'Anfragen',
    colExpiry: 'Läuft ab',
    colLastUsed: 'Zuletzt genutzt',
    colActions: 'Aktionen',
    statusActive: 'Aktiv',
    statusRevoked: 'Widerrufen',
    statusExpired: 'Abgelaufen',
    never: 'Nie',
    noExpiry: 'Unbefristet',
    noKeys: 'Noch keine Content-API-Schlüssel vorhanden.',
    rotateBtn: 'Rotieren',
    revokeBtn: 'Widerrufen',
    confirmRotateTitle: 'API-Schlüssel rotieren?',
    confirmRotateDesc: 'Der alte Schlüssel wird sofort widerrufen und durch einen neuen ersetzt. Der neue Schlüssel wird genau einmal angezeigt.',
    confirmRevokeTitle: 'API-Schlüssel widerrufen?',
    confirmRevokeDesc: 'Alle Anfragen mit diesem Schlüssel werden ab sofort mit HTTP 401 abgelehnt.',
    cancel: 'Abbrechen',
    confirm: 'Bestätigen',
    revokedToast: 'API-Schlüssel wurde widerrufen.',
    rotatedToast: 'Neuer Schlüssel erstellt und alter Schlüssel widerrufen.',
    loadError: 'Fehler beim Laden der API-Schlüssel.',
    actionError: 'Aktion fehlgeschlagen.',
    auditEmpty: 'Noch keine API-Aktivitäten protokolliert.',
    colTime: 'Zeitpunkt',
    colAction: 'Aktion',
    colKey: 'Schlüssel / Akteur',
    colEndpoint: 'Endpunkt',
    colCode: 'Status',
    refresh: 'Aktualisieren',
  },
  en: {
    title: 'Content REST API – Key Management',
    desc: 'Create scoped API keys for autonomous editorial agents such as Muse. Existing and new keys grant publishing access to Hadith/Verse/Prophet Post of the Day, Weekly Khutbah, News, FAQs, SEO Blog posts, and media uploads — never user accounts, billing, push settings, or admin configuration.',
    baseUrlLabel: 'Base URL & OpenAPI for Muse',
    openApiLink: 'Open OpenAPI Spec',
    museBadge: 'Muse Auto-Publishing enabled: Hadith/Verse/Prophet Post (/api/content/daily), Weekly Khutbah (/api/content/khutbah-weekly), SEO Blog & News (/api/content)',
    tabKeys: 'API Keys',
    tabAudit: 'Audit Log',
    createKey: 'Create New Key',
    keyNameLabel: 'Key Name',
    keyNamePlaceholder: 'e.g. Muse Content',
    expiryLabel: 'Expiration Date (optional)',
    expiryNever: 'No expiration',
    expiry30: 'In 30 days',
    expiry90: 'In 90 days',
    expiry365: 'In 1 year',
    expiryCustom: 'Custom date',
    scopesLabel: 'Permissions (Content API only)',
    createSubmit: 'Generate Key',
    creating: 'Creating...',
    revealTitle: 'Save Your API Key Now',
    revealDesc: 'Copy this key immediately and store it securely. Only a SHA-256 hash is stored on the server — the full plaintext key can never be shown again.',
    copied: 'Copied!',
    copyBtn: 'Copy Key',
    understood: 'I have saved this key',
    colName: 'Name',
    colPrefix: 'Key Prefix',
    colStatus: 'Status',
    colUsage: 'Requests',
    colExpiry: 'Expires',
    colLastUsed: 'Last Used',
    colActions: 'Actions',
    statusActive: 'Active',
    statusRevoked: 'Revoked',
    statusExpired: 'Expired',
    never: 'Never',
    noExpiry: 'Never expires',
    noKeys: 'No Content API keys created yet.',
    rotateBtn: 'Rotate',
    revokeBtn: 'Revoke',
    confirmRotateTitle: 'Rotate API Key?',
    confirmRotateDesc: 'The existing key will be revoked immediately and replaced with a new key shown once.',
    confirmRevokeTitle: 'Revoke API Key?',
    confirmRevokeDesc: 'All requests using this key will immediately fail with HTTP 401.',
    cancel: 'Cancel',
    confirm: 'Confirm',
    revokedToast: 'API key revoked.',
    rotatedToast: 'Key rotated. Old key has been revoked.',
    loadError: 'Failed to load API keys.',
    actionError: 'Action failed.',
    auditEmpty: 'No API activity recorded yet.',
    colTime: 'Time',
    colAction: 'Action',
    colKey: 'Key / Actor',
    colEndpoint: 'Endpoint',
    colCode: 'Status',
    refresh: 'Refresh',
  },
};

export function ContentApiKeysManager() {
  const { language } = useLanguage();
  const c = copy[language === 'en' ? 'en' : 'de'];
  const dateLocale = language === 'en' ? enUS : deLocale;
  const { toast } = useToast();

  const [keys, setKeys] = useState<ApiKeyRecord[]>([]);
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [origin, setOrigin] = useState('https://www.nejatpro.com');

  const [createOpen, setCreateOpen] = useState(false);
  const [keyName, setKeyName] = useState('');
  const [expiryPreset, setExpiryPreset] = useState('never');
  const [customExpiry, setCustomExpiry] = useState('');
  const [selectedScopes, setSelectedScopes] = useState<string[]>(ALL_SCOPES.map((s) => s.id));
  const [isCreating, setIsCreating] = useState(false);

  const [revealedKey, setRevealedKey] = useState<{ name: string; key: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedBaseUrl, setCopiedBaseUrl] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
    }
  }, []);

  const getAuthHeader = useCallback(async () => {
    const token = await auth.currentUser?.getIdToken();
    if (!token) {
      throw new Error('Not signed in');
    }
    return { Authorization: `Bearer ${token}` };
  }, []);

  const fetchKeys = useCallback(async () => {
    setLoading(true);
    setErrorBanner(null);
    try {
      const headers = await getAuthHeader();
      const res = await fetch('/api/admin/api-keys', { headers });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error?.message || c.loadError);
      }
      setKeys(Array.isArray(json?.data) ? json.data : []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : c.loadError;
      setErrorBanner(msg);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeader, c.loadError]);

  const fetchAuditLogs = useCallback(async () => {
    setLoadingLogs(true);
    try {
      const headers = await getAuthHeader();
      const res = await fetch('/api/admin/audit-logs?limit=60', { headers });
      const json = await res.json();
      if (res.ok && Array.isArray(json?.data)) {
        setLogs(json.data);
      }
    } catch {
      // ignore silently in secondary tab
    } finally {
      setLoadingLogs(false);
    }
  }, [getAuthHeader]);

  useEffect(() => {
    void fetchKeys();
    void fetchAuditLogs();
  }, [fetchKeys, fetchAuditLogs]);

  const computeExpiryIso = (): string | null => {
    const now = Date.now();
    if (expiryPreset === '30') return new Date(now + 30 * 86400_000).toISOString();
    if (expiryPreset === '90') return new Date(now + 90 * 86400_000).toISOString();
    if (expiryPreset === '365') return new Date(now + 365 * 86400_000).toISOString();
    if (expiryPreset === 'custom' && customExpiry) {
      return new Date(`${customExpiry}T23:59:59.999Z`).toISOString();
    }
    return null;
  };

  const handleCreate = async () => {
    if (keyName.trim().length < 2 || selectedScopes.length === 0) return;
    setIsCreating(true);
    try {
      const headers = await getAuthHeader();
      const res = await fetch('/api/admin/api-keys', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: keyName.trim(),
          expires_at: computeExpiryIso(),
          scopes: selectedScopes,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.data?.api_key) {
        throw new Error(json?.error?.message || c.actionError);
      }
      setRevealedKey({ name: json.data.name, key: json.data.api_key });
      setCopiedKey(false);
      setCreateOpen(false);
      setKeyName('');
      setExpiryPreset('never');
      setCustomExpiry('');
      setSelectedScopes(ALL_SCOPES.map((s) => s.id));
      await fetchKeys();
      await fetchAuditLogs();
    } catch (err) {
      toast({
        variant: 'destructive',
        title: c.actionError,
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleRevoke = async (id: string) => {
    try {
      const headers = await getAuthHeader();
      const res = await fetch(`/api/admin/api-keys/${id}/revoke`, {
        method: 'POST',
        headers,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error?.message || c.actionError);
      toast({ title: c.revokedToast });
      await fetchKeys();
      await fetchAuditLogs();
    } catch (err) {
      toast({
        variant: 'destructive',
        title: c.actionError,
        description: err instanceof Error ? err.message : undefined,
      });
    }
  };

  const handleRotate = async (id: string) => {
    try {
      const headers = await getAuthHeader();
      const res = await fetch(`/api/admin/api-keys/${id}/rotate`, {
        method: 'POST',
        headers,
      });
      const json = await res.json();
      if (!res.ok || !json?.data?.api_key) {
        throw new Error(json?.error?.message || c.actionError);
      }
      setRevealedKey({ name: json.data.name, key: json.data.api_key });
      setCopiedKey(false);
      toast({ title: c.rotatedToast });
      await fetchKeys();
      await fetchAuditLogs();
    } catch (err) {
      toast({
        variant: 'destructive',
        title: c.actionError,
        description: err instanceof Error ? err.message : undefined,
      });
    }
  };

  const toggleScope = (scopeId: string) => {
    setSelectedScopes((prev) =>
      prev.includes(scopeId) ? prev.filter((s) => s !== scopeId) : [...prev, scopeId]
    );
  };

  const copyText = async (value: string, type: 'key' | 'url') => {
    try {
      await navigator.clipboard.writeText(value);
      if (type === 'key') {
        setCopiedKey(true);
        setTimeout(() => setCopiedKey(false), 2500);
      } else {
        setCopiedBaseUrl(true);
        setTimeout(() => setCopiedBaseUrl(false), 2000);
      }
    } catch {
      toast({ variant: 'destructive', title: 'Clipboard blocked' });
    }
  };

  const apiBaseUrl = `${origin}/api`;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="space-y-1.5">
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-primary" />
              {c.title}
            </CardTitle>
            <CardDescription className="max-w-2xl">{c.desc}</CardDescription>
          </div>
          <Button onClick={() => setCreateOpen(true)} className="shrink-0">
            <Plus className="mr-2 h-4 w-4" />
            {c.createKey}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border border-border/70 bg-muted/30 p-4 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <p className="text-xs font-medium text-muted-foreground">{c.baseUrlLabel}</p>
                <code className="block text-sm font-mono break-all text-foreground">{apiBaseUrl}</code>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button variant="outline" size="sm" onClick={() => copyText(apiBaseUrl, 'url')}>
                  {copiedBaseUrl ? <Check className="mr-1.5 h-3.5 w-3.5" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
                  {copiedBaseUrl ? c.copied : 'URL'}
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <a href="/api/content/openapi.json" target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                    {c.openApiLink}
                  </a>
                </Button>
              </div>
            </div>
            <p className="text-xs text-muted-foreground border-t border-border/50 pt-2">
              {c.museBadge}
            </p>
          </div>

          {errorBanner && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{errorBanner}</span>
            </div>
          )}

          <Tabs defaultValue="keys">
            <div className="flex items-center justify-between gap-2 mb-3">
              <TabsList>
                <TabsTrigger value="keys">{c.tabKeys}</TabsTrigger>
                <TabsTrigger value="audit" className="flex items-center gap-1.5">
                  <History className="h-3.5 w-3.5" />
                  {c.tabAudit}
                </TabsTrigger>
              </TabsList>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  void fetchKeys();
                  void fetchAuditLogs();
                }}
              >
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                {c.refresh}
              </Button>
            </div>

            <TabsContent value="keys">
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{c.colName}</TableHead>
                      <TableHead>{c.colPrefix}</TableHead>
                      <TableHead>{c.colStatus}</TableHead>
                      <TableHead>{c.colUsage}</TableHead>
                      <TableHead>{c.colExpiry}</TableHead>
                      <TableHead>{c.colLastUsed}</TableHead>
                      <TableHead className="text-right">{c.colActions}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center">
                          <Loader2 className="h-5 w-5 animate-spin inline-block mr-2" />
                        </TableCell>
                      </TableRow>
                    ) : keys.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                          {c.noKeys}
                        </TableCell>
                      </TableRow>
                    ) : (
                      keys.map((k) => (
                        <TableRow key={k.id}>
                          <TableCell className="font-medium">
                            <div>{k.name}</div>
                            <div className="text-xs text-muted-foreground mt-0.5">
                              {k.scopes.join(', ')}
                            </div>
                          </TableCell>
                          <TableCell>
                            <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">
                              {k.prefix}
                            </code>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                k.status === 'active'
                                  ? 'default'
                                  : k.status === 'expired'
                                    ? 'secondary'
                                    : 'destructive'
                              }
                            >
                              {k.status === 'active'
                                ? c.statusActive
                                : k.status === 'expired'
                                  ? c.statusExpired
                                  : c.statusRevoked}
                            </Badge>
                          </TableCell>
                          <TableCell>{k.request_count}</TableCell>
                          <TableCell className="text-sm">
                            {k.expires_at
                              ? format(new Date(k.expires_at), 'PP', { locale: dateLocale })
                              : c.noExpiry}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {k.last_used_at
                              ? format(new Date(k.last_used_at), 'PPp', { locale: dateLocale })
                              : c.never}
                          </TableCell>
                          <TableCell className="text-right space-x-1 whitespace-nowrap">
                            {k.status === 'active' && (
                              <>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="outline" size="sm">
                                      <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                                      {c.rotateBtn}
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>{c.confirmRotateTitle}</AlertDialogTitle>
                                      <AlertDialogDescription>{c.confirmRotateDesc}</AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>{c.cancel}</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleRotate(k.id)}>
                                        {c.confirm}
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>

                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="destructive" size="sm">
                                      <Ban className="mr-1.5 h-3.5 w-3.5" />
                                      {c.revokeBtn}
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>{c.confirmRevokeTitle}</AlertDialogTitle>
                                      <AlertDialogDescription>{c.confirmRevokeDesc}</AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>{c.cancel}</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleRevoke(k.id)}>
                                        {c.confirm}
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="audit">
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{c.colTime}</TableHead>
                      <TableHead>{c.colAction}</TableHead>
                      <TableHead>{c.colKey}</TableHead>
                      <TableHead>{c.colEndpoint}</TableHead>
                      <TableHead>{c.colCode}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingLogs ? (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                          <Loader2 className="h-5 w-5 animate-spin inline-block" />
                        </TableCell>
                      </TableRow>
                    ) : logs.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                          {c.auditEmpty}
                        </TableCell>
                      </TableRow>
                    ) : (
                      logs.map((entry) => (
                        <TableRow key={entry.id}>
                          <TableCell className="text-xs whitespace-nowrap text-muted-foreground">
                            {entry.created_at
                              ? format(new Date(entry.created_at), 'PPp', { locale: dateLocale })
                              : '-'}
                          </TableCell>
                          <TableCell className="font-mono text-xs">{entry.action}</TableCell>
                          <TableCell className="text-sm">
                            {entry.key_name || entry.actor_type}
                          </TableCell>
                          <TableCell className="font-mono text-xs">
                            <span className="font-semibold mr-1.5">{entry.method}</span>
                            {entry.path}
                          </TableCell>
                          <TableCell>
                            <Badge variant={entry.status_code < 400 ? 'secondary' : 'destructive'}>
                              {entry.status_code}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Create Key Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{c.createKey}</DialogTitle>
            <DialogDescription>{c.desc}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="api-key-name">{c.keyNameLabel}</Label>
              <Input
                id="api-key-name"
                placeholder={c.keyNamePlaceholder}
                value={keyName}
                onChange={(e) => setKeyName(e.target.value)}
                maxLength={120}
              />
            </div>

            <div className="space-y-2">
              <Label>{c.expiryLabel}</Label>
              <Select value={expiryPreset} onValueChange={setExpiryPreset}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="never">{c.expiryNever}</SelectItem>
                  <SelectItem value="30">{c.expiry30}</SelectItem>
                  <SelectItem value="90">{c.expiry90}</SelectItem>
                  <SelectItem value="365">{c.expiry365}</SelectItem>
                  <SelectItem value="custom">{c.expiryCustom}</SelectItem>
                </SelectContent>
              </Select>
              {expiryPreset === 'custom' && (
                <Input
                  type="date"
                  value={customExpiry}
                  onChange={(e) => setCustomExpiry(e.target.value)}
                  className="mt-2"
                />
              )}
            </div>

            <div className="space-y-2">
              <Label>{c.scopesLabel}</Label>
              <div className="space-y-2 rounded-md border p-3">
                {ALL_SCOPES.map((scope) => (
                  <label key={scope.id} className="flex items-center gap-2.5 text-sm cursor-pointer">
                    <Checkbox
                      checked={selectedScopes.includes(scope.id)}
                      onCheckedChange={() => toggleScope(scope.id)}
                    />
                    <span>{language === 'en' ? scope.labelEn : scope.labelDe}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              {c.cancel}
            </Button>
            <Button
              onClick={handleCreate}
              disabled={isCreating || keyName.trim().length < 2 || selectedScopes.length === 0}
            >
              {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isCreating ? c.creating : c.createSubmit}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* One-Time Key Reveal Dialog */}
      <Dialog open={Boolean(revealedKey)} onOpenChange={(open) => !open && setRevealedKey(null)}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-primary">
              <KeyRound className="h-5 w-5" />
              {c.revealTitle}
            </DialogTitle>
            <DialogDescription>{c.revealDesc}</DialogDescription>
          </DialogHeader>
          {revealedKey && (
            <div className="space-y-3 py-2">
              <p className="text-sm font-medium">{revealedKey.name}</p>
              <div className="rounded-lg border bg-muted p-3 font-mono text-sm break-all select-all">
                {revealedKey.key}
              </div>
              <Button className="w-full" onClick={() => copyText(revealedKey.key, 'key')}>
                {copiedKey ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
                {copiedKey ? c.copied : c.copyBtn}
              </Button>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setRevealedKey(null)}>
              {c.understood}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
