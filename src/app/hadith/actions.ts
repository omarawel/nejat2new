
      
'use server'

import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";

// 1. STANDARD INTERFACE
// This is the single, standardized format the frontend will use.
export interface Hadith {
  hadithNumber: string;
  narrator: string;
  text: string;
  arabicText: string;
  chapterNumber: string;
  chapterTitle: string;
  bookName: string;
}

export interface HadithApiResponse {
    hadiths: Hadith[];
    total: number;
    currentPage: number;
    lastPage: number;
}


// 2. API-SPECIFIC FETCHER & MAPPER for hadithapi.com
async function getFromHadithApi(apiKey: string, page: number, query: string): Promise<HadithApiResponse | null> {
    const url = new URL('https://hadithapi.com/api/hadiths');
    url.searchParams.append('page', page.toString());
    url.searchParams.append('apiKey', apiKey);
    if (query) {
        url.searchParams.append('hadith', query);
    }
    
    const response = await fetch(url.toString());
    if (!response.ok) return null;
    const data = await response.json();

    // Map the response to our standard format
    const mappedHadiths: Hadith[] = data.hadiths.data.map((item: any) => ({
        hadithNumber: item.hadithNumber,
        narrator: item.englishNarrator,
        text: item.hadithEnglish,
        arabicText: item.hadithArabic,
        chapterNumber: item.chapter.chapterNumber,
        chapterTitle: item.chapter.chapterEnglish,
        bookName: item.book.bookName,
    }));
    
    return {
        hadiths: mappedHadiths,
        total: data.hadiths.total,
        currentPage: data.hadiths.current_page,
        lastPage: data.hadiths.last_page,
    };
}

// 3. API-SPECIFIC FETCHER & MAPPER for sunnah.com
async function getFromSunnahCom(apiKey: string, page: number, query: string): Promise<HadithApiResponse | null> {
    const url = new URL('https://api.sunnah.com/v1/collections/bukhari/hadiths');
    url.searchParams.append('page', page.toString());
    url.searchParams.append('limit', '10');
    if (query) {
        url.searchParams.append('q', query);
    }
    
    const response = await fetch(url.toString(), { headers: { 'X-API-Key': apiKey } });
    if (!response.ok) return null;
    const data = await response.json();
    
    // Map the response to our standard format
    const mappedHadiths: Hadith[] = data.data.map((item: any) => ({
        hadithNumber: item.hadithNumber,
        narrator: item.englishNarrator,
        text: item.hadithText,
        arabicText: item.arabicText,
        chapterNumber: item.chapter.chapterNumber,
        chapterTitle: item.chapter.chapterEnglish,
        bookName: item.bookName,
    }));
    
    return {
        hadiths: mappedHadiths,
        total: data.total,
        currentPage: page,
        lastPage: data.total > 0 ? Math.ceil(data.total / 10) : 1,
    };
}


// 4. MAIN CONTROLLER FUNCTION
export async function getHadiths(page: number = 1, query: string = ''): Promise<{ data?: HadithApiResponse, error?: string }> {
    try {
        const docRef = doc(db, 'config', 'apiKeys');
        const docSnap = await getDoc(docRef);
        const apiKeys = docSnap.exists() ? docSnap.data() : {};

        // Prioritize sunnah.com if its key exists, otherwise fall back to hadithapi.com
        if (apiKeys.sunnahComApiKey) {
            const result = await getFromSunnahCom(apiKeys.sunnahComApiKey, page, query);
            if(result) return { data: result };
        } 
        
        if (apiKeys.hadithApiKey) {
            const result = await getFromHadithApi(apiKeys.hadithApiKey, page, query);
            if(result) return { data: result };
        }
        
        return { error: 'No valid Hadith API key is configured in System Settings.' };

    } catch (err) {
        if (err instanceof Error) {
            return { error: err.message };
        }
        return { error: 'An unknown error occurred while fetching hadiths.' };
    }
}

    