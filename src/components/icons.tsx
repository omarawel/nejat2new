
import type { SVGProps } from "react";

export function FacebookIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

export function TwitterIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 4s-.7 2.1-2 3.4c1.6 1.4 3.3 4.4 3.3 4.4s-1.4 1.4-3.3 1.4c-1.8 0-3.3-1.4-3.3-1.4s-1.4 1.4-3.3 1.4c-1.8 0-3.3-1.4-3.3-1.4s-1.4 1.4-3.3 1.4c-1.8 0-3.3-1.4-3.3-1.4s-1.4-2.8 0-4.2c1.4-1.4 2.8-2.8 4.2-2.8s2.8 1.4 2.8 1.4s1.4-1.4 2.8-1.4c1.4 0 2.8 1.4 2.8 1.4s.7-1.4 0-2.8z" />
    </svg>
  );
}

export function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function YouTubeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10C2.5 6 7.5 4 12 4s9.5 2 9.5 3a24.12 24.12 0 0 1 0 10c0 1-4.5 3-9.5 3s-9.5-2-9.5-3z" />
      <path d="m10 9 5 3-5 3Z" />
    </svg>
  );
}

export function XIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export function TikTokIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 8a4 4 0 0 1-4 4h-2.5a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .5.5H16a4 4 0 1 0 0-8h-2.5V8a4 4 0 1 0-4 4" />
        </svg>
    )
}

export function Logo(props: SVGProps<SVGSVGElement>) {
 return (
 <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
 {/* Add your logo SVG path or elements here */}
 <rect width="24" height="24" fill="lightgray" /> {/* Placeholder */}
 <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="10" fill="black">Logo</text> {/* Placeholder text */}
 </svg>
 );
}


export function LinkedInIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
            <rect width="4" height="12" x="2" y="9" />
            <circle cx="4" cy="4" r="2" />
        </svg>
    )
}

export const PayPalIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" {...props}>
        <path d="M7.74 3.32a.998.998 0 0 0-.612.394C6.544 4.542 6.1 6.136 6.536 8.3c.424 2.11 1.764 3.324 3.524 3.324h1.764c.238 0 .464-.027.68-.078.684-.167 1.284-.523 1.712-1.123.484-.68.646-1.527.422-2.392-.252-1.025-.972-1.68-1.928-1.874-.38-.078-.776-.11-1.18-.11H8.97c-.238 0-.464.02-.68.07-.638.15-1.162.45-1.527.915-.404.52-.56 1.157-.428 1.774.064.303.16.58.288.832.12.24.27.45.444.63h.002c.003.002.004.005.004.005.002.002.003.003.003.003.004.004.008.007.012.01l.01.008.004.003c.01.006.018.013.028.018.003.002.007.003.01.004.023.01.048.018.072.026l.01.002c.046.014.093.023.14.032.004.002.008.002.01.003l.04.008c.026.004.05.008.074.01.02.002.04.002.06.004.043.004.086.006.13.006h2.822c1.76 0 2.92-1.214 3.344-3.326.436-2.164-.01-3.76-1.2-4.588a2.593 2.593 0 0 0-1.848-.508 3.974 3.974 0 0 0-1.23.234c-.88.33-1.57.94-1.964 1.794-.03.064-.06.13-.09.196-.003.004-.004.01-.006.014a.79.79 0 0 1-.03-.122c-.08-.26-.14-.525-.17-.79-.062-.51-.01-1.03.17-1.49.202-.52.55-1.01 1.04-1.37a2.536 2.536 0 0 1 1.63-.52c.26 0 .52.03.77.09.95.23 1.73.78 2.2 1.58.55.93.74 2.11.42 3.32-.34 1.28-1.21 2.22-2.45 2.47a4.98 4.98 0 0 1-1.33.15H9.69c-1.3 0-2.28-.79-2.61-2.4-.33-1.61.16-2.73.91-3.28a.998.998 0 0 0 .394-.614.996.996 0 0 0-.614-.393zM15.21 6.32a.996.996 0 0 0-1.123 0c-.5.5-.61 1.25-.33 1.94.34.85 1.13 1.41 2.05 1.5.06.01.12.01.18.01h2.2c.4 0 .78-.06 1.13-.19a1.732 1.732 0 0 0 1.05-1.53c.02-.38-.04-.77-.2-1.14-.17-.38-.43-.72-.77-.98-.38-.28-.84-.46-1.33-.53-.42-.06-.85-.06-1.28-.02-.6.06-1.18.28-1.7.62-.26.17-.5.37-.71.59z"></path>
    </svg>
);
