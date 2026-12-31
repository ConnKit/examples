import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";

/** Puts every sample, built in connkit/examples, into dist with the relay it uses, and one overview page. Each becomes a Worker without a script. */
const { endpoint, domain, samples } = JSON.parse(await readFile("samples.json", "utf8"));
const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
// no-transform keeps Cloudflare from adding its analytics script to the pages.
const PAGE = "  Cache-Control: public, max-age=0, must-revalidate, no-transform\n";
const HEADERS = `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/\n${PAGE}/join/\n${PAGE}`;

await rm("dist", { recursive: true, force: true });

async function site(name, hostname, fill) {
  const files = `dist/${name}/files`;
  await mkdir(files, { recursive: true });
  await fill(files);
  await writeFile(`${files}/_headers`, HEADERS);
  await writeFile(`dist/${name}/wrangler.json`, JSON.stringify({
    name: `connkit-${name}`, compatibility_date: "2026-12-01", workers_dev: false, preview_urls: false,
    assets: { directory: "files" }, routes: [{ pattern: hostname, custom_domain: true }],
  }, null, 2));
}

for (const { name } of samples) await site(`example-${name}`, `${name}.${domain}`, async (files) => {
  await cp(`connkit/examples/${name}/dist`, files, { recursive: true });
  for (const page of ["index.html", "join/index.html"]) {
    const html = await readFile(`${files}/${page}`, "utf8");
    if (html.split("<title>").length !== 2) throw new Error(`${name}/${page} needs one title`);
    await writeFile(`${files}/${page}`, html.replace("<title>", `<meta name="connkit-endpoint" content="${endpoint}">\n  <meta name="connkit-app" content="example-${name}">\n  <title>`));
  }
  // Otherwise the page would quietly look for a relay where it comes from.
  for (const script of ["host.js", "join/player.js"]) {
    if (!(await readFile(`${files}/${script}`, "utf8")).includes("connkit-")) throw new Error(`${name}/${script} does not read its relay from the page`);
  }
});

await site("examples", domain, async (files) => {
  await cp("site", files, { recursive: true });
  const list = samples.map(({ name, title, about, shows }) => `    <li>
      <h2><a href="https://${name}.${domain}/">${escape(title)}</a></h2>
      <p>${escape(about)}</p>
      <p class="shows">${escape(shows)}. <a href="https://github.com/ConnKit/connkit/tree/main/examples/${name}/src">Read the source</a></p>
    </li>`).join("\n");
  const page = await readFile("site/index.html", "utf8");
  await writeFile(`${files}/index.html`, page.replace("<!-- samples -->", list));
});
