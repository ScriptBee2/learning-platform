import fs from "node:fs";
import { parseArgs } from "node:util";
import { generateProfileId } from "./profile-id.js";
import { MASCOT_TYPES } from "../js/core/mascot.js";

const USAGE = `node tools/new-profile.js --module <id,id,…|*> [--sprache de] [--typ hamster|nacho|fisch|schildkroete] [--maskottchen "Dr. Hermann"]`;

const { values } = parseArgs({
  options: {
    module: { type: "string" },
    sprache: { type: "string", default: "de" },
    typ: { type: "string", default: "hamster" },
    maskottchen: { type: "string", default: "Dr. Hermann" }
  }
});
if (!values.module) {
  console.error(USAGE);
  process.exit(1);
}

const catalog = JSON.parse(fs.readFileSync(new URL("../data/catalog.json", import.meta.url), "utf8"));
const module = values.module.split(",").map(id => id.trim());
const unknown = module.filter(id => id !== "*" && !catalog.module.some(modul => modul.id === id));
if (unknown.length > 0) {
  console.error(`Unknown module: ${unknown.join(", ")}`);
  process.exit(1);
}
if (!MASCOT_TYPES.includes(values.typ)) {
  console.error(`Unknown mascot: ${values.typ}`);
  process.exit(1);
}
if (!catalog.sprachen.includes(values.sprache)) {
  console.error(`Unknown language: ${values.sprache}`);
  process.exit(1);
}

let id, file;
do {
  id = generateProfileId();
  file = new URL(`../profiles/${id}.json`, import.meta.url);
} while (fs.existsSync(file));

const profile = { module, sprache: values.sprache, maskottchen: { typ: values.typ, name: values.maskottchen } };
fs.writeFileSync(file, JSON.stringify(profile, null, 2) + "\n");
console.log(id);
