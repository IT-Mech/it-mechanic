import * as esbuild from "esbuild";
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

await esbuild.build({
  entryPoints: ["src/motion.js"],
  outfile: "docs/js/motion.js",
  bundle: true,
  format: "esm",
  minify: true,
  legalComments: "none",
  target: ["es2020"],
  define: {
    "process.env.NODE_ENV": '"production"'
  },
  banner: {
    js: "/*! Motion (https://motion.dev) © Matt Perry, MIT License. Tree-shaken self-hosted build for itmech.nz. */"
  }
});

var source = readFileSync("docs/js/motion.js");
var gzip = gzipSync(source);
console.log("docs/js/motion.js " + source.length + " bytes, gzip " + gzip.length + " bytes");

if (gzip.length > 20000) {
  console.error("Motion bundle is larger than 20kb gzip.");
  process.exit(1);
}
