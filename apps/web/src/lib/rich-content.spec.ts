import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import {
  demoteContentH1,
  isUsableSlug,
  lazyLoadContentImages,
  normalizeLegacyAnchors,
  normalizeLegacyHref,
  prepareDetailHtml,
} from "./rich-content";
import { getLegacyRedirectTarget, isLegacyRedirectSource } from "./legacy-redirects";
import { getMalformedLegacyTarget, proxy } from "../proxy";
import { cleanMetadataTitle, legacySlugComparisonKey, normalizeMenuItems, normalizeMenuUrl } from "./api";
import { deadInternalHrefPaths } from "./dead-internal-hrefs";
import { internalCanonicalHrefTargets } from "./internal-href-targets";
import { buildPaginationItems, buildProjectCatalogCanonical, buildProjectCatalogPageHref, isCatalogPageOutOfRange } from "./project-catalog-pagination";
import { buildPostCatalogCanonical, buildPostCatalogPageHref, buildPostPaginationItems, isPostCatalogPageOutOfRange } from "./post-catalog-pagination";
import { footerUtilityLinks } from "./footer-utility-links";
import { normalizeDisplayTitle, withDisplayTitles } from "./display-title";

assert.equal(normalizeLegacyHref("../gia-vat-lieu-xay-dung/"), "/gia-vat-lieu-xay-dung/");
assert.equal(normalizeLegacyHref("%22../gia-vat-lieu-xay-dung/%22"), "/gia-vat-lieu-xay-dung/");
assert.equal(normalizeLegacyHref("&quot;../gia-vat-lieu-xay-dung/&quot;"), "/gia-vat-lieu-xay-dung/");
assert.equal(normalizeLegacyHref("%22tel:0898502333/%22"), "tel:0898502333");
assert.equal(normalizeLegacyHref("tel:+84898502333"), "tel:+84898502333");
assert.equal(normalizeLegacyHref("\\&quot;../abc\\&quot;"), "/abc");
assert.equal(normalizeLegacyHref("\\&quot;tel:0898502333\\&quot;"), "tel:0898502333");
assert.equal(normalizeLegacyHref("\\&#34;../abc\\&#34;"), "/abc");
assert.equal(normalizeLegacyHref("\\%22../abc\\%22"), "/abc");
assert.equal(normalizeLegacyHref("https://example.com/a"), "https://example.com/a");
assert.equal(normalizeLegacyHref("https://www.hathanhhome.vn/tin-tuc?x=1#top"), "https://hathanhhome.vn/tin-tuc?x=1#top");
assert.equal(normalizeLegacyHref("/xay-nha-tron-goi-o-hoang-mai-bao-gia-chi-tiet-nhat-hathanhhome"), "/du-an/xay-nha-tron-goi-o-hoang-mai-bao-gia-chi-tiet");
assert.equal(normalizeLegacyHref("/xay-nha-tron-goi-o-hoang-mai-bao-gia-chi-tiet-nhat-hathanhhome?utm_source=internal#section"), "/du-an/xay-nha-tron-goi-o-hoang-mai-bao-gia-chi-tiet?utm_source=internal#section");
assert.equal(normalizeLegacyHref("/tin-tuc/cac-khoan-phat-sinh-khi-xay-nha-tron-goi-va-cach-kiem-soat-ngay-tu-hop-dong"), "/tin-tuc/cac-khoan-phat-sinh-khi-xay-nha-tron-goi-va-cach-kiem-soat-ngay-tu-hop-dong");
assert.equal(normalizeLegacyHref("/contact"), "/lien-he");
assert.equal(normalizeLegacyHref("/100+-mau-biet-thu-hien-dai-sang-trong-xu-huong-2026"), "/mau-thiet-ke-kien-truc/100-mau-biet-thu-hien-dai-sang-trong-xu-huong-2026");
for (const unresolved of [
  "/bao-gia-xay-nha-tron-goi-tai-xa-giao-thuy-ninh-binh",
  "/xay-nha-tron-goi-tai-ha-long",
]) assert.equal(normalizeLegacyHref(unresolved), unresolved);
assert.equal(normalizeLegacyHref("/xay-nha-tron-goi-tai-xuam-truong-nam-dinh"), "/du-an/xay-nha-tron-goi-tai-nam-dinh");
assert.equal(normalizeLegacyAnchors('<img src="../image.jpg"><p>"../not-a-link/"</p>'), '<img src="../image.jpg"><p>"../not-a-link/"</p>');
assert.equal(normalizeLegacyAnchors('<script>const html = "<a href=\\"../not-a-link/\\">";</script><style>.x{content:"../not-a-link/"}</style>'), '<script>const html = "<a href=\\"../not-a-link/\\">";</script><style>.x{content:"../not-a-link/"}</style>');
assert.equal(normalizeLegacyAnchors('<a class="related" href="%27../old-post/%27">Xem</a>'), '<a class="related" href="/old-post/">Xem</a>');

const escapedQuoteRelative = String.raw`<a href=\"../xay-nha-tron-goi-tai-bac-giang\">Bắc Giang</a>`;
const escapedEntityRelative = String.raw`<a href=\&quot;../xay-nha-tron-goi-tai-bac-giang\&quot;>Bắc Giang</a>`;
const escapedEntityRelativeWithOuterQuotes = String.raw`<a href="\&quot;../xay-nha-tron-goi-tai-bac-giang\&quot;">Bắc Giang</a>`;
const mappedRelativeTarget = '<a href="/du-an/xay-nha-tron-goi-tai-bac-giang-cong-ty-xay-nha-tron-goi-uy-tin">Bắc Giang</a>';
assert.equal(normalizeLegacyAnchors(escapedQuoteRelative), mappedRelativeTarget);
assert.equal(normalizeLegacyAnchors(escapedEntityRelative), mappedRelativeTarget);
assert.equal(normalizeLegacyAnchors(escapedEntityRelativeWithOuterQuotes), mappedRelativeTarget);

assert.equal(
  normalizeLegacyAnchors(String.raw`<a href=\"../xay-nha-tron-goi-tai-bac-giang?utm_source=internal#bao-gia\">Xem dự án</a>`),
  '<a href="/du-an/xay-nha-tron-goi-tai-bac-giang-cong-ty-xay-nha-tron-goi-uy-tin?utm_source=internal#bao-gia">Xem dự án</a>',
);
assert.equal(
  normalizeLegacyAnchors(String.raw`<a href=\"../xay-nha-tron-goi-tai-bac-giang?utm_source=internal\">Xem dự án</a>`),
  '<a href="/du-an/xay-nha-tron-goi-tai-bac-giang-cong-ty-xay-nha-tron-goi-uy-tin?utm_source=internal">Xem dự án</a>',
);
assert.equal(
  normalizeLegacyAnchors(String.raw`<a href=\"../xay-nha-tron-goi-tai-bac-giang#bao-gia\">Xem dự án</a>`),
  '<a href="/du-an/xay-nha-tron-goi-tai-bac-giang-cong-ty-xay-nha-tron-goi-uy-tin#bao-gia">Xem dự án</a>',
);
assert.equal(
  normalizeLegacyAnchors(String.raw`<a href=\"/xay-nha-tron-goi-tai-ha-long\">Hạ Long</a>`),
  'Hạ Long',
);
assert.equal(
  normalizeLegacyAnchors(String.raw`<a href=\&quot;/xay-nha-tron-goi-tai-ha-long\&quot;>Hạ Long</a>`),
  'Hạ Long',
);
assert.equal(
  normalizeLegacyAnchors(String.raw`<a href=\"../some-article\">Bài viết</a>`),
  '<a href="/some-article">Bài viết</a>',
);
assert.equal(
  normalizeLegacyAnchors(String.raw`<a href=\"tel:0898502333\">Gọi ngay</a>`),
  '<a href="tel:0898502333">Gọi ngay</a>',
);
assert.equal(
  normalizeLegacyAnchors(String.raw`<a href=\&quot;tel:0898502333\&quot;>Gọi ngay</a>`),
  '<a href="tel:0898502333">Gọi ngay</a>',
);
assert.equal(normalizeLegacyAnchors('<a href="https://external.example/path?x=1#section">External</a>'), '<a href="https://external.example/path?x=1#section">External</a>');
assert.equal(normalizeLegacyAnchors(String.raw`<a href=\"https://external.example/path?x=1#section\">External</a>`), '<a href="https://external.example/path?x=1#section">External</a>');
assert.equal(normalizeLegacyAnchors('<a href="mailto:test@example.com">Email</a>'), '<a href="mailto:test@example.com">Email</a>');
assert.equal(normalizeLegacyAnchors(String.raw`<a href=\"mailto:test@example.com\">Email</a>`), '<a href="mailto:test@example.com">Email</a>');
assert.equal(normalizeLegacyAnchors('<a href="//cdn.example.com/path">CDN</a>'), '<a href="//cdn.example.com/path">CDN</a>');
assert.equal(normalizeLegacyAnchors('<a href="tel:0898502333">Gọi ngay</a>'), '<a href="tel:0898502333">Gọi ngay</a>');
assert.equal(normalizeLegacyAnchors('<a href="../valid-path">Liên kết</a>'), '<a href="/valid-path">Liên kết</a>');
assert.equal(normalizeLegacyAnchors('<a href="/valid-path">Liên kết</a>'), '<a href="/valid-path">Liên kết</a>');

