
"use client"

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, PlusCircle, Trash2, Edit } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { isAdmin } from '@/lib/admin';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getBlogPosts, deleteBlogPost, type BlogPost } from '@/lib/blog';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { BlogPostForm } from '@/components/admin/blog-post-form';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

const content = {
    de: {
        title: "Blogbeiträge verwalten",
        description: "Erstelle, bearbeite und verwalte alle Blogbeiträge.",
        backToDashboard: "Zurück zum Admin Dashboard",
        accessDenied: "Zugriff verweigert",
        noAccess: "Du hast keine Berechtigung, auf diese Seite zuzugreifen.",
        goHome: "Zur Startseite",
        loading: "Beiträge werden geladen...",
        addNewPost: "Neuen Beitrag hinzufügen",
        editPost: "Beitrag bearbeiten",
        titleHeader: "Titel",
        status: "Status",
        createdAt: "Erstellt am",
        actions: "Aktionen",
        noPosts: "Noch keine Beiträge erstellt. Füge einen neuen hinzu, um zu beginnen.",
        published: "Veröffentlicht",
        draft: "Entwurf",
        confirmDeleteTitle: "Bist du sicher?",
        confirmDeleteDesc: "Diese Aktion kann nicht rückgängig gemacht werden. Dadurch wird der Blogbeitrag dauerhaft gelöscht.",
        cancel: "Abbrechen",
        confirm: "Bestätigen",
        postDeleted: "Beitrag gelöscht.",
        errorDeleting: "Fehler beim Löschen des Beitrags.",
    },
    en: {
        title: "Manage Blog Posts",
        description: "Create, edit, and manage all blog posts.",
        backToDashboard: "Back to Admin Dashboard",
        accessDenied: "Access Denied",
        noAccess: "You do not have permission to access this page.",
        goHome: "Go to Homepage",
        loading: "Loading posts...",
        addNewPost: "Add New Post",
        editPost: "Edit Post",
        titleHeader: "Title",
        status: "Status",
        createdAt: "Created At",
        actions: "Actions",
        noPosts: "No posts created yet. Add a new one to get started.",
        published: "Published",
        draft: "Draft",
        confirmDeleteTitle: "Are you sure?",
        confirmDeleteDesc: "This action cannot be undone. This will permanently delete the blog post.",
        cancel: "Cancel",
        confirm: "Confirm",
        postDeleted: "Post deleted.",
        errorDeleting: "Error deleting post.",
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
    }

    const handleOpenForm = (post: BlogPost | null = null) => {
        setSelectedPost(post);
        setIsFormOpen(true);
    };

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
            <div className="container mx-auto px-4 py-8">
                <header className="flex flex-col sm:flex-row justify-between sm:items-center mb-12 gap-4">
                    <div>
                        <Button asChild variant="ghost" className="mb-4">
                            <Link href="/admin/dashboard"><ArrowLeft className="mr-2 h-4 w-4" />{c.backToDashboard}</Link>
                        </Button>
                        <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
                        <p className="text-muted-foreground mt-2 text-lg max-w-2xl">{c.description}</p>
                    </div>
                     <Button onClick={() => handleOpenForm()}>
                        <PlusCircle className="mr-2 h-4 w-4" />{c.addNewPost}
                    </Button>
                </header>

                <Card>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[50%]">{c.titleHeader}</TableHead>
                                    <TableHead>{c.status}</TableHead>
                                    <TableHead>{c.createdAt}</TableHead>
                                    <TableHead className="text-right w-[15%]">{c.actions}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {posts.length > 0 ? (
                                    posts.map(post => (
                                        <TableRow key={post.id}>
                                            <TableCell className="font-semibold">{post.title}</TableCell>
                                            <TableCell>
                                                <Badge variant={post.isPublished ? "default" : "secondary"}>
                                                    {post.isPublished ? c.published : c.draft}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>{format(post.createdAt.toDate(), 'PP')}</TableCell>
                                            <TableCell className="text-right">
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
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-24 text-center">{c.noPosts}</TableCell>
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
