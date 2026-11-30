/**
 * RSS Feed Generator
 * Purpose: Generates canonical RSS 2.0 XML feed for published blog posts.
 * Consumers: Astro route (/rss.xml).
 * Backend/API: None (Static XML generation from content collections).
 */
import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { siteConfig } from "../lib/site";

export async function GET(context: any) {
  const blog = await getCollection("blog");
  const sortedPosts = blog.sort((a, b) => new Date(b.data.date).getTime() - new Date(a.data.date).getTime());

  return rss({
    title: "Salowtech Engineering Blog",
    description:
      "Proprietary architecture blueprints, enterprise systems benchmarks, and tactical engineering playbooks for sovereign software platforms.",
    site: context.site || siteConfig.siteUrl,
    items: sortedPosts.map((post) => ({
      title: post.data.title,
      pubDate: new Date(post.data.date),
      description: post.data.excerpt,
      link: `/blog/${post.data.id || post.id}`,
      categories: [post.data.category, post.data.categoryPill]
    })),
    customData: `<language>en</language><copyright>Copyright 2026 Salow Technologies. All rights reserved.</copyright>`
  });
}
