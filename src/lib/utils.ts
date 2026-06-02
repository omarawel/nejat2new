import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

export const transformYouTubeUrl = (url: string): string => {
    try {
        const urlObj = new URL(url);
        let videoId: string | null = null;

        if (urlObj.hostname === 'youtu.be') {
            // Handles short URLs like https://youtu.be/VIDEO_ID
            videoId = urlObj.pathname.substring(1);
        } else if (urlObj.hostname.includes('youtube.com') && urlObj.pathname === '/watch') {
            // Handles standard URLs like https://www.youtube.com/watch?v=VIDEO_ID
            videoId = urlObj.searchParams.get('v');
        }

        if (videoId) {
            return `https://www.youtube.com/embed/${videoId}`;
        }
        // Return original URL if it's not a recognized YouTube format or already an embed link
        return url;
    } catch (e) {
        // Return original URL if it's invalid
        console.error("Invalid URL for YouTube transformation:", url);
        return url;
    }
};

export const transformDropboxUrl = (url?: string): string => {
    if (!url) return "";
    try {
        const urlObject = new URL(url);
        if (urlObject.hostname.includes('www.dropbox.com')) {
            urlObject.searchParams.set('raw', '1');
            return urlObject.toString().replace('www.dropbox.com', 'dl.dropboxusercontent.com');
        }
        return url;
    } catch (e) {
        return url || "";
    }
};
