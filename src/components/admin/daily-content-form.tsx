
"use client"

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Calendar as CalendarIcon, Loader2 } from 'lucide-react';
import { addDailyContent, updateDailyContent, type DailyContentItem, type DailyContentType } from '@/lib/daily-content';
import { ScrollArea } from '../ui/scroll-area';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Calendar } from '../ui/calendar';
import { Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const formSchema = z.object({
  publishDate: z.date({ required_error: "A publish date is required."}),
  text_de: z.string().optional(),
  text_en: z.string().optional(),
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
}).refine(data => data.text_de || data.text_en || data.content_de || data.content_en, {
    message: "At least one text or content field must be filled.",
    path: ['text_de'] // you can pick any field here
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
            publishDate: contentItem?.publishDate?.toDate() || new Date(),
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
                ...values,
                publishDate: Timestamp.fromDate(values.publishDate),
           };
           
           // Clean up undefined/empty fields before saving
           const cleanedData = Object.fromEntries(
                Object.entries(dataToSave).filter(([, value]) => value !== '' && value !== undefined && value !== null)
           );

           if (contentItem) {
               await updateDailyContent(contentType, contentItem.id!, cleanedData);
               toast({ title: 'Item updated successfully' });
           } else {
               await addDailyContent(contentType, cleanedData as any);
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
                     <FormField
                        control={form.control}
                        name="publishDate"
                        render={({ field }) => (
                            <FormItem className="flex flex-col">
                            <FormLabel>Publish Date</FormLabel>
                            <Popover>
                                <PopoverTrigger asChild>
                                <FormControl>
                                    <Button
                                    variant={"outline"}
                                    className={cn(
                                        "w-full pl-3 text-left font-normal",
                                        !field.value && "text-muted-foreground"
                                    )}
                                    >
                                    {field.value ? (
                                        format(field.value, "PPP")
                                    ) : (
                                        <span>Pick a date</span>
                                    )}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                    </Button>
                                </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    mode="single"
                                    selected={field.value}
                                    onSelect={field.onChange}
                                    disabled={(date) =>
                                        date < new Date(new Date().setDate(new Date().getDate() - 1)) // disable past dates
                                    }
                                    initialFocus
                                />
                                </PopoverContent>
                            </Popover>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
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
