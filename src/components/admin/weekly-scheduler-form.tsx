
"use client"

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { addDailyContent, type DailyContentItem, type DailyContentType } from '@/lib/daily-content';
import { ScrollArea } from '../ui/scroll-area';
import { Timestamp } from 'firebase/firestore';
import { addDays, format } from 'date-fns';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';

const daySchema = z.object({
  publishDate: z.date(),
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
});

const formSchema = z.object({
  days: z.array(daySchema).length(7),
});

interface WeeklySchedulerFormProps {
    contentType: DailyContentType;
    onFinished: () => void;
}

const generateInitialDays = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Array.from({ length: 7 }, (_, i) => ({
        publishDate: addDays(today, i + 1), // Start from tomorrow
        text_de: '', text_en: '', arabic: '', surah_de: '', surah_en: '', reference: '',
        author_de: '', author_en: '', title_de: '', title_en: '', content_de: '', content_en: '',
        source_de: '', source_en: ''
    }));
}

export function WeeklySchedulerForm({ contentType, onFinished }: WeeklySchedulerFormProps) {
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            days: generateInitialDays()
        },
    });

    const { fields } = useFieldArray({
        control: form.control,
        name: "days"
    });

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
       setIsSubmitting(true);
       try {
           const promises = values.days.map(dayData => {
               const cleanedData = Object.fromEntries(
                    Object.entries({
                        ...dayData,
                        publishDate: Timestamp.fromDate(dayData.publishDate),
                    }).filter(([, value]) => value !== '' && value !== undefined && value !== null)
               );
               // Ensure there is some content
               if(Object.keys(cleanedData).length > 1) {
                  return addDailyContent(contentType, cleanedData as any);
               }
               return Promise.resolve();
           });

           await Promise.all(promises);

           toast({ title: 'Week scheduled successfully' });
           form.reset();
           onFinished();

       } catch (error) {
           console.error("Error scheduling week:", error);
           toast({ variant: 'destructive', title: 'Error', description: 'Could not schedule the week.' });
       } finally {
           setIsSubmitting(false);
       }
   };
   
   const renderFieldsForDay = (index: number) => {
        switch(contentType) {
            case 'verse':
                return <>
                    <FormField control={form.control} name={`days.${index}.arabic`} render={({ field }) => (<FormItem><FormLabel>Arabic Text</FormLabel><FormControl><Textarea {...field} /></FormControl></FormItem>)} />
                    <FormField control={form.control} name={`days.${index}.text_de`} render={({ field }) => (<FormItem><FormLabel>German Translation</FormLabel><FormControl><Textarea {...field} /></FormControl></FormItem>)} />
                    <FormField control={form.control} name={`days.${index}.text_en`} render={({ field }) => (<FormItem><FormLabel>English Translation</FormLabel><FormControl><Textarea {...field} /></FormControl></FormItem>)} />
                    <div className="grid grid-cols-3 gap-2">
                        <FormField control={form.control} name={`days.${index}.surah_de`} render={({ field }) => (<FormItem><FormLabel>Surah (DE)</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>)} />
                        <FormField control={form.control} name={`days.${index}.surah_en`} render={({ field }) => (<FormItem><FormLabel>Surah (EN)</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>)} />
                        <FormField control={form.control} name={`days.${index}.reference`} render={({ field }) => (<FormItem><FormLabel>Reference</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>)} />
                    </div>
                </>
            case 'hadith':
            case 'quote':
                 return <>
                    {contentType === 'hadith' && <FormField control={form.control} name={`days.${index}.arabic`} render={({ field }) => (<FormItem><FormLabel>Arabic (Optional)</FormLabel><FormControl><Textarea {...field} /></FormControl></FormItem>)} />}
                    <FormField control={form.control} name={`days.${index}.text_de`} render={({ field }) => (<FormItem><FormLabel>Text (DE)</FormLabel><FormControl><Textarea {...field} /></FormControl></FormItem>)} />
                    <FormField control={form.control} name={`days.${index}.text_en`} render={({ field }) => (<FormItem><FormLabel>Text (EN)</FormLabel><FormControl><Textarea {...field} /></FormControl></FormItem>)} />
                     <div className="grid grid-cols-3 gap-2">
                        <FormField control={form.control} name={`days.${index}.author_de`} render={({ field }) => (<FormItem><FormLabel>Author (DE)</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>)} />
                        <FormField control={form.control} name={`days.${index}.author_en`} render={({ field }) => (<FormItem><FormLabel>Author (EN)</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>)} />
                        {contentType === 'hadith' && <FormField control={form.control} name={`days.${index}.reference`} render={({ field }) => (<FormItem><FormLabel>Reference</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>)} />}
                    </div>
                </>
            case 'prophet-post':
                return <>
                    <FormField control={form.control} name={`days.${index}.title_de`} render={({ field }) => (<FormItem><FormLabel>Title (DE)</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>)} />
                    <FormField control={form.control} name={`days.${index}.title_en`} render={({ field }) => (<FormItem><FormLabel>Title (EN)</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>)} />
                    <FormField control={form.control} name={`days.${index}.content_de`} render={({ field }) => (<FormItem><FormLabel>Content (DE)</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl></FormItem>)} />
                    <FormField control={form.control} name={`days.${index}.content_en`} render={({ field }) => (<FormItem><FormLabel>Content (EN)</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl></FormItem>)} />
                     <div className="grid grid-cols-2 gap-2">
                        <FormField control={form.control} name={`days.${index}.source_de`} render={({ field }) => (<FormItem><FormLabel>Source (DE)</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>)} />
                        <FormField control={form.control} name={`days.${index}.source_en`} render={({ field }) => (<FormItem><FormLabel>Source (EN)</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>)} />
                    </div>
                </>
            default: return null;
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <ScrollArea className="h-[60vh] pr-4">
                    <div className="space-y-6">
                        {fields.map((field, index) => (
                           <Card key={field.id}>
                               <CardHeader>
                                   <CardTitle>{format(field.publishDate, "EEEE, dd. MMMM")}</CardTitle>
                               </CardHeader>
                               <CardContent className="space-y-2">
                                   {renderFieldsForDay(index)}
                               </CardContent>
                           </Card>
                        ))}
                    </div>
                </ScrollArea>
                <div className="pt-4">
                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                        {isSubmitting ? (
                            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving Week...</>
                        ) : 'Save All 7 Days'}
                    </Button>
                </div>
            </form>
        </Form>
    );
}

