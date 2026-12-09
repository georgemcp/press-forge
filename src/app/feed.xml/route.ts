import { buildRssFeedXml, WEBSUB_HUB_URL } from "@/lib/seo/rss-feed";
import { getSiteOrigin } from "@/lib/seo/site-url";

export const dynamic = "force-static";

export function GET(): Response {
  const origin = getSiteOrigin().replace(/\/+$/, "");
  const feedUrl = `${origin}/feed.xml`;
  const xml = buildRssFeedXml(origin);

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
      Link: `<${WEBSUB_HUB_URL}>; rel="hub", <${feedUrl}>; rel="self"`
    }
  });
}
