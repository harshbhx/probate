// /links: every Probate link and route on one wide page, for a bio, a QR code or the submission form.
// A link whose address isn't set yet (live site, video, write-up, post) is left out rather than shown broken.
import type { Metadata } from 'next';
import { LinksHub } from '@/components/links-hub';
import { FEATURED, HUB, LINKS_URL, SUMMARY_PATH, house, linkGroups } from '@/lib/links';

export const metadata: Metadata = {
  title: 'Links',
  description: 'Every Probate link in one place: the film, the write-up, the live family, the verifiers, the packages, the code, the docs and the open datasets.',
};

export default function LinksPage() {
  return <LinksHub groups={linkGroups()} featured={FEATURED.filter((f) => f.href)} hub={HUB} summaryUrl={`${house}${SUMMARY_PATH}`} linksUrl={LINKS_URL} />;
}
