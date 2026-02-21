import { MarketingOutput } from "@/ai/flows/marketing-suite-flow";

/**
 * Dallol Resilience Logic: Provides high-quality fallback content 
 * if the AI is unreachable.
 */
export function generateFallbackPosts(theme: string, language: string): MarketingOutput {
  const isDe = language === 'de';
  
  return {
    headline: isDe ? "Vision neu definiert." : "Vision Redefined.",
    body: isDe 
      ? "In einer world voller Lärm ist Stille der wahre Luxus. Wir schaffen Werkzeuge, die nicht nur funktionieren, sondern inspirieren. Für diejenigen, die das Besondere suchen."
      : "In a world full of noise, silence is the ultimate luxury. We create tools that don't just work—they inspire. For those who seek the extraordinary.",
    callToAction: isDe ? "Entdecke Nejat" : "Explore Nejat",
    imagePrompt: "A cinematic macro shot of a golden drop falling into a deep teal pool of water, soft sunlight, 8k, hyper-realistic, luxury texture.",
    socialPosts: {
      instagram: isDe ? "Ästhetik trifft auf Funktion. Entdecke die neue Art der Spiritualität. ✨ #Nejat #Premium" : "Aesthetics meets function. Discover the new way of spirituality. ✨ #Nejat #Premium",
      tiktok: isDe ? "POV: Du hast endlich den Begleiter gefunden, der dein Leben verändert. 🚀 #Spiritualität #Nejat" : "POV: You finally found the companion that changes your life. 🚀 #Spirituality #Nejat",
      facebook: isDe ? "Wir glauben daran, dass Technologie uns näher zusammenbringen sollte. Nicht nur untereinander, sondern auch zu unserem Glauben." : "We believe that technology should bring us closer together. Not just to each other, but also to our faith.",
      x: isDe ? "Minimalismus ist nicht der Mangel an Etwas. Es ist die perfekte Menge von Allem. #Nejat" : "Minimalism is not the lack of something. It is the perfect amount of everything. #Nejat",
      linkedin: isDe ? "Spiritualität im 21. Jahrhundert erfordert Werkzeuge, die mit unserem Tempo mithalten können, ohne die Tiefe zu verlieren." : "Spirituality in the 21st century requires tools that can keep up with our pace without losing depth.",
    }
  };
}
