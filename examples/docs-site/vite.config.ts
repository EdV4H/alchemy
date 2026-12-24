import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Plugin } from "vite";
import { defineConfig } from "vite";
import { changelogPlugin } from "./src/vite-plugin-changelog.ts";

function versionPlugin(): Plugin {
  const pkg = JSON.parse(
    readFileSync(resolve(import.meta.dirname, "../../packages/core/package.json"), "utf-8"),
  );
  return {
    name: "vite-plugin-version",
    transformIndexHtml(html) {
      return html.replaceAll("__ALCHEMY_VERSION__", pkg.version as string);
    },
  };
}

export default defineConfig({
  base: "/alchemy/",
  plugins: [versionPlugin(), changelogPlugin()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        "getting-started": resolve(import.meta.dirname, "getting-started/index.html"),
        concepts: resolve(import.meta.dirname, "concepts/index.html"),
        api: resolve(import.meta.dirname, "api/index.html"),
        examples: resolve(import.meta.dirname, "examples/index.html"),
        changelog: resolve(import.meta.dirname, "changelog/index.html"),
      },
    },
  },
});
