"use client";

import { useState } from 'react';
import { Metadata } from 'next';
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Send, Loader2 } from "lucide-react";
import Link from "next/link";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { Form } from '@/components/ui/form';
import { addContactSubmission } from '@/lib/contact-submissions';
import { ContactForm } from '@/components/contact/ContactForm';


export const metadata: Metadata = {
    title: 'Contact Us',
    description: 'Get in touch with the Nejat Pro team. Send us your questions, suggestions, or support requests through our contact form.',
}

const content = {
    de: {
        title: "Kontaktieren Sie uns",
        back: "Zurück",
        description: "Haben Sie eine Frage, einen Vorschlag oder benötigen Sie Unterstützung? Füllen Sie das Formular aus und wir werden uns so schnell wie möglich bei Ihnen melden.",
        formTitle: "Kontaktformular",
        formDescription: "Wir freuen uns auf Ihre Nachricht.",
        nameLabel: "Ihr Name",
        namePlaceholder: "Max Mustermann",
        emailLabel: "Ihre E-Mail",
        emailPlaceholder: "max@example.com",
        messageLabel: "Ihre Nachricht",
        messagePlaceholder: "Schreiben Sie Ihre Nachricht hier...",
        submitButton: "Nachricht senden",
        toastSuccessTitle: "Nachricht gesendet!",
        toastSuccessDesc: "Vielen Dank für Ihre Kontaktaufnahme. Wir werden uns bald bei Ihnen melden.",
        toastErrorTitle: "Fehler",
        toastErrorDesc: "Beim Senden Ihrer Nachricht ist ein Fehler aufgetreten. Bitte versuchen Sie es später erneut.",
    },
    en: {
        title: "Contact Us",
        back: "Back",
        description: "Have a question, a suggestion, or need support? Fill out the form and we will get back to you as soon as possible.",
        formTitle: "Contact Form",
        formDescription: "We look forward to hearing from you.",
        nameLabel: "Your Name",
        namePlaceholder: "John Doe",
        emailLabel: "Your Email",
        emailPlaceholder: "john@example.com",
        messageLabel: "Your Message",
        messagePlaceholder: "Write your message here...",
        submitButton: "Send Message",
        toastSuccessTitle: "Message Sent!",
        toastSuccessDesc: "Thank you for contacting us. We will get back to you shortly.",
        toastErrorTitle: "Error",
        toastErrorDesc: "There was an error sending your message. Please try again later.",
    }
};

export default function ContactPage() {
    const { language } = useLanguage();
    const c = content[language];
    
    return (
         <div className="container mx-auto px-4 py-8 max-w-2xl">
            <Button asChild variant="ghost" className="mb-8">
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    {c.back}
                </Link>
            </Button>

            <header className="text-center mb-12">
                <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
                <p className="text-muted-foreground mt-2 text-lg max-w-2xl mx-auto">{c.description}</p>
            </header>

            <ContactForm c={c} />
            
        </div>
    )
}