const attributePreservationFixture = String.raw`<a target="_blank"
   rel="noopener noreferrer nofollow"
   class="related"
   href=\"../some-article\">
  <strong>Nội dung liên kết</strong>
</a>`;
const normalizedAttributePreservationFixture = `<a target="_blank"
   rel="noopener noreferrer nofollow"
   class="related"
   href="/some-article">
  <strong>Nội dung liên kết</strong>
</a>`;
assert.equal(normalizeLegacyAnchors(attributePreservationFixture), normalizedAttributePreservationFixture);

for (const fixture of [
  escapedQuoteRelative,
  escapedEntityRelative,
  escapedEntityRelativeWithOuterQuotes,
  String.raw`<a href=\"../xay-nha-tron-goi-tai-bac-giang?utm_source=internal#bao-gia\">Xem dự án</a>`,
  String.raw`<a href=\"tel:0898502333\">Gọi ngay</a>`,
  String.raw`<a href=\&quot;tel:0898502333\&quot;>Gọi ngay</a>`,
  attributePreservationFixture,
]) {
  assert.equal(normalizeLegacyAnchors(normalizeLegacyAnchors(fixture)), normalizeLegacyAnchors(fixture));
}

assert.equal(normalizeMenuUrl("/dich-vu/cong-trinh"), "/dich-vu");
assert.equal(normalizeMenuUrl("/dich-vu/noi-that"), "/dich-vu");
assert.equal(normalizeMenuUrl("/gioi-thieu"), "/gioi-thieu");
assert.deepEqual(normalizeMenuItems([
  { id: 1, label: "Dịch vụ", url: "/dich-vu/cong-trinh", children: [{ id: 2, label: "Nội thất", url: "/dich-vu/noi-that" }] },
]), [{ id: 1, label: "Dịch vụ", url: "/dich-vu", children: [{ id: 2, label: "Nội thất", url: "/dich-vu", children: undefined }] }]);

assert.equal(legacySlugComparisonKey("Cong-trinh-nha-o-phong-cach-dai-trung-hai-hien-dai"), legacySlugComparisonKey("cong-trinh-nha-o-phong-cach-dai-trung-hai-hien-dai"));
assert.equal(legacySlugComparisonKey("xay-nha-tron-goi-tai-lương-son-phu-tho"), legacySlugComparisonKey("xay-nha-tron-goi-tai-luong-son-phu-tho"));
assert.equal(legacySlugComparisonKey("xay-nha-tron-goi-ba-vi-ho-tro-24/7"), legacySlugComparisonKey("xay-nha-tron-goi-ba-vi-ho-tro-24-7"));

const wave6bInternalMappings: Array<[string, string]> = [
  ["/xin-cap-nuoc-sach-tai-dau", "/tin-tuc/xin-cap-nuoc-sach-tai-dau"],
  ["/bao-gia-xay-nha-tron-goi-bao-gom-nhung-gi", "/tin-tuc/xay-nha-tron-goi-tu-mong-den-noi-that"],
  ["/co-nen-cung-dong-tho-xay-nha", "/tin-tuc/co-nen-cung-dong-tho-xay-nha"],
  ["/cach-hoa-giai-han-tam-tai-khi-xay-nha-duoc-binh-an", "/tin-tuc/cach-hoa-giai-han-tam-tai-khi-xay-nha-duoc-binh-an"],
  ["/cach-tinh-chi-phi-xay-nha-chinh-xac-nhat-hien-nay", "/tin-tuc/cach-tinh-chi-phi-xay-nha-tranh-phat-sinh"],
  ["/bi-quyet-chon-tuoi-dong-tho-xay-nha-duoc-may-man", "/tin-tuc/bi-quyet-chon-tuoi-dong-tho-xay-nha-duoc-may-man"],
  ["/chon-thang-lam-nha-theo-tuoi-gap-nhieu-may-man", "/tin-tuc/chon-thang-lam-nha-theo-tuoi-gap-nhieu-may-man"],
  ["/nen-xay-nha-tron-goi-hay-tu-thue-tho", "/tin-tuc/nen-xay-nha-tron-goi-hay-tu-thue-tho"],
  ["/bang-gia-vat-lieu-xay-dung-cap-nhat-moi-nhat", "/tin-tuc/bang-gia-vat-lieu-xay-dung-cap-nhat-moi-nhat"],
  ["/nam-binh-ngo-2026-tuoi-nao-xay-nha-tot-nhat", "/tin-tuc/nam-binh-ngo-2026-tuoi-nao-xay-nha-tot-nhat"],
  ["/tuoi-han-thai-tue-co-nen-xay-nha", "/tin-tuc/tuoi-han-thai-tue-co-nen-xay-nha"],
  ["/nhung-dieu-can-biet-chuan-bi-le-vat-cung-dong-tho-day-du", "/tin-tuc/nhung-dieu-can-biet-chuan-bi-le-vat-cung-dong-tho-day-du"],
  ["/muon-nguoi-tren-70-tuoi-dong-tho-xay-nha-co-tot-khong", "/tin-tuc/muon-nguoi-tren-70-tuoi-dong-tho-xay-nha-co-tot-khong"],
  ["/van-khan-dong-tho-xay-nha-chuan", "/tin-tuc/van-khan-dong-tho-xay-nha-chuan"],
  ["/cach-tinh-tuoi-lam-nha-chuan-phong-thuy", "/tin-tuc/cach-tinh-trach-tuoi-xay-nha-chuan-nhat"],
  ["/cach-lua-chon-nha-thau-xay-dung-uy-tin", "/tin-tuc/cach-lua-chon-nha-thau-xay-dung-uy-tin"],
  ["/chi-phi-xay-nha-2-tang-100m2-moi-nhat-nam-2026", "/tin-tuc/chi-phi-xay-nha-2-tang-100m2-moi-nhat-nam-2026"],
  ["/don-gia-xay-dung-nha-tron-goi-moi-nhat", "/tin-tuc/don-gia-xay-dung-nha-tron-goi-moi-nhat"],
  ["/cach-tinh-chi-phi-xay-nha-tranh-phat-sinh", "/tin-tuc/cach-tinh-chi-phi-xay-nha-tranh-phat-sinh"],
  ["/huong-dan-de-be-ca-trong-nha-dung-phong-thuy-hut-tai-loc", "/tin-tuc/huong-dan-de-be-ca-trong-nha-dung-phong-thuy-hut-tai-loc"],
  ["/muon-nguoi-tren-60-tuoi-dong-tho-xay-nha-co-tot-khong", "/tin-tuc/muon-nguoi-tren-60-tuoi-dong-tho-xay-nha-co-tot-khong"],
  ["/lam-nha-xem-tuoi-vo-co-duoc-khong", "/tin-tuc/lam-nha-xem-tuoi-vo-co-duoc-khong"],
  ["/cach-dong-tho-cuoc-dat-tranh-hoa-ruoc-loc", "/tin-tuc/cach-dong-tho-cuoc-dat-tranh-hoa-ruoc-loc"],
  ["/han-lam-nha-va-nhung-dieu-can-biet", "/tin-tuc/han-lam-nha-va-nhung-dieu-can-biet"],
  ["/van-khan-chuoc-nha-khi-muon-tuoi-xay-nha", "/tin-tuc/van-khan-chuoc-nha-khi-muon-tuoi-xay-nha"],
  ["/nhung-dieu-can-biet-truoc-khi-xay-nha-lan-dau", "/tin-tuc/nhung-dieu-can-biet-truoc-khi-xay-nha-lan-dau"],
  ["/mau-nha-3-tang-hien-dai-cho-gia-dinh-tre", "/tin-tuc/mau-nha-3-tang-hien-dai-cho-gia-dinh-tre"],
  ["/du-doan-ve-gia-vat-lieu-xay-dung-nua-cuoi-nam-2026", "/tin-tuc/du-doan-ve-gia-vat-lieu-xay-dung-nua-cuoi-nam-2026"],
  ["/nhung-dieu-can-biet-khi-xay-nha-tai-nam-dinh-khi-hau-tho-nhuong-dia-chat-khu-vuc", "/du-an/nhung-dieu-can-biet-khi-xay-nha-tai-nam-dinh-khi-hau-tho-nhuong-dia-chat-khu-vuc"],
  ["/cach-len-du-toan-chi-phi-xay-nha-tiet-kiem-3", "/tin-tuc/cach-len-du-toan-chi-phi-xay-nha-tiet-kiem"],
  ["/cach-tinh-chi-phi-xay-nha-tranh-phat-sinh-8", "/tin-tuc/cach-tinh-chi-phi-xay-nha-tranh-phat-sinh"],
  ["/cap-nhap-luat-xay-dung-nha-o-dan-dung-va-nhung-dieu-can-biet-5", "/tin-tuc/cap-nhap-luat-xay-dung-nha-o-dan-dung-va-nhung-dieu-can-biet"],
  ["/go-cong-nghiep-la-gi-nhung-uu-diem-khi-lam-noi-that-go-cong-nghiep-5", "/tin-tuc/go-cong-nghiep-la-gi-nhung-uu-diem-khi-lam-noi-that-go-cong-nghiep"],
  ["/mau-phong-khach-chung-cu-dep-chuan-phong-thuy-5", "/tin-tuc/mau-phong-khach-chung-cu-dep-chuan-phong-thuy"],
  ["/uu-diem-khi-dong-tran-thach-cao-0", "/tin-tuc/uu-diem-khi-dong-tran-thach-cao"],
  ["/huong-dan-de-be-ca-trong-nha-dung-phong-thuy-hut-tai-loc-4", "/tin-tuc/huong-dan-de-be-ca-trong-nha-dung-phong-thuy-hut-tai-loc"],
];
assert.equal(wave6bInternalMappings.length, 36);
for (const [source, target] of wave6bInternalMappings) assert.equal(normalizeLegacyHref(source), target);
assert.equal(normalizeLegacyHref("/xin-cap-nuoc-sach-tai-dau?utm_source=internal#faq"), "/tin-tuc/xin-cap-nuoc-sach-tai-dau?utm_source=internal#faq");
assert.equal(normalizeLegacyHref("https://www.hathanhhome.vn/xin-cap-nuoc-sach-tai-dau"), "https://hathanhhome.vn/tin-tuc/xin-cap-nuoc-sach-tai-dau");
assert.equal(Object.keys(internalCanonicalHrefTargets).length, 88);

