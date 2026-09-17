import { supabase } from "../lib/supabaseClient";

function generateSiteMap(baseUrl, articles) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${baseUrl}/</loc></url>
  <url><loc>${baseUrl}/articles</loc></url>
  ${articles.map((a) => `<url><loc>${baseUrl}/articles/${a.id}</loc></url>`).join("\n  ")}
</urlset>`;
}

export async function getServerSideProps({ res, req }) {
  const { data } = await supabase.from("articles").select("id").eq("published", true);
  const protocol = req.headers["x-forwarded-proto"] || "https";
  const baseUrl = `${protocol}://${req.headers.host}`;
  const xml = generateSiteMap(baseUrl, data || []);
  res.setHeader("Content-Type", "text/xml");
  res.write(xml);
  res.end();
  return { props: {} };
}

export default function SiteMap() { return null; }
