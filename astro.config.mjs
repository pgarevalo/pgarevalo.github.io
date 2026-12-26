import { defineConfig, passthroughImageService } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://blog.pgarevalo.com",
  redirects: {
    "/notes": "/tools/",
    "/notes/iops-mbps-blocksize": "/tools/iops-mbps-blocksize/",
    "/notes/space-reduction-percentage": "/tools/space-reduction-percentage/",
  },
  image: {
    service: passthroughImageService(),
  },
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    shikiConfig: {
      themes: {
        light: "github-light",
        dark: "github-dark",
      },
      wrap: true,
    },
  },
});
