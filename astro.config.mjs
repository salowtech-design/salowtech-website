import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  site: "https://salowtech.com",
  output: "static",
  trailingSlash: "never",
  compressHTML: true,
  image: {
    domains: ["images.unsplash.com", "salowtech.com", "lh3.googleusercontent.com"]
  },
  build: {
    format: "directory",
    inlineStylesheets: "auto"
  },
  vite: {
    build: {
      minify: "esbuild",
      cssMinify: true
    }
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: "hover"
  }
});
