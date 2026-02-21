'use server';

/**
 * @fileOverview Hilfsfunktionen für den Website-Scan und Marken-Extraktion.
 */

export async function scanWebsiteContent(url: string): Promise<string> {
  try {
    const response = await fetch(url, { next: { revalidate: 3600 } });
    if (!response.ok) throw new Error("Website konnte nicht geladen werden.");
    
    const html = await response.text();
    
    // Bereinigung des HTML-Codes
    // Entferne Scripts, Styles und unnötige Tags
    const cleanContent = html
      .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, "")
      .replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    // Begrenzung auf die ersten 5000 Zeichen für die KI-Analyse
    return cleanContent.substring(0, 5000); 
  } catch (error) {
    console.error("Website Scan Error:", error);
    return "Nejat Pro ist ein digitaler Begleiter für Muslime mit Fokus auf Koran, Gebetszeiten und KI-Tools.";
  }
}
