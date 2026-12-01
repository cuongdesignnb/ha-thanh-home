/**
 * Finished turnkey builds whose real budgets the owner confirmed for publication (01/12/2026).
 * The money page lists them as evidence for the advertised price range; budget and floor area
 * come from each project's CMS record, so they stay in step with the project pages.
 */
export type ReferenceProject = {
  slug: string;
  /** Short place label for the table; the CMS `location` field is empty or province-level on some records. */
  place: string;
  /** Storeys as built; the CMS `scale` field holds labels like "Quy mô vừa". */
  storeys: string;
};

export const turnkeyReferenceProjects: ReferenceProject[] = [
  { slug: "du-an-xay-nha-o-5tang-1tum-nha-chu-pham-quang-ngoc-ba-dinh-ha-noi", place: "Ba Đình, Hà Nội", storeys: "5 tầng 1 tum" },
  { slug: "cong-trinh-nha-o-2-tang-1tum-gia-dinh-chu-bach-co-phuong-dong-anh-ha-noi", place: "Cổ Loa, Đông Anh, Hà Nội", storeys: "2 tầng 1 tum" },
  { slug: "du-an-xay-nha-anh-tran-van-cuong-phuong-dong-a-nam-dinh", place: "Đông A, Nam Định", storeys: "2 tầng 1 tum" },
  { slug: "cong-trinh-nha-o-phong-cach-dai-trung-hai-hien-dai-nha-anh-tran-tien-thanh-lien-ha-thien-truong-nam-dinh", place: "Thiên Trường, Nam Định", storeys: "2 tầng" },
  { slug: "du-an-xay-dung-nha-mai-nhat-2tang-nha-anh-toai-tan-tien-bac-giang", place: "Tân Tiến, Bắc Giang", storeys: "2 tầng mái Nhật" },
];
