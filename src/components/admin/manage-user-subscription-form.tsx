"use client"

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useLanguage } from '@/components/language-provider';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Calendar as CalendarIcon } from 'lucide-react';
import { SubscriptionPlan } from '@/lib/subscriptions';
import { UserProfile, manualUpdateUserSubscription } from '@/lib/users';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../ui/select';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Calendar } from '../ui/calendar';

const content = {
    de: {
        planLabel: "Abonnement-Plan",
        statusLabel: "Status",
        active: "Aktiv",
        canceled: "Gekündigt",
        endDateLabel: "Ablaufdatum",
        updateButton: "Abonnement aktualisieren",
        submittingButton: "Wird gespeichert...",
        successUpdate: "Abonnement erfolgreich aktualisiert.",
        error: "Fehler beim Speichern des Abonnements.",
        pickDate: "Ein Datum auswählen"
    },
    en: {
        planLabel: "Subscription Plan",
        statusLabel: "Status",
        active: "Active",
        canceled: "Canceled",
        endDateLabel: "Expiration Date",
        updateButton: "Update Subscription",
        submittingButton: "Submitting...",
        successUpdate: "Subscription updated successfully.",
        error: "Error saving subscription.",
        pickDate: "Pick a date"
    }
}

const formSchema = z.object({
  planId: z.string().min(1, "Plan selection is required."),
  status: z.enum(['active', 'canceled']),
  endDate: z.date({
    required_error: "An expiration date is required.",
  }),
});

interface ManageUserSubscriptionFormProps {
    user: UserProfile;
    plans: SubscriptionPlan[];
    onFinished: () => void;
}

export function ManageUserSubscriptionForm({ user, plans, onFinished }: ManageUserSubscriptionFormProps) {
    const { language } = useLanguage();
    const c = content[language];
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            planId: user.subscription?.planId || "",
            status: user.subscription?.status === 'active' ? 'active' : 'canceled',
            endDate: new Date(),
        },
    });

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setIsSubmitting(true);
        try {
            await manualUpdateUserSubscription(user.id, values);
            toast({ title: c.successUpdate });
            onFinished();
        } catch (error) {
            console.error("Error updating user subscription:", error);
            toast({ variant: 'destructive', title: 'Error', description: c.error });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                    control={form.control}
                    name="planId"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>{c.planLabel}</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a plan" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {plans.map(p => (
                                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                        <FormItem className="space-y-3">
                        <FormLabel>{c.statusLabel}</FormLabel>
                        <FormControl>
                            <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex space-x-4"
                            >
                            <FormItem className="flex items-center space-x-2 space-y-0">
                                <FormControl><RadioGroupItem value="active" /></FormControl>
                                <FormLabel className="font-normal">{c.active}</FormLabel>
                            </FormItem>
                             <FormItem className="flex items-center space-x-2 space-y-0">
                                <FormControl><RadioGroupItem value="canceled" /></FormControl>
                                <FormLabel className="font-normal">{c.canceled}</FormLabel>
                            </FormItem>
                            </RadioGroup>
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="endDate"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel>{c.endDateLabel}</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn(
                                    "w-[240px] pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                )}
                                >
                                {field.value ? (
                                    format(field.value, "PPP")
                                ) : (
                                    <span>{c.pickDate}</span>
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
                                date < new Date()
                                }
                                initialFocus
                            />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                <Button type="submit" className="w-full !mt-6" disabled={isSubmitting}>
                    {isSubmitting ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {c.submittingButton}</>
                    ) : c.updateButton}
                </Button>
            </form>
        </Form>
    );
}