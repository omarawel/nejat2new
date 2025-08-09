
import HadithPageClient from "./hadith-page-client";
import { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
    title: "Hadith Collection",
    description: "Explore authentic Hadith collections. Search for specific topics, browse chapters, and gain wisdom from the sayings and actions of the Prophet Muhammad (ﷺ).",
};

export default function HadithPage() {
    return (
        <Suspense fallback={<div className="flex-grow flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
            <HadithPageClient />
        </Suspense>
    );
}
