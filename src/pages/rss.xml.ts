import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../data/site';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async () => {
  const posts = (await getCollection('blog')).sort(
    (a, b) => new Date(b.data.publishDate).getTime() - new Date(a.data.publishDate).getTime()
  );

  const lastBuildDate = posts[0]
    ? new Date(`${posts[0].data.updatedDate || posts[0].data.publishDate}T00:00:00Z`).toUTCString()
    : new Date().toUTCString();

  const items = posts
    .map((post) => {
      const link = `${SITE.url}/blog/${post.data.slug}/`;
      const pubDate = new Date(`${post.data.publishDate}T00:00:00Z`).toUTCString();
      const summary = post.data.tldrShort
        ? `${post.data.excerpt} Key takeaway: ${post.data.tldrShort}`
        : post.data.excerpt;
      const categories = [post.data.category, ...post.data.tags]
        .map((c) => `      <category>${escapeXml(c)}</category>`)
        .join('\n');
      return `    <item>
      <title>${escapeXml(post.data.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <author>${escapeXml(SITE.email)} (${escapeXml(post.data.author.name)})</author>
      <description>${escapeXml(summary)}</description>
${categories}
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Exotiq Journal — Exotic Fleet Playbooks &amp; Pricing Strategy</title>
    <link>${SITE.url}/blog/</link>
    <atom:link href="${SITE.url}/rss.xml" rel="self" type="application/rss+xml" />
    <description>Practical playbooks on exotic car rental operations, event-driven dynamic pricing, direct bookings, consignment partner payouts, maintenance, and utilization.</description>
    <language>en-us</language>
    <copyright>Copyright ${new Date().getUTCFullYear()} ${escapeXml(SITE.legalName)}</copyright>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};
