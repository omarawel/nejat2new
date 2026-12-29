
"use client";

import { useState } from 'react';
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Loader2, Send } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { addContactSubmission } from "@/lib/contact-submissions";

const formSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  message: z.string().min(10, {
    message: "Message must be at least 10 characters.",
  }),
});

type ContactFormValues = z.infer<typeof formSchema>;

interface ContactFormProps {
    c: any; // Assuming 'c' is the content object
}

export function ContactForm({ c }: ContactFormProps) {
  const { language } = useLanguage();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      message: "",
    },
  });

  async function onSubmit(values: ContactFormValues) {
    setIsLoading(true);
    try {
        const docRef = await addContactSubmission({
            name: values.name,
            email: values.email,
            message: values.message,
            subject: `Contact Form: ${values.name}`,
        });
        if (docRef?.id) {
            void fetch('/api/mail/trigger', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    event: 'contact_submission',
                    submissionId: docRef.id,
                    language: language === 'de' ? 'de' : 'en',
                }),
            }).catch(() => {});
        }
        toast({
            title: c.toastSuccessTitle,
            description: c.toastSuccessDesc,
        });
        form.reset();
    } catch (error) {
        console.error("Error submitting contact form:", error);
        toast({
            title: c.toastErrorTitle,
            description: c.toastErrorDesc,
            variant: "destructive",
        });
    } finally {
        setIsLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl text-center">{c.formTitle}</CardTitle>
        <CardDescription className="text-center">{c.formDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{c.nameLabel}</FormLabel>
                  <FormControl>
                    <Input placeholder={c.namePlaceholder} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{c.emailLabel}</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder={c.emailPlaceholder} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{c.messageLabel}</FormLabel>
                  <FormControl>
                    <Textarea placeholder={c.messagePlaceholder} {...field} rows={5} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Send className="mr-2 h-4 w-4" />
              )}
              {c.submitButton}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
