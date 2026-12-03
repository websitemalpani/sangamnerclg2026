import type { Metadata } from "next";

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://sangamnercollege.edu.in";
const logo = "/images/brand/sangamner-college-logo.png";

const baseOpenGraph = {
  type: "website",
  locale: "en_IN",
  siteName: "Sangamner College",
  images: [{ url: logo, alt: "Sangamner College" }],
} satisfies Metadata["openGraph"];

// Next.js merges metadata shallowly: a page that sets openGraph replaces the layout's whole
// openGraph object. Build each page's share data from the same base so the site name, locale
// and image are never lost, and every page gets its own title, description and og:url.
export function pageMetadata({ title, description, path }: { title: string; description?: string; path: string }): Metadata {
  return {
    title,
    description,
    openGraph: { ...baseOpenGraph, title, description, url: path },
    twitter: { card: "summary", title, description, images: [logo] },
  };
}

// The college as a schema.org entity, for search engines and AI answers.
export const collegeJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollegeOrUniversity",
  "@id": `${siteUrl}/#college`,
  name: "Sangamner College",
  alternateName: "Shikshan Prasarak Sanstha's Sangamner Nagarpalika Arts, D. J. Malpani Commerce & B. N. Sarda Science College (Autonomous)",
  url: siteUrl,
  logo: `${siteUrl}${logo}`,
  foundingDate: "1961",
  telephone: "+91 76201 11689",
  email: "info@sangamnercollege.edu.in",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Sangamner",
    postalCode: "422605",
    addressRegion: "Maharashtra",
    addressCountry: "IN",
  },
  sameAs: [
    "https://www.facebook.com/sangamnercollege",
    "https://www.instagram.com/sangamnercollege/",
    "https://t.me/SangamnerCollege",
  ],
};
