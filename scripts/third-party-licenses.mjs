// Genera public/third-party-licenses.txt con los avisos de las dependencias que van en el bundle.
// MIT, ISC, BSD y Apache-2.0 exigen conservar el copyright y la licencia al distribuir.
import { execSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const byLicense = JSON.parse(
  execSync("pnpm licenses list --prod --json", { encoding: "utf8", maxBuffer: 20_000_000 }),
);

const entries = Object.values(byLicense)
  .flat()
  .flatMap((pkg) =>
    pkg.paths.map((path, i) => {
      const files = readdirSync(path).filter((f) => /^(licen[cs]e|notice|copying)/i.test(f));
      const text = files.map((f) => readFileSync(join(path, f), "utf8").trim()).join("\n\n");
      return {
        id: `${pkg.name}@${pkg.versions[i] ?? pkg.versions[0]}`,
        license: pkg.license,
        text: text || `No license file in the package. Author: ${pkg.author ?? "unknown"}. ${pkg.homepage ?? ""}`,
      };
    }),
  )
  .sort((a, b) => a.id.localeCompare(b.id));

const body = entries.map((e) => `${"=".repeat(72)}\n${e.id} (${e.license})\n\n${e.text}\n`).join("\n");
writeFileSync(
  "public/third-party-licenses.txt",
  `Third-party software included in Movements\n\n${body}`.replace(/\r\n/g, "\n"),
);
console.log(`${entries.length} packages, ${entries.filter((e) => e.text.startsWith("No license file")).length} without license file`);
