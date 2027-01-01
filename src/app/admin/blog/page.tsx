
"use client"

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Loader2, PlusCircle, Trash2, Edit } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { isAdmin } from '@/lib/admin';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getBlogPosts, deleteBlogPost, updateBlogPost, type BlogPost, type EditorialContentType } from '@/lib/blog';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { BlogPostForm } from '@/components/admin/blog-post-form';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Timestamp } from 'firebase/firestore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const TYPE_LABELS: Record<EditorialContentType, string> = {
    blog: 'Blog',
    news: 'News',
    faq: 'FAQ',
    khutbah: 'Khutbah',
};

const content = {
    de: {
        title: "Redaktion & Beiträge verwalten",
        description: "Verwalte Blog-Artikel, News, FAQ und Khutbah-Beiträge – inklusive Entwürfen aus der Content REST API (Muse).",
        backToDashboard: "Zurück zum Admin Dashboard",
        accessDenied: "Zugriff verweigert",
        noAccess: "Du hast keine Berechtigung, auf diese Seite zuzugreifen.",
        goHome: "Zur Startseite",
        loading: "Beiträge werden geladen...",
        addNewPost: "Neuen Beitrag hinzufügen",
        editPost: "Beitrag bearbeiten",
        apiKeysBtn: "Content API Keys",
        titleHeader: "Titel",
        typeHeader: "Typ",
        langHeader: "Sprache",
        status: "Status",
        createdAt: "Erstellt am",
        actions: "Aktionen",
        noPosts: "Keine Beiträge für diesen Filter gefunden.",
        published: "Veröffentlicht",
        draft: "Entwurf",
        publishAction: "Live schalten",
        unpublishAction: "Auf Entwurf",
        allTypes: "Alle Typen",
        allStatus: "Alle Status",
        confirmDeleteTitle: "Bist du sicher?",
        confirmDeleteDesc: "Diese Aktion kann nicht rückgängig gemacht werden. Dadurch wird der Beitrag dauerhaft gelöscht.",
        cancel: "Abbrechen",
        confirm: "Bestätigen",
        postDeleted: "Beitrag gelöscht.",
        errorDeleting: "Fehler beim Löschen des Beitrags.",
        statusUpdated: "Status aktualisiert.",
    },
    en: {
        title: "Editorial & Content Management",
        description: "Manage Blog articles, News, FAQ, and Khutbah posts — including drafts created via the Content REST API (Muse).",
        backToDashboard: "Back to Admin Dashboard",
        accessDenied: "Access Denied",
        noAccess: "You do not have permission to access this page.",
        goHome: "Go to Homepage",
        loading: "Loading posts...",
        addNewPost: "Add New Post",
        editPost: "Edit Post",
        apiKeysBtn: "Content API Keys",
        titleHeader: "Title",
        typeHeader: "Type",
        langHeader: "Lang",
        status: "Status",
        createdAt: "Created At",
        actions: "Actions",
        noPosts: "No posts found for this filter.",
        published: "Published",
        draft: "Draft",
        publishAction: "Publish",
        unpublishAction: "Unpublish",
        allTypes: "All types",
        allStatus: "All statuses",
        confirmDeleteTitle: "Are you sure?",
        confirmDeleteDesc: "This action cannot be undone. This will permanently delete the post.",
        cancel: "Cancel",
        confirm: "Confirm",
        postDeleted: "Post deleted.",
        errorDeleting: "Error deleting post.",
        statusUpdated: "Status updated.",
    }
};

