import type { Metadata, MetadataRoute } from "next";
import { company, faqs, projects, services, siteUrl } from "./content.ts";

export const SITE_TITLE = "Falcro Groups: websites, apps and AI for businesses in Chennai";
export const SITE_DESCRIPTION =
  "Falcro Groups builds websites, apps, business software, branding, AI tools and SEO optimization from Chennai across India. Get a quote.";

export const OG_TITLE = "Falcro Groups: digital experiences that help your business grow";
export const OG_DESCRIPTION = "Websites, apps, business software, AI, branding and SEO optimization, from Chennai.";

export const SHARE_IMAGE = {
  url: "/share.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "Falcro Groups. Digital experiences that attract customers, simplify operations, and help your business grow.",
};

export const SEO_KEYWORDS = [
  "Falcro Groups",
  "web development Chennai",
  "website design Chennai",
  "mobile app development Chennai",
  "business software India",
  "ERP software Chennai",
  "AI automation for business",
  "branding and design Chennai",
  "SEO optimization Chennai",
  "custom software India",
];

export const LAYOUT_OPEN_GRAPH: NonNullable<Metadata["openGraph"]> = {
  type: "website",
  locale: "en_IN",
  siteName: company.name,
  title: OG_TITLE,
  description: OG_DESCRIPTION,
  images: [SHARE_IMAGE],
};

export const HOME_OPEN_GRAPH: NonNullable<Metadata["openGraph"]> = {
  ...LAYOUT_OPEN_GRAPH,
  url: "/",
};

export const HOME_TWITTER: NonNullable<Metadata["twitter"]> = {
  card: "summary_large_image",
  title: OG_TITLE,
  description: OG_DESCRIPTION,
  images: [SHARE_IMAGE],
};

function trimBase(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, "");
}

export function buildJsonLd(rawBaseUrl = siteUrl) {
  const baseUrl = trimBase(rawBaseUrl);
  const organizationId = `${baseUrl}/#organization`;
  const websiteId = `${baseUrl}/#website`;
  const webpageId = `${baseUrl}/#webpage`;
  const faqId = `${baseUrl}/#faq`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "ProfessionalService"],
        "@id": organizationId,
        name: company.name,
        url: baseUrl,
        logo: {
          "@type": "ImageObject",
          url: `${baseUrl}/falcro-logo.jpg`,
          width: 800,
          height: 800,
        },
        image: `${baseUrl}/share.jpg`,
        description: SITE_DESCRIPTION,
        telephone: company.phone,
        email: company.email,
        foundingDate: String(company.founded),
        identifier: {
          "@type": "PropertyValue",
          propertyID: "UDYAM",
          value: company.udyam,
        },
        address: {
          "@type": "PostalAddress",
          addressLocality: company.city,
          addressRegion: "Tamil Nadu",
          addressCountry: "IN",
        },
        areaServed: [
          { "@type": "City", name: company.city },
          { "@type": "Country", name: company.country },
        ],
        contactPoint: {
          "@type": "ContactPoint",
          telephone: company.phone,
          email: company.email,
          contactType: "customer service",
          areaServed: "IN",
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Digital Services",
          itemListElement: services.map((service) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: service.name,
              description: `${service.headline} ${service.points.join(" ")}`,
              url: `${baseUrl}/#svc-${service.id}`,
            },
          })),
        },
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: company.name,
        url: baseUrl,
        inLanguage: "en",
        publisher: { "@id": organizationId },
      },
      {
        "@type": "WebPage",
        "@id": webpageId,
        url: baseUrl,
        name: SITE_TITLE,
        description: SITE_DESCRIPTION,
        inLanguage: "en",
        isPartOf: { "@id": websiteId },
        about: { "@id": organizationId },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: `${baseUrl}/share.jpg`,
          width: SHARE_IMAGE.width,
          height: SHARE_IMAGE.height,
        },
      },
      {
        "@type": "FAQPage",
        "@id": faqId,
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a,
          },
        })),
      },
    ],
  };
}

export function buildSitemap(rawBaseUrl = siteUrl, lastModified = new Date()): MetadataRoute.Sitemap {
  const baseUrl = trimBase(rawBaseUrl);
  const imagePaths = Array.from(
    new Set([
      "/share.jpg",
      "/falcro-mark.png",
      ...projects.flatMap((project) => project.products.map((product) => product.image)),
    ]),
  );

  return [
    {
      url: baseUrl,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
      images: imagePaths.map((path) => `${baseUrl}${path}`),
    },
  ];
}

export function buildRobots(rawBaseUrl = siteUrl): MetadataRoute.Robots {
  const baseUrl = trimBase(rawBaseUrl);
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/prototype"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