const wave6cMappedLinks: Array<[string, string]> = [
  ["/xay-nha-tron-goi-tai-tay-ho", "/du-an/xay-nha-tron-goi-tay-ho-bao-gia-chi-tiet-minh-bach"],
  ["/xay-nha-tron-goi-tai-thuong-tin-ha-noi", "/bao-gia-xay-nha-tron-goi-tai-thuong-tin-ha-noi-khong-phat-sinh-chi-phi"],
  ["/xay-nha-tron-goi-tai-bac-giang", "/du-an/xay-nha-tron-goi-tai-bac-giang-cong-ty-xay-nha-tron-goi-uy-tin"],
  ["/xay-nha-tron-goi-tai-phuc-tho-ha-noi", "/du-an/xay-nha-tron-goi-phuc-tho-cap-nhat-bao-gia-nam-2026"],
  ["/xem-ngay-dong-tho-dup-chu-nha-phan-len-nhu-dieu-gap-gio", "/tin-tuc/xem-ngay-dong-tho-giup-chu-nha-phat-len-nhu-dieu-gap-gio"],
];
assert.equal(wave6cMappedLinks.length, 5);
for (const [source, target] of wave6cMappedLinks) assert.equal(normalizeLegacyHref(source), target);
assert.equal(normalizeLegacyHref("/xay-nha-tron-goi-tai-bac-giang?utm_source=internal#bao-gia"), "/du-an/xay-nha-tron-goi-tai-bac-giang-cong-ty-xay-nha-tron-goi-uy-tin?utm_source=internal#bao-gia");
assert.equal(Object.keys(internalCanonicalHrefTargets).length, 88);

const wave9b1InternalMappings: Array<[string, string]> = [
  ["/cach-lua-chon-nha-thau-xay-dung-uy-tin-4", "/tin-tuc/cach-lua-chon-nha-thau-xay-dung-uy-tin"],
  ["/uu-diem-khi-lam-tay-vin-cau-thang-bang-go-6", "/tin-tuc/uu-diem-khi-lam-tay-vin-cau-thang-bang-go"],
  ["/xay-nha-tron-go-tai-tay-ho", "/du-an/xay-nha-tron-goi-tay-ho-bao-gia-chi-tiet-minh-bach"],
  ["/xay-nha-tron-goi-tai-chuong-my-ha-noi", "/du-an/xay-nha-tron-goi-chuong-my-cap-nhat-bao-gia-moi-nhat"],
  ["/gia-vat-lieu-xay-dung-thang-5-nam-2026-tai-ha-noi", "/tin-tuc/gia-vat-lieu-xay-dung-thang-5-nam-2026-tai-ha-noi"],
];
assert.equal(wave9b1InternalMappings.length, 5);
const wave9b1PromotedPublicSources = new Set([
  "/cach-lua-chon-nha-thau-xay-dung-uy-tin-4",
]);
for (const [source, target] of wave9b1InternalMappings) {
  assert.equal(internalCanonicalHrefTargets[source], target);
  const isPromotedPublicSource = wave9b1PromotedPublicSources.has(source);
  assert.equal(getLegacyRedirectTarget(source), isPromotedPublicSource ? target : undefined);
  assert.equal(isLegacyRedirectSource(source), isPromotedPublicSource);
  assert.equal(getLegacyRedirectTarget(target), undefined);
  assert.equal(isLegacyRedirectSource(target), false);
  assert.equal(normalizeLegacyHref(source), target);
  assert.equal(
    normalizeLegacyHref(`${source}?utm_source=wave9b1#related`),
    `${target}?utm_source=wave9b1#related`,
  );
  assert.equal(
    normalizeLegacyHref(`https://www.hathanhhome.vn${source}?utm_source=wave9b1#related`),
    `https://hathanhhome.vn${target}?utm_source=wave9b1#related`,
  );

  const anchor = `<a target="_blank" rel="noopener noreferrer nofollow" class="related" href="${source}?utm_source=wave9b1#related"><strong>Liên kết liên quan</strong></a>`;
  const normalizedAnchor = `<a target="_blank" rel="noopener noreferrer nofollow" class="related" href="${target}?utm_source=wave9b1#related"><strong>Liên kết liên quan</strong></a>`;
  assert.equal(normalizeLegacyAnchors(anchor), normalizedAnchor);
  assert.equal(normalizeLegacyAnchors(normalizedAnchor), normalizedAnchor);
  const absoluteAnchor = `<a href="https://www.hathanhhome.vn${source}?utm_source=wave9b1#related"><strong>Liên kết liên quan</strong></a>`;
  assert.equal(
    normalizeLegacyAnchors(absoluteAnchor),
    `<a href="https://hathanhhome.vn${target}?utm_source=wave9b1#related"><strong>Liên kết liên quan</strong></a>`,
  );
  const escapedAnchor = String.raw`<a href=\"../${source.slice(1)}?utm_source=wave9b1#related\"><strong>Liên kết liên quan</strong></a>`;
  assert.equal(
    normalizeLegacyAnchors(escapedAnchor),
    `<a href="${target}?utm_source=wave9b1#related"><strong>Liên kết liên quan</strong></a>`,
  );
  assert.equal(normalizeLegacyHref(`${source}-variant`), `${source}-variant`);
  assert.equal(
    normalizeLegacyHref(`https://external.example${source}?utm_source=wave9b1#related`),
    `https://external.example${source}?utm_source=wave9b1#related`,
  );
}

const wave9BatchInternalMappings: Array<[string, string]> = [
  ["/xay-nha-tron-goi", "/dich-vu/xay-nha-tron-goi"],
  ["/xay-nha-tron-goi-o-hoang-mai-bao-gia-chi-tiet-nhat-hathanhhome", "/du-an/xay-nha-tron-goi-o-hoang-mai-bao-gia-chi-tiet"],
  ["/bao-gia-xay-nha-tron-goi-tai-ha-noi-minh-bach-ha-thanh-home", "/dich-vu/xay-nha-tron-goi"],
  ["/xay-nha-tron-goi-dong-da-bao-hanh-dai-han-hathanhhome", "/du-an/xay-nha-tron-goi-dong-da-bao-hanh-dai-han"],
  ["/xay-nha-tron-goi-tai-hoa-lac", "/du-an/xay-nha-tron-goi-o-hoa-lac-khao-sat-mien-phi"],
];
assert.equal(wave9BatchInternalMappings.length, 5);
for (const [source, target] of wave9BatchInternalMappings) {
  assert.equal(internalCanonicalHrefTargets[source], target);
  assert.equal(normalizeLegacyHref(source), target);
  assert.equal(
    normalizeLegacyHref(`${source}?utm_source=wave9batch#section`),
    `${target}?utm_source=wave9batch#section`,
  );
  assert.equal(
    normalizeLegacyHref(`https://www.hathanhhome.vn${source}?utm_source=wave9batch#section`),
    `https://hathanhhome.vn${target}?utm_source=wave9batch#section`,
  );

  const anchor = `<a target="_blank" rel="noopener noreferrer nofollow" class="related" data-source="legacy" href="${source}?utm_source=wave9batch#section"><strong><em>Liên kết liên quan</em></strong></a>`;
  const normalizedAnchor = `<a target="_blank" rel="noopener noreferrer nofollow" class="related" data-source="legacy" href="${target}?utm_source=wave9batch#section"><strong><em>Liên kết liên quan</em></strong></a>`;
  assert.equal(normalizeLegacyAnchors(anchor), normalizedAnchor);
  assert.equal(normalizeLegacyAnchors(normalizedAnchor), normalizedAnchor);

  const escapedQuoteAnchor = String.raw`<a target="_blank" rel="noopener noreferrer" href=\"../${source.slice(1)}?utm_source=wave9batch#section\"><strong>Liên kết</strong></a>`;
  assert.equal(
    normalizeLegacyAnchors(escapedQuoteAnchor),
    `<a target="_blank" rel="noopener noreferrer" href="${target}?utm_source=wave9batch#section"><strong>Liên kết</strong></a>`,
  );
  const escapedEntityAnchor = String.raw`<a href=\&quot;../${source.slice(1)}\&quot;>Hòa Thành</a>`;
  assert.equal(
    normalizeLegacyAnchors(escapedEntityAnchor),
    `<a href="${target}">Hòa Thành</a>`,
  );

  assert.equal(
    normalizeLegacyHref(`https://external.example${source}?utm_source=wave9batch#section`),
    `https://external.example${source}?utm_source=wave9batch#section`,
  );
  assert.equal(normalizeLegacyHref(`${source}-variant`), `${source}-variant`);
}

