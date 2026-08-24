
"use client"

import { useState, useEffect } from 'react';
import { storage, db } from '@/lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Upload, Image as ImageIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

export function FaviconUpload() {
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [currentUrl, setCurrentUrl] = useState<string | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        const fetchSettings = async () => {
            const docRef = doc(db, 'config', 'siteSettings');
            const snap = await getDoc(docRef);
            if (snap.exists()) {
                setCurrentUrl(snap.data().faviconUrl || null);
            }
        };
        fetchSettings();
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
            
            setCurrentUrl(url);
            toast({ title: "Favicon aktualisiert", description: "Das Website-Icon wurde erfolgreich hochgeladen." });
        } catch (error) {
            console.error(error);
            toast({ variant: "destructive", title: "Fehler", description: "Upload fehlgeschlagen." });
        } finally {
            setUploading(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Website Icon (Favicon)</CardTitle>
                <CardDescription>Lade ein Icon hoch, das im Browser-Tab angezeigt wird (PNG empfohlen).</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center gap-6">
                    <div className="h-16 w-16 border rounded-lg flex items-center justify-center bg-muted overflow-hidden relative">
                        {currentUrl ? (
                            <Image src={currentUrl} alt="Vorschau Favicon" fill className="object-contain" unoptimized />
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
    );
}
