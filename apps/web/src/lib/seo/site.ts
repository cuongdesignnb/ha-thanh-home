/**
 * Centralized site configuration for SEO.
 * All pages import from here — no hardcoded domains elsewhere.
 */

const siteUrl = (
  process.env.NEXT_PUBLIC_WEB_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://hathanhhome.vn"
).replace(/\/+$/, "");

export const siteConfig = {
  name: "Hà Thành Home",
  legalName: "Công ty Cổ phần Thiết kế và Xây dựng Hà Thành",
  taxID: "0108290424",
  foundingDate: "2018",
  description:
    "Thiết kế, thi công nhà ở, nội thất và công trình trọn gói.",
  url: siteUrl,
  logo: `${siteUrl}/logo.png`,
  defaultOgImage: `${siteUrl}/og-default.jpg`,
  locale: "vi_VN",
  language: "vi",
  phone: "0898 502 333",
  email: "hathanhhouse@gmail.com",
  address: {
    streetAddress: "Số 42, Tổ 18, Khu tập thể Trường Cao đẳng Du lịch Hà Nội",
    addressLocality: "Phường Nghĩa Đô",
    addressRegion: "Hà Nội",
    addressCountry: "VN",
  },
  /** The verified Google Business Profile (owner-confirmed 01/12/2026, Maps CID). */
  googleMapsUrl: "https://maps.google.com/?cid=618249643938121543",
  sameAs: [
    "https://maps.google.com/?cid=618249643938121543",
    "https://www.facebook.com/hathanhhome.vn",
    "https://trangvangvietnam.com/listings/1188049329/cong_ty_co_phan_thiet_ke_va_xay_dung_ha_thanh.html",
  ] as string[],
  /** Reviews the company's technical content (owner-confirmed 01/12/2026). */
  reviewer: {
    name: "Trần Văn Mạnh",
    honorificPrefix: "KTS.",
    jobTitle: "Giám đốc, Kiến trúc sư",
    jobTitleDisplay: "Giám đốc",
  },
  areaServed: ["Hà Nội", "Miền Bắc"],
  openingHours: "Mo-Su 08:00-22:00",
  priceRange: "$$",
} as const;

/** Build an absolute URL from a relative path. */
export function absoluteUrl(path?: string | null): string {
  if (!path) return siteConfig.url;
  if (path.startsWith("http")) return path;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${siteConfig.url}${clean}`;
}

/** Convert a potentially relative image URL to absolute. */
export function absoluteImageUrl(
  url?: string | null,
  fallback?: string,
): string {
  if (!url && !fallback) return siteConfig.defaultOgImage;
  return absoluteUrl(url || fallback);
}