const wave10InternalAliasMappings: Array<[string, string]> = [
  ["/cach-tinh-trach-tuoi-xay-nha-chuan-nhat", "/tin-tuc/cach-tinh-trach-tuoi-xay-nha-chuan-nhat"],
  ["/cap-nhat-kinh-nghiem-lam-mong-nha-dung-ky-thuat-2026", "/tin-tuc/cap-nhat-kinh-nghiem-lam-mong-nha-dung-ky-thuat-2026"],
  ["/nhung-dieu-can-biet-khi-xay-nha-luc-vat-lieu-tang-cao", "/tin-tuc/nhung-dieu-can-biet-khi-xay-nha-luc-vat-lieu-tang-cao"],
];
assert.equal(wave10InternalAliasMappings.length, 3);
// Merged into the kept post for the same question (blog audit 2026-10-22): the root alias is now an HTTP
// redirect, and in-content links go straight to the kept post.
const mergedWave10Aliases: Array<[string, string]> = [
  ["/du-bao-gia-vat-lieu-xay-dung-giua-nam-2026-khu-vuc-mien-bac", "/tin-tuc/du-doan-ve-gia-vat-lieu-xay-dung-nua-cuoi-nam-2026"],
  ["/gia-vat-lieu-xay-dung-nam-2026-khi-nao-giam-nhiet", "/tin-tuc/du-doan-ve-gia-vat-lieu-xay-dung-nua-cuoi-nam-2026"],
  ["/kinh-nghiem-xay-nha-tron-goi-khong-phat-sinh-bi-quyet-tu-nguoi-trong-nghe", "/tin-tuc/cac-khoan-phat-sinh-khi-xay-nha-tron-goi-va-cach-kiem-soat-ngay-tu-hop-dong"],
  ["/meo-lam-nha-tiet-kiem-luc-gia-vat-lieu-tang-cao", "/tin-tuc/nhung-dieu-can-biet-khi-xay-nha-luc-vat-lieu-tang-cao"],
  ["/nhung-yeu-to-anh-huong-den-chi-phi-xay-dung", "/tin-tuc/chi-phi-xay-dung-cam-nang-du-toan-kiem-soat-ngan-sach"],
  // Turnkey pricing cluster merge (2026-11-16).
  ["/xay-nha-tron-goi-nha-pho-giai-phap-toi-uu-cong-nang-va-chi-phi-cho-gia-chu", "/tin-tuc/xay-nha-pho-tron-goi"],
];
for (const [source, target] of mergedWave10Aliases) {
  assert.equal(getLegacyRedirectTarget(source), target);
  assert.equal(normalizeLegacyHref(source), target);
  assert.equal(internalCanonicalHrefTargets[source], undefined);
}
for (const [source, target] of wave10InternalAliasMappings) {
  assert.equal(internalCanonicalHrefTargets[source], target);
  assert.equal(getLegacyRedirectTarget(source), undefined);
  assert.equal(isLegacyRedirectSource(source), false);
  assert.equal(deadInternalHrefPaths.has(source), false);
  assert.equal(deadInternalHrefPaths.has(target), false);
  assert.equal(normalizeLegacyHref(source), target);
  assert.equal(normalizeLegacyHref(`${source}?utm_source=wave10#related`), `${target}?utm_source=wave10#related`);
  assert.equal(normalizeLegacyHref(`https://www.hathanhhome.vn${source}?utm_source=wave10#related`), `https://hathanhhome.vn${target}?utm_source=wave10#related`);
  assert.equal(normalizeLegacyHref(`../${source.slice(1)}?utm_source=wave10#related`), `${target}?utm_source=wave10#related`);
  assert.equal(normalizeLegacyHref(`${source}-variant`), `${source}-variant`);
  assert.equal(normalizeLegacyHref(`https://external.example${source}?utm_source=wave10#related`), `https://external.example${source}?utm_source=wave10#related`);

  const anchor = `<a target="_blank" rel="noopener noreferrer nofollow" class="related" data-source="wave10" href="${source}?utm_source=wave10#related"><strong><em>Liên kết nội bộ</em></strong></a>`;
  const normalizedAnchor = `<a target="_blank" rel="noopener noreferrer nofollow" class="related" data-source="wave10" href="${target}?utm_source=wave10#related"><strong><em>Liên kết nội bộ</em></strong></a>`;
  assert.equal(normalizeLegacyAnchors(anchor), normalizedAnchor);
  assert.equal(normalizeLegacyAnchors(normalizedAnchor), normalizedAnchor);

  const relativeAnchor = String.raw`<a target="_blank" rel="noopener noreferrer" href="../${source.slice(1)}#section"><span>Đọc bài liên quan</span></a>`;
  assert.equal(
    normalizeLegacyAnchors(relativeAnchor),
    `<a target="_blank" rel="noopener noreferrer" href="${target}#section"><span>Đọc bài liên quan</span></a>`,
  );
  const escapedEntityAnchor = String.raw`<a class="related" href=\&quot;../${source.slice(1)}?utm_source=wave10&amp;ref=article\&quot;><strong>Nội dung liên quan</strong></a>`;
  assert.equal(
    normalizeLegacyAnchors(escapedEntityAnchor),
    `<a class="related" href="${target}?utm_source=wave10&amp;ref=article"><strong>Nội dung liên quan</strong></a>`,
  );
  const escapedQuoteAnchor = String.raw`<a class="related" href=\"../${source.slice(1)}?utm_source=wave10#section\"><strong>Nội dung liên quan</strong></a>`;
  assert.equal(
    normalizeLegacyAnchors(escapedQuoteAnchor),
    `<a class="related" href="${target}?utm_source=wave10#section"><strong>Nội dung liên quan</strong></a>`,
  );
}
assert.equal(getLegacyRedirectTarget("/xay-nha-tron-goi-tai-hoa-lac"), undefined);
assert.equal(isLegacyRedirectSource("/xay-nha-tron-goi-tai-hoa-lac"), false);
assert.equal(deadInternalHrefPaths.has("/xay-nha-tron-goi-tai-hoa-lac"), false);

const wave6cDeadLinks = [
  "/phong-ngu-hien-dai-rong-rai-mang-den-su-thoai-mai",
  "/phong-ngu-hien-dai-khep-kin-cho-nha-pho",
  "/hathanhhouse-xay-nha-tron-goi-dam-bao-chat-luong-uy-tin-8",
  "/phong-ngu-nha-pho--phong-cach-hien-dai",
  "/xay-nha-tron-goi-tai-ha-long",
  "/phong-ngu-cho-con-hien-dai-day-du-tien-nghi",
  "/bao-gia-xay-nha-tron-goi-tai-xa-giao-thuy-ninh-binh",
  "/huong-cung-dong-tho-hut-sinh-khi-tai-loc",
  "/hathanhhouse-xay-nha-tron-go-dam-bao-chat-luong-uy-tin-8",
  "/phong-tho-nha-pho-hien-dai-tai-cau-giay-ha-noi",
  "/xay-nha-3-tang-80m2-het-bao-nhieu-tien",
];
assert.equal(deadInternalHrefPaths.size, 11);
for (const path of wave6cDeadLinks) {
  assert.equal(deadInternalHrefPaths.has(path), true);
  assert.equal(normalizeLegacyHref(path), path);
}
assert.equal(normalizeLegacyAnchors('<a href="/xay-nha-tron-goi-tai-ha-long">Hạ Long</a>'), "Hạ Long");
assert.equal(normalizeLegacyAnchors('<a class="related" href="/xay-nha-tron-goi-tai-ha-long"><strong>Hạ Long</strong></a>'), "<strong>Hạ Long</strong>");
assert.equal(normalizeLegacyAnchors('<a href="/xay-nha-tron-goi-tai-ha-long?utm_source=test">Hạ Long</a>'), "Hạ Long");
assert.equal(normalizeLegacyAnchors('<a href="https://www.hathanhhome.vn/xay-nha-tron-goi-tai-ha-long">Hạ Long</a>'), "Hạ Long");
assert.equal(normalizeLegacyAnchors('<a href="https://example.com/xay-nha-tron-goi-tai-ha-long">Example</a>'), '<a href="https://example.com/xay-nha-tron-goi-tai-ha-long">Example</a>');
assert.equal(normalizeLegacyAnchors('<a href="/xay-nha-tron-goi-tai-bac-giang">Bắc Giang</a>'), '<a href="/du-an/xay-nha-tron-goi-tai-bac-giang-cong-ty-xay-nha-tron-goi-uy-tin">Bắc Giang</a>');

