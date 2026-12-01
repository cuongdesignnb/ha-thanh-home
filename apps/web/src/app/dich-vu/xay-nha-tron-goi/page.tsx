import type { Metadata } from "next";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  DraftingCompass,
  FileCheck2,
  HardHat,
  Headphones,
  MapPin,
  Medal,
  MessageCircle,
  PhoneCall,
  Ruler,
  ShieldCheck,
  Sparkles,
  Star,
  TimerReset,
  UserRoundCheck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { resolveTestimonialRating, shouldRenderCmsList } from "@/lib/testimonial-data";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { RelatedContent } from "@/components/related-content";
import { XayNhaQuoteForm } from "@/components/xay-nha-quote-form";
import {
  fetchLandingProjects,
  getDetail,
  getSiteSettings,
  type LandingFaq,
  type LandingListItem,
  type LandingProjectCard,
  type LandingTestimonial,
  type Project,
  xayNhaLandingWithDefaults,
} from "@/lib/api";
import { buildBreadcrumbSchema, buildServiceSchema, buildFAQSchema } from "@/lib/seo/jsonld";
import { getConstructionGuidePosts } from "@/lib/related-content";
import { areaLandingsFor } from "@/lib/project-page-kind";
import { prepareDetailHtml } from "@/lib/rich-content";
import { resolveServiceDisplayPricing, SERVICE_DISPLAY_REFERENCE_NOTE } from "@/lib/service-display-pricing";
import { heroImageFor, preloadHeroImage } from "@/lib/preload-hero-image";
import { isLegacyRedirectSource } from "@/lib/legacy-redirects";
import { turnkeyReferenceProjects, type ReferenceProject } from "@/lib/reference-projects";
import { ContentReviewer } from "@/components/content-reviewer";

export const metadata: Metadata = {
  title: "Xây nhà trọn gói tại Hà Nội – Báo giá 2026",
  description:
    "Xây nhà trọn gói tại Hà Nội từ thiết kế, phần thô, hoàn thiện đến bàn giao. Đơn giá 2026 từ 6–10 triệu/m² tùy gói vật tư (chưa VAT). Nhận dự toán chi tiết.",
  alternates: { canonical: "/dich-vu/xay-nha-tron-goi" },
};

const benefitIcons = [DraftingCompass, Banknote, Clock3, ShieldCheck, Medal, UserRoundCheck];
const scopeIcons = [UserRoundCheck, DraftingCompass, FileCheck2, HardHat, Wrench, ClipboardCheck, BadgeCheck, ShieldCheck];
const processIcons = [UserRoundCheck, DraftingCompass, Banknote, FileCheck2, HardHat, ClipboardCheck, ShieldCheck];
const whyIcons = [Medal, ClipboardCheck, Banknote, ShieldCheck, Headphones, BadgeCheck];
const statIcons = [TimerReset, Building2, Sparkles, Headphones];

