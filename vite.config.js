import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const license = readFileSync(new URL("./LICENSE", import.meta.url), "utf8");
export default defineConfig({
  plugins: [
    react(),
    {
      name: "publish-project-license",
      configureServer(server) {
        server.middlewares.use("/license.txt", (_req, res) => {
          res.setHeader("Content-Type", "text/plain; charset=utf-8");
          res.end(license);
        });
      },
      generateBundle() {
        this.emitFile({ type: "asset", fileName: "license.txt", source: license });
      },
    },
  ],
});
