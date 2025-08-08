
"use client"

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, Save, Trash2, PlusCircle, HandHeart } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { isAdmin } from '@/lib/admin';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { getDonationPageContent, updateDonationPageContent, type DonationPageContent, type DonationLink } from '@/lib/donations';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const iconOptions = ["PayPalIcon", "Heart"];

const content = {
    de: {
        title: "Spendenseite verwalten",
        description: "Bearbeite die Inhalte und Zahlungslinks auf deiner Spendenseite.",
        backToDashboard: "Zurück zum Admin Dashboard",
        accessDenied: "Zugriff verweigert",
        noAccess: "Du hast keine Berechtigung, auf diese Seite zuzugreifen.",
        goHome: "Zur Startseite",
        loading: "Inhalt wird geladen...",
        save: "Änderungen speichern",
        saving: "Wird gespeichert...",
        savedSuccess: "Spendenseite erfolgreich aktualisiert",
        errorSaving: "Fehler beim Speichern.",
        german: "Deutsch",
        english: "Englisch",
        pageContentSection: "Seiteninhalt",
        pageTitleLabel: "Seitentitel",
        pageDescLabel: "Seitenbeschreibung",
        donationCardTitleLabel: "Titel der Spendenkarte",
        donationCardDescLabel: "Beschreibung der Spendenkarte",
        linksSection: "Zahlungslinks",
        addLinkLabel: "Neuen Link hinzufügen",
        icon: "Icon",
        name: "Name",
        url: "URL",
    },
    en: {
        title: "Manage Donation Page",
        description: "Edit the content and payment links on your donation page.",
        backToDashboard: "Back to Admin Dashboard",
        accessDenied: "Access Denied",
        noAccess: "You do not have permission to access this page.",
        goHome: "Go to Homepage",
        loading: "Loading content...",
        save: "Save Changes",
        saving: "Saving...",
        savedSuccess: "Donation page updated successfully",
        errorSaving: "Error saving content.",
        german: "German",
        english: "English",
        pageContentSection: "Page Content",
        pageTitleLabel: "Page Title",
        pageDescLabel: "Page Description",
        donationCardTitleLabel: "Donation Card Title",
        donationCardDescLabel: "Donation Card Description",
        linksSection: "Payment Links",
        addLinkLabel: "Add New Link",
        icon: "Icon",
        name: "Name",
        url: "URL",
    }
};

export default function AdminDonationsPage() {
    const { language } = useLanguage();
    const c = content[language];
    const router = useRouter();
    const { toast } = useToast();

    const [user, loadingAuth] = useAuthState(auth);
    const [userIsAdmin, setUserIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    
    const [pageContent, setPageContent] = useState<Partial<DonationPageContent>>({});

    useEffect(() => {
        if (loadingAuth) return;
        if (!user) {
            router.push('/login');
            return;
        }

        const checkAdminAndFetchData = async () => {
            const isAdm = await isAdmin(user.uid);
            setUserIsAdmin(isAdm);
            if (isAdm) {
                 const unsubscribe = getDonationPageContent((data) => {
                    if (data) {
                        setPageContent(data);
                    }
                    setLoading(false);
                });
                return unsubscribe;
            } else {
                setLoading(false);
                return () => {};
            }
        };

        const unsubscribePromise = checkAdminAndFetchData();
        return () => {
            unsubscribePromise.then(unsub => unsub()).catch(err => console.error("Failed to unsubscribe", err));
        }
    }, [user, loadingAuth, router]);

    const handleInputChange = (lang: 'de' | 'en', field: string, value: string) => {
        setPageContent(prev => ({
            ...prev,
            [lang]: {
                ...(prev[lang] || {}),
                [field]: value,
            }
        }));
    };

    const handleLinkChange = (index: number, field: keyof Omit<DonationLink, 'id'>, value: string) => {
        const updatedLinks = [...(pageContent.links || [])];
        updatedLinks[index] = { ...updatedLinks[index], [field]: value };
        setPageContent(prev => ({ ...prev, links: updatedLinks }));
    };
    
    const addLink = () => {
        const newLink: DonationLink = { id: `link_${Date.now()}`, name: '', url: '', icon: 'PayPalIcon' };
        setPageContent(prev => ({
            ...prev,
            links: [...(prev.links || []), newLink]
        }));
    };

    const removeLink = (index: number) => {
        setPageContent(prev => ({
            ...prev,
            links: prev.links?.filter((_, i) => i !== index)
        }));
    };

    const handleSaveChanges = async () => {
        setIsSaving(true);
        try {
            await updateDonationPageContent(pageContent);
            toast({ title: c.savedSuccess });
        } catch (error) {
            console.error(error);
            toast({ variant: 'destructive', title: c.errorSaving });
        } finally {
            setIsSaving(false);
        }
    }

    if (loadingAuth || loading) {
        return <div className="flex-grow flex items-center justify-center p-4"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;
    }

    if (!userIsAdmin) {
         return <div className="flex-grow flex flex-col items-center justify-center p-4 text-center"><Card className="max-w-md"><CardHeader><CardTitle>{c.accessDenied}</CardTitle><CardDescription>{c.noAccess}</CardDescription></CardHeader><CardContent><Button asChild><Link href="/">{c.goHome}</Link></Button></CardContent></Card></div>;
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <header className="flex flex-col sm:flex-row justify-between sm:items-center mb-12 gap-4">
                <div>
                    <Button asChild variant="ghost" className="mb-4"><Link href="/admin/dashboard"><ArrowLeft className="mr-2 h-4 w-4" />{c.backToDashboard}</Link></Button>
                    <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
                    <p className="text-muted-foreground mt-2 text-lg max-w-2xl">{c.description}</p>
                </div>
                <Button onClick={handleSaveChanges} disabled={isSaving}>
                    {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{c.saving}</> : <><Save className="mr-2 h-4 w-4" />{c.save}</>}
                </Button>
            </header>

            <Tabs defaultValue="de" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="de">{c.german}</TabsTrigger>
                    <TabsTrigger value="en">{c.english}</TabsTrigger>
                </TabsList>
                <TabsContent value="de" className="mt-6">
                    <Card>
                        <CardHeader><CardTitle>{c.pageContentSection}</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2"><Label>{c.pageTitleLabel}</Label><Input value={pageContent.de?.pageTitle || ''} onChange={(e) => handleInputChange('de', 'pageTitle', e.target.value)} /></div>
                            <div className="space-y-2"><Label>{c.pageDescLabel}</Label><Textarea value={pageContent.de?.pageDescription || ''} onChange={(e) => handleInputChange('de', 'pageDescription', e.target.value)} /></div>
                             <div className="space-y-2"><Label>{c.donationCardTitleLabel}</Label><Input value={pageContent.de?.donationTitle || ''} onChange={(e) => handleInputChange('de', 'donationTitle', e.target.value)} /></div>
                            <div className="space-y-2"><Label>{c.donationCardDescLabel}</Label><Textarea value={pageContent.de?.donationDescription || ''} onChange={(e) => handleInputChange('de', 'donationDescription', e.target.value)} /></div>
                        </CardContent>
                    </Card>
                </TabsContent>
                 <TabsContent value="en" className="mt-6">
                    <Card>
                        <CardHeader><CardTitle>{c.pageContentSection}</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2"><Label>{c.pageTitleLabel}</Label><Input value={pageContent.en?.pageTitle || ''} onChange={(e) => handleInputChange('en', 'pageTitle', e.target.value)} /></div>
                            <div className="space-y-2"><Label>{c.pageDescLabel}</Label><Textarea value={pageContent.en?.pageDescription || ''} onChange={(e) => handleInputChange('en', 'pageDescription', e.target.value)} /></div>
                            <div className="space-y-2"><Label>{c.donationCardTitleLabel}</Label><Input value={pageContent.en?.donationTitle || ''} onChange={(e) => handleInputChange('en', 'donationTitle', e.target.value)} /></div>
                            <div className="space-y-2"><Label>{c.donationCardDescLabel}</Label><Textarea value={pageContent.en?.donationDescription || ''} onChange={(e) => handleInputChange('en', 'donationDescription', e.target.value)} /></div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
            
            <Card className="mt-6">
                <CardHeader><CardTitle>{c.linksSection}</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                    {pageContent.links?.map((link, index) => (
                        <div key={link.id} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 border rounded-md">
                            <div className="space-y-2 md:col-span-1"><Label>{c.icon}</Label>
                                <Select value={link.icon} onValueChange={(value) => handleLinkChange(index, 'icon', value)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        {iconOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                             <div className="space-y-2 md:col-span-1"><Label>{c.name}</Label><Input value={link.name} onChange={(e) => handleLinkChange(index, 'name', e.target.value)} /></div>
                            <div className="space-y-2 md:col-span-2"><Label>{c.url}</Label>
                                <div className="flex items-center gap-2">
                                <Input value={link.url} onChange={(e) => handleLinkChange(index, 'url', e.target.value)} />
                                <Button variant="destructive" size="icon" onClick={() => removeLink(index)}><Trash2 className="h-4 w-4" /></Button>
                                </div>
                            </div>
                        </div>
                    ))}
                     <Button variant="outline" onClick={addLink}><PlusCircle className="mr-2 h-4 w-4" />{c.addLinkLabel}</Button>
                </CardContent>
                <CardFooter>
                     <Button onClick={handleSaveChanges} disabled={isSaving}>
                        {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{c.saving}</> : <><Save className="mr-2 h-4 w-4" />{c.save}</>}
                    </Button>
                </CardFooter>
            </Card>

        </div>
    );
}
