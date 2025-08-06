
'use server'

import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";

// Updated interfaces for the sunnah.com API
export interface Hadith {
  hadithNumber: string;
  englishNarrator: string;
  hadithText: string; // Combined field
  chapterId: string;
  bookId: string;
  bookName: string;
  chapter: {
    chapterNumber: string;
    chapterEnglish: string;
    chapterArabic: string;
  };
  urn: number;
  arabicText: string;
}

export interface HadithApiResponse {
    data: Hadith[];
    total: number;
    next: number | null;
    previous: number | null;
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


export async function getHadiths(page: number = 1, query: string = ''): Promise<{ hadiths?: HadithApiResponse, error?: string }> {
    try {
        const apiKey = await getApiKey();
        if (!apiKey) {
            return { error: 'API Key for sunnah.com API is not configured.' };
        }
        
        // Using sunnah.com API endpoint
        const url = new URL('https://api.sunnah.com/v1/hadiths');
        url.searchParams.append('page', page.toString());
        url.searchParams.append('limit', '10'); // sunnah.com uses limit for pagination

        if (query) {
            // The sunnah.com API search is simpler. It doesn't support complex queries like hadithapi.com
            // We will search in the 'bukhari' collection as an example.
            // A more robust implementation could allow users to select a collection.
            url.pathname = `/v1/collections/bukhari/hadiths`;
            url.searchParams.append('q', query);
        } else {
             url.pathname = '/v1/collections/bukhari/hadiths';
        }
        
        const response = await fetch(url.toString(), {
            headers: {
                'X-API-Key': apiKey
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`Sunnah.com API Error: ${errorText}`);
            return { error: `Failed to fetch Hadiths: ${response.status} ${errorText}` };
        }
        
        const data: HadithApiResponse = await response.json();

        // The sunnah.com API response is different, so we adapt it slightly.
        // We'll rename some fields in the component directly.
        
        return { hadiths: data };

    } catch (err) {
        if (err instanceof Error) {
            return { error: err.message };
        }
        return { error: 'An unknown error occurred while fetching hadiths.' };
    }
}
