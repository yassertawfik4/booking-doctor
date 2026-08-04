import { defineConfig, loadEnv } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";

const indexableRoutes = ["/", "/doctors", "/laboratories"];

function createRobots(origin) {
  const lines = ["User-agent: *", "Allow: /"];
  if (origin) lines.push("", `Sitemap: ${origin}/sitemap.xml`);
  return `${lines.join("\n")}\n`;
}

function createSitemap(origin) {
  if (!origin) return null;

  const lastModified = new Date().toISOString().slice(0, 10);
  const urls = indexableRoutes
    .map(
      (route) =>
        `  <url>\n    <loc>${origin}${route}</loc>\n    <lastmod>${lastModified}</lastmod>\n  </url>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function seoFiles(siteUrl) {
  const configuredOrigin = siteUrl?.trim().replace(/\/$/, "");
  const origin = /^https?:\/\//i.test(configuredOrigin || "")
    ? configuredOrigin
    : "";
  const robots = createRobots(origin);
  const sitemap = createSitemap(origin);

  const serveSeoFiles = (request, response, next) => {
    const pathname = request.url?.split("?")[0];

    if (pathname === "/robots.txt") {
      response.statusCode = 200;
      response.setHeader("Content-Type", "text/plain; charset=utf-8");
      response.setHeader("Cache-Control", "no-cache");
      response.end(robots);
      return;
    }

    if (pathname === "/sitemap.xml") {
      response.statusCode = sitemap ? 200 : 404;
      response.setHeader(
        "Content-Type",
        sitemap ? "application/xml; charset=utf-8" : "text/plain; charset=utf-8",
      );
      response.end(sitemap || "Sitemap requires VITE_SITE_URL.\n");
      return;
    }

    next();
  };

  return {
    name: "mokamel-seo-files",
    configureServer(server) {
      server.middlewares.use(serveSeoFiles);
    },
    configurePreviewServer(server) {
      server.middlewares.use(serveSeoFiles);
    },
    generateBundle() {
      if (sitemap) {
        this.emitFile({
          type: "asset",
          fileName: "sitemap.xml",
          source: sitemap,
        });
      }

      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: robots,
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");

  return {
    plugins: [
      react(),
      tailwindcss(),
      babel({ presets: [reactCompilerPreset()] }),
      seoFiles(env.VITE_SITE_URL),
    ],
  };
});
