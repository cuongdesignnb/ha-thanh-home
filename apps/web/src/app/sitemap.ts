import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/seo/site";
import { apiBase, hasMeaningfulContentHtml, legacySlugComparisonKey, normalizeLegacyServiceSlug } from "@/lib/api";
import { isUsableSlug } from "@/lib/content-validation";
import { isLegacyRedirectSource } from "@/lib/legacy-redirects";
import { isPostHiddenFromSearch } from "@/lib/search-hidden-posts";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type ApiItem = { slug?: string | null; updatedAt?: string; publishedAt?: string; contentHtml?: string | null };

async function fetchSlugs(path: string): Promise<ApiItem[]> {
  try {
    const res = await fetch(`${apiBase()}${path}`, { cache: "no-store" });
    if (!res.ok) return [];
    const json = await res.json();
    return (json.data || json || []) as ApiItem[];
  } catch {
    return [];
  }
}

/**
 * A slug with raw Vietnamese letters (e.g. "lương") 404s once a crawler percent-encodes it, and its ASCII form
 * may already redirect elsewhere. Only plain ASCII slugs are safe to advertise.
 */
function isAsciiSlug(slug: string) {
  return /^[!-~]+$/.test(slug);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url;

  // Static routes
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    { url: `${base}/dich-vu`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/dich-vu/xay-nha-tron-goi`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/dich-vu/san-xuat-thi-cong-noi-that`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/dich-vu/thi-cong-nha-xuong`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/dich-vu/thi-cong-noi-that-van-phong`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/du-an`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/du-an/cong-trinh`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/du-an/noi-that`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/mau-thiet-ke-kien-truc`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/mau-thiet-ke-noi-that`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/tin-tuc`, changeFrequency: "daily", priority: 0.7 },
    { url: `${base}/lien-he`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/gioi-thieu`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.8 },
  ];


  // Dynamic routes from API
  const [projects, archDesigns, intDesigns, posts, customPages, legacyServices] = await Promise.all([
    fetchSlugs("/projects?limit=500&status=published"),
    fetchSlugs("/architecture-designs?limit=500&status=published"),
    fetchSlugs("/interior-designs?limit=500&status=published"),
    fetchSlugs("/posts?limit=500&status=published"),
    fetchSlugs("/pages"),
    fetchSlugs("/legacy-services?limit=500"),
  ]);

  const dynamicRoutes: MetadataRoute.Sitemap = [
    ...projects.filter((p) => isUsableSlug(p.slug)).map((p) => ({
      url: `${base}/du-an/${p.slug}`,
      lastModified: p.updatedAt || p.publishedAt ? new Date(p.updatedAt || p.publishedAt!) : undefined,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...archDesigns.filter((d) => isUsableSlug(d.slug)).map((d) => ({
      url: `${base}/mau-thiet-ke-kien-truc/${d.slug}`,
      lastModified: d.updatedAt || d.publishedAt ? new Date(d.updatedAt || d.publishedAt!) : undefined,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...intDesigns.filter((d) => isUsableSlug(d.slug)).map((d) => ({
      url: `${base}/mau-thiet-ke-noi-that/${d.slug}`,
      lastModified: d.updatedAt || d.publishedAt ? new Date(d.updatedAt || d.publishedAt!) : undefined,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...posts.filter((p) => isUsableSlug(p.slug) && !isPostHiddenFromSearch(p.slug)).map((p) => ({
      url: `${base}/tin-tuc/${p.slug}`,
      lastModified: p.updatedAt || p.publishedAt ? new Date(p.updatedAt || p.publishedAt!) : undefined,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...customPages.filter((p) => isUsableSlug(p.slug)).map((p) => ({
      url: `${base}/${p.slug}`,
      lastModified: p.updatedAt || p.publishedAt ? new Date(p.updatedAt || p.publishedAt!) : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];

  const occupiedSlugKeys = new Set([
    ...projects.filter((item) => isUsableSlug(item.slug)).map((item) => legacySlugComparisonKey(item.slug!)),
    ...archDesigns.filter((item) => isUsableSlug(item.slug)).map((item) => legacySlugComparisonKey(item.slug!)),
    ...intDesigns.filter((item) => isUsableSlug(item.slug)).map((item) => legacySlugComparisonKey(item.slug!)),
    ...posts.filter((item) => isUsableSlug(item.slug)).map((item) => legacySlugComparisonKey(item.slug!)),
    ...customPages.filter((item) => isUsableSlug(item.slug)).map((item) => legacySlugComparisonKey(item.slug!)),
  ]);
  const legacyCanonicalRoutes = Array.from(
    new Map(
      legacyServices
        .filter(
          (service) =>
            isUsableSlug(service.slug) &&
            isAsciiSlug(service.slug!) &&
            !isLegacyRedirectSource(`/${service.slug}`) &&
            !isLegacyRedirectSource(`/${legacySlugComparisonKey(service.slug!)}`) &&
            hasMeaningfulContentHtml(service.contentHtml),
        )
        .map((service) => [normalizeLegacyServiceSlug(service.slug!), service]),
    ).entries(),
  )
    .filter(([slug]) => !occupiedSlugKeys.has(legacySlugComparisonKey(slug)))
    .map(([slug, service]) => ({
      url: `${base}/${slug}`,
      lastModified: service.updatedAt || service.publishedAt ? new Date(service.updatedAt || service.publishedAt!) : undefined,
      changeFrequency: "weekly" as const,
      priority: 0.55,
    }));

  // Content that has been consolidated into another URL redirects away; never advertise the source.
  const indexableDynamicRoutes = dynamicRoutes.filter((route) => !isLegacyRedirectSource(new URL(route.url).pathname));

  return [...staticRoutes, ...indexableDynamicRoutes, ...legacyCanonicalRoutes];
}
