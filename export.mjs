import { build } from "esbuild";
import fs from "node:fs";
const result = await build({
  entryPoints: ["offline.jsx"],
  bundle: true,
  minify: true,
  write: false,
  define: { "process.env.NODE_ENV": '"production"' },
});
fs.writeFileSync(
  "index.html",
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Axle</title><style>' +
    fs.readFileSync("app/style.css", "utf8") +
    '</style><div id="root"></div><script>' +
    result.outputFiles[0].text.replaceAll("</script", "<\\/script") +
    "</script></html>",
);
