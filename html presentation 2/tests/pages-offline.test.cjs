const assert = require("node:assert/strict")
const { once } = require("node:events")
const { mkdtemp, readFile, rm } = require("node:fs/promises")
const { createServer } = require("node:http")
const { tmpdir } = require("node:os")
const { extname, join } = require("node:path")
const { test } = require("node:test")
const { chromium } = require("playwright-core")

const dist = join(__dirname, "..", "dist")
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
}

function pagesServer(scope) {
  return createServer(async (request, response) => {
    const { pathname } = new URL(request.url, "http://localhost")
    response.setHeader("Cache-Control", "no-store")
    if (pathname === scope + "index.html") {
      response.writeHead(308, { Location: scope }).end()
      return
    }
    if (!pathname.startsWith(scope)) {
      response.writeHead(404).end()
      return
    }
    const file = pathname.slice(scope.length) || "index.html"
    try {
      const data = await readFile(join(dist, file))
      response.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream" })
      response.end(data)
    } catch {
      response.writeHead(404).end()
    }
  })
}

for (const scope of ["/", "/rebear/"]) {
  test(`Pages-style navigation and offline saved photo at ${scope}`, { timeout: 45000 }, async t => {
    const server = pagesServer(scope)
    server.listen(0, "127.0.0.1")
    await once(server, "listening")
    t.after(() => server.close())
    const url = `http://127.0.0.1:${server.address().port}${scope}`
    const alias = await fetch(url + "index.html", { redirect: "manual" })
    assert.equal(alias.status, 308)
    assert.equal(alias.headers.get("location"), scope)

    const profile = await mkdtemp(join(tmpdir(), "rebear-pages-"))
    t.after(() => rm(profile, { recursive: true, force: true }))
    const launch = () => chromium.launchPersistentContext(profile, {
      executablePath: process.env.CHROMIUM_PATH || "google-chrome",
    })
    const savedPhoto = page => page.getByRole("img", { name: "Saved fabric" }).evaluate(async image => {
      await image.decode()
      const blob = await fetch(image.src).then(response => response.arrayBuffer())
      const digest = await crypto.subtle.digest("SHA-256", blob)
      return { width: image.naturalWidth, height: image.naturalHeight, digest: [...new Uint8Array(digest)] }
    })
    let originalPhoto
    const online = await launch()
    try {
      const fresh = online.pages()[0]
      const initial = await fresh.goto(url)
      assert.equal(initial.status(), 200)
      assert.equal(initial.fromServiceWorker(), false)
      await fresh.getByRole("heading", { name: "Make your bear." }).waitFor({ timeout: 5000 })
      await fresh.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 5000 })

      const controlled = await online.newPage()
      const second = await controlled.goto(url)
      assert.equal(second.status(), 200)
      assert.equal(second.fromServiceWorker(), true)
      await controlled.getByRole("heading", { name: "Make your bear." }).waitFor({ timeout: 5000 })
      const cached = await controlled.evaluate(async canonical => {
        const shell = await caches.match(canonical)
        return { url: shell?.url, redirected: shell?.redirected }
      }, url)
      assert.deepEqual(cached, { url, redirected: false })

      await controlled.locator('input[type="file"]').setInputFiles(join(dist, "rebear/icon-192.png"))
      await controlled.getByLabel("Width (cm)").fill("40")
      await controlled.getByLabel("Height (cm)").fill("35")
      await controlled.getByRole("button", { name: "Open pattern layout" }).click()
      await controlled.getByLabel("Design name").fill("Offline bear")
      await controlled.getByRole("button", { name: "Save design" }).click()
      await controlled.getByRole("heading", { name: "Offline bear" }).waitFor({ timeout: 5000 })
      originalPhoto = await savedPhoto(controlled)
      assert.equal(originalPhoto.width, 192)
      assert.equal(originalPhoto.height, 192)
    } finally {
      await online.close()
    }

    const closed = once(server, "close")
    server.close()
    server.closeAllConnections()
    await closed

    // Open a new browser process on the same profile after taking the server down.
    const offline = await launch()
    try {
      const page = offline.pages()[0]
      const cold = await page.goto(url)
      assert.equal(cold.status(), 200)
      assert.equal(cold.fromServiceWorker(), true)
      await page.getByRole("button", { name: "My designs" }).click()
      await page.getByRole("heading", { name: "Offline bear" }).waitFor({ timeout: 5000 })
      assert.deepEqual(await savedPhoto(page), originalPhoto)
      await page.getByRole("button", { name: "Open design" }).click()
      await page.getByText("All six pieces fit.").waitFor({ timeout: 5000 })
    } finally {
      await offline.close()
    }
  })
}