assert.equal(buildProjectCatalogPageHref("/du-an", {}, 1), "/du-an");
assert.equal(buildProjectCatalogPageHref("/du-an", {}, 2), "/du-an?page=2");
assert.equal(buildProjectCatalogPageHref("/du-an", { category: "nha-xuong" }, 2), "/du-an?category=nha-xuong&page=2");
assert.equal(buildProjectCatalogPageHref("/du-an/cong-trinh", { category: "biet-thu", group: "SHOULD_NOT_PRESERVE", limit: "500" }, 3), "/du-an/cong-trinh?category=biet-thu&page=3");
assert.equal(buildProjectCatalogCanonical("/du-an", {}, 1), "/du-an");
assert.equal(buildProjectCatalogCanonical("/du-an", {}, 2), "/du-an?page=2");
assert.equal(buildProjectCatalogCanonical("/du-an", { category: "nha-pho" }, 2), "/du-an");
assert.equal(buildProjectCatalogCanonical("/du-an/cong-trinh", {}, 4), "/du-an/cong-trinh?page=4");
assert.equal(buildProjectCatalogCanonical("/du-an/noi-that", {}, 1), "/du-an/noi-that");
assert.deepEqual(buildPaginationItems(1, 6), [1, 2, 3, 4, 5, 6]);
assert.deepEqual(buildPaginationItems(8, 30), [1, "ellipsis", 7, 8, 9, "ellipsis", 30]);
assert.equal(buildPaginationItems(0, 6).includes(0), false);
assert.equal(buildPaginationItems(31, 30).includes(31), false);
assert.equal(isCatalogPageOutOfRange(6, 6), false);
assert.equal(isCatalogPageOutOfRange(7, 6), true);
assert.equal(isCatalogPageOutOfRange(999, 6), true);
assert.equal(isCatalogPageOutOfRange(1, 0), false);
assert.equal(isCatalogPageOutOfRange(2, 0), true);
assert.equal(buildPostCatalogPageHref("/tin-tuc", {}, 1), "/tin-tuc");
assert.equal(buildPostCatalogPageHref("/tin-tuc", {}, 2), "/tin-tuc?page=2");
assert.equal(buildPostCatalogPageHref("/tin-tuc", { category: "cam-nang-xay-dung" }, 2), "/tin-tuc?category=cam-nang-xay-dung&page=2");
assert.equal(buildPostCatalogPageHref("/tin-tuc", { category: "cam-nang-xay-dung", limit: "500", group: "bad", utm_source: "bad" }, 2), "/tin-tuc?category=cam-nang-xay-dung&page=2");
assert.equal(buildPostCatalogCanonical("/tin-tuc", {}, 1), "/tin-tuc");
assert.equal(buildPostCatalogCanonical("/tin-tuc", {}, 2), "/tin-tuc?page=2");
assert.equal(buildPostCatalogCanonical("/tin-tuc", { category: "abc" }, 1), "/tin-tuc");
assert.equal(buildPostCatalogCanonical("/tin-tuc", { category: "abc", page: "3" }, 3), "/tin-tuc");
assert.equal(isPostCatalogPageOutOfRange(16, 16), false);
assert.equal(isPostCatalogPageOutOfRange(17, 16), true);
assert.equal(isPostCatalogPageOutOfRange(999, 16), true);
assert.equal(isPostCatalogPageOutOfRange(1, 0), false);
assert.equal(isPostCatalogPageOutOfRange(2, 0), true);
assert.deepEqual(buildPostPaginationItems(1, 6), [1, 2, 3, 4, 5, 6]);
assert.deepEqual(buildPostPaginationItems(8, 30), [1, "ellipsis", 7, 8, 9, "ellipsis", 30]);
assert.equal(buildPostPaginationItems(0, 6).includes(0), false);
assert.equal(buildPostPaginationItems(31, 30).includes(31), false);

const wave6bUnresolved = [
  "/phong-ngu-hien-dai-rong-rai-mang-den-su-thoai-mai",
  "/phong-ngu-hien-dai-khep-kin-cho-nha-pho",
  "/hathanhhouse-xay-nha-tron-goi-dam-bao-chat-luong-uy-tin-8",
  "/phong-ngu-nha-pho--phong-cach-hien-dai",
  "/xay-nha-tron-goi-tai-ha-long",
  "/phong-ngu-cho-con-hien-dai-day-du-tien-nghi",
  "/bao-gia-xay-nha-tron-goi-tai-xa-giao-thuy-ninh-binh",
  "/huong-cung-dong-tho-hut-sinh-khi-tai-loc",
  "/hathanhhouse-xay-nha-tron-go-dam-bao-chat-luong-uy-tin-8",
  "/phong-tho-nha-pho-hien-dai-tai-cau-giay-ha-noi",
  "/xay-nha-3-tang-80m2-het-bao-nhieu-tien",
];
assert.equal(wave6bUnresolved.length, 11);
for (const url of wave6bUnresolved) assert.equal(normalizeLegacyHref(url), url);

for (const invalid of [null, undefined, "", "  ", "null", "undefined", "NULL", "Undefined"]) assert.equal(isUsableSlug(invalid), false);
assert.equal(isUsableSlug("bai-viet-hop-le"), true);

assert.equal(getLegacyRedirectTarget("/xay-nha-tron-goi"), "/dich-vu/xay-nha-tron-goi");
assert.equal(getLegacyRedirectTarget("/xay-nha-tron-goi-tai-ha-noi"), "/dich-vu/xay-nha-tron-goi");
assert.equal(getLegacyRedirectTarget("/xay-nha-tron-goi-quan-hai-ba-trung"), "/du-an/xay-nha-tron-goi-hai-ba-trung-hathanhhome");
assert.equal(getLegacyRedirectTarget("/bao-gia-xay-nha-tai-quan-hoan-kiem"), "/du-an/xay-nha-tron-goi-phuong-hoan-kiem-hathanhhome");
assert.equal(getLegacyRedirectTarget("/bao-gia-xay-dung-nha-tron-goi-gia-re"), "/dich-vu/xay-nha-tron-goi");
assert.equal(getLegacyRedirectTarget("/noi-that-phong-ngu"), "/mau-thiet-ke-noi-that/mau-phong-ngu-dep-am-cung-va-hien-dai");
const gscRedirects: Array<[string, string]> = [
  ["/du-an/xay-nha-tron-goi-tai-xa-an-khanh-ha-noi-hathanhhome", "/du-an/xay-nha-tron-goi-tai-xa-an-khanh-ha-noi"],
  ["/mau-thiet-ke-kien-truc/35-mau-biet-thu-tan-co-dien-san-vuon-dep-nha-2026", "/mau-thiet-ke-kien-truc/35-mau-biet-thu-tan-co-dien-san-vuon-dep-2026"],
  ["/du-an/xay-nha-tron-goi-tai-ha-dong-khao-sat-tu-van-mien-phi", "/du-an/xay-nha-tron-goi-tai-ha-dong"],
  ["/du-an/cong-trinh-nha-o-biet-thu-3-tang-tai-bac-ninh-dep-hien-dai", "/du-an/cong-trinh-nha-o-biet-thu"],
  ["/cong-ty-noi-that-van-phong-mien-bac-uy-tin-chuyen-nghiep", "/dich-vu/thi-cong-noi-that-van-phong"],
  ["/xay-nha-tron-goi-ba-vi-ho-tro-24/7-cong-ty-xay-dung-uy-tin", "/du-an/xay-nha-tron-goi-ba-vi-ho-tro-20-7-cong-ty-xay-dung-uy-tin"],
  ["/70%20-mau-biet-thu-tan-co-dien-hien-dai-dep-nha-2026", "/mau-thiet-ke-kien-truc/70-mau-biet-thu-tan-co-dien-hien-dai-dep-2026"],
  ["/du-an/xay-nha-tron-goi-long-bien-ha-noi", "/du-an/xay-nha-tron-goi-long-bien-ha-noi-hathanhhome"],
  ["/du-an/xay-nha-tron-goi-tai-ha-dong-khao-sat-tu-van-mien-phi-hathanhhome", "/du-an/xay-nha-tron-goi-tai-ha-dong"],
  ["/du-an/xay-nha-tron-goi-tai-nam-dinh-cap-nhat-bao-gia-moi-nhat-2026", "/du-an/xay-nha-tron-goi-tai-nam-dinh"],
  ["/du-an/xay-nha-tron-goi-hai-ba-trung", "/du-an/xay-nha-tron-goi-hai-ba-trung-hathanhhome"],
  ["/90%20-mau-biet-thu-hien-dai-dep-2026", "/mau-thiet-ke-kien-truc/90-mau-biet-thu-hien-dai-dep-2026"],
  ["/du-an/xay-nha-tron-goi-chuong-my-cap-nhap-bao-gia-moi-nhat", "/du-an/xay-nha-tron-goi-chuong-my-cap-nhat-bao-gia-moi-nhat"],
  ["/99-%20-mau-nha-mai-nhat-dep-2026", "/mau-thiet-ke-kien-truc/99-mau-nha-mai-nhat-dep-2026"],
];
for (const [rawPath, target] of gscRedirects) {
  assert.equal(getLegacyRedirectTarget(decodeURIComponent(rawPath)), target);
}
const wave5aRedirects: Array<[string, string]> = [
  ["/xay-nha-tron-goi-cau-giay-chuan-tien-do-hathanhhome", "/du-an/xay-nha-tron-goi-cau-giay"],
  ["/xay-nha-tron-goi-chuong-my-cap-nhap-bao-gia-moi-nhat", "/du-an/xay-nha-tron-goi-chuong-my-cap-nhat-bao-gia-moi-nhat"],
  ["/xay-nha-tron-goi-tai-ha-dong-khao-sat-tu-van-mien-phi-hathanhhome", "/du-an/xay-nha-tron-goi-tai-ha-dong"],
  ["/xay-nha-tron-goi-tai-vinh-phuc-bao-gia-chi-tiet-2026", "/du-an/xay-nha-tron-goi-vinh-phuc-bao-gia-chi-tiet-2026"],
  ["/xay-nha-tron-goi-tai-hai-duong-cap-nhap-bao-gia-moi-nhat-2026", "/du-an/xay-nha-tron-goi-tai-hai-duong-cap-nhat-bao-gia-moi-nhat2026"],
  ["/xay-nha-tron-goi-tai-noi-bai-ha-noi", "/du-an/xay-nha-tron-goi-xa-noi-bai-ha-noi"],
  ["/xay-nha-tron-goi-tai-phuong-ba-dinh", "/du-an/xay-nha-tron-goi-ba-dinh-ha-noi-cong-ty-xay-dung-uy-tin"],
  ["/cong-trinh-biet-thu-nha-vuon-ninh-binh", "/du-an/cong-trinh-biet-thu-nha-vuon-nha-anh-tran-cao-cuong-ninh-binh"],
  ["/Cong-trinh-biet-thu-nha-vuon-ninh-binh", "/du-an/cong-trinh-biet-thu-nha-vuon-nha-anh-tran-cao-cuong-ninh-binh"],
];
for (const [source, target] of wave5aRedirects) assert.equal(getLegacyRedirectTarget(source), target);
const wave20VerifiedRedirects: Array<[string, string]> = [
  ["/du-an/xay-nha-tron-goi-cau-giay-chuan-tien-do-hathanhhome", "/du-an/xay-nha-tron-goi-cau-giay"],
  ["/99-+-mau-nha-mai-nhat-dep-2026", "/mau-thiet-ke-kien-truc/99-mau-nha-mai-nhat-dep-2026"],
  ["/du-an/xay-nha-tron-goi-tai-hai-duong-cap-nhap-bao-gia-moi-nhat2026", "/du-an/xay-nha-tron-goi-tai-hai-duong-cap-nhat-bao-gia-moi-nhat2026"],
];
assert.equal(wave20VerifiedRedirects.length, 3);
for (const [source, target] of wave20VerifiedRedirects) {
  assert.equal(getLegacyRedirectTarget(source), target);
  assert.equal(isLegacyRedirectSource(source), true);
  assert.equal(getLegacyRedirectTarget(target), undefined);
  const response = proxy(new NextRequest(`https://hathanhhome.vn${source}?utm_source=wave20&ref=verified`));
  assert.equal(response.status, 308);
  assert.equal(
    response.headers.get("location"),
    `https://hathanhhome.vn${target}?utm_source=wave20&ref=verified`,
  );
  const targetResponse = proxy(new NextRequest(`https://hathanhhome.vn${target}`));
  assert.equal(targetResponse.status, 200);
  assert.equal(targetResponse.headers.get("location"), null);
}
for (const unapproved of [
  "/du-an/xay-nha-tron-goi-cau-giay-chuan-tien-do-hathanhhome-extra",
  "/99-mau-nha-mai-nhat-dep-2026",
  "/du-an/xay-nha-tron-goi-tai-hai-duong-cap-nhap-bao-gia-moi-nhat-2026",
]) {
  assert.equal(getLegacyRedirectTarget(unapproved), undefined);
}

