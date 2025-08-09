
"use client"

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { addBlogPost, updateBlogPost, type BlogPost } from '@/lib/blog';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '../ui/scroll-area';

const formSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters."),
  slug: z.string().min(3, "Slug is required.").regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug can only contain lowercase letters, numbers, and hyphens."),
  author: z.string().min(3, "Author name is required."),
  content: z.string().min(50, "Content must be at least 50 characters."),
  imageUrl: z.string().url("Must be a valid URL.").optional().or(z.literal('')),
  isPublished: z.boolean().default(false),
});

interface BlogPostFormProps {
    post?: BlogPost | null;
    onFinished: () => void;
}

export function BlogPostForm({ post, onFinished }: BlogPostFormProps) {
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: post?.title || "",
            slug: post?.slug || "",
            author: post?.author || "",
            content: post?.content || "",
            imageUrl: post?.imageUrl || "",
            isPublished: post?.isPublished || false,
        },
    });

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
       setIsSubmitting(true);
       try {
           if (post) {
               await updateBlogPost(post.id!, values);
               toast({ title: 'Post updated successfully' });
           } else {
               await addBlogPost(values);
               toast({ title: 'Post created successfully' });
           }
           form.reset();
           onFinished();

       } catch (error) {
           console.error("Error saving blog post:", error);
           toast({ variant: 'destructive', title: 'Error', description: 'Could not save the blog post.' });
       } finally {
           setIsSubmitting(false);
       }
   };

    return (
        <Form {...form}>
            <ScrollArea className="h-[70vh] pr-6">
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField control={form.control} name="title" render={({ field }) => (<FormItem> <FormLabel>Title</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem>)} />
                    <FormField control={form.control} name="slug" render={({ field }) => (<FormItem> <FormLabel>Slug</FormLabel> <FormControl><Input {...field} /></FormControl> <FormDescription>This is the URL-friendly version of the title (e.g., &apos;my-first-post&apos;).</FormDescription> <FormMessage /> </FormItem>)} />
                    <FormField control={form.control} name="author" render={({ field }) => (<FormItem> <FormLabel>Author</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem>)} />
                    <FormField control={form.control} name="imageUrl" render={({ field }) => (<FormItem> <FormLabel>Header Image URL (optional)</FormLabel> <FormControl><Input placeholder="https://example.com/image.png" {...field} /></FormControl> <FormMessage /> </FormItem>)} />
                    <FormField control={form.control} name="content" render={({ field }) => (<FormItem> <FormLabel>Content</FormLabel> <FormControl><Textarea rows={15} {...field} /></FormControl> <FormDescription>You can use Markdown for formatting.</FormDescription> <FormMessage /> </FormItem>)} />
                    <FormField control={form.control} name="isPublished" render={({ field }) => (<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm"><div className="space-y-0.5"><FormLabel>Publish</FormLabel><FormDescription>Make this post visible to the public.</FormDescription></div><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>)} />

                    <Button type="submit" className="w-full !mt-6" disabled={isSubmitting}>
                        {isSubmitting ? ( <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> ) : (post ? 'Update Post' : 'Create Post')}
                    </Button>
                </form>
            </ScrollArea>
        </Form>
    );
}
