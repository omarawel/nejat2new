
"use client"

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useLanguage } from '@/components/language-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { updateSubscriptionPlan, type SubscriptionPlan } from '@/lib/subscriptions';
import { ScrollArea } from '../ui/scroll-area';

const content = {
    de: {
        priceIdMonthlyLabel: "Stripe Preis-ID (Monatlich)",
        priceIdYearlyLabel: "Stripe Preis-ID (Jährlich)",
        priceIdPlaceholder: "price_123abc...",
        stripeLinkMonthlyLabel: "Stripe Zahlungslink (Monatlich)",
        stripeLinkYearlyLabel: "Stripe Zahlungslink (Jährlich)",
        stripeLinkPlaceholder: "https://buy.stripe.com/...",
        updateButton: "Plan aktualisieren",
        submittingButton: "Wird gespeichert...",
        successUpdate: "Plan erfolgreich aktualisiert",
        error: "Fehler beim Speichern des Plans",
    },
    en: {
        priceIdMonthlyLabel: "Stripe Price ID (Monthly)",
        priceIdYearlyLabel: "Stripe Price ID (Yearly)",
        priceIdPlaceholder: "price_123abc...",
        stripeLinkMonthlyLabel: "Stripe Payment Link (Monthly)",
        stripeLinkYearlyLabel: "Stripe Payment Link (Yearly)",
        stripeLinkPlaceholder: "https://buy.stripe.com/...",
        updateButton: "Update Plan",
        submittingButton: "Submitting...",
        successUpdate: "Plan updated successfully",
        error: "Error saving plan",
    }
}

const formSchema = z.object({
  priceIds: z.object({
    monthly: z.string().optional().or(z.literal('')),
    yearly: z.string().optional().or(z.literal('')),
  }),
  stripeLinks: z.object({
    monthly: z.string().optional().or(z.literal('')),
    yearly: z.string().optional().or(z.literal('')),
  }),
}).refine(data => {
    const { monthly: mPrice, yearly: yPrice } = data.priceIds;
    const { monthly: mLink, yearly: yLink } = data.stripeLinks;
    // Check if monthly fields are consistent
    if ((mPrice && !mLink) || (!mPrice && mLink)) return false;
    // Check if yearly fields are consistent
    if ((yPrice && !yLink) || (!yPrice && yLink)) return false;
    // Check if at least one pair is filled
    return (mPrice && mLink) || (yPrice && yLink);
}, { message: "For each subscription type (Monthly/Yearly), you must provide both a Price ID and a Payment Link, or leave both empty. At least one type must be configured.", path: ['priceIds']});


interface StripeApiFormProps {
    plan: SubscriptionPlan;
    onFinished: () => void;
}

export function StripeApiForm({ plan, onFinished }: StripeApiFormProps) {
    const { language } = useLanguage();
    const c = content[language];
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            priceIds: {
                monthly: plan?.priceIds?.monthly || "",
                yearly: plan?.priceIds?.yearly || "",
            },
            stripeLinks: {
                monthly: plan?.stripeLinks?.monthly || "",
                yearly: plan?.stripeLinks?.yearly || "",
            },
        },
    });

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setIsSubmitting(true);
        const planData = {
            priceIds: {
                monthly: values.priceIds.monthly || null,
                yearly: values.priceIds.yearly || null,
            },
            stripeLinks: {
                monthly: values.stripeLinks.monthly || null,
                yearly: values.stripeLinks.yearly || null,
            },
        };

        try {
            await updateSubscriptionPlan(plan.id, planData);
            toast({ title: c.successUpdate });
            onFinished();
        } catch (error) {
            console.error("Error saving Stripe API details:", error);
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
            <ScrollArea className="h-[60vh] pr-6">
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField control={form.control} name="priceIds.monthly" render={({ field }) => ( <FormItem> <FormLabel>{c.priceIdMonthlyLabel}</FormLabel> <FormControl><Input placeholder={c.priceIdPlaceholder} {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                    <FormField control={form.control} name="stripeLinks.monthly" render={({ field }) => ( <FormItem> <FormLabel>{c.stripeLinkMonthlyLabel}</FormLabel> <FormControl><Input placeholder={c.stripeLinkPlaceholder} {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                    <FormField control={form.control} name="priceIds.yearly" render={({ field }) => ( <FormItem> <FormLabel>{c.priceIdYearlyLabel}</FormLabel> <FormControl><Input placeholder={c.priceIdPlaceholder} {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                    <FormField control={form.control} name="stripeLinks.yearly" render={({ field }) => ( <FormItem> <FormLabel>{c.stripeLinkYearlyLabel}</FormLabel> <FormControl><Input placeholder={c.stripeLinkPlaceholder} {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                    
                    <Button type="submit" className="w-full !mt-8" disabled={isSubmitting}>
                        {isSubmitting ? ( <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {c.submittingButton}</> ) : c.updateButton}
                    </Button>
                </form>
            </ScrollArea>
        </Form>
    );
}

    