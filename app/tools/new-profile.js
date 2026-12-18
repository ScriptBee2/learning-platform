// Creates a profile (profiles/<id>.json) with a fresh id and prints the id.
// Fields as the app reads them (js/core/profile.js): modules, language, mascot { type, name }.
// Without --name the app calls the figure after its kind (mascot.name.<type>).
import fs from "node:fs";
import { parseArgs } from "node:util";
import { generateProfileId } from "./profile-id.js";
import { MASCOT_TYPES } from "../js/core/mascot.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/catalog.json", import.meta.url), "utf8"));
const USAGE = `npm run new-profile -- --modules <id,id,…|*> [--language ${catalog.languages.join("|")}] [--type ${MASCOT_TYPES.join("|")}] [--name "<mascot name>"]`;

const { values } = parseArgs({
  options: {
    modules: { type: "string" },
    language: { type: "string", default: catalog.defaultLanguage },
    type: { type: "string", default: "hamster" },
    name: { type: "string", default: "" },
  },
});
function fail(message) {
  console.error(message);
  process.exit(1);
}
if (!values.modules) fail(USAGE);

const modules = values.modules.split(",").map(id => id.trim()).filter(Boolean);
const unknown = modules.filter(id => id !== "*" && !catalog.modules.some(entry => entry.id === id));
if (unknown.length > 0) fail(`Unknown module: ${unknown.join(", ")}`);
if (!MASCOT_TYPES.includes(values.type)) fail(`Unknown mascot: ${values.type}`);
if (!catalog.languages.includes(values.language)) fail(`Unknown language: ${values.language}`);

let id, file;
do {
  id = generateProfileId();
  file = new URL(`../profiles/${id}.json`, import.meta.url);
} while (fs.existsSync(file));

const profile = { modules, language: values.language, mascot: { type: values.type, name: values.name.trim() } };
fs.writeFileSync(file, JSON.stringify(profile, null, 2) + "\n");
console.log(id);