export default function BlogManagementPage() {
    const { language } = useLanguage();
    const c = content[language];
    const router = useRouter();
    const { toast } = useToast();

    const [user, loadingAuth] = useAuthState(auth);
    const [userIsAdmin, setUserIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);
    const [posts, setPosts] = useState<BlogPost[]>([]);
    const [typeFilter, setTypeFilter] = useState<string>('all');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
    
    useEffect(() => {
        if (loadingAuth) return;
        if (!user) {
            router.push('/login');
            return;
        }

        let unsubscribe = () => {};

        const checkAdminAndFetchData = async () => {
            const isAdm = await isAdmin(user.uid);
            setUserIsAdmin(isAdm);
            if (isAdm) {
                 unsubscribe = getBlogPosts((posts) => {
                    setPosts(posts);
                    setLoading(false);
                });
            } else {
                setLoading(false);
            }
        };

        checkAdminAndFetchData();
        
        return () => {
            unsubscribe();
        };

    }, [user, loadingAuth, router]);

    const handleDelete = async (postId: string) => {
        try {
            await deleteBlogPost(postId);
            toast({ title: c.postDeleted });
        } catch(e) {
            console.error(e);
            toast({ variant: 'destructive', title: 'Error', description: c.errorDeleting });
        }
    };

    const handleTogglePublish = async (post: BlogPost) => {
        if (!post.id) return;
        try {
            const nextPublished = !post.isPublished;
            const now = Timestamp.now();
            await updateBlogPost(post.id, {
                isPublished: nextPublished,
                status: nextPublished ? 'published' : 'draft',
                updatedAt: now,
                ...(nextPublished && !post.publishedAt ? { publishedAt: now } : {}),
            });
            toast({ title: c.statusUpdated });
        } catch (e) {
            console.error(e);
            toast({ variant: 'destructive', title: 'Error', description: c.errorDeleting });
        }
    };

    const handleOpenForm = (post: BlogPost | null = null) => {
        setSelectedPost(post);
        setIsFormOpen(true);
    };

    const filteredPosts = posts.filter((post) => {
        const postType = post.type || 'blog';
        const postStatus = post.isPublished || post.status === 'published' ? 'published' : 'draft';
        if (typeFilter !== 'all' && postType !== typeFilter) return false;
        if (statusFilter !== 'all' && postStatus !== statusFilter) return false;
        return true;
    });

    if (loadingAuth || loading) {
        return (
            <div className="flex-grow flex items-center justify-center p-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        );
    }

    if (!userIsAdmin) {
         return (
            <div className="flex-grow flex flex-col items-center justify-center p-4 text-center">
                <Card className="max-w-md">
                    <CardHeader>
                        <CardTitle>{c.accessDenied}</CardTitle>
                        <CardDescription>{c.noAccess}</CardDescription>
                    </CardHeader>
                    <CardContent>
                       <Button asChild><Link href="/">{c.goHome}</Link></Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10">
                <header className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 sm:mb-6 gap-4">
                    <div>
                        <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
                        <p className="text-muted-foreground mt-2 text-lg max-w-2xl">{c.description}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" asChild>
                            <Link href="/admin/api-keys">{c.apiKeysBtn}</Link>
                        </Button>
                        <Button onClick={() => handleOpenForm()}>
                            <PlusCircle className="mr-2 h-4 w-4" />{c.addNewPost}
                        </Button>
                    </div>
                </header>

                <div className="flex flex-wrap gap-3 mb-4">
                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                        <SelectTrigger className="w-[160px]">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">{c.allTypes}</SelectItem>
                            <SelectItem value="blog">Blog</SelectItem>
                            <SelectItem value="news">News</SelectItem>
                            <SelectItem value="faq">FAQ</SelectItem>
                            <SelectItem value="khutbah">Khutbah</SelectItem>
                        </SelectContent>
                    </Select>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-[170px]">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">{c.allStatus}</SelectItem>
                            <SelectItem value="draft">{c.draft}</SelectItem>
                            <SelectItem value="published">{c.published}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <Card>
                    <CardContent className="p-0 overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[38%]">{c.titleHeader}</TableHead>
                                    <TableHead>{c.typeHeader}</TableHead>
                                    <TableHead>{c.langHeader}</TableHead>
                                    <TableHead>{c.status}</TableHead>
                                    <TableHead>{c.createdAt}</TableHead>
                                    <TableHead className="text-right w-[18%]">{c.actions}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredPosts.length > 0 ? (
                                    filteredPosts.map(post => {
                                        const postType = post.type || 'blog';
                                        const isPub = Boolean(post.isPublished || post.status === 'published');
                                        return (
                                        <TableRow key={post.id}>
                                            <TableCell className="font-semibold">
                                                <div dir="auto">{post.title}</div>
                                                <div className="text-xs font-normal text-muted-foreground mt-0.5 flex flex-wrap gap-2">
                                                    <span>/{post.slug}</span>
                                                    {post.category && <span>· {post.category}</span>}
                                                    {post.createdBySource === 'api' && (
                                                        <Badge variant="outline" className="text-[10px] py-0 px-1.5">API</Badge>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline">{TYPE_LABELS[postType]}</Badge>
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-xs font-mono uppercase">{post.language || 'de'}</span>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={isPub ? "default" : "secondary"}>
                                                    {isPub ? c.published : c.draft}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-sm whitespace-nowrap">
                                                {post.createdAt?.toDate ? format(post.createdAt.toDate(), 'PP') : '-'}
                                            </TableCell>
                                            <TableCell className="text-right whitespace-nowrap space-x-1">
                                                <Button variant="outline" size="sm" onClick={() => handleTogglePublish(post)}>
                                                    {isPub ? c.unpublishAction : c.publishAction}
                                                </Button>
                                                <Button variant="ghost" size="icon" onClick={() => handleOpenForm(post)}><Edit className="h-4 w-4" /></Button>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>{c.confirmDeleteTitle}</AlertDialogTitle>
                                                            <AlertDialogDescription>{c.confirmDeleteDesc}</AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>{c.cancel}</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => handleDelete(post.id!)}>{c.confirm}</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </TableCell>
                                        </TableRow>
                                        );
                                    })
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-24 text-center">{c.noPosts}</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
             <DialogContent className="sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle>{selectedPost ? c.editPost : c.addNewPost}</DialogTitle>
                </DialogHeader>
                <BlogPostForm post={selectedPost} onFinished={() => setIsFormOpen(false)} />
            </DialogContent>
        </Dialog>
    );
}
