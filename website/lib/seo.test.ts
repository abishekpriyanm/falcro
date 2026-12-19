import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_SITE_URL, faqs, resolveSiteUrl, services } from "./content.ts";
import { buildJsonLd, buildRobots, buildSitemap, SITE_DESCRIPTION, SITE_TITLE } from "./seo.ts";

test("resolveSiteUrl normalizes valid URLs and falls back safely", () => {
  assert.equal(resolveSiteUrl(undefined), DEFAULT_SITE_URL);
  assert.equal(resolveSiteUrl("   "), DEFAULT_SITE_URL);
  assert.equal(resolveSiteUrl("falcrogroups.in/"), "https://falcrogroups.in");
  assert.equal(resolveSiteUrl("https://falcro.in///"), "https://falcro.in");
  assert.equal(resolveSiteUrl("https://example.com/subpath/"), "https://example.com/subpath");
  assert.equal(resolveSiteUrl("ftp://falcrogroups.com"), DEFAULT_SITE_URL);
  assert.equal(resolveSiteUrl("not a valid url"), DEFAULT_SITE_URL);
});

test("SEO title and description stay within SERP snippet bounds", () => {
  assert.ok(SITE_TITLE.length >= 30 && SITE_TITLE.length <= 65, `title length ${SITE_TITLE.length}`);
  assert.ok(SITE_DESCRIPTION.length >= 100 && SITE_DESCRIPTION.length <= 160, `description length ${SITE_DESCRIPTION.length}`);
});

test("buildSitemap emits only the canonical home URL and absolute showcase images", () => {
  const fixedDate = new Date("2026-12-17T00:00:00.000Z");
  const entries = buildSitemap("https://falcro.example/", fixedDate);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].url, "https://falcro.example");
  assert.equal(entries[0].lastModified, fixedDate);
  assert.equal(entries[0].priority, 1);
  assert.ok((entries[0].images?.length ?? 0) >= 2);
  for (const img of entries[0].images ?? []) {
    assert.ok(img.startsWith("https://falcro.example/"));
  }
  assert.ok(!entries.some((entry) => entry.url.includes("/prototype")));
});

test("buildRobots disallows /prototype and points to the absolute sitemap", () => {
  const robots = buildRobots("https://falcro.example/");
  assert.equal(robots.sitemap, "https://falcro.example/sitemap.xml");
  assert.deepEqual(robots.rules, [{ userAgent: "*", allow: "/", disallow: ["/prototype"] }]);
});

test("buildJsonLd includes Organization, WebSite, WebPage, and FAQPage from content", () => {
  const doc = buildJsonLd("https://falcro.example/");
  assert.equal(doc["@context"], "https://schema.org");
  assert.equal(doc["@graph"].length, 4);

  const org = doc["@graph"][0] as {
    "@type": string[];
    url: string;
    hasOfferCatalog: { itemListElement: Array<{ itemOffered: { name: string; url: string } }> };
  };
  assert.deepEqual(org["@type"], ["Organization", "ProfessionalService"]);
  assert.equal(org.url, "https://falcro.example");
  assert.equal(org.hasOfferCatalog.itemListElement.length, services.length);
  assert.equal(org.hasOfferCatalog.itemListElement[0].itemOffered.url, `https://falcro.example/#svc-${services[0].id}`);

  const faqNode = doc["@graph"][3] as { "@type": string; mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }> };
  assert.equal(faqNode["@type"], "FAQPage");
  assert.equal(faqNode.mainEntity.length, faqs.length);
});
