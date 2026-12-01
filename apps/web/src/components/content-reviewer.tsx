import { BadgeCheck } from "lucide-react";
import { siteConfig } from "@/lib/seo/site";

/** Visible byline for the person who reviews the company's technical content (owner-confirmed 01/12/2026). */
export function ContentReviewer({ updatedAt }: { updatedAt?: string | null }) {
  const reviewer = siteConfig.reviewer;
  const updated = updatedAt ? new Date(updatedAt) : null;
  const updatedLabel = updated && !Number.isNaN(updated.getTime())
    ? updated.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" })
    : null;
  return (
    <p className="content-reviewer">
      <BadgeCheck size={18} aria-hidden="true" />
      <span>
        Nội dung được kiểm duyệt bởi <strong>{reviewer.honorificPrefix} {reviewer.name}</strong>, {reviewer.jobTitleDisplay} {siteConfig.name}
        {updatedLabel ? <> · Cập nhật <time dateTime={updated!.toISOString()}>{updatedLabel}</time></> : null}
      </span>
    </p>
  );
}
