
export interface AdminTool {
    key: string;
    name: string;
    description: string;
    href?: string;
}

export const allAdminTools: AdminTool[] = [
    {
        key: "user_management",
        name: "User Management",
        description: "Manage user roles and subscriptions.",
        href: "/admin/users"
    },
    {
        key: 'subscription_plans',
        name: 'Subscription Plans',
        description: 'Create, edit, and manage subscription plans.',
        href: '/admin/subscriptions',
    },
    {
        key: "site_content",
        name: "Seiteninhalte (CMS)",
        description: "Texte, Services und FAQs direkt bearbeiten.",
        href: "/admin/content"
    },
    {
        key: 'marketing_suite',
        name: 'AI Marketing Suite',
        description: 'Premium-Content & Werbeplakate für Weltmarken erstellen.',
        href: '/admin/marketing-suite'
    },
    {
        key: 'ambassador_program',
        name: 'Ambassador Program',
        description: 'Review and manage ambassador applications.',
        href: '/admin/ambassadors'
    },
    {
        key: "stripe_api",
        name: "Stripe API",
        description: "Manage Stripe Price IDs and Payment Links.",
        href: "/admin/stripeApi"
    },
    {
        key: "ad_management",
        name: "Ad Management",
        description: "Create, edit, and manage advertisements.",
        href: "/admin/ads"
    },
    {
        key: 'blog_management',
        name: 'Blog Management',
        description: 'Write, edit, and manage blog posts.',
        href: '/admin/blog',
    },
    {
        key: "donation_projects",
        name: "Donation Page",
        description: "Manage the content of the donations page.",
        href: "/admin/donations"
    },
    {
        key: "khutbah_of_week",
        name: "Khutbah of the Week",
        description: "Manage the weekly sermon.",
        href: "/admin/khutbah"
    },
    {
        key: "daily_content",
        name: "Daily Content",
        description: "Manage Verse, Hadith, Quotes of the Day.",
        href: "/admin/content/daily"
    },
    {
        key: "email_test",
        name: "E-Mail Test-Tool",
        description: "Prüfe, ob der E-Mail-Versand über Firestore (mail collection) funktioniert.",
        href: "/admin/email-test"
    },
    {
        key: "contact_feedback",
        name: "Contact & Feedback",
        description: "Manage user inquiries and view feedback.",
        href: "/admin/contact"
    },
    {
        key: "contact_settings",
        name: "Contact Address & Social Media",
        description: "Edit German business address, email, phone, and 10 social media channels.",
        href: "/admin/contact-settings"
    },
    {
        key: "footer_management",
        name: "Footer Management",
        description: "Edit footer links and social media.",
        href: "/admin/footer"
    },
    {
        key: "content_api_keys",
        name: "Content API Keys (Muse)",
        description: "Erstelle, rotiere und widerrufe API-Schlüssel für die Content-REST-API.",
        href: "/admin/api-keys"
    },
    {
        key: "system_settings",
        name: "System Settings",
        description: "Manage API keys and other system-level configurations.",
        href: "/admin/system-settings"
    },
];
