import assert from "node:assert/strict";
import { featuredPostSlugs } from "./featured-posts";
import { getLegacyRedirectTarget } from "./legacy-redirects";
import { getGscNotFoundTarget } from "./legacy-redirects-gsc";
import { hiddenPostRobots, isPostHiddenFromSearch, searchHiddenPostSlugs } from "./search-hidden-posts";

// The owner approved exactly these 38 posts on 2026-11-29; a change here needs a new decision.
assert.equal(searchHiddenPostSlugs.size, 38);

for (const slug of searchHiddenPostSlugs) {
  assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${slug} must be a bare post slug`);
  const path = `/tin-tuc/${slug}`;
  // A redirected URL never renders, so hiding it would be dead code hiding a mistake in the list.
  assert.equal(getLegacyRedirectTarget(path), undefined, `${path} redirects`);
  assert.equal(getGscNotFoundTarget(path), undefined, `${path} redirects`);
}

// The homepage and sidebars must not promote a page that is withdrawn from search.
for (const slug of featuredPostSlugs) assert.equal(isPostHiddenFromSearch(slug), false, `${slug} is featured but hidden`);

assert.equal(isPostHiddenFromSearch("uu-diem-cua-thep-cb40"), true);
assert.equal(isPostHiddenFromSearch("gia-nhan-cong-xay-dung-ha-noi-2026"), false);
assert.equal(isPostHiddenFromSearch(undefined), false);
assert.deepEqual(hiddenPostRobots, { index: false, follow: true });

console.log(`search-hidden-posts: ${searchHiddenPostSlugs.size} posts verified`);
