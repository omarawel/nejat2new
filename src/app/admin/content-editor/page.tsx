"use client"

import { useEffect, useState, Suspense } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter, useSearchParams } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, Save, Plus, Trash2, Film, Image as ImageIcon } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { isAdmin } from '@/lib/admin';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { PageContent, LanguageContent, subscribeToPageContent, updatePageContent } from '@/lib/content';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

function EditorContent() {
    const { language } = useLanguage();
    const router = useRouter();
    const searchParams = useSearchParams();
    const pageId = searchParams.get('pageId');
    const { toast } = useToast();

    const [user, loadingAuth] = useAuthState(auth);
    const [userIsAdmin, setUserIsAdmin] = useState(false);
    const [loadingData, setLoadingData] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [pageData, setPageData] = useState<PageContent>({
        de: { title: '', description: '', sections: [], faqs: [] },
        en: { title: '', description: '', sections: [], faqs: [] },
        heroMediaUrl: '',
        heroMediaType: 'image'
    });

    useEffect(() => {
        if (loadingAuth) return;
        if (!user) {
            router.push('/login');
            return;
        }

        const checkAdmin = async () => {
            const isAdm = await isAdmin(user.uid);
            setUserIsAdmin(isAdm);
            if (isAdm && pageId && pageId !== 'new') {
                const unsub = subscribeToPageContent(pageId, (data) => {
                    if (data) setPageData(prev => ({ ...prev, ...data }));
                    setLoadingData(false);
                });
                return () => unsub();
            } else {
                setLoadingData(false);
            }
        };
        checkAdmin();
    }, [user, loadingAuth, pageId, router]);

    const handleSave = async () => {
        if (!pageId) return;
        setIsSaving(true);
        try {
            const finalId = pageId === 'new' ? pageData.de.title.toLowerCase().replace(/\s+/g, '-') : pageId;
            await updatePageContent(finalId, pageData);
            toast({ title: "Gespeichert", description: "Inhalt wurde erfolgreich aktualisiert." });
            if (pageId === 'new') router.push(`/admin/content-editor?pageId=${finalId}`);
        } catch (error) {
            console.error(error);
            toast({ variant: 'destructive', title: "Fehler", description: "Speichern fehlgeschlagen." });
        } finally {
            setIsSaving(false);
        }
    };

    const updateLangField = (lang: 'de' | 'en', field: keyof LanguageContent, value: any) => {
        setPageData(prev => ({
            ...prev,
            [lang]: { ...prev[lang], [field]: value }
        }));
    };

    const addSection = (lang: 'de' | 'en') => {
        const sections = [...(pageData[lang].sections || [])];
        sections.push({ key: `sec-${Date.now()}`, title: '', content: '' });
        updateLangField(lang, 'sections', sections);
    };

    const removeSection = (lang: 'de' | 'en', index: number) => {
        const sections = pageData[lang].sections.filter((_, i) => i !== index);
        updateLangField(lang, 'sections', sections);
    };

    const addFaq = (lang: 'de' | 'en') => {
        const faqs = [...(pageData[lang].faqs || [])];
        faqs.push({ q: '', a: '' });
        updateLangField(lang, 'faqs', faqs);
    };

    if (loadingAuth || loadingData) return <div className="flex justify-center p-12"><Loader2 className="animate-spin" /></div>;
    if (!userIsAdmin) return null;

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <header className="flex justify-between items-center mb-8">
                <div>
                    <Button asChild variant="ghost" className="mb-2">
                        <Link href="/admin/content"><ArrowLeft className="mr-2 h-4 w-4" /> Zurück</Link>
                    </Button>
                    <h1 className="text-3xl font-bold">Editor: {pageId}</h1>
                </div>
                <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="animate-spin mr-2" /> : <Save className="mr-2 h-4 w-4" />}
                    Speichern
                </Button>
            </header>

            {/* Global Page Settings (e.g. for Homepage Hero) */}
            {pageId === 'homepage' && (
                <Card className="mb-8 border-primary/50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><ImageIcon className="text-primary"/> Globales Hero-Medium (Startseite)</CardTitle>
                        <CardDescription>Dieses Medium (Bild, GIF oder Video) wird im Abschnitt &quot;Unsere Mission&quot; angezeigt.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Medium-URL (Dropbox oder Link)</Label>
                                <Input 
                                    value={pageData.heroMediaUrl || ''} 
                                    onChange={e => setPageData(prev => ({ ...prev, heroMediaUrl: e.target.value }))} 
                                    placeholder="https://www.dropbox.com/..."
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Medientyp</Label>
                                <Select 
                                    value={pageData.heroMediaType || 'image'} 
                                    onValueChange={v => setPageData(prev => ({ ...prev, heroMediaType: v as 'image' | 'video' }))}
                                >
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="image">Bild / GIF</SelectItem>
                                        <SelectItem value="video">Video</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            <Tabs defaultValue="de">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                    <TabsTrigger value="de">Deutsch</TabsTrigger>
                    <TabsTrigger value="en">English</TabsTrigger>
                </TabsList>

                {(['de', 'en'] as const).map(lang => (
                    <TabsContent key={lang} value={lang} className="space-y-6">
                        <Card>
                            <CardHeader><CardTitle>Metadaten ({lang.toUpperCase()})</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Titel</Label>
                                    <Input value={pageData[lang].title} onChange={e => updateLangField(lang, 'title', e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Beschreibung</Label>
                                    <Textarea value={pageData[lang].description} onChange={e => updateLangField(lang, 'description', e.target.value)} />
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle>Sektionen / Services</CardTitle>
                                <Button size="sm" variant="outline" onClick={() => addSection(lang)}><Plus className="h-4 w-4 mr-1" /> Neu</Button>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {pageData[lang].sections?.map((sec, idx) => (
                                    <div key={idx} className="p-4 border rounded-lg relative bg-muted/30">
                                        <Button size="icon" variant="ghost" className="absolute top-2 right-2 text-destructive" onClick={() => removeSection(lang, idx)}><Trash2 className="h-4 w-4" /></Button>
                                        <div className="grid gap-4">
                                            <div className="space-y-2">
                                                <Label>Sektions-Titel</Label>
                                                <Input value={sec.title} onChange={e => {
                                                    const s = [...pageData[lang].sections];
                                                    s[idx].title = e.target.value;
                                                    updateLangField(lang, 'sections', s);
                                                }} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Inhalt</Label>
                                                <Textarea value={sec.content} onChange={e => {
                                                    const s = [...pageData[lang].sections];
                                                    s[idx].content = e.target.value;
                                                    updateLangField(lang, 'sections', s);
                                                }} />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle>FAQ</CardTitle>
                                <Button size="sm" variant="outline" onClick={() => addFaq(lang)}><Plus className="h-4 w-4 mr-1" /> Neu</Button>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {pageData[lang].faqs?.map((faq, idx) => (
                                    <div key={idx} className="grid gap-2 p-4 border rounded-lg bg-muted/30 relative">
                                        <Button size="icon" variant="ghost" className="absolute top-2 right-2 text-destructive" onClick={() => {
                                            const f = pageData[lang].faqs?.filter((_, i) => i !== idx);
                                            updateLangField(lang, 'faqs', f);
                                        }}><Trash2 className="h-4 w-4" /></Button>
                                        <div className="space-y-2">
                                            <Label>Frage</Label>
                                            <Input value={faq.q} onChange={e => {
                                                const f = [...(pageData[lang].faqs || [])];
                                                f[idx].q = e.target.value;
                                                updateLangField(lang, 'faqs', f);
                                            }} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Antwort</Label>
                                            <Textarea value={faq.a} onChange={e => {
                                                const f = [...(pageData[lang].faqs || [])];
                                                f[idx].a = e.target.value;
                                                updateLangField(lang, 'faqs', f);
                                            }} />
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>
                ))}
            </Tabs>
        </div>
    );
}

export default function AdminPageEditor() {
    return (
        <Suspense fallback={<div className="flex justify-center p-12"><Loader2 className="animate-spin" /></div>}>
            <EditorContent />
        </Suspense>
    );
}
