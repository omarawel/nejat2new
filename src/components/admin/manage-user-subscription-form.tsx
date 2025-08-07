
'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/components/language-provider';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { UserProfile, manualUpdateUserSubscription } from '@/lib/users';
import { type SubscriptionPlan } from '@/lib/subscriptions';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '../ui/card';

const content = {
    de: {
        currentPlan: "Aktueller Plan",
        status: "Status",
        active: "Aktiv",
        canceled: "Gekündigt",
        endDate: "Enddatum",
        save: "Speichern",
        saving: "Speichern...",
        success: "Abonnement erfolgreich aktualisiert.",
        error: "Fehler beim Aktualisieren des Abonnements.",
        noPlan: "Kein Plan",
        selectPlan: "Plan auswählen...",
        selectStatus: "Status auswählen..."
    },
    en: {
        currentPlan: "Current Plan",
        status: "Status",
        active: "Active",
        canceled: "Canceled",
        endDate: "End Date",
        save: "Save",
        saving: "Saving...",
        success: "Subscription updated successfully.",
        error: "Error updating subscription.",
        noPlan: "No Plan",
        selectPlan: "Select a plan...",
        selectStatus: "Select a status..."
    }
};

interface ManageUserSubscriptionFormProps {
    user: UserProfile;
    plans: SubscriptionPlan[];
    onFinished: () => void;
}


export const ManageUserSubscriptionForm: React.FC<ManageUserSubscriptionFormProps> = ({ user, plans, onFinished }) => {
    const { language } = useLanguage();
    const c = content[language];
    const { toast } = useToast();

    const [selectedPlanId, setSelectedPlanId] = useState(user.subscription?.planId || "");
    const [selectedStatus, setSelectedStatus] = useState(user.subscription?.status || "canceled");
    const [endDate, setEndDate] = useState<Date | undefined>(
        user.subscription?.current_period_end?.toDate()
    );
    const [isSaving, setIsSaving] = useState(false);

    const handleSubmit = async () => {
        if (!selectedPlanId || !endDate) {
            toast({ title: 'Error', description: 'Please select a plan, status, and end date.', variant: 'destructive' });
            return;
        }
        setIsSaving(true);
        try {
            await manualUpdateUserSubscription(user.id, {
                planId: selectedPlanId,
                status: selectedStatus as 'active' | 'canceled',
                endDate,
            });
            toast({ title: c.success });
            onFinished();
        } catch (error) {
            console.error(error);
            toast({ title: c.error, variant: 'destructive' });
        } finally {
            setIsSaving(false);
        }
    };
    
    return (
        <div className="space-y-4">
            <div className="grid gap-2">
                <Label>{c.currentPlan}</Label>
                 <RadioGroup
                    value={selectedPlanId}
                    onValueChange={setSelectedPlanId}
                    className="space-y-2"
                >
                    {plans.map(plan => (
                        <Label key={plan.id} htmlFor={plan.id} className="flex items-center space-x-3 border rounded-md p-3 has-[:checked]:bg-primary/10 has-[:checked]:border-primary cursor-pointer">
                             <RadioGroupItem value={plan.id} id={plan.id} />
                            <div className="flex flex-col">
                                <span>{plan.name}</span>
                                <span className="text-xs text-muted-foreground">{plan.price}</span>
                            </div>
                        </Label>
                    ))}
                </RadioGroup>
            </div>
            <div className="grid gap-2">
                 <Label>{c.status}</Label>
                 <RadioGroup
                    value={selectedStatus}
                    onValueChange={(value) => setSelectedStatus(value)}
                    className="flex gap-4"
                >
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="active" id="active" />
                        <Label htmlFor="active">{c.active}</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="canceled" id="canceled" />
                        <Label htmlFor="canceled">{c.canceled}</Label>
                    </div>
                </RadioGroup>
            </div>
             <div className="grid gap-2">
                <Label>{c.endDate}</Label>
                <Popover>
                    <PopoverTrigger asChild>
                    <Button
                        variant={"outline"}
                        className={cn(
                        "w-full justify-start text-left font-normal",
                        !endDate && "text-muted-foreground"
                        )}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {endDate ? format(endDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                    <Calendar
                        mode="single"
                        selected={endDate}
                        onSelect={setEndDate}
                        initialFocus
                    />
                    </PopoverContent>
                </Popover>
            </div>

            <Button onClick={handleSubmit} disabled={isSaving} className="w-full">
                {isSaving ? <Loader2 className="animate-spin" /> : c.save}
            </Button>
        </div>
    );
};