const migrationCleanupRedirects: Array<[string, string]> = [
  ["/dich-vu/xay-nha-tron-goi-ha-thanh-home-uy-tin-chuyen-nghiep", "/du-an/xay-nha-tron-goi-hathanhhome-cong-ty-xay-dung-uy-tin-chuyen-nghiep"],
  ["/dich-vu/bao-gia-xay-nha-tai-tien-du-bac-ninh-uy-tin-chat-luong", "/du-an/bao-gia-xay-nha-tron-goi-tai-tien-du-bac-ninh-uy-tin-chat-luong"],
  ["/dich-vu/bao-gia-xay-nha-tron-goi-tai-ninh-binh-moi-nhat-2026-cong-ty-xay-dung-uy-tin", "/du-an/bao-gia-xay-nha-tron-goi-tai-ninh-binh-nam-2026"],
  ["/thiet-ke-thi-cong-nha-pho-tron-goi-ha-noi-quy-trinh-chi-phi-va-cam-ket-tien-do/", "/tin-tuc/thiet-ke-thi-cong-nha-pho-tron-goi-ha-noi-quy-trinh-chi-phi-va-cam-ket-tien-do"],
  ["/thi-cong-nha-xuong-cong-nghiep/", "/tin-tuc/thi-cong-nha-xuong-cong-nghiep"],
  ["/dich-vu/xay-nha-tron-goi-tai-hai-duong-cap-nhap-bao-gia-moi-nhat-2026", "/du-an/xay-nha-tron-goi-tai-hai-duong-cap-nhat-bao-gia-moi-nhat2026"],
  ["/dich-vu/xay-nha-tron-goi-o-hoang-mai-bao-gia-chi-tiet-nhat-hathanhhome", "/du-an/xay-nha-tron-goi-o-hoang-mai-bao-gia-chi-tiet"],
  ["/dich-vu/xat-nha-tron-goi-tai-phuc-tho-cap-nhap-bao-gia-moi-nhat-hien-nay", "/du-an/xay-nha-tron-goi-phuc-tho-cap-nhat-bao-gia-nam-2026"],
  ["/dich-vu/xay-nha-tron-goi-tai-dong-anh-don-vi-thi-cong-chuyen-nghiep-ha-thanh-home", "/du-an/xay-nha-tron-goi-dong-anh-don-vi-thi-cong-chuyen-nghiep"],
  ["/cong-ty-xay-dung-nha-o-uy-tin-ha-noi/", "/du-an/cong-ty-xay-dung-nha-o-uy-tin-ha-noi"],
  ["/dich-vu/bao-gia-xay-nha-tron-goi-tai-ha-noi-minh-bach-ha-thanh-home", "/du-an/bao-gia-xay-nha-tron-goi-tai-ha-noi-2026"],
  ["/dich-vu/xay-nha-tron-goi-tai-noi-bai-ha-noi", "/du-an/xay-nha-tron-goi-xa-noi-bai-ha-noi"],
  ["/thiet-ke-thi-cong-nha-o-ket-hop-kinh-doanh-toi-uu-mat-tien-va-cong-nang/", "/tin-tuc/thiet-ke-thi-cong-nha-o-ket-hop-kinh-doanh-toi-uu-mat-tien-va-cong-nang"],
  ["/dich-vu/xay-nha-tron-goi-tai-son-tay-cam-ket-chuan-tien-do", "/du-an/xay-nha-tron-goi-son-tay-cam-ket-chuan-tien-do"],
  ["/xay-nha-cho-nguoi-ban-ron-vi-sao-nen-chon-dich-vu-thiet-ke-thi-cong-tron-goi/", "/tin-tuc/xay-nha-cho-nguoi-ban-ron-vi-sao-nen-chon-dich-vu-thiet-ke-thi-cong-tron-goi"],
  ["/thi-cong-fit-out-van-phong-ha-noi-hoan-thien-mat-bang-tho-thanh-van-phong-chuyen-nghiep/", "/tin-tuc/thi-cong-fit-out-van-phong-ha-noi-hoan-thien-mat-bang-tho-thanh-van-phong-chuyen-nghiep"],
  ["/thi-cong-nha-theo-ban-ve-co-san-ha-noi/", "/tin-tuc/thi-cong-nha-theo-ban-ve-co-san-ha-noi"],
  ["/xay-biet-thu-san-vuon-ven-do-ha-noi-chi-phi-thiet-ke-va-thi-cong-tron-goi/", "/tin-tuc/xay-biet-thu-san-vuon-ven-do-ha-noi-chi-phi-thiet-ke-va-thi-cong-tron-goi"],
  ["/xay-nha-tron-goi-tai-nam-dinh/", "/du-an/xay-nha-tron-goi-tai-nam-dinh"],
  ["/thi-cong-nha-xuong-cho-doanh-nghiep-fdi-tieu-chuan-ho-so-va-tien-do-ban-giao/", "/tin-tuc/thi-cong-nha-xuong-cho-doanh-nghiep-fdi-tieu-chuan-ho-so-va-tien-do-ban-giao"],
  ["/thiet-ke-va-thi-cong-noi-that-nha-pho/", "/tin-tuc/thiet-ke-va-thi-cong-noi-that-nha-pho"],
  ["/xay-nha-khong-can-xin-phep-co-can-thong-bao-khoi-cong-khong/", "/tin-tuc/xay-nha-khong-can-xin-phep-co-can-thong-bao-khoi-cong-khong"],
  ["/xay-nha-sau-1-7-2026-chu-nha-can-biet-gi-de-khong-sai-quy-dinh/", "/tin-tuc/xay-nha-sau-1-7-2026-chu-nha-can-biet-gi-de-khong-sai-quy-dinh"],
  ["/du-toan-xay-nha-tron-goi-cach-doc-bang-du-toan-de-tranh-thieu-hang-muc/", "/tin-tuc/du-toan-xay-nha-tron-goi-cach-doc-bang-du-toan-de-tranh-thieu-hang-muc"],
  ["/xay-nha-tron-goi-uy-tin-tai-ha-noi/", "/du-an/xay-nha-tron-goi-uy-tin-tai-ha-noi"],
  ["/thiet-ke-thi-cong-van-phong-hang-a-tieu-chuan-hoan-thien-cho-doanh-nghiep-chuyen-nghiep/", "/tin-tuc/thiet-ke-thi-cong-van-phong-hang-a-tieu-chuan-hoan-thien-cho-doanh-nghiep-chuyen-nghiep"],
  ["/xay-biet-thu-tron-goi/", "/tin-tuc/xay-biet-thu-tron-goi"],
  ["/dich-vu/xay-nha-tron-goi-tai-nam-dinh-cap-nhat-bao-gia-moi-nhat-2026", "/du-an/cap-nhat-bao-gia-xay-nha-tron-goi-tai-nam-dinh-2026-chi-tiet-tung-hang-muc"],
  ["/dich-vu/xay-nha-tron-goi-tai-xa-an-khanh-ha-noi-ha-thanh-home", "/du-an/xay-nha-tron-goi-tai-xa-an-khanh-ha-noi"],
  ["/nha-duoi-500m2-co-can-xin-phep-xay-dung-khong-gia-chu-can-hieu-dung/", "/tin-tuc/nha-duoi-500m2-co-can-xin-phep-xay-dung-khong-gia-chu-can-hieu-dung"],
  ["/nang-cap-nha-xuong-dat-chuan-pccc-hang-muc-can-lam-truoc-khi-nghiem-thu/", "/tin-tuc/nang-cap-nha-xuong-dat-chuan-pccc-hang-muc-can-lam-truoc-khi-nghiem-thu"],
  ["/gia-xay-tho-biet-thu/", "/tin-tuc/gia-xay-tho-biet-thu"],
  ["/thi-cong-van-phong-cho-cong-ty-fdi-tieu-chuan-tien-do-va-quy-trinh-lam-viec/", "/tin-tuc/thi-cong-van-phong-cho-cong-ty-fdi-tieu-chuan-tien-do-va-quy-trinh-lam-viec"],
  ["/du-toan-xay-nha-va-bao-gia-xay-nha-khac-nhau-the-nao-gia-chu-can-hieu-dung/", "/tin-tuc/du-toan-xay-nha-va-bao-gia-xay-nha-khac-nhau-the-nao-gia-chu-can-hieu-dung"],
  ["/thiet-ke-thi-cong-biet-thu-tron-goi/", "/tin-tuc/thiet-ke-thi-cong-biet-thu-tron-goi"],
  ["/cach-lua-chon-nha-thau-xay-dung-uy-tin-4", "/tin-tuc/cach-lua-chon-nha-thau-xay-dung-uy-tin"],
];
assert.equal(migrationCleanupRedirects.length, 36);
for (const [source, target] of migrationCleanupRedirects) {
  assert.equal(getLegacyRedirectTarget(source), target);
  assert.equal(isLegacyRedirectSource(source), true);
  assert.equal(getLegacyRedirectTarget(target), undefined);
  const response = proxy(new NextRequest(`https://hathanhhome.vn${source}?utm_source=migration-cleanup&ref=verified`));
  assert.equal(response.status, 308);
  assert.equal(
    response.headers.get("location"),
    `https://hathanhhome.vn${target}?utm_source=migration-cleanup&ref=verified`,
  );
  const targetResponse = proxy(new NextRequest(`https://hathanhhome.vn${target}`));
  assert.equal(targetResponse.status, 200);
  assert.equal(targetResponse.headers.get("location"), null);
  assert.equal(normalizeLegacyHref(source), target);
  assert.equal(
    normalizeLegacyHref(`${source}?utm_source=migration-cleanup#section`),
    `${target}?utm_source=migration-cleanup#section`,
  );
  assert.equal(normalizeLegacyHref(`${source}-unapproved`), `${source}-unapproved`);
}
assert.equal(internalCanonicalHrefTargets["/cach-lua-chon-nha-thau-xay-dung-uy-tin-4"], "/tin-tuc/cach-lua-chon-nha-thau-xay-dung-uy-tin");
assert.equal(deadInternalHrefPaths.has("/cach-lua-chon-nha-thau-xay-dung-uy-tin-4"), false);
assert.equal(getLegacyRedirectTarget("/bao-gia-xay-nha-tron-goi-tai-ha-noi/"), undefined);
assert.equal(isLegacyRedirectSource("/bao-gia-xay-nha-tron-goi-tai-ha-noi/"), false);
const wave5bRedirects: Array<[string, string]> = [
  ["/bao-gia-xay-nha-tai-tien-du-bac-ninh-uy-tin-chat-luong", "/du-an/bao-gia-xay-nha-tron-goi-tai-tien-du-bac-ninh-uy-tin-chat-luong"],
  ["/xay-nha-tron-goi-o-hoang-mai-bao-gia-chi-tiet-nhat-hathanhhome", "/du-an/xay-nha-tron-goi-o-hoang-mai-bao-gia-chi-tiet"],
  ["/xay-nha-tron-goi-dong-da-bao-hanh-dai-han-hathanhhome", "/du-an/xay-nha-tron-goi-dong-da-bao-hanh-dai-han"],
  ["/bao-gia-xay-nha-tron-goi-tai-ninh-binh-moi-nhat-2026-cong-ty-xay-dung-uy-tin", "/du-an/bao-gia-xay-nha-tron-goi-tai-ninh-binh-nam-2026"],
  ["/xay-nha-tron-goi-tai-dong-anh-don-vi-thi-cong-chuyen-nghiep-ha-thanh-home", "/du-an/xay-nha-tron-goi-dong-anh-don-vi-thi-cong-chuyen-nghiep"],
  ["/xat-nha-tron-goi-tai-phuc-tho-cap-nhap-bao-gia-moi-nhat-hien-nay", "/du-an/xay-nha-tron-goi-phuc-tho-cap-nhat-bao-gia-nam-2026"],
  ["/xay-nha-tron-goi-tai-nam-dinh-cap-nhat-bao-gia-moi-nhat-2026", "/du-an/xay-nha-tron-goi-tai-nam-dinh"],
  ["/bao-gia-xay-nha-tron-goi-tai-ha-noi-minh-bach-ha-thanh-home", "/dich-vu/xay-nha-tron-goi"],
];
for (const [source, target] of wave5bRedirects) assert.equal(getLegacyRedirectTarget(source), target);
assert.equal(getLegacyRedirectTarget("/xay-nha-tron-goi-random"), undefined);
assert.equal(getLegacyRedirectTarget("/du-an/xay-nha-tron-goi-long-bien-ha-noi-random"), undefined);
assert.equal(getLegacyRedirectTarget("/70-other-page"), undefined);
assert.equal(getLegacyRedirectTarget("/bao-gia-xay-nha-tai-tien-du-random"), undefined);
assert.equal(getLegacyRedirectTarget("/xay-nha-tron-goi-dong-da-random"), undefined);
assert.equal(getLegacyRedirectTarget("/xay-nha-tron-goi-tai-nam-dinh-random"), undefined);
const wave7cRedirects: Array<[string, string]> = [
  ["/bao-gia-xay-nha-tron-goi-ha-thanh-home-uy-tin-chat-luong", "/dich-vu/xay-nha-tron-goi"],
  ["/xay-nha-tron-goi-tai-son-tay-cam-ket-chuan-tien-do", "/du-an/xay-nha-tron-goi-son-tay-cam-ket-chuan-tien-do"],
  ["/xay-nha-tron-goi-ha-thanh-home-uy-tin-chuyen-nghiep", "/dich-vu/xay-nha-tron-goi"],
  ["/xay-nha-tron-goi-tai-xa-an-khanh-ha-noi-ha-thanh-home", "/du-an/xay-nha-tron-goi-tai-xa-an-khanh-ha-noi"],
  ["/xay-nha-tron-goi-tai-phu-xuyen-hathanhhome", "/du-an/xay-nha-tron-goi-tai-phu-xuyen"],
  ["/cap-nhap-bao-gia-xay-nha-tron-goi-tai-nam-dinh-2026-chi-tiet-tung-hang-muc", "/du-an/xay-nha-tron-goi-tai-nam-dinh"],
  ["/bao-gia-nha-lien-ke-nam-2026", "/du-an/bao-gia-xay-nha-tron-goi-lien-ke-nam-2026"],
];
assert.equal(wave7cRedirects.length, 7);
for (const [source, target] of wave7cRedirects) {
  assert.equal(getLegacyRedirectTarget(source), target);
  assert.equal(isLegacyRedirectSource(source), true);
}
const wave8aGscProvenRedirects: Array<[string, string]> = [
  ["/bao-gia-xay-nha-tai-phuong-hoanh-bo-quang-ninh", "/du-an/bao-gia-xay-nha-tron-goi-tai-phuong-hoanh-bo-quang-ninh"],
  ["/bao-gia-xay-nha-tron-goi-hathanhhome", "/dich-vu/xay-nha-tron-goi"],
  ["/bao-gia-xay-nha-tron-goi-nam-2026", "/dich-vu/xay-nha-tron-goi"],
  ["/bao-gia-xay-nha-tron-goi-nam-2026-cach-tinh-chi-phi-chuan", "/dich-vu/xay-nha-tron-goi"],
  ["/bao-gia-xay-nha-tron-goi-tai-phuong-ngo-quyen-hai-phong", "/du-an/bao-gia-xay-nha-tron-goi-2026-phuong-ngo-quyen-hai-phong"],
  ["/bao-gia-xay-nha-tron-goi-tai-thuong-tin-ha-noi", "/bao-gia-xay-nha-tron-goi-tai-thuong-tin-ha-noi-khong-phat-sinh-chi-phi"],
  ["/contact", "/lien-he"],
  ["/mau-nha-biet-thu-dep-nhat-2026", "/mau-thiet-ke-kien-truc/mau-nha-biet-thu-dep-2026"],
  ["/xay-nha-tron-goi-ba-vi-ho-tro-20/7-cong-ty-xay-dung-uy-tin", "/du-an/xay-nha-tron-goi-ba-vi-ho-tro-20-7-cong-ty-xay-dung-uy-tin"],
  ["/xay-nha-tron-goi-tai-bac-giang", "/du-an/xay-nha-tron-goi-tai-bac-giang-cong-ty-xay-nha-tron-goi-uy-tin"],
  ["/xay-nha-tron-goi-tai-tay-ho", "/du-an/xay-nha-tron-goi-tay-ho-bao-gia-chi-tiet-minh-bach"],
  ["/xay-nha-tron-goi-tai-thai-binh-bao-gia-quy-trinh-tu-a-z", "/du-an/xay-nha-tron-goi-tai-thai-binh-bao-gia-nam-2026-quy-trinh-tu-a-z"],
  ["/xem-ngay-dong-tho-dup-chu-nha-phan-len-nhu-dieu-gap-gio", "/tin-tuc/xem-ngay-dong-tho-giup-chu-nha-phat-len-nhu-dieu-gap-gio"],
];
assert.equal(wave8aGscProvenRedirects.length, 13);
for (const [source, target] of wave8aGscProvenRedirects) {
  assert.equal(getLegacyRedirectTarget(source), target);
  assert.equal(isLegacyRedirectSource(source), true);
  assert.equal(internalCanonicalHrefTargets[source], target);
}
assert.equal(
  getLegacyRedirectTarget("/quy-trinh-ve-sinh-tuong-truoc-khi-son-ngoai-that-3"),
  "/tin-tuc/quy-trinh-ve-sinh-tuong-truoc-khi-son-ngoai-that",
);
assert.equal(
  isLegacyRedirectSource("/quy-trinh-ve-sinh-tuong-truoc-khi-son-ngoai-that-3"),
  true,
);
const workflowPath = "/quy-trinh-lam-viec-tai-ha-thanh-home-tu-khao-sat-den-ban-giao";
assert.equal(getLegacyRedirectTarget(workflowPath), undefined);
assert.equal(isLegacyRedirectSource(workflowPath), false);
assert.equal(footerUtilityLinks.length, 5);
assert.deepEqual(footerUtilityLinks.map((item) => item.href), [
  workflowPath,
  "/chinh-sach-bao-gia",
  "/chinh-sach-thanh-toan",
  "/chinh-sach-khieu-nai-tranh-chap",
  "/dieu-khoan-su-dung",
]);
for (const item of footerUtilityLinks) assert.equal(isLegacyRedirectSource(item.href), false);
assert.equal(isLegacyRedirectSource("/cong-trinh-biet-thu-nha-vuon-ninh-binh"), true);
assert.equal(isLegacyRedirectSource("/Cong-trinh-biet-thu-nha-vuon-ninh-binh"), true);
assert.equal(getMalformedLegacyTarget("/xay-nha-tron-goi-tai-ha-nam-ho-tro-tu-van-khao-sat-24/7"), "/du-an/xay-nha-tron-goi-tai-ha-nam-ho-tro-tu-van-khao-sat-24-7");
assert.equal(getMalformedLegacyTarget("/dich-vu/xay-nha-tron-goi-tai-ha-nam-ho-tro-tu-van-khao-sat-24/7"), "/du-an/xay-nha-tron-goi-tai-ha-nam-ho-tro-tu-van-khao-sat-24-7");
assert.equal(getMalformedLegacyTarget("/xay-nha-tron-goi-tai-dan-phuong-ho-tro-tu-van-24/7"), "/xay-nha-tron-goi-tai-dan-phuong-ho-tro-tu-van-24-7");
for (const path of [
  "/bao-gia-sua-chua-nha-ha-noi",
  "/sua-chua-cua-hang-tai-ha-noi-chuyen-nghiep",
  "/dich-vu-sua-chua-nha-hang-chuyen-nghiep-gia-tot-nhat-tai-ha-noi",
  "/goc-giai-dap-cua-phong-ngu-nen-mo-vao-trong-hay-ra-ngoai",
  "/doc-trat-tuong",
]) assert.equal(getLegacyRedirectTarget(path), undefined);

