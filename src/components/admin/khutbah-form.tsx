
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
import { updateWeeklyKhutbah, Khutbah } from '@/lib/khutbah';

const content = {
    de: {
        titleLabel: "Titel",
        speakerLabel: "Sprecher/Imam",
        dateLabel: "Datum",
        summaryLabel: "Zusammenfassung",
        keyPointsLabel: "Wichtige Punkte (eins pro Zeile)",
        videoUrlLabel: "Video-URL (optional)",
        saveButton: "Khutbah speichern",
        savingButton: "Wird gespeichert...",
        success: "Khutbah erfolgreich aktualisiert",
        error: "Fehler beim Speichern der Khutbah",
    },
    en: {
        titleLabel: "Title",
        speakerLabel: "Speaker/Imam",
        dateLabel: "Date",
        summaryLabel: "Summary",
        keyPointsLabel: "Key Points (one per line)",
        videoUrlLabel: "Video URL (optional)",
        saveButton: "Save Khutbah",
        savingButton: "Saving...",
        success: "Khutbah updated successfully",
        error: "Error saving Khutbah",
    }
}

const formSchema = z.object({
  title: z.string().min(5, "Title is too short"),
  speaker: z.string().min(3, "Speaker name is required"),
  date: z.string().min(5, "Date is required"),
  summary: z.string().min(20, "Summary is too short"),
  points: z.string().min(10, "Please provide at least one key point."),
  videoUrl: z.string().url("Please enter a valid URL.").optional().or(z.literal('')),
});

interface KhutbahFormProps {
    currentKhutbah: Khutbah | null;
}

export function KhutbahForm({ currentKhutbah }: KhutbahFormProps) {
    const { language } = useLanguage();
    const c = content[language];
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: currentKhutbah?.title || "",
            speaker: currentKhutbah?.speaker || "",
            date: currentKhutbah?.date || "",
            summary: currentKhutbah?.summary || "",
            points: currentKhutbah?.points?.join('\n') || "",
            videoUrl: currentKhutbah?.videoUrl || "",
        },
    });

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setIsSubmitting(true);
        try {
            const khutbahData = {
                ...values,
                points: values.points.split('\n').filter(p => p.trim() !== '')
            };
            await updateWeeklyKhutbah(khutbahData as Omit<Khutbah, 'updatedAt'>);
            toast({ title: c.success });
        } catch (error) {
            console.error("Error saving Khutbah:", error);
            toast({
                variant: 'destructive',
                title: 'Error',
                description: c.error,
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField control={form.control} name="title" render={({ field }) => ( <FormItem> <FormLabel>{c.titleLabel}</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField control={form.control} name="speaker" render={({ field }) => ( <FormItem> <FormLabel>{c.speakerLabel}</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                    <FormField control={form.control} name="date" render={({ field }) => ( <FormItem> <FormLabel>{c.dateLabel}</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                </div>
                 <FormField control={form.control} name="videoUrl" render={({ field }) => ( <FormItem> <FormLabel>{c.videoUrlLabel}</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                <FormField control={form.control} name="summary" render={({ field }) => ( <FormItem> <FormLabel>{c.summaryLabel}</FormLabel> <FormControl><Textarea rows={4} {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                <FormField control={form.control} name="points" render={({ field }) => ( <FormItem> <FormLabel>{c.keyPointsLabel}</FormLabel> <FormControl><Textarea rows={5} {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                
                <Button type="submit" className="w-full !mt-8" disabled={isSubmitting}>
                    {isSubmitting ? ( <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {c.savingButton}</> ) : c.saveButton}
                </Button>
            </form>
        </Form>
    );
}
