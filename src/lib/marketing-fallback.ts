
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
      ? "In einer Welt voller Lärm ist Stille der wahre Luxus. Wir schaffen Werkzeuge, die nicht nur funktionieren, sondern inspirieren. Für diejenigen, die das Besondere suchen."
      : "In a world full of noise, silence is the ultimate luxury. We create tools that don't just work—they inspire. For those who seek the extraordinary.",
    callToAction: isDe ? "Entdecke Nejat" : "Explore Nejat",
    imagePrompt: "A cinematic macro shot of a golden drop falling into a deep teal pool of water, soft sunlight, 8k, hyper-realistic, luxury texture."
  };
}