// CMS content must not add a second <h1>: detail pages already render the title as <h1> in the hero.
assert.equal(demoteContentH1("<h1>Tiêu đề</h1><p>Nội dung</p>"), "<h2>Tiêu đề</h2><p>Nội dung</p>");
assert.equal(demoteContentH1('<H1 class="title" id="top">A</H1>'), '<h2 class="title" id="top">A</h2>');
assert.equal(demoteContentH1('<h1\n  style="color:red">A</h1 >'), '<h2\n  style="color:red">A</h2 >');
assert.equal(demoteContentH1("<h2>A</h2><h10>x</h10><header>y</header>"), "<h2>A</h2><h10>x</h10><header>y</header>");
assert.equal(demoteContentH1('<script>const t = "<h1>x</h1>";</script><style>h1{color:red}</style>'), '<script>const t = "<h1>x</h1>";</script><style>h1{color:red}</style>');
assert.equal(demoteContentH1(""), "");
assert.equal(
  prepareDetailHtml('<h1>Cách Lên Dự Toán</h1><p>Đọc <a href="/xay-nha-tron-goi">bài này</a></p>'),
  '<h2>Cách Lên Dự Toán</h2><p>Đọc <a href="/dich-vu/xay-nha-tron-goi">bài này</a></p>',
);
assert.equal((prepareDetailHtml("<h1>A</h1><h1>B</h1><table><tr><td>1</td></tr></table>").match(/<h1/gi) || []).length, 0);


