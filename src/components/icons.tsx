import type { SVGProps } from "react";
import {
  FacebookBrandIcon,
  GoogleBrandIcon,
  InstagramBrandIcon,
  LinkedInBrandIcon,
  SnapchatBrandIcon,
  TelegramBrandIcon,
  ThreadsBrandIcon,
  TikTokBrandIcon,
  WhatsAppBrandIcon,
  XBrandIcon,
  YouTubeBrandIcon,
} from "./social-icons";

export function GoogleIcon(props: SVGProps<SVGSVGElement>) {
  return <GoogleBrandIcon {...props} />;
}

export function FacebookIcon(props: SVGProps<SVGSVGElement>) {
  return <FacebookBrandIcon {...props} />;
}

export function TwitterIcon(props: SVGProps<SVGSVGElement>) {
  return <XBrandIcon {...props} />;
}

export function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return <InstagramBrandIcon {...props} />;
}

export function YouTubeIcon(props: SVGProps<SVGSVGElement>) {
  return <YouTubeBrandIcon {...props} />;
}

export function XIcon(props: SVGProps<SVGSVGElement>) {
  return <XBrandIcon {...props} />;
}

export function TikTokIcon(props: SVGProps<SVGSVGElement>) {
  return <TikTokBrandIcon {...props} />;
}

export function LinkedInIcon(props: SVGProps<SVGSVGElement>) {
  return <LinkedInBrandIcon {...props} />;
}

export function TelegramIcon(props: SVGProps<SVGSVGElement>) {
  return <TelegramBrandIcon {...props} />;
}

export function WhatsAppIcon(props: SVGProps<SVGSVGElement>) {
  return <WhatsAppBrandIcon {...props} />;
}

export function ThreadsIcon(props: SVGProps<SVGSVGElement>) {
  return <ThreadsBrandIcon {...props} />;
}

export function SnapchatIcon(props: SVGProps<SVGSVGElement>) {
  return <SnapchatBrandIcon {...props} />;
}

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 2L2 7l10 5 10-5-10-5z" />
      <path d="M2 17l10 5 10-5" />
      <path d="M2 12l10 5 10-5" />
    </svg>
  );
}

export const PayPalIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.983 5.05-4.349 6.797-8.647 6.797h-2.19c-.524 0-.968.382-1.05.9l-1.12 7.106zm14.146-14.42a3.35 3.35 0 0 0-.607-.541c-.013.076-.026.175-.041.254-.93 4.778-4.005 7.201-9.138 7.201h-2.19a.563.563 0 0 0-.556.479l-1.187 7.527h-.506l-.24 1.516a.56.56 0 0 0 .554.647h3.882c.46 0 .85-.334.922-.788.06-.26.76-4.852.816-5.09a.932.932 0 0 1 .923-.788h.58c3.76 0 6.705-1.528 7.565-5.946.36-1.847.174-3.388-.777-4.471z" />
  </svg>
);