export default async function XayNhaTronGoiPage() {
  const [settings, guidePosts] = await Promise.all([
    getSiteSettings(),
    getConstructionGuidePosts(),
  ]);
  const landing = xayNhaLandingWithDefaults(settings["site.landing.xayNhaTronGoi"]);
  landing.heroImageUrl = await heroImageFor(landing.heroImageUrl);
  // Before any further await, so the hint is emitted before the document head is flushed.
  preloadHeroImage(landing.heroImageUrl);
  // Merged pages redirect away; never link them from the showcase.
  const projects = (await fetchLandingProjects(landing.projectsSource, { entity: "project", group: "construction" })).filter((project) => !isLegacyRedirectSource(project.href));
  const costRows = await getReferenceCostRows();

  const schemas = [
    buildBreadcrumbSchema([
      { name: "Trang chủ", url: "/" },
      { name: "Dịch vụ", url: "/dich-vu" },
      { name: "Xây nhà trọn gói", url: "/dich-vu/xay-nha-tron-goi" },
    ]),
    buildServiceSchema({
      name: "Xây nhà trọn gói",
      description: "Dịch vụ xây nhà trọn gói từ thiết kế, thi công phần thô, hoàn thiện đến bàn giao.",
      url: "/dich-vu/xay-nha-tron-goi",
      serviceType: "Xây nhà trọn gói",
    }),
    buildFAQSchema(landing.faqs),
  ].filter(Boolean);

  return (
    <>
      <SiteHeader />
      <JsonLd data={schemas as Record<string, unknown>[]} />
      <main>
        <XayNhaHero landing={landing} />
        <BenefitStrip items={landing.benefits} />
        <ServiceIntro landing={landing} />
        <DetailedIntroSection landing={landing} />
        <ScopeSection landing={landing} />
        <ProcessTimeline landing={landing} />
        <ProjectShowcase projects={projects} landing={landing} />
        <RealCostSection rows={costRows} />
        <ServiceAreasSection />
        <EstimateSection landing={landing} />
        <WhyChooseSection landing={landing} />
        {shouldRenderCmsList(landing.stats) ? <StatsStrip items={landing.stats} /> : null}
        {shouldRenderCmsList(landing.testimonials) ? <Testimonials items={landing.testimonials} landing={landing} /> : null}
        <RelatedContent items={guidePosts} title="Cẩm nang xây dựng hữu ích" />
        <FAQSection items={landing.faqs} landing={landing} />
        <FinalCTA landing={landing} />
      </main>
      <SiteFooter />
    </>
  );
}

function XayNhaHero({ landing }: { landing: ReturnType<typeof xayNhaLandingWithDefaults> }) {
  preloadHeroImage(landing.heroImageUrl);
  return (
    <section className="xay-nha-hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(7, 23, 18, 0.92) 0%, rgba(7, 23, 18, 0.72) 43%, rgba(7, 23, 18, 0.18) 78%), url(${landing.heroImageUrl})` }}>
      <div className="container">
        <nav className="xay-nha-breadcrumb" aria-label="Breadcrumb">
          <a href="/">Trang chủ</a><span>/</span><a href="/dich-vu">Dịch vụ</a><span>/</span><strong>Xây nhà trọn gói</strong>
        </nav>
        <div className="xay-nha-hero-content">
          <span className="eyebrow">{landing.heroEyebrow}</span>
          <h1>{landing.heroTitle}</h1>
          <p>{landing.heroDescription}</p>
          <div className="xay-nha-actions">
            <a className="cta" href="#du-toan-chi-phi" data-estimator-open>{landing.primaryCtaLabel} <ArrowRight size={18} /></a>
            <a className="cta secondary" href="/lien-he"><PhoneCall size={18} /> {landing.secondaryCtaLabel}</a>
            <a className="xay-nha-ghost-link" href="#du-toan-chi-phi" data-estimator-open>Dự toán nhanh <ArrowRight size={16} /></a>
          </div>
        </div>
      </div>
    </section>
  );
}

function BenefitStrip({ items }: { items: LandingListItem[] }) {
  return (
    <section className="xay-nha-benefit-strip">
      <div className="container xay-nha-benefits">
        {items.map((item, index) => <IconText icon={benefitIcons[index % benefitIcons.length]} item={item} key={`${item.title}-${index}`} />)}
      </div>
    </section>
  );
}

