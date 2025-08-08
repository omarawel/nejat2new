
"use client"

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useLanguage } from '@/components/language-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { addDailyContent, updateDailyContent, type DailyContentItem, type DailyContentType } from '@/lib/daily-content';
import { ScrollArea } from '../ui/scroll-area';

const formSchema = z.object({
  text_de: z.string().min(1, 'German text is required.'),
  text_en: z.string().min(1, 'English text is required.'),
  arabic: z.string().optional(),
  surah_de: z.string().optional(),
  surah_en: z.string().optional(),
  reference: z.string().optional(),
  author_de: z.string().optional(),
  author_en: z.string().optional(),
  title_de: z.string().optional(),
  title_en: z.string().optional(),
  content_de: z.string().optional(),
  content_en: z.string().optional(),
  source_de: z.string().optional(),
  source_en: z.string().optional(),
});

interface DailyContentFormProps {
    contentType: DailyContentType;
    contentItem?: DailyContentItem | null;
    onFinished: () => void;
}

export function DailyContentForm({ contentType, contentItem, onFinished }: DailyContentFormProps) {
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            text_de: contentItem?.text_de || "",
            text_en: contentItem?.text_en || "",
            arabic: contentItem?.arabic || "",
            surah_de: contentItem?.surah_de || "",
            surah_en: contentItem?.surah_en || "",
            reference: contentItem?.reference || "",
            author_de: contentItem?.author_de || "",
            author_en: contentItem?.author_en || "",
            title_de: contentItem?.title_de || "",
            title_en: contentItem?.title_en || "",
            content_de: contentItem?.content_de || "",
            content_en: contentItem?.content_en || "",
            source_de: contentItem?.source_de || "",
            source_en: contentItem?.source_en || "",
        },
    });

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
       setIsSubmitting(true);
       try {
           const dataToSave = {
                text_de: values.text_de,
                text_en: values.text_en,
                ...(values.arabic && { arabic: values.arabic }),
                ...(values.surah_de && { surah_de: values.surah_de }),
                ...(values.surah_en && { surah_en: values.surah_en }),
                ...(values.reference && { reference: values.reference }),
                ...(values.author_de && { author_de: values.author_de }),
                ...(values.author_en && { author_en: values.author_en }),
                ...(values.title_de && { title_de: values.title_de }),
                ...(values.title_en && { title_en: values.title_en }),
                ...(values.content_de && { content_de: values.content_de }),
                ...(values.content_en && { content_en: values.content_en }),
                ...(values.source_de && { source_de: values.source_de }),
                ...(values.source_en && { source_en: values.source_en }),
           };

           if (contentItem) {
               await updateDailyContent(contentType, contentItem.id!, dataToSave);
               toast({ title: 'Item updated successfully' });
           } else {
               await addDailyContent(contentType, dataToSave as any);
               toast({ title: 'Item created successfully' });
           }
           form.reset();
           onFinished();

       } catch (error) {
           console.error("Error saving content:", error);
           toast({ variant: 'destructive', title: 'Error', description: 'Could not save the item.' });
       } finally {
           setIsSubmitting(false);
       }
   };
   
    const renderFields = () => {
        switch(contentType) {
            case 'verse':
                return <>
                    <FormField control={form.control} name="arabic" render={({ field }) => (<FormItem><FormLabel>Arabic Text</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="text_de" render={({ field }) => (<FormItem><FormLabel>German Translation</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="text_en" render={({ field }) => (<FormItem><FormLabel>English Translation</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="surah_de" render={({ field }) => (<FormItem><FormLabel>Surah (German)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="surah_en" render={({ field }) => (<FormItem><FormLabel>Surah (English)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="reference" render={({ field }) => (<FormItem><FormLabel>Reference (e.g., 2:255)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                </>
            case 'hadith':
            case 'quote':
                 return <>
                    {contentType === 'hadith' && <FormField control={form.control} name="arabic" render={({ field }) => (<FormItem><FormLabel>Arabic Text (optional)</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />}
                    <FormField control={form.control} name="text_de" render={({ field }) => (<FormItem><FormLabel>Text (German)</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="text_en" render={({ field }) => (<FormItem><FormLabel>Text (English)</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="author_de" render={({ field }) => (<FormItem><FormLabel>Author/Narrator (German)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="author_en" render={({ field }) => (<FormItem><FormLabel>Author/Narrator (English)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    {contentType === 'hadith' && <FormField control={form.control} name="reference" render={({ field }) => (<FormItem><FormLabel>Reference</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />}
                </>
            case 'prophet-post':
                return <>
                    <FormField control={form.control} name="title_de" render={({ field }) => (<FormItem><FormLabel>Title (German)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="title_en" render={({ field }) => (<FormItem><FormLabel>Title (English)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="content_de" render={({ field }) => (<FormItem><FormLabel>Content (German)</FormLabel><FormControl><Textarea rows={5} {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="content_en" render={({ field }) => (<FormItem><FormLabel>Content (English)</FormLabel><FormControl><Textarea rows={5} {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="source_de" render={({ field }) => (<FormItem><FormLabel>Source (German)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="source_en" render={({ field }) => (<FormItem><FormLabel>Source (English)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                </>
            default:
                return null;
        }
    }

    return (
        <Form {...form}>
            <ScrollArea className="h-[70vh] pr-6">
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    {renderFields()}
                    <Button type="submit" className="w-full !mt-6" disabled={isSubmitting}>
                        {isSubmitting ? (
                            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                        ) : (contentItem ? 'Update Item' : 'Create Item')}
                    </Button>
                </form>
            </ScrollArea>
        </Form>
    );
}
