import { createHash } from "node:crypto"
import { readdir, readFile, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { resolve } from "node:path"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"

const utils = fileURLToPath(new URL("../wechat-app/utils/", import.meta.url))

function offlineShell(): Plugin {
  let output: string

  return {
    name: "rebear-offline-shell",
    apply: "build",
    configResolved(config) {
      output = resolve(config.root, config.build.outDir)
    },
    async closeBundle() {
      const files = (await readdir(output, { recursive: true, withFileTypes: true }))
        .filter(file => file.isFile())
        .map(file => resolve(file.parentPath, file.name).slice(output.length + 1))
        .filter(file => !file.split("/").some(part => part.startsWith(".")) && !["_headers", "sw.js"].includes(file))
        .sort()
      const hash = createHash("sha256")
      for (const file of files) hash.update(file).update(await readFile(resolve(output, file)))
      const worker = await readFile(new URL("./sw.js", import.meta.url), "utf8")
      const version = hash.update(worker).digest("hex").slice(0, 16)
      await writeFile(resolve(output, "sw.js"),
        `const VERSION = ${JSON.stringify(version)};\nconst FILES = ${JSON.stringify(files)};\n${worker}`)
    },
  }
}

export default defineConfig({
  base: "./",
  plugins: [react(), offlineShell()],
  resolve: {
    alias: {
      "@rebear/placement": resolve(utils, "pattern-placement.js"),
      "@rebear/seams": resolve(utils, "seam-allowance.js"),
      "@rebear/catalog": resolve(utils, "model-catalog.js"),
    },
  },
  optimizeDeps: {
    include: ["@rebear/placement", "@rebear/seams", "@rebear/catalog"],
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: { groups: [{ name: "pattern-engine", test: /wechat-app\/utils/ }] },
      },
    },
    commonjsOptions: { include: [/node_modules/, /wechat-app\/utils/] },
  },
  server: { fs: { allow: [".."] } },
})
