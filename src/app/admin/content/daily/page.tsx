
"use client"

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, PlusCircle, Edit, Trash2, Calendar, BookCopy } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { isAdmin } from '@/lib/admin';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription as AlertDialogDesc, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { getDailyContent, deleteDailyContent, DailyContentItem, DailyContentType } from '@/lib/daily-content';
import { DailyContentForm } from '@/components/admin/daily-content-form';
import { WeeklySchedulerForm } from '@/components/admin/weekly-scheduler-form';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';

const contentTypes: DailyContentType[] = ['verse', 'hadith', 'ramadan-verse', 'ramadan-hadith', 'prophet-post', 'quote'];

const content = {
    de: {
        title: "Tägliche Inhalte verwalten",
        description: "Plane den Vers des Tages, Hadith des Tages und andere tägliche Beiträge im Voraus.",
        backToDashboard: "Zurück zum Admin Dashboard",
        accessDenied: "Zugriff verweigert",
        noAccess: "Du hast keine Berechtigung, auf diese Seite zuzugreifen.",
        goHome: "Zur Startseite",
        loading: "Inhalte werden geladen...",
        addNewItem: "Neuen Eintrag hinzufügen",
        scheduleWeek: "Woche planen",
        editItem: "Eintrag bearbeiten",
        noItems: "Noch keine Einträge für diese Kategorie. Füge einen neuen hinzu.",
        confirmDeleteTitle: "Bist du sicher?",
        confirmDeleteDesc: "Diese Aktion kann nicht rückgängig gemacht werden. Dadurch wird dieser Eintrag dauerhaft gelöscht.",
        cancel: "Abbrechen",
        confirm: "Bestätigen",
        itemDeleted: "Eintrag gelöscht.",
        errorDeleting: "Fehler beim Löschen des Eintrags.",
        publishDate: "Veröffentlichungsdatum",
        tabs: {
            verse: "Vers des Tages",
            hadith: "Hadith des Tages",
            'ramadan-verse': "Ramadan Vers",
            'ramadan-hadith': "Ramadan Hadith",
            'prophet-post': "Post über den Propheten",
            quote: "Inspirierende Zitate"
        }
    },
    en: {
        title: "Manage Daily Content",
        description: "Schedule the Verse of the Day, Hadith of the Day, and other daily posts in advance.",
        backToDashboard: "Back to Admin Dashboard",
        accessDenied: "Access Denied",
        noAccess: "You do not have permission to access this page.",
        goHome: "Go to Homepage",
        loading: "Loading content...",
        addNewItem: "Add New Item",
        scheduleWeek: "Schedule Week",
        editItem: "Edit Item",
        noItems: "No items for this category yet. Add a new one.",
        confirmDeleteTitle: "Are you sure?",
        confirmDeleteDesc: "This action cannot be undone. This will permanently delete this item.",
        cancel: "Cancel",
        confirm: "Confirm",
        itemDeleted: "Item deleted.",
        errorDeleting: "Error deleting item.",
        publishDate: "Publish Date",
        tabs: {
            verse: "Verse of the Day",
            hadith: "Hadith of the Day",
            'ramadan-verse': "Ramadan Verse",
            'ramadan-hadith': "Ramadan Hadith",
            'prophet-post': "Post about the Prophet",
            quote: "Inspirational Quotes"
        }
    }
};

