
"use client"

import { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import { isAdmin } from '@/lib/admin';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Send, ArrowLeft, Mail, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function EmailTestPage() {
    const { language } = useLanguage();
    const router = useRouter();
    const { toast } = useToast();
    const [user, loadingAuth] = useAuthState(auth);
    const [userIsAdmin, setUserIsAdmin] = useState(false);
    
    const [to, setTo] = useState('');
    const [subject, setSubject] = useState('Nejat Pro Test E-Mail');
    const [message, setMessage] = useState('Dies ist eine Test-E-Mail vom Nejat Pro Admin-Panel.');
    const [isSending, setIsSending] = useState(false);
    const [lastDocId, setLastDocId] = useState<string | null>(null);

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

        try {
            // Wir schreiben direkt in die 'mail' Collection, 
            // genau wie es die Trigger-Erweiterung erwartet.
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
        } catch (error) {
            console.error("Fehler beim Erstellen des E-Mail Dokuments:", error);
            toast({
                variant: 'destructive',
                title: "Fehler",
                description: "Konnte Dokument nicht in 'mail' Collection schreiben. Prüfe die Firestore-Berechtigungen.",
            });
        } finally {
            setIsSending(false);
        }
    };

    if (loadingAuth) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="animate-spin" /></div>;
    if (!userIsAdmin) return null;

    return (
        <div className="container mx-auto px-4 py-8 max-w-2xl">
            <header className="mb-8">
                <Button asChild variant="ghost" className="mb-4">
                    <Link href="/admin/dashboard">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Zurück zum Admin Dashboard
                    </Link>
                </Button>
                <div className="flex items-center gap-3">
                    <div className="bg-primary/10 p-2 rounded-md">
                        <Mail className="text-primary h-6 w-6" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold">E-Mail Test-Tool</h1>
                        <p className="text-muted-foreground">Validierung der 'Trigger Email' Erweiterung.</p>
                    </div>
                </div>
            </header>

            <div className="space-y-6">
                <Alert className="bg-blue-500/10 border-blue-500/20 text-blue-500 dark:text-blue-400">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Funktionsweise</AlertTitle>
                    <AlertDescription>
                        Dieses Tool schreibt ein Dokument in die Collection <strong>`mail`</strong>. 
                        Deine Firebase Extension sollte dieses Dokument bemerken und die E-Mail über deinen SMTP-Server versenden.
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
                                Test-Dokument in Firestore erstellen
                            </Button>
                        </form>
                    </CardContent>
                    {lastDocId && (
                        <CardFooter className="bg-green-500/5 border-t border-green-500/10 py-4">
                            <div className="flex items-start gap-3 text-green-600 dark:text-green-400">
                                <CheckCircle2 className="h-5 w-5 mt-0.5" />
                                <div>
                                    <p className="font-bold">Erfolg!</p>
                                    <p className="text-sm">Dokument <strong>{lastDocId}</strong> wurde in der Collection `mail` erstellt.</p>
                                    <p className="text-xs mt-1">Prüfe jetzt deine Firebase Console unter 'Firestore -> mail', ob die Extension Felder wie `delivery` hinzugefügt hat.</p>
                                </div>
                            </div>
                        </CardFooter>
                    )}
                </Card>
            </div>
        </div>
    );
}
