
"use client"

import { useState, useEffect } from 'react';
import { storage, db } from '@/lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Upload, Image as ImageIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import Image from 'next/image';

export function GeneralSettingsForm() {
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [savingSlot, setSavingSlot] = useState(false);
    const [adsenseSlotId, setAdsenseSlotId] = useState('');
    const [currentSettings, setCurrentSettings] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        const docRef = doc(db, 'config', 'siteSettings');
        const unsub = onSnapshot(docRef, (snap) => {
            if (snap.exists()) {
                const data = snap.data();
                setCurrentSettings(data);
                setAdsenseSlotId(typeof data.adsenseSlotId === 'string' ? data.adsenseSlotId : '');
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

    const handleSaveAdsenseSlot = async () => {
        const trimmed = adsenseSlotId.trim();
        if (trimmed && !/^\d{6,20}$/.test(trimmed)) {
            toast({ variant: "destructive", title: "Ungültige Slot-ID", description: "Bitte gib eine gültige numerische Google AdSense Slot-ID ein (z. B. 1234567890)." });
            return;
        }
        setSavingSlot(true);
        try {
            const docRef = doc(db, 'config', 'siteSettings');
            await setDoc(docRef, { adsenseSlotId: trimmed }, { merge: true });
            toast({
                title: "AdSense Slot gespeichert",
                description: trimmed
                    ? "Google AdSense Display-Anzeigen sind jetzt in allen 66 Funktionen aktiv."
                    : "Manueller Slot entfernt – Google Auto Ads bleibt für alle 66 Funktionen aktiv.",
            });
        } catch (error) {
            console.error(error);
            toast({ variant: "destructive", title: "Fehler", description: "Slot-ID konnte nicht gespeichert werden." });
        } finally {
            setSavingSlot(false);
        }
    };

    if (loading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Werbeeinstellungen</CardTitle>
                    <CardDescription>Hier kannst du steuern, ob Google AdSense & Werbebanner in allen 66 Funktionen angezeigt werden sollen.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
                        <div className="space-y-0.5">
                            <Label className="text-base">Werbung global aktivieren</Label>
                            <p className="text-sm text-muted-foreground">Steuert Google AdSense (in allen 66 Funktionen) sowie interne Banner. Pro-/Patron-Nutzer bleiben werbefrei.</p>
                        </div>
                        <Switch 
                            checked={currentSettings?.adsEnabled !== false} 
                            onCheckedChange={toggleAds}
                        />
                    </div>
                    <div className="p-4 border rounded-lg space-y-2">
                        <Label htmlFor="adsense-slot-id" className="text-sm font-medium">
                            Google AdSense Anzeigenblock-ID (data-ad-slot, optional)
                        </Label>
                        <p className="text-xs text-muted-foreground">
                            Google Auto Ads (ca-pub-5395834416812530) ist automatisch in allen 66 Funktionen aktiv. Trage hier optional eine Display-Slot-ID ein, um zusätzlich am Ende jeder Funktion einen festen responsiven Google-Ad-Block anzuzeigen.
                        </p>
                        <div className="flex gap-2">
                            <Input
                                id="adsense-slot-id"
                                value={adsenseSlotId}
                                onChange={(e) => setAdsenseSlotId(e.target.value)}
                                placeholder="z. B. 1234567890"
                            />
                            <Button type="button" onClick={handleSaveAdsenseSlot} disabled={savingSlot} className="shrink-0">
                                {savingSlot ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                Speichern
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Website Icon (Favicon)</CardTitle>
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
