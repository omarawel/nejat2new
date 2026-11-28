
"use client"

import { useState, useEffect } from 'react';
import { storage, db } from '@/lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Upload, Image as ImageIcon, Megaphone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import Image from 'next/image';

export function GeneralSettingsForm() {
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [currentSettings, setCurrentSettings] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        const docRef = doc(db, 'config', 'siteSettings');
        const unsub = onSnapshot(docRef, (snap) => {
            if (snap.exists()) {
                setCurrentSettings(snap.data());
            }
            setLoading(false);
        }, (error) => {
            console.error("Error loading site settings:", error);
            setLoading(false);
        });
        return () => unsub();
    }, []);

    const handleUpload = async () => {
        if (!file) return;
        setUploading(true);
        try {
            const storageRef = ref(storage, `site/favicon-${Date.now()}.png`);
            await uploadBytes(storageRef, file);
            const url = await getDownloadURL(storageRef);
            
            const docRef = doc(db, 'config', 'siteSettings');
            await setDoc(docRef, { faviconUrl: url }, { merge: true });
            
            toast({ title: "Favicon aktualisiert", description: "Das Website-Icon wurde erfolgreich hochgeladen." });
        } catch (error) {
            console.error(error);
            toast({ variant: "destructive", title: "Fehler", description: "Upload fehlgeschlagen." });
        } finally {
            setUploading(false);
        }
    };

    const toggleAds = async (checked: boolean) => {
        try {
            const docRef = doc(db, 'config', 'siteSettings');
            await setDoc(docRef, { adsEnabled: checked }, { merge: true });
            toast({ title: "Werbeeinstellungen aktualisiert", description: checked ? "Werbung ist nun global aktiviert." : "Werbung wurde global deaktiviert." });
        } catch (error) {
            console.error(error);
            toast({ variant: "destructive", title: "Fehler", description: "Einstellung konnte nicht gespeichert werden." });
        }
    };

    if (loading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Megaphone className="text-primary"/> Werbeeinstellungen</CardTitle>
                    <CardDescription>Hier kannst du steuern, ob Werbebanner auf der gesamten Plattform angezeigt werden sollen.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
                        <div className="space-y-0.5">
                            <Label className="text-base">Werbebanner global aktivieren</Label>
                            <p className="text-sm text-muted-foreground">Deaktiviere dies, um alle internen Anzeigen sofort zu verbergen (z.B. bei AdSense-Prüfungen).</p>
                        </div>
                        <Switch 
                            checked={currentSettings?.adsEnabled !== false} 
                            onCheckedChange={toggleAds}
                        />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><ImageIcon className="text-primary"/> Website Icon (Favicon)</CardTitle>
                    <CardDescription>Lade ein Icon hoch, das im Browser-Tab angezeigt wird (PNG empfohlen).</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center gap-6">
                        <div className="h-16 w-16 border rounded-lg flex items-center justify-center bg-muted overflow-hidden relative">
                            {currentSettings?.faviconUrl ? (
                                <Image src={currentSettings.faviconUrl} alt="Favicon" fill className="object-contain" unoptimized />
                            ) : (
                                <ImageIcon className="h-8 w-8 text-muted-foreground" />
                            )}
                        </div>
                        <div className="flex-1 space-y-2">
                            <Label htmlFor="favicon-input">Datei auswählen</Label>
                            <Input 
                                id="favicon-input" 
                                type="file" 
                                accept="image/*" 
                                onChange={(e) => setFile(e.target.files?.[0] || null)} 
                            />
                        </div>
                    </div>
                    <Button onClick={handleUpload} disabled={!file || uploading} className="w-full">
                        {uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                        Icon hochladen
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
