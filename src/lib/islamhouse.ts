
import { Language } from "@/components/language-provider";

const API_BASE_URL = "https://api3.islamhouse.com/v3/paV29H2gm56kvLP";

export interface IslamHouseItem {
    id: number;
    title: string;
    description: string;
    url: string;
    prepared_by: { title: string }[];
}

interface ApiResponse {
    data: IslamHouseItem[];
}

async function fetchFromApi(endpoint: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`);
    if (!response.ok) {
        throw new Error(`Failed to fetch from IslamHouse API: ${response.statusText}`);
    }
    return response.json();
}

export const getFeaturedArticles = async (lang: Language): Promise<IslamHouseItem[]> => {
    const response: ApiResponse = await fetchFromApi(`/main/get-featured/all/all/${lang}/20/1/json`);
    return response.data;
};

export const getFeaturedVideos = async (lang: Language): Promise<IslamHouseItem[]> => {
    const response: ApiResponse = await fetchFromApi(`/main/get-featured/video/all/${lang}/20/1/json`);
    return response.data;
};