export default function AdminDailyContentPage() {
    const { language } = useLanguage();
    const c = content[language];
    const router = useRouter();
    const { toast } = useToast();

    const [user, loadingAuth] = useAuthState(auth);
    const [userIsAdmin, setUserIsAdmin] = useState(false);
    
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<DailyContentType>('verse');
    const [contentState, setContentState] = useState<Record<DailyContentType, DailyContentItem[]>>({
        verse: [], hadith: [], 'ramadan-verse': [], 'ramadan-hadith': [], 'prophet-post': [], quote: []
    });

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isSchedulerOpen, setIsSchedulerOpen] = useState(false);
    const [selectedContent, setSelectedContent] = useState<{ type: DailyContentType, item: DailyContentItem | null } | null>(null);

    useEffect(() => {
        if (loadingAuth) return;
        if (!user) {
            router.push('/login');
            return;
        }

        isAdmin(user.uid).then(isAdm => {
            setUserIsAdmin(isAdm);
            if (isAdm) {
                const unsubscribes = contentTypes.map(type => 
                    getDailyContent(type, (items) => {
                        setContentState(prevState => ({ ...prevState, [type]: items }));
                    })
                );
                setLoading(false);
                return () => unsubscribes.forEach(unsub => unsub());
            } else {
                setLoading(false);
            }
        });
    }, [user, loadingAuth, router]);

    const handleDelete = async (type: DailyContentType, itemId: string) => {
        try {
            await deleteDailyContent(type, itemId);
            toast({ title: c.itemDeleted });
        } catch(e) {
            console.error(e);
            toast({ variant: 'destructive', title: 'Error', description: c.errorDeleting });
        }
    }

    const handleOpenForm = (type: DailyContentType, item: DailyContentItem | null = null) => {
        setSelectedContent({ type, item });
        setIsFormOpen(true);
    };

    if (loadingAuth || loading) {
        return <div className="flex-grow flex items-center justify-center p-4"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;
    }

    if (!userIsAdmin) {
        return (
            <div className="flex-grow flex flex-col items-center justify-center p-4 text-center">
                <Card className="max-w-md"><CardHeader><CardTitle>{c.accessDenied}</CardTitle><CardDescription>{c.noAccess}</CardDescription></CardHeader><CardContent><Button asChild><Link href="/">{c.goHome}</Link></Button></CardContent></Card>
            </div>
        );
    }
    
    return (
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
             <Dialog open={isSchedulerOpen} onOpenChange={setIsSchedulerOpen}>
                <div className="container mx-auto px-4 py-8">
                    <header className="flex flex-col sm:flex-row justify-between sm:items-center mb-12 gap-4">
                        <div>
                            <Button asChild variant="ghost" className="mb-4"><Link href="/admin/dashboard"><ArrowLeft className="mr-2 h-4 w-4" />{c.backToDashboard}</Link></Button>
                            <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
                            <p className="text-muted-foreground mt-2 text-lg max-w-2xl">{c.description}</p>
                        </div>
                    </header>
                    <Tabs defaultValue={activeTab} onValueChange={(value) => setActiveTab(value as DailyContentType)} className="w-full">
                        <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-6 mb-12">
                            {contentTypes.map(type => <TabsTrigger key={type} value={type}>{c.tabs[type]}</TabsTrigger>)}
                        </TabsList>
                        {contentTypes.map(type => (
                            <TabsContent key={type} value={type} className="mt-6">
                                <Card>
                                    <CardHeader>
                                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                            <CardTitle>{c.tabs[type]}</CardTitle>
                                            <div className="flex gap-2">
                                                 <DialogTrigger asChild>
                                                    <Button variant="outline">
                                                        <BookCopy className="mr-2 h-4 w-4"/>
                                                        {c.scheduleWeek}
                                                    </Button>
                                                 </DialogTrigger>
                                                 <Button onClick={() => handleOpenForm(type)}>
                                                    <PlusCircle className="mr-2 h-4 w-4"/>
                                                    {c.addNewItem}
                                                 </Button>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            {contentState[type].length > 0 ? contentState[type].map(item => (
                                                <div key={item.id} className="border p-4 rounded-md flex justify-between items-start gap-4">
                                                    <div>
                                                        <p className="text-muted-foreground text-sm line-clamp-3 pr-4">{item.text_en || item.content_en}</p>
                                                        <p className="text-xs text-primary font-semibold flex items-center gap-1 mt-2">
                                                            <Calendar className="h-3 w-3" />
                                                            {format(item.publishDate.toDate(), 'PPP', { locale: language === 'de' ? de : enUS })}
                                                        </p>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Button variant="ghost" size="icon" onClick={() => handleOpenForm(type, item)}><Edit className="h-4 w-4"/></Button>
                                                        <AlertDialog>
                                                            <AlertDialogTrigger asChild><Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive"/></Button></AlertDialogTrigger>
                                                            <AlertDialogContent>
                                                                <AlertDialogHeader><AlertDialogTitle>{c.confirmDeleteTitle}</AlertDialogTitle><AlertDialogDesc>{c.confirmDeleteDesc}</AlertDialogDesc></AlertDialogHeader>
                                                                <AlertDialogFooter><AlertDialogCancel>{c.cancel}</AlertDialogCancel><AlertDialogAction onClick={() => handleDelete(type, item.id!)}>{c.confirm}</AlertDialogAction></AlertDialogFooter>
                                                            </AlertDialogContent>
                                                        </AlertDialog>
                                                    </div>
                                                </div>
                                            )) : <p className="text-center text-muted-foreground py-8">{c.noItems}</p>}
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        ))}
                    </Tabs>
                </div>
                 <DialogContent className="sm:max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>{c.scheduleWeek}: {c.tabs[activeTab]}</DialogTitle>
                    </DialogHeader>
                    <WeeklySchedulerForm contentType={activeTab} onFinished={() => setIsSchedulerOpen(false)} />
                </DialogContent>
             </Dialog>
              <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>{selectedContent?.item ? c.editItem : c.addNewItem}</DialogTitle>
                </DialogHeader>
                {selectedContent && <DailyContentForm
                    contentType={selectedContent.type}
                    contentItem={selectedContent.item}
                    onFinished={() => setIsFormOpen(false)}
                 />}
            </DialogContent>
        </Dialog>
    );
}
