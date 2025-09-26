
"use client"

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useLanguage } from '@/components/language-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { addAd, updateAd, type Ad } from '@/lib/ads';
import { Textarea } from '../ui/textarea';
import { Checkbox } from '../ui/checkbox';
import { ScrollArea } from '../ui/scroll-area';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Switch } from '../ui/switch';

const adPlacements = [
    'homepage-top-banner', 'homepage-bottom', 'quran-page-bottom', 
    'hadith-page-bottom', 'feature-page-top-banner', 'feature-page-bottom',
    'prophets-page-banner', 'sahaba-page-banner', 'dua-page-banner',
    'stories-page-inline', 'prayer-times-bottom', 'zakat-calculator-bottom',
    'tasbih-counter-bottom', 'hisnul-muslim-top', 'prophetic-medicine-inline',
    'reverts-corner-banner', 'islamic-art-page-banner'
];

const content = {
    de: {
        titleLabel: "Titel (optional)",
        descriptionLabel: "Beschreibung (optional)",
        slotIdsLabel: "Platzierungen (Slot IDs)",
        linkUrlLabel: "Link URL",
        actionButtonLabel: "Aktions-Button Text",
        imageUrlLabel: "Bild-URL",
        imageUrlPlaceholder: "https://example.com/image.png",
        videoUrlLabel: "Video-URL (optional)",
        createAd: "Anzeige erstellen",
        updateAd: "Anzeige aktualisieren",
        creatingAd: "Wird erstellt...",
        updatingAd: "Wird aktualisiert...",
        adCreated: "Anzeige erfolgreich erstellt",
        adUpdated: "Anzeige erfolgreich aktualisiert",
        errorCreating: "Fehler beim Erstellen der Anzeige",
        errorUpdating: "Fehler beim Aktualisieren der Anzeige",
        activeLabel: "Anzeige ist aktiv",
        activeDescription: "Schalte die Anzeige auf der Website sichtbar."
    },
    en: {
        titleLabel: "Title (optional)",
        descriptionLabel: "Description (optional)",
        slotIdsLabel: "Placements (Slot IDs)",
        linkUrlLabel: "Link URL",
        actionButtonLabel: "Action Button Text",
        imageUrlLabel: "Image URL",
        imageUrlPlaceholder: "https://example.com/image.png",
        videoUrlLabel: "Video URL (optional)",
        createAd: "Create Ad",
        updateAd: "Update Ad",
        creatingAd: "Creating...",
        updatingAd: "Updating...",
        adCreated: "Ad created successfully",
        adUpdated: "Ad updated successfully",
        errorCreating: "Error creating ad",
        errorUpdating: "Error updating ad",
        activeLabel: "Ad is Active",
        activeDescription: "Make the ad visible on the site."
    }
}

const formSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  slotIds: z.array(z.string()).min(1, "At least one placement is required."),
  linkUrl: z.string().url({ message: "Please enter a valid URL." }),
  actionButtonText: z.string().min(1, "Button text is required."),
  imageUrl: z.string().url("A valid image URL is required if no video is provided.").optional().or(z.literal('')),
  videoUrl: z.string().url("A valid video URL is required if no image is provided.").optional().or(z.literal('')),
  active: z.boolean().default(true),
}).refine(data => data.imageUrl || data.videoUrl, {
    message: "Either an Image URL or a Video URL must be provided.",
    path: ["imageUrl"],
});


interface AddAdFormProps {
    ad?: Ad | null;
    onFinished: () => void;
}

export function AddAdForm({ ad, onFinished }: AddAdFormProps) {
    const { language } = useLanguage();
    const c = content[language];
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: ad?.title || "",
            description: ad?.description || "",
            slotIds: ad?.slotIds || [],
            linkUrl: ad?.linkUrl || "",
            actionButtonText: ad?.actionButtonText || "",
            imageUrl: ad?.imageUrl || "",
            videoUrl: ad?.videoUrl || "",
            active: ad?.active ?? true,
        },
    });

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
       setIsSubmitting(true);
       try {
           const adData = {
               ...values,
               type: values.videoUrl ? 'video' : 'image',
           } as Omit<Ad, 'id' | 'createdAt'>;

           if (ad && ad.id) {
               await updateAd(ad.id, adData);
               toast({ title: c.adUpdated });
           } else {
               await addAd(adData);
               toast({ title: c.adCreated });
           }

           form.reset();
           onFinished();

       } catch (error) {
           console.error("Error saving ad:", error);
           toast({
               variant: 'destructive',
               title: 'Error',
               description: ad ? c.errorUpdating : c.errorCreating,
           });
       } finally {
           setIsSubmitting(false);
       }
   };
    
    return (
        <Form {...form}>
            <ScrollArea className="h-[70vh] pr-6">
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                     <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{c.titleLabel}</FormLabel>
                                <FormControl>
                                    <Input {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{c.descriptionLabel}</FormLabel>
                                <FormControl>
                                    <Textarea {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="linkUrl"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{c.linkUrlLabel}</FormLabel>
                                <FormControl>
                                    <Input type="url" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="actionButtonText"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{c.actionButtonLabel}</FormLabel>
                                <FormControl>
                                    <Input {...field} />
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
                                <FormLabel>{c.imageUrlLabel}</FormLabel>
                                <FormControl>
                                    <Input type="url" placeholder={c.imageUrlPlaceholder} {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="videoUrl"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{c.videoUrlLabel}</FormLabel>
                                <FormControl>
                                    <Input type="url" placeholder="https://example.com/video.mp4" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="active"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                <div className="space-y-0.5">
                                    <FormLabel>{c.activeLabel}</FormLabel>
                                    <FormDescription>{c.activeDescription}</FormDescription>
                                </div>
                                <FormControl>
                                    <Switch
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="slotIds"
                        render={() => (
                            <FormItem>
                                <div className="mb-4">
                                <FormLabel className="text-base">{c.slotIdsLabel}</FormLabel>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    {adPlacements.map((item) => (
                                        <FormField
                                        key={item}
                                        control={form.control}
                                        name="slotIds"
                                        render={({ field }) => {
                                            return (
                                            <FormItem
                                                key={item}
                                                className="flex flex-row items-start space-x-3 space-y-0"
                                            >
                                                <FormControl>
                                                <Checkbox
                                                    checked={field.value?.includes(item)}
                                                    onCheckedChange={(checked) => {
                                                    return checked
                                                        ? field.onChange([...field.value, item])
                                                        : field.onChange(
                                                            field.value?.filter(
                                                            (value) => value !== item
                                                            )
                                                        )
                                                    }}
                                                />
                                                </FormControl>
                                                <FormLabel className="text-sm font-normal">
                                                {item}
                                                </FormLabel>
                                            </FormItem>
                                            )
                                        }}
                                        />
                                    ))}
                                </div>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                    
                    <Button type="submit" className="w-full !mt-6" disabled={isSubmitting}>
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                {ad ? c.updatingAd : c.creatingAd}
                            </>
                        ) : (ad ? c.updateAd : c.createAd)}
                    </Button>
                </form>
            </ScrollArea>
        </Form>
    );
}
