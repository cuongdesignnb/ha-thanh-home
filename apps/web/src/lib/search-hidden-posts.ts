/**
 * Blog posts kept online for readers but withdrawn from Google's index ("noindex, follow") and from the sitemap.
 *
 * Owner-approved on 2026-11-29 (docs/seo/de-xuat-an-bai-khong-hieu-qua-11-2026.csv): each post had 0 clicks and
 * fewer than 50 impressions in the 16 months to 2026-11-22, is not a protected page, and Google itself already
 * left it out ("Crawled - currently not indexed", report of 2026-11-29). Withdrawing them keeps the site judged
 * on its useful pages. "follow" keeps their in-body links counted, and removing a slug here undoes it.
 */
export const searchHiddenPostSlugs: ReadonlySet<string> = new Set([
  "xay-nha-dan-dung-co-phai-dong-thue-khong", // #18, 12 impressions
  "cach-bo-tri-phong-ngu-phong-thuy-hut-tai-loc", // #36, 10 impressions
  "cach-khoan-coc-nhoi-dam-bao-tieu-chuan-chat-luong", // #43, 16 impressions
  "nhung-luu-y-khi-dat-bep-gan-chau-rua", // #62, 5 impressions
  "nen-chon-phu-da-nao-chong-tham-mai-va-ban-cong", // #66, 1 impression
  "meo-hoa-giai-huong-nha-khong-hop-tuoi", // #105, 4 impressions
  "chi-tiet-bo-tri-thep-dam-dung-chat-luong", // #124, 16 impressions
  "nhung-loai-xi-mang-co-chat-luong-tot", // #139, 26 impressions
  "uu-diem-cua-thep-cb40", // #142, 25 impressions
  "cach-bao-duong-tuong-va-nhung-dieu-can-biet", // #145, 0 impressions
  "cach-chon-son-chong-tham-ngoai-that-chat-luong", // #147, 8 impressions
  "quy-trinh-truoc-khi-truoc-khi-son-noi-that", // #148, 8 impressions
  "cach-nhan-biet-do-am-khi-son-tuong-hieu-qua-chat-luong", // #150, 7 impressions
  "gach-granite-op-lat-va-cach-nhan-biet", // #154, 7 impressions
  "cach-nhan-biet-gach-chong-tron-cho-nen-nha", // #156, 6 impressions
  "thep-ma-kem-la-gi-va-nhung-dieu-can-biet", // #158, 7 impressions
  "cach-phong-chong-nut-tham-khi-xay-tuong-tren-mai-be-tong", // #164, 41 impressions
  "mau-biet-thu-hien-dai-xu-huong-moi", // #221, 2 impressions
  "xu-huong-thiet-ke-nha-o-hien-dai-nam-2026", // #222, 13 impressions
  "kinh-nghiem-xay-nha-trong-ngo-nho-ha-noi", // #236, 43 impressions
  "kinh-nghiem-xay-nha", // #247, 4 impressions
  "kien-thuc-xay-dung-cam-nang-toan-dien-cho-chu-nha-chu-dau-tu-va-doanh-nghiep", // #249, 0 impressions
  "xay-nha-can-chuan-bi-gi", // #251, 2 impressions
  "ky-thuat-thi-cong-la-gi-cam-nang-cho-chu-dau-tu-nha-o-dan-dung", // #253, 25 impressions
  "biet-thu-co-san-vuon-nho-cach-toi-uu-khong-gian-cho-nha-pho-va-khu-do-thi", // #292, 4 impressions
  "thiet-ke-nha-huong-tay-giai-phap-chong-nong-lay-sang-va-tiet-kiem-dien", // #293, 0 impressions
  "vach-ngan-van-phong-nen-chon-kinh-go-hay-thach-cao", // #299, 0 impressions
  "he-thong-dien-mang-van-phong-nhung-luu-y-truoc-khi-thi-cong-noi-that", // #301, 12 impressions
  "thiet-ke-van-phong-cho-startup-toi-uu-chi-phi-ma-van-chuyen-nghiep", // #302, 11 impressions
  "xay-nha-tron-goi-co-bao-gom-noi-that-khong-nhung-hang-muc-can-lam-ro", // #308, 0 impressions
  "nha-thau-xay-nha-cam-ket-tien-do-can-ghi-gi-trong-hop-dong", // #309, 1 impression
  "xay-nha-tren-dat-rong-ven-do-nen-lam-nha-vuon-biet-thu-hay-nha-2-tang", // #318, 1 impression
  "thi-cong-nha-xuong-co-cau-truc-yeu-cau-ket-cau-va-chi-phi-can-biet", // #324, 6 impressions
  "xay-nha-tron-goi-cho-viet-kieu-quy-trinh-lam-viec-tu-xa-va-kiem-soat-chat-luong", // #336, 9 impressions
  "hoan-thien-biet-thu-xay-tho-chi-phi-quy-trinh-va-hang-muc-thi-cong-tu-a-z", // #342, 3 impressions
  "thi-cong-van-phong-dieu-hanh-nha-may-giai-phap-cho-doanh-nghiep-san-xuat", // #350, 13 impressions
  "thi-cong-noi-that-biet-thu-cao-cap-tron-goi", // #359, 8 impressions
  "gia-xay-tho-biet-thu", // #379, 3 impressions
]);

export function isPostHiddenFromSearch(slug: string | null | undefined): boolean {
  return Boolean(slug && searchHiddenPostSlugs.has(slug));
}

/** Robots directive for a hidden post: out of the index, but its links still count. */
export const hiddenPostRobots = { index: false, follow: true } as const;