// CMS title display normalization: space before punctuation, edge spaces, repeated spaces.
assert.equal(normalizeDisplayTitle("Những Lưu Ý Khi Xây Nhà Trong Ngõ ."), "Những Lưu Ý Khi Xây Nhà Trong Ngõ");
assert.equal(normalizeDisplayTitle("Nên Đặt Bể Nước Tại Vị Trí Nào Của Ngôi Nhà  ."), "Nên Đặt Bể Nước Tại Vị Trí Nào Của Ngôi Nhà");
assert.equal(normalizeDisplayTitle("Xây Nhà 3 Tầng Hết Bao Nhiêu Tiền ?"), "Xây Nhà 3 Tầng Hết Bao Nhiêu Tiền?");
assert.equal(normalizeDisplayTitle("Gỗ Công Nghiệp Là Gì ? Những Ưu Điểm"), "Gỗ Công Nghiệp Là Gì? Những Ưu Điểm");
assert.equal(normalizeDisplayTitle("Hoàn Thiện Nhà Phần Thô Hà Nội - Tư Vấn , Khảo Sát Miễn Phí"), "Hoàn Thiện Nhà Phần Thô Hà Nội - Tư Vấn, Khảo Sát Miễn Phí");
assert.equal(normalizeDisplayTitle("Mẫu biệt thự đẹp ..."), "Mẫu biệt thự đẹp...");
assert.equal(normalizeDisplayTitle("  Mẫu Nhà Phố 4 Tầng Hiện Đại "), "Mẫu Nhà Phố 4 Tầng Hiện Đại");
assert.equal(normalizeDisplayTitle(" Mẫu Nhà Phố	"), "Mẫu Nhà Phố");
assert.equal(normalizeDisplayTitle("Thiết Kế  Thi Công Nhà Xưởng"), "Thiết Kế Thi Công Nhà Xưởng");
assert.equal(normalizeDisplayTitle("Cách Xử Lý Khe Giáp Ranh Giữa  2 Nhà ."), "Cách Xử Lý Khe Giáp Ranh Giữa 2 Nhà");
for (const clean of [
  "Kiểm Tra Chất Lượng Bê Tông Trước Khi Đổ.",
  "Xây nhà trọn gói tại Hà Nội - Báo giá 2026",
  "100+ Mẫu Thiết Kế Nội Thất Xu Hướng 2026",
  "Giá 1.000.000 đ/m² - 3,5 tầng",
  "Nhà phố 5x20m: mẫu đẹp",
]) assert.equal(normalizeDisplayTitle(clean), clean);
const cleanItem = { id: 1, title: "Mẫu nhà đẹp", slug: "mau-nha-dep" };
assert.equal(withDisplayTitles(cleanItem), cleanItem);
assert.deepEqual(
  withDisplayTitles({ id: 2, title: " Nhà Trong Ngõ .", slug: "nha-trong-ngo-", metaTitle: "Nhà  Trong Ngõ .", ogTitle: null }),
  { id: 2, title: "Nhà Trong Ngõ", slug: "nha-trong-ngo-", metaTitle: "Nhà Trong Ngõ", ogTitle: null },
);
assert.equal(withDisplayTitles(null), null);

// Content images are below the hero: lazy-loaded unless the author set loading explicitly.
assert.equal(lazyLoadContentImages('<p><img src="/a.webp" alt="A"></p>'), '<p><img src="/a.webp" alt="A" loading="lazy" decoding="async"></p>');
assert.equal(lazyLoadContentImages('<img src="/a.webp" />'), '<img src="/a.webp" loading="lazy" decoding="async" />');
assert.equal(lazyLoadContentImages('<IMG SRC="/a.webp" decoding="sync">'), '<IMG SRC="/a.webp" decoding="sync" loading="lazy">');
assert.equal(lazyLoadContentImages('<img src="/a.webp" loading="eager">'), '<img src="/a.webp" loading="eager">');
assert.equal(lazyLoadContentImages('<script>const s = "<img src=x>";</script>'), '<script>const s = "<img src=x>";</script>');
assert.equal(lazyLoadContentImages('<imgx>'), '<imgx>');
assert.ok(prepareDetailHtml('<h1>T</h1><img src="/a.webp">').endsWith('<img src="/a.webp" loading="lazy" decoding="async">'));

console.log("SEO rich-content regression tests passed");

// Brand/domain suffixes are stripped so the layout template does not append the brand twice.
assert.equal(cleanMetadataTitle("Chính Sách Báo Giá | Hathanhhome.vn"), "Chính Sách Báo Giá");
assert.equal(cleanMetadataTitle("Chính Sách Báo Giá | Hathanhhome.vn | Hà Thành Home"), "Chính Sách Báo Giá");
assert.equal(cleanMetadataTitle("Xây nhà trọn gói - Hà Thành Home"), "Xây nhà trọn gói");
assert.equal(cleanMetadataTitle("Hà Thành Home"), "Hà Thành Home");
