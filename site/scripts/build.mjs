import { cp, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { validateSceneReferences } from "./scene-catalog.mjs";
import { publishCatalog } from "./publish.mjs";
import { validateEndingArtwork } from "./ending-artwork.mjs";
import { site } from "../src/site.ts";
import { browserValidator } from "../src/practice-results-validator.ts";

const root = new URL("../", import.meta.url);
const dist = new URL("dist/", root);
const retroIcons = new URL("assets/retro-navigation/", root);

async function readJson(path) {
  return JSON.parse(await readFile(new URL(path, root), "utf8"));
}

async function readCollection(path) {
  const files = await readdir(new URL(path, root));
  return Promise.all(files.filter(file => file.endsWith(".json")).map(file => readJson(path + file)));
}

const [bank, additionalBank, campaigns, scenarios, manifest, registry] = await Promise.all([
  readJson("../v1.1-nov2026/practice-questions/domain3-questions.json"),
  readJson("../v1.1-nov2026/practice-questions/ccarf-questions-d1-d2-d4-d5.json"),
  readCollection("content/campaigns/"),
  readCollection("content/scenarios/"),
  readJson("content/prototype.json"),
  readJson("assets/characters/characters.json"),
]);
const catalog = publishCatalog({ bank, additionalBank, campaigns, scenarios, manifest, characters: registry.characters });
const endingArtwork = await readJson("assets/challenge-endings/artwork.json");
if (!/^[a-z][a-z0-9-]*\.png$/.test(endingArtwork.file)) throw new Error("Invalid ending artwork filename");
const endingImage = await readFile(new URL(`assets/challenge-endings/${endingArtwork.file}`, root));
validateEndingArtwork(endingArtwork, endingImage, catalog.scenarios.map(scenario => scenario.id));
catalog.endingArtwork = endingArtwork;
const sceneCatalog = await readJson("content/scene-catalog.json");
validateSceneReferences(sceneCatalog, catalog.scenarios);
catalog.sceneCatalog = sceneCatalog;
const portraits = await Promise.all(catalog.characters.map(async ({ portrait }) => ({
  portrait,
  data: await readFile(new URL(`assets/characters/${portrait}`, root)),
})));

await mkdir(dist, { recursive: true });
const files = (await readdir(new URL("src/", root))).filter(file => file.endsWith(".ts"));
await Promise.all(files.map(async file => {
  if (file === "practice-results-validator.ts") {
    await writeFile(new URL("practice-results-validator.js", dist), browserValidator());
    return;
  }
  const source = await readFile(new URL(`src/${file}`, root), "utf8");
  const javascript = stripTypeScriptTypes(source).replace(/(from "\.\/[^"]+)\.ts"/g, '$1.js"');
  await writeFile(new URL(file.replace(/\.ts$/, ".js"), dist), javascript);
}));

function escapeHtml(value) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return value.replace(/[&<>"']/g, character => entities[character]);
}

const html = (await readFile(new URL("index.html", root), "utf8"))
  .replaceAll("{{siteTitle}}", () => escapeHtml(site.title))
  .replaceAll("{{wordmark}}", () => site.title === "Claude Exam Practice"
    ? '<img class="brand-lettering" src="./wordmark-adventure-blink.svg" alt="Claude Exam Practice">'
    : escapeHtml(site.title))
  .replaceAll("{{examTitle}}", () => escapeHtml(`${site.examCode} Practice Questions | ${site.title}`))
  .replaceAll("{{disclosure}}", () => escapeHtml(site.disclosure));
await Promise.all([
  ...portraits.map(({ portrait, data }) => writeFile(new URL(portrait, dist), data)),
  writeFile(new URL(endingArtwork.file, dist), endingImage),
  ...[16, 32, 64, 96, 128].map(size => cp(new URL(`assets/retro-pc-icons/icon-${size}.png`, root), new URL(`icon-${size}.png`, dist))),
  writeFile(new URL("index.html", dist), html),
  cp(new URL("styles.css", root), new URL("styles.css", dist)),
  cp(new URL("assets/about-me-flannel-green-v3.png", root), new URL("about-me-flannel-green-v3.png", dist)),
  ...["answer", "terminal", "lightbulb"].map(name => cp(
    new URL(`assets/benefits/${name}.svg`, root), new URL(`benefit-${name}.svg`, dist))),
  readFile(new URL("assets/benefits/lightbulb.svg", root), "utf8").then(svg =>
    writeFile(new URL("lightbulb-still.svg", dist), svg.replace(/\s*<style>[\s\S]*?<\/style>/, ""))),
  cp(new URL("assets/study-mode-icons.png", root), new URL("study-mode-icons.png", dist)),
  cp(new URL("assets/wordmark-adventure-blink.svg", root), new URL("wordmark-adventure-blink.svg", dist)),
  cp(new URL("assets/retro-pc-icons/retro-pc.png", root), new URL("retro-pc.png", dist)),
  cp(new URL("challenge.css", root), new URL("challenge.css", dist)),
  cp(new URL("../game/activity-icons.png", root), new URL("activity-icons.png", dist)),
  ...(await readdir(retroIcons)).filter(file => file.endsWith(".png"))
    .map(file => cp(new URL(file, retroIcons), new URL(file, dist))),
  writeFile(new URL("catalog.json", dist), JSON.stringify(catalog)),
]);
const questionCount = Object.values(catalog.practiceBanks).reduce((total, bank) => total + bank.questions.length, 0);
console.log(`Built ${site.title} with ${questionCount} questions and ${catalog.scenarios.length} ${catalog.scenarios.length === 1 ? "challenge" : "challenges"}.`);
