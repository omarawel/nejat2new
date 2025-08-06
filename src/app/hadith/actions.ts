
'use server'

import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";

export interface Hadith {
  id: number;
  hadithNumber: string;
  englishNarrator: string;
  hadithEnglish: string;
  hadithUrdu: string;
  hadithArabic: string;
  chapter: {
    chapterNumber: string;
    chapterEnglish: string;
    chapterUrdu: string;
    chapterArabic: string;
  };
  book: {
    bookName: string;
    writerName: string;
  };
}

export interface HadithApiResponse {
    hadiths: {
        data: Hadith[];
        next_page_url: string | null;
        prev_page_url: string | null;
        current_page: number;
        last_page: number;
        from: number;
        to: number;
        total: number;
    };
}

const getApiKey = async (): Promise<string | null> => {
    // In production, use environment variables. In development, you can still use Firestore for easy changes.
    if (process.env.NODE_ENV === 'production') {
        return process.env.HADITH_API_KEY || null;
    }
    
    try {
        const docRef = doc(db, 'config', 'apiKeys');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return docSnap.data().hadithApiKey || null;
        }
        return null;
    } catch (error) {
        console.error("Error fetching API key:", error);
        return null;
    }
};


export async function getHadiths(page: number = 1, query: string = ''): Promise<{ hadiths?: HadithApiResponse['hadiths'], error?: string }> {
    try {
        const apiKey = await getApiKey();
        if (!apiKey) {
            return { error: 'API Key for Hadith API is not configured.' };
        }
        
        const url = new URL('https://hadithapi.com/api/hadiths');
        url.searchParams.append('page', page.toString());
        url.searchParams.append('apiKey', apiKey);

        if (query) {
            url.searchParams.append('hadith', query);
        }
        
        const response = await fetch(url.toString());

        if (!response.ok) {
            const errorText = await response.text();
            return { error: `Failed to fetch Hadiths: ${response.status} ${errorText}` };
        }
        
        const data: HadithApiResponse = await response.json();
        return { hadiths: data.hadiths };

    } catch (err) {
        if (err instanceof Error) {
            return { error: err.message };
        }
        return { error: 'An unknown error occurred while fetching hadiths.' };
    }