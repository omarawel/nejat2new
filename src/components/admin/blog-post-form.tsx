"use client"

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { addBlogPost, updateBlogPost, type BlogPost } from '@/lib/blog';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '../ui/scroll-area';
import { Timestamp } from 'firebase/firestore';

const formSchema = z.object({
  type: z.enum(['blog', 'news', 'faq', 'khutbah']).default('blog'),
  language: z.enum(['de', 'en']).default('de'),
  title: z.string().min(2, 'Title must be at least 2 characters.').max(300),
  slug: z
    .string()
    .min(2, 'Slug is required.')
    .max(200)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug can only contain lowercase letters, numbers, and hyphens.'),
  author: z.string().min(1, 'Author name is required.').max(150),
  speaker: z.string().max(200).optional().or(z.literal('')),
  category: z.string().max(100).optional().or(z.literal('')),
  tags: z.string().max(1200).optional().or(z.literal('')),
  excerpt: z.string().max(1000).optional().or(z.literal('')),
  imageUrl: z.string().url('Must be a valid URL.').optional().or(z.literal('')),
  content: z.string().min(10, 'Content must be at least 10 characters.').max(200000),
  sources: z.string().max(5000).optional().or(z.literal('')),
  translationGroupId: z
    .string()
    .max(128)
    .regex(/^[a-zA-Z0-9_-]*$/, 'Only letters, numbers, hyphens, and underscores.')
    .optional()
    .or(z.literal('')),
  seoTitle: z.string().max(160).optional().or(z.literal('')),
  metaDescription: z.string().max(320).optional().or(z.literal('')),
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
      type: post?.type || 'blog',
      language: post?.language || 'de',
      title: post?.title || '',
      slug: post?.slug || '',
      author: post?.author || 'Nejat Pro Redaktion',
      speaker: post?.speaker || '',
      category: post?.category || '',
      tags: Array.isArray(post?.tags) ? post!.tags.join(', ') : '',
      excerpt: post?.excerpt || '',
      imageUrl: post?.coverImageUrl || post?.imageUrl || '',
      content: post?.body || post?.content || '',
      sources: Array.isArray(post?.sources) ? post!.sources.join('\n') : '',
      translationGroupId: post?.translationGroupId || '',
      seoTitle: post?.seoTitle || '',
      metaDescription: post?.metaDescription || '',
      isPublished: post?.isPublished || post?.status === 'published' || false,
    },
  });

  const selectedType = form.watch('type');

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);
    try {
      const tags = (values.tags || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 20);
      const sources = (values.sources || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 30);
      const imageUrl = values.imageUrl?.trim() || '';
      const status = values.isPublished ? 'published' : 'draft';
      const now = Timestamp.now();

      const payload: Partial<BlogPost> & {
        slug: string;
        title: string;
        content: string;
        author: string;
        isPublished: boolean;
      } = {
        type: values.type,
        language: values.language,
        title: values.title.trim(),
        slug: values.slug.trim(),
        author: values.author.trim(),
        speaker: values.speaker?.trim() || null,
        category: values.category?.trim() || null,
        tags,
        excerpt: values.excerpt?.trim() || '',
        imageUrl,
        coverImageUrl: imageUrl || null,
        content: values.content,
        body: values.content,
        sources,
        translationGroupId: values.translationGroupId?.trim() || null,
        seoTitle: values.seoTitle?.trim() || null,
        metaDescription: values.metaDescription?.trim() || null,
        status,
        isPublished: values.isPublished,
        updatedAt: now,
        ...(values.isPublished && !post?.publishedAt ? { publishedAt: now } : {}),
      };

      if (post?.id) {
        await updateBlogPost(post.id, payload);
        toast({ title: 'Beitrag aktualisiert / Post updated' });
      } else {
        await addBlogPost({
          ...payload,
          createdBySource: 'admin',
        });
        toast({ title: 'Beitrag erstellt / Post created' });
      }
      form.reset();
      onFinished();
    } catch (error) {
      console.error('Error saving blog post:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not save the post.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <ScrollArea className="h-[72vh] pr-6">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Typ / Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="blog">Blog / Wissen</SelectItem>
                      <SelectItem value="news">News</SelectItem>
                      <SelectItem value="faq">FAQ</SelectItem>
                      <SelectItem value="khutbah">Khutbah</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="language"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sprache / Language</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="de">Deutsch (DE)</SelectItem>
                      <SelectItem value="en">English (EN)</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Titel / Title</FormLabel>
                <FormControl>
                  <Input dir="auto" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="slug"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Slug</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormDescription>e.g. mein-artikel</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="author"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Autor / Author</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {selectedType === 'khutbah' && (
            <FormField
              control={form.control}
              name="speaker"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Redner / Speaker (Khutbah)</FormLabel>
                  <FormControl>
                    <Input placeholder="Imam / Redner" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Kategorie / Category</FormLabel>
                  <FormControl>
                    <Input placeholder="z. B. Gebet, Ramadan, Ethik" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="tags"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tags (kommagetrennt)</FormLabel>
                  <FormControl>
                    <Input placeholder="islam, gebet, sunnah" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="excerpt"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Kurzbeschreibung / Excerpt</FormLabel>
                <FormControl>
                  <Textarea rows={2} dir="auto" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="imageUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Titelbild-URL / Cover Image URL (optional)</FormLabel>
                <FormControl>
                  <Input placeholder="https://..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Inhalt / Body (Markdown oder HTML, RTL/Arabisch unterstützt)</FormLabel>
                <FormControl>
                  <Textarea rows={12} dir="auto" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="sources"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quellen / Sources (eine pro Zeile)</FormLabel>
                <FormControl>
                  <Textarea
                    rows={3}
                    placeholder={'Sahih al-Bukhari 13\nKoran 2:183'}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="translationGroupId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Translation Group ID (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="z. B. ramadan-guide-2026" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="seoTitle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>SEO-Titel (optional)</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="metaDescription"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Meta-Beschreibung (optional)</FormLabel>
                <FormControl>
                  <Textarea rows={2} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="isPublished"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                <div className="space-y-0.5">
                  <FormLabel>Veröffentlichen / Publish</FormLabel>
                  <FormDescription>Öffentlich sichtbar schalten.</FormDescription>
                </div>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full !mt-6" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
              </>
            ) : post ? (
              'Update Post'
            ) : (
              'Create Post'
            )}
          </Button>
        </form>
      </ScrollArea>
    </Form>
  );
}
