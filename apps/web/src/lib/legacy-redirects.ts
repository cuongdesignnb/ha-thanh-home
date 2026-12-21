import { contentConsolidationRedirects } from "./content-consolidation-redirects";

/** Explicit historical SEO redirects. Keep this list exact and intentionally small. */
export const legacySeoRedirects: Readonly<Record<string, string>> = {
  "/xay-nha-tron-goi": "/dich-vu/xay-nha-tron-goi",
  "/xay-nha-tron-goi-tai-ha-noi": "/dich-vu/xay-nha-tron-goi",
  "/xay-nha-tron-goi-quan-hai-ba-trung": "/du-an/xay-nha-tron-goi-hai-ba-trung-hathanhhome",
  "/bao-gia-xay-nha-tai-quan-hoan-kiem": "/du-an/xay-nha-tron-goi-phuong-hoan-kiem-hathanhhome",
  "/bao-gia-xay-dung-nha-tron-goi-gia-re": "/dich-vu/xay-nha-tron-goi",
  "/noi-that-phong-ngu": "/mau-thiet-ke-noi-that/mau-phong-ngu-dep-am-cung-va-hien-dai",
  "/du-an/xay-nha-tron-goi-tai-xa-an-khanh-ha-noi-hathanhhome": "/du-an/xay-nha-tron-goi-tai-xa-an-khanh-ha-noi",
  "/mau-thiet-ke-kien-truc/35-mau-biet-thu-tan-co-dien-san-vuon-dep-nha-2026": "/mau-thiet-ke-kien-truc/35-mau-biet-thu-tan-co-dien-san-vuon-dep-2026",
  "/du-an/xay-nha-tron-goi-tai-ha-dong-khao-sat-tu-van-mien-phi": "/du-an/xay-nha-tron-goi-tai-ha-dong",
  "/du-an/cong-trinh-nha-o-biet-thu-3-tang-tai-bac-ninh-dep-hien-dai": "/du-an/cong-trinh-nha-o-biet-thu",
  "/cong-ty-noi-that-van-phong-mien-bac-uy-tin-chuyen-nghiep": "/dich-vu/thi-cong-noi-that-van-phong",
  "/xay-nha-tron-goi-ba-vi-ho-tro-24/7-cong-ty-xay-dung-uy-tin": "/du-an/xay-nha-tron-goi-ba-vi-ho-tro-20-7-cong-ty-xay-dung-uy-tin",
  "/70 -mau-biet-thu-tan-co-dien-hien-dai-dep-nha-2026": "/mau-thiet-ke-kien-truc/70-mau-biet-thu-tan-co-dien-hien-dai-dep-2026",
  "/du-an/xay-nha-tron-goi-long-bien-ha-noi": "/du-an/xay-nha-tron-goi-long-bien-ha-noi-hathanhhome",
  "/du-an/xay-nha-tron-goi-tai-ha-dong-khao-sat-tu-van-mien-phi-hathanhhome": "/du-an/xay-nha-tron-goi-tai-ha-dong",
  "/du-an/xay-nha-tron-goi-tai-nam-dinh-cap-nhat-bao-gia-moi-nhat-2026": "/du-an/xay-nha-tron-goi-tai-nam-dinh",
  "/du-an/xay-nha-tron-goi-hai-ba-trung": "/du-an/xay-nha-tron-goi-hai-ba-trung-hathanhhome",
  "/90 -mau-biet-thu-hien-dai-dep-2026": "/mau-thiet-ke-kien-truc/90-mau-biet-thu-hien-dai-dep-2026",
  "/du-an/xay-nha-tron-goi-chuong-my-cap-nhap-bao-gia-moi-nhat": "/du-an/xay-nha-tron-goi-chuong-my-cap-nhat-bao-gia-moi-nhat",
  "/99- -mau-nha-mai-nhat-dep-2026": "/mau-thiet-ke-kien-truc/99-mau-nha-mai-nhat-dep-2026",
  "/xay-nha-tron-goi-cau-giay-chuan-tien-do-hathanhhome": "/du-an/xay-nha-tron-goi-cau-giay",
  "/du-an/xay-nha-tron-goi-cau-giay-chuan-tien-do-hathanhhome": "/du-an/xay-nha-tron-goi-cau-giay",
  "/99-+-mau-nha-mai-nhat-dep-2026": "/mau-thiet-ke-kien-truc/99-mau-nha-mai-nhat-dep-2026",
  "/xay-nha-tron-goi-chuong-my-cap-nhap-bao-gia-moi-nhat": "/du-an/xay-nha-tron-goi-chuong-my-cap-nhat-bao-gia-moi-nhat",
  "/xay-nha-tron-goi-tai-ha-dong-khao-sat-tu-van-mien-phi-hathanhhome": "/du-an/xay-nha-tron-goi-tai-ha-dong",
  "/xay-nha-tron-goi-tai-vinh-phuc-bao-gia-chi-tiet-2026": "/du-an/xay-nha-tron-goi-vinh-phuc-bao-gia-chi-tiet-2026",
  "/xay-nha-tron-goi-tai-hai-duong-cap-nhap-bao-gia-moi-nhat-2026": "/du-an/xay-nha-tron-goi-tai-hai-duong-cap-nhat-bao-gia-moi-nhat2026",
  "/du-an/xay-nha-tron-goi-tai-hai-duong-cap-nhap-bao-gia-moi-nhat2026": "/du-an/xay-nha-tron-goi-tai-hai-duong-cap-nhat-bao-gia-moi-nhat2026",
  "/xay-nha-tron-goi-tai-noi-bai-ha-noi": "/du-an/xay-nha-tron-goi-xa-noi-bai-ha-noi",
  "/xay-nha-tron-goi-tai-phuong-ba-dinh": "/du-an/xay-nha-tron-goi-ba-dinh-ha-noi-cong-ty-xay-dung-uy-tin",
  "/cong-trinh-biet-thu-nha-vuon-ninh-binh": "/du-an/cong-trinh-biet-thu-nha-vuon-nha-anh-tran-cao-cuong-ninh-binh",
  "/Cong-trinh-biet-thu-nha-vuon-ninh-binh": "/du-an/cong-trinh-biet-thu-nha-vuon-nha-anh-tran-cao-cuong-ninh-binh",
  "/bao-gia-xay-nha-tai-tien-du-bac-ninh-uy-tin-chat-luong": "/du-an/bao-gia-xay-nha-tron-goi-tai-tien-du-bac-ninh-uy-tin-chat-luong",
  "/xay-nha-tron-goi-o-hoang-mai-bao-gia-chi-tiet-nhat-hathanhhome": "/du-an/xay-nha-tron-goi-o-hoang-mai-bao-gia-chi-tiet",
  "/xay-nha-tron-goi-dong-da-bao-hanh-dai-han-hathanhhome": "/du-an/xay-nha-tron-goi-dong-da-bao-hanh-dai-han",
  "/bao-gia-xay-nha-tron-goi-tai-ninh-binh-moi-nhat-2026-cong-ty-xay-dung-uy-tin": "/du-an/bao-gia-xay-nha-tron-goi-tai-ninh-binh-nam-2026",
  "/xay-nha-tron-goi-tai-dong-anh-don-vi-thi-cong-chuyen-nghiep-ha-thanh-home": "/du-an/xay-nha-tron-goi-dong-anh-don-vi-thi-cong-chuyen-nghiep",
  "/xat-nha-tron-goi-tai-phuc-tho-cap-nhap-bao-gia-moi-nhat-hien-nay": "/du-an/xay-nha-tron-goi-phuc-tho-cap-nhat-bao-gia-nam-2026",
  "/xay-nha-tron-goi-tai-nam-dinh-cap-nhat-bao-gia-moi-nhat-2026": "/du-an/xay-nha-tron-goi-tai-nam-dinh",
  // Otherwise /dich-vu/[slug] sends it to the root alias first: 308 -> 308 -> 200.
  "/dich-vu/xay-nha-tron-goi-tai-nam-dinh-cap-nhat-bao-gia-moi-nhat-2026": "/du-an/xay-nha-tron-goi-tai-nam-dinh",
  "/bao-gia-xay-nha-tron-goi-tai-ha-noi-minh-bach-ha-thanh-home": "/dich-vu/xay-nha-tron-goi",
  "/bao-gia-xay-nha-tron-goi-ha-thanh-home-uy-tin-chat-luong": "/dich-vu/xay-nha-tron-goi",
  "/xay-nha-tron-goi-tai-son-tay-cam-ket-chuan-tien-do": "/du-an/xay-nha-tron-goi-son-tay-cam-ket-chuan-tien-do",
  "/xay-nha-tron-goi-ha-thanh-home-uy-tin-chuyen-nghiep": "/dich-vu/xay-nha-tron-goi",
  "/xay-nha-tron-goi-tai-xa-an-khanh-ha-noi-ha-thanh-home": "/du-an/xay-nha-tron-goi-tai-xa-an-khanh-ha-noi",
  "/xay-nha-tron-goi-tai-phu-xuyen-hathanhhome": "/du-an/xay-nha-tron-goi-tai-phu-xuyen",
  "/cap-nhap-bao-gia-xay-nha-tron-goi-tai-nam-dinh-2026-chi-tiet-tung-hang-muc": "/du-an/xay-nha-tron-goi-tai-nam-dinh",
  "/bao-gia-nha-lien-ke-nam-2026": "/du-an/bao-gia-xay-nha-tron-goi-lien-ke-nam-2026",
  "/bao-gia-xay-nha-tai-phuong-hoanh-bo-quang-ninh": "/du-an/bao-gia-xay-nha-tron-goi-tai-phuong-hoanh-bo-quang-ninh",
  "/bao-gia-xay-nha-tron-goi-hathanhhome": "/dich-vu/xay-nha-tron-goi",
  "/bao-gia-xay-nha-tron-goi-nam-2026": "/dich-vu/xay-nha-tron-goi",
  "/bao-gia-xay-nha-tron-goi-nam-2026-cach-tinh-chi-phi-chuan": "/dich-vu/xay-nha-tron-goi",
  "/bao-gia-xay-nha-tron-goi-tai-phuong-ngo-quyen-hai-phong": "/du-an/bao-gia-xay-nha-tron-goi-2026-phuong-ngo-quyen-hai-phong",
  "/bao-gia-xay-nha-tron-goi-tai-thuong-tin-ha-noi": "/bao-gia-xay-nha-tron-goi-tai-thuong-tin-ha-noi-khong-phat-sinh-chi-phi",
  "/contact": "/lien-he",
  "/mau-nha-biet-thu-dep-nhat-2026": "/mau-thiet-ke-kien-truc/mau-nha-biet-thu-dep-2026",
  "/xay-nha-tron-goi-ba-vi-ho-tro-20/7-cong-ty-xay-dung-uy-tin": "/du-an/xay-nha-tron-goi-ba-vi-ho-tro-20-7-cong-ty-xay-dung-uy-tin",
  "/xay-nha-tron-goi-tai-bac-giang": "/du-an/xay-nha-tron-goi-tai-bac-giang-cong-ty-xay-nha-tron-goi-uy-tin",
  "/xay-nha-tron-goi-tai-tay-ho": "/du-an/xay-nha-tron-goi-tay-ho-bao-gia-chi-tiet-minh-bach",
  "/xay-nha-tron-goi-tai-thai-binh-bao-gia-quy-trinh-tu-a-z": "/du-an/xay-nha-tron-goi-tai-thai-binh-bao-gia-nam-2026-quy-trinh-tu-a-z",
  "/xem-ngay-dong-tho-dup-chu-nha-phan-len-nhu-dieu-gap-gio": "/tin-tuc/xem-ngay-dong-tho-giup-chu-nha-phat-len-nhu-dieu-gap-gio",
  "/quy-trinh-ve-sinh-tuong-truoc-khi-son-ngoai-that-3": "/tin-tuc/quy-trinh-ve-sinh-tuong-truoc-khi-son-ngoai-that",
};

/** Return a destination only for an explicitly approved historical or consolidated pathname. */
export function getLegacyRedirectTarget(pathname: string): string | undefined {
  return legacySeoRedirects[pathname] || contentConsolidationRedirects[pathname];
}

export function isLegacyRedirectSource(pathname: string): boolean {
  return Boolean(getLegacyRedirectTarget(pathname));
}
