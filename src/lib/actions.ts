
'use server';

/**
 * @fileOverview Hilfsfunktionen für den Website-Scan und Marken-Extraktion.
 */

export async function scanWebsiteContent(url: string): Promise<string> {
  try {
    const response = await fetch(url);
    const html = await response.text();
    
    // Bereinigung des HTML-Codes (vereinfacht für die KI-Analyse)
    // Entferne Scripts, Styles und unnötige Tags
    const cleanContent = html
      .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gmb, "")
      .replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gmb, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    return cleanContent.substring(0, 5000); // Begrenzung auf die ersten 5000 Zeichen
  } catch (error) {
    console.error("Website Scan Error:", error);
    return "Fehler beim Scannen der Website. Nutze Basis-Wissen über Nejat Pro.";
  }
}
