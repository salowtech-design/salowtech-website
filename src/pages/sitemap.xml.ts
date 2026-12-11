import { getCollection } from "astro:content";
export async function GET() {
  const routes = ["/", "/services", "/salow-os", "/software-development-company-surat", "/about-us", "/contact-us", "/web-development", "/mobile-app-development", "/crm-development", "/erp-development", "/hrm-payroll", "/ai-voice-assistant", "/seo-and-growth", "/blog", "/privacy-policy", "/terms-and-conditions"];
  const posts = await getCollection("blog");
  for (const post of posts) routes.push(`/blog/${post.data.id || post.id}`);
  const escape = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(route => `<url><loc>${escape(`https://salowtech.com${route}`)}</loc></url>`).join("")}</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
