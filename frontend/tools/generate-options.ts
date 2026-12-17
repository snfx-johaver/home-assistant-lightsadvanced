import { readFileSync,writeFileSync } from "node:fs";
import { CARD_SCHEMA } from "../src/card-schema.ts";

const path=new URL("../../README.md",import.meta.url);
const readme=readFileSync(path,"utf8");
const rows=CARD_SCHEMA.map(field=>`| \`${field.path}\` | \`${JSON.stringify(field.default).replaceAll("|","&#124;")}\` | ${field.control} | ${field.label.en} / ${field.label.nl} |`).join("\n");
const table=`<!-- card-options:start -->\n| Option | Default | Editor | Label EN / NL |\n|---|---|---|---|\n${rows}\n<!-- card-options:end -->`;
writeFileSync(path,readme.replace(/<!-- card-options:start -->[\s\S]*<!-- card-options:end -->/,table));