function ServiceIntro({ landing }: { landing: ReturnType<typeof xayNhaLandingWithDefaults> }) {
  return (
    <section className="section">
      <div className="container xay-nha-intro">
        <div className="xay-nha-intro-image" style={{ backgroundImage: `url(${landing.introImageUrl})` }} />
        <div>
          <span className="eyebrow">{landing.introEyebrow}</span>
          <h2>{landing.introTitle}</h2>
          <p>{landing.introDescription}</p>
          <ul className="xay-nha-checklist">
            {landing.introChecklist.map((item) => <li key={item}><CheckCircle2 size={18} /> {item}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

function ScopeSection({ landing }: { landing: ReturnType<typeof xayNhaLandingWithDefaults> }) {
  return (
    <section className="section cream">
      <div className="container">
        <div className="section-title"><span className="eyebrow">{landing.scopeEyebrow}</span><h2>{landing.scopeTitle}</h2></div>
        <div className="xay-nha-scope">
          {landing.scopeItems.map((item, index) => <IconText icon={scopeIcons[index % scopeIcons.length]} item={item} key={`${item.title}-${index}`} />)}
        </div>
      </div>
    </section>
  );
}

function ProcessTimeline({ landing }: { landing: ReturnType<typeof xayNhaLandingWithDefaults> }) {
  return (
    <section className="section">
      <div className="container">
        <div className="section-title"><span className="eyebrow">{landing.processEyebrow}</span><h2>{landing.processTitle}</h2></div>
        <div className="xay-nha-process">
          {landing.processSteps.map((step, index) => {
            const Icon = processIcons[index % processIcons.length];
            return (
              <article className="xay-nha-process-step" key={`${step.number}-${step.title}`}>
                <span>{step.number || String(index + 1).padStart(2, "0")}</span>
                <Icon size={22} />
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ProjectShowcase({ projects, landing }: { projects: LandingProjectCard[]; landing: ReturnType<typeof xayNhaLandingWithDefaults> }) {
  if (!projects.length) return null;

  return (
    <section className="section cream">
      <div className="container">
        <div className="xay-nha-section-head">
          <div><span className="eyebrow">{landing.projectsEyebrow}</span><h2>{landing.projectsTitle}</h2></div>
          <a className="section-link" href="/du-an/cong-trinh">Xem tất cả dự án <ArrowRight size={16} /></a>
        </div>
        <div className="xay-nha-project-grid">
          {projects.map((project) => (
            <article className="xay-nha-project-card" key={project.id}>
              <div className="xay-nha-project-image" style={{ backgroundImage: `url(${project.thumbnailUrl})` }}><span>{project.categoryLabel || "Công trình"}</span></div>
              <div className="xay-nha-project-body">
                <h3>{project.title}</h3>
                <div className="xay-nha-project-meta">
                  <span><MapPin size={15} /> {project.location || "Đang cập nhật"}</span>
                  <span><Ruler size={15} /> {project.meta || "Đang cập nhật"}</span>
                </div>
                <a href={project.href}>Xem chi tiết</a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

type ReferenceCostRow = ReferenceProject & { title: string; floorArea?: string; budget: string; year?: number };

async function getReferenceCostRows(): Promise<ReferenceCostRow[]> {
  const details = await Promise.all(
    turnkeyReferenceProjects.map(async (ref) => ({ ref, project: await getDetail<Project>(`/projects/${ref.slug}`) })),
  );
  return details.flatMap(({ ref, project }) => {
    // A project that is unpublished, redirected or has no budget on record is left out, never shown half-filled.
    if (!project?.budgetRange || isLegacyRedirectSource(`/du-an/${ref.slug}`)) return [];
    return [{
      ...ref,
      title: project.title,
      floorArea: project.areaValue ? `${project.areaValue} m²` : undefined,
      year: project.year || undefined,
      budget: `${project.budgetRange.trim()}${/đồng|vnđ/i.test(project.budgetRange) ? "" : " đồng"}`,
    }];
  });
}

/** Real budgets of finished builds, so the advertised price range is backed by work the visitor can open. */
function RealCostSection({ rows }: { rows: ReferenceCostRow[] }) {
  if (!rows.length) return null;
  return (
    <section className="section xay-nha-cost-section" id="chi-phi-thuc-te">
      <div className="container">
        <div className="section-title">
          <span className="eyebrow">Chi phí thực tế</span>
          <h2>Chi phí thực tế của các công trình Hà Thành Home đã thi công</h2>
          <p>Ngân sách dưới đây lấy từ hồ sơ của từng công trình đã bàn giao. Mỗi nhà khác nhau về phong cách, diện tích và phạm vi (nội thất, cổng, tường rào, sân), vì vậy hãy mở từng công trình để xem hạng mục cụ thể.</p>
        </div>
        <div className="xay-nha-cost-table-wrap">
          <table className="xay-nha-cost-table">
            <thead>
              <tr><th scope="col">Công trình</th><th scope="col">Địa điểm</th><th scope="col">Năm hoàn thành</th><th scope="col">Quy mô</th><th scope="col">Tổng diện tích sàn</th><th scope="col">Ngân sách thực tế</th></tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.slug}>
                  <th scope="row"><a href={`/du-an/${row.slug}`}>{row.title}</a></th>
                  <td data-label="Địa điểm">{row.place}</td>
                  <td data-label="Năm hoàn thành">{row.year || "Đang cập nhật"}</td>
                  <td data-label="Quy mô">{row.storeys}</td>
                  <td data-label="Tổng diện tích sàn">{row.floorArea || "Xem chi tiết"}</td>
                  <td data-label="Ngân sách thực tế"><strong>{row.budget}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ContentReviewer />
      </div>
    </section>
  );
}

/** Links every area landing back from the money page (they previously linked mostly to each other). */
function ServiceAreasSection() {
  const areas = areaLandingsFor("xay-nha-tron-goi");
  const groups = [
    { title: "Hà Nội", items: areas.filter((area) => area.region.endsWith("Hà Nội")) },
    { title: "Các tỉnh lân cận", items: areas.filter((area) => !area.region.endsWith("Hà Nội")) },
  ];
  return (
    <section className="section xay-nha-areas-section">
      <div className="container">
        <div className="section-title">
          <span className="eyebrow">Khu vực phục vụ</span>
          <h2>Xây nhà trọn gói tại Hà Nội và các tỉnh miền Bắc</h2>
          <p>Hà Thành Home khảo sát, lập dự toán và thi công trực tiếp tại các khu vực dưới đây. Chọn khu vực để xem đơn giá, lưu ý thi công và công trình gần nhất.</p>
        </div>
        <div className="xay-nha-areas">
          {groups.map((group) => (
            <div className="xay-nha-area-group" key={group.title}>
              <h3>{group.title}</h3>
              <ul>
                {group.items.map((area) => (
                  <li key={area.slug}><a href={`/du-an/${area.slug}`}><MapPin size={14} /> Xây nhà trọn gói {area.region.split(",")[0]}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function EstimateSection({ landing }: { landing: ReturnType<typeof xayNhaLandingWithDefaults> }) {
  return (
    <section className="section" id="du-toan-chi-phi">
      <div className="container xay-nha-estimate">
        <div className="xay-nha-cost-card">
          <span className="eyebrow">{landing.estimateEyebrow}</span>
          <h2>{landing.estimateTitle}</h2>
          <div className="xay-nha-reference-prices">
            {resolveServiceDisplayPricing().map((item) => (
              <article className="xay-nha-reference-price" key={item.packageName}>
                <small>{item.packageName}</small>
                <strong>{item.price}</strong>
              </article>
            ))}
          </div>
          <p className="xay-nha-note">{SERVICE_DISPLAY_REFERENCE_NOTE.vat} {SERVICE_DISPLAY_REFERENCE_NOTE.effectivePeriod} Chi phí cuối cùng phụ thuộc hồ sơ, vật tư và điều kiện thi công thực tế.</p>
          <a className="cta" href="#du-toan-chi-phi" data-estimator-open>Mở dự toán nhanh <ArrowRight size={17} /></a>
        </div>
        <XayNhaQuoteForm title={landing.quoteTitle} description={landing.quoteDescription} />
      </div>
    </section>
  );
}

function WhyChooseSection({ landing }: { landing: ReturnType<typeof xayNhaLandingWithDefaults> }) {
  return (
    <section className="section xay-nha-why-section">
      <div className="container">
        <div className="section-title"><span className="eyebrow">{landing.whyEyebrow}</span><h2>{landing.whyTitle}</h2></div>
        <div className="xay-nha-why-grid">
          {landing.whyChooseItems.map((item, index) => <IconText icon={whyIcons[index % whyIcons.length]} item={item} key={`${item.title}-${index}`} />)}
        </div>
      </div>
    </section>
  );
}

function StatsStrip({ items }: { items: LandingListItem[] }) {
  if (!items.length) return null;
  return (
    <section className="xay-nha-stats-section">
      <div className="container">
        <div className="xay-nha-stats">
          {items.map((item, index) => <IconText icon={statIcons[index % statIcons.length]} item={item} key={`${item.title}-${index}`} />)}
        </div>
      </div>
    </section>
  );
}

function Testimonials({ items, landing }: { items: LandingTestimonial[]; landing: ReturnType<typeof xayNhaLandingWithDefaults> }) {
  if (!items.length) return null;
  return (
    <section className="section">
      <div className="container">
        <div className="section-title"><span className="eyebrow">{landing.testimonialsEyebrow}</span><h2>{landing.testimonialsTitle}</h2></div>
        <div className="xay-nha-testimonials">
          {items.map((item, index) => (
            <article className="xay-nha-testimonial" key={`${item.name}-${index}`}>
              <div className="xay-nha-avatar">{index + 1}</div>
              <strong>{item.name}</strong>
              <span>{item.project}</span>
              {resolveTestimonialRating(item.rating) ? <div className="xay-nha-stars" aria-label={`${item.rating} trên 5 sao`}>{Array.from({ length: resolveTestimonialRating(item.rating) || 0 }, (_, star) => <Star fill="currentColor" size={16} key={star} />)}</div> : null}
              <p>“{item.quote}”</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQSection({ items, landing }: { items: LandingFaq[]; landing: ReturnType<typeof xayNhaLandingWithDefaults> }) {
  return (
    <section className="section cream">
      <div className="container">
        <div className="section-title"><span className="eyebrow">{landing.faqEyebrow}</span><h2>{landing.faqTitle}</h2></div>
        <div className="xay-nha-faq">
          {items.map((item, index) => (
            <details key={`${item.question}-${index}`}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCTA({ landing }: { landing: ReturnType<typeof xayNhaLandingWithDefaults> }) {
  return (
    <section className="section">
      <div className="container xay-nha-final-cta">
        <div>
          <span className="eyebrow">{landing.finalEyebrow}</span>
          <h2>{landing.finalTitle}</h2>
          <p>{landing.finalDescription}</p>
        </div>
        <div className="xay-nha-actions">
          <a className="cta secondary" href="#du-toan-chi-phi" data-estimator-open>{landing.primaryCtaLabel}</a>
          <a className="cta" href="/lien-he"><MessageCircle size={18} /> {landing.secondaryCtaLabel}</a>
        </div>
      </div>
    </section>
  );
}

function IconText({ icon: Icon, item }: { icon: LucideIcon; item: LandingListItem }) {
  return (
    <article className="xay-nha-icon-item">
      <span><Icon size={23} /></span>
      <div>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
      </div>
    </article>
  );
}

function DetailedIntroSection({ landing }: { landing: ReturnType<typeof xayNhaLandingWithDefaults> }) {
  if (!landing.detailedIntroHtml) return null;

  const hasImage = !!landing.detailedIntroImageUrl;

  return (
    <section className="section detailed-intro-section">
      <div className={`container xay-nha-detailed-intro ${hasImage ? "has-image" : ""}`}>
        <div className="detailed-intro-text">
          <div className="detail-content" dangerouslySetInnerHTML={{ __html: prepareDetailHtml(landing.detailedIntroHtml) }} />
          {landing.detailedIntroCtaLabel && landing.detailedIntroCtaUrl && (
            <div className="detailed-intro-actions">
              <a className="cta" href={landing.detailedIntroCtaUrl}>
                {landing.detailedIntroCtaLabel} <ArrowRight size={18} />
              </a>
            </div>
          )}
        </div>
        {hasImage && (
          <div className="detailed-intro-image-container">
            <div
              className="detailed-intro-image"
              style={{ backgroundImage: `url(${landing.detailedIntroImageUrl})` }}
              aria-label="Hình ảnh giới thiệu xây nhà trọn gói"
            />
          </div>
        )}
      </div>
    </section>
  );
}
