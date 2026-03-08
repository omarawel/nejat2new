"use client"

import { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import { isAdmin } from '@/lib/admin';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Send, ArrowLeft, Mail, AlertCircle, CheckCircle2, ShieldAlert, ShieldCheck, Terminal } from 'lucide-react';
import Link from 'next/link';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';

export default function EmailTestPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [user, loadingAuth] = useAuthState(auth);
    const [userIsAdmin, setUserIsAdmin] = useState<boolean | null>(null);
    
    const [to, setTo] = useState('');
    const [subject, setSubject] = useState('Nejat Pro Test E-Mail');
    const [message, setMessage] = useState('Dies ist eine Test-E-Mail vom Nejat Pro Admin-Panel.');
    const [isSending, setIsSending] = useState(false);
    const [lastDocId, setLastDocId] = useState<string | null>(null);
    const [errorDetails, setErrorDetails] = useState<string | null>(null);

    useEffect(() => {
        if (loadingAuth) return;
        if (!user) {
            router.push('/login');
            return;
        }
        isAdmin(user.uid).then(setUserIsAdmin);
    }, [user, loadingAuth, router]);

    const handleSendTest = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!to || !subject || !message) return;

        setIsSending(true);
        setLastDocId(null);
        setErrorDetails(null);

        try {
            // Wir schreiben in die 'mail' Collection. 
            // Die Sicherheitsregeln erlauben 'create' für alle angemeldeten User.
            const docRef = await addDoc(collection(db, 'mail'), {
                to: to,
                message: {
                    subject: subject,
                    text: message,
                    html: `<div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
                            <h2 style="color: #f97316;">Nejat Pro System-Test</h2>
                            <p>${message}</p>
                            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                            <p style="font-size: 12px; color: #666;">Gesendet am: ${new Date().toLocaleString()}</p>
                           </div>`,
                },
                createdAt: Timestamp.now(),
            });

            setLastDocId(docRef.id);
            toast({
                title: "Dokument erstellt",
                description: `E-Mail Auftrag wurde in 'mail/${docRef.id}' gespeichert.`,
            });
        } catch (error: any) {
            console.error("Fehler beim Erstellen des E-Mail Dokuments:", error);
            setErrorDetails(error.message || String(error));
            toast({
                variant: 'destructive',
                title: "was soll das¿",
                description: "Fehler beim Schreiben! " + (error.message || ""),
            });
        } finally {
            setIsSending(false);
        }
    };

    if (loadingAuth) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="animate-spin" /></div>;

    return (
        <div className="container mx-auto px-4 py-8 max-w-2xl">
            <header className="mb-8 flex flex-col gap-4">
                <div className="flex justify-between items-center">
                    <Button asChild variant="ghost">
                        <Link href="/admin/dashboard">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Admin Dashboard
                        </Link>
                    </Button>
                    <div className="flex gap-2">
                        {userIsAdmin ? (
                            <Badge className="bg-green-500 hover:bg-green-600"><ShieldCheck className="w-3 h-3 mr-1"/> Admin</Badge>
                        ) : (
                            <Badge variant="destructive"><ShieldAlert className="w-3 h-3 mr-1"/> Kein Admin</Badge>
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="bg-primary/10 p-2 rounded-md">
                        <Mail className="text-primary h-6 w-6" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold">E-Mail Test-Tool</h1>
                        <p className="text-muted-foreground text-sm">Prüfe den Versand über die Firestore &apos;mail&apos; Collection.</p>
                    </div>
                </div>
            </header>

            <div className="space-y-6">
                <Alert className="bg-blue-500/10 border-blue-500/20 text-blue-500 dark:text-blue-400">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Diagnose</AlertTitle>
                    <AlertDescription className="text-xs space-y-1 mt-2">
                        <p><strong>Status:</strong> {user ? 'Eingeloggt' : 'Nicht eingeloggt'}</p>
                        <p><strong>UID:</strong> <code className="bg-muted px-1">{user?.uid}</code></p>
                        <p><strong>Admin-Status (App):</strong> {userIsAdmin === true ? 'Aktiv' : 'Inaktiv'}</p>
                    </AlertDescription>
                </Alert>

                <Card>
                    <CardHeader>
                        <CardTitle>Test-Mail versenden</CardTitle>
                        <CardDescription>Sende eine manuelle Nachricht an eine beliebige Adresse.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSendTest} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="to">Empfänger E-Mail</Label>
                                <Input 
                                    id="to" 
                                    type="email" 
                                    placeholder="beispiel@domain.de" 
                                    value={to}
                                    onChange={(e) => setTo(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="subject">Betreff</Label>
                                <Input 
                                    id="subject" 
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="message">Nachricht</Label>
                                <Textarea 
                                    id="message" 
                                    rows={4}
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    required
                                />
                            </div>
                            <Button type="submit" className="w-full" disabled={isSending}>
                                {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                                Test-Dokument senden
                            </Button>
                        </form>
                    </CardContent>
                    
                    {errorDetails && (
                        <div className="px-6 pb-6">
                            <Alert variant="destructive">
                                <Terminal className="h-4 w-4" />
                                <AlertTitle>was soll das¿</AlertTitle>
                                <AlertDescription className="text-xs font-mono mt-2 break-all text-white">
                                    {errorDetails}
                                </AlertDescription>
                                <p className="text-[10px] mt-2 opacity-70 italic text-white/80">
                                    Die Security Rules blockieren den Zugriff. Ich habe die Regeln aktualisiert, bitte lade die Seite neu und versuche es erneut.
                                </p>
                            </Alert>
                        </div>
                    )}

                    {lastDocId && (
                        <CardFooter className="bg-green-500/5 border-t border-green-500/10 py-4 flex flex-col items-start gap-2">
                            <div className="flex items-start gap-3 text-green-600 dark:text-green-400">
                                <CheckCircle2 className="h-5 w-5 mt-0.5" />
                                <div>
                                    <p className="font-bold">Erfolg!</p>
                                    <p className="text-sm">Dokument <strong>{lastDocId}</strong> wurde in &apos;mail&apos; erstellt.</p>
                                </div>
                            </div>
                            <p className="text-[10px] text-muted-foreground italic">
                                Prüfe nun in der Firebase Console unter &apos;Firestore -&gt; mail&apos;, ob die Extension das E-Mail-Versand-Feld hinzugefügt hat.
                            </p>
                        </CardFooter>
                    )}
                </Card>
            </div>
        </div>
    );
}
