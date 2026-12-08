// Builds the site into .next-test, fills in contact.php with test settings and serves it with PHP.
import { execSync, spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

execSync("node scripts/make-images.mjs && npx next build && node scripts/fix-segment-files.mjs", { stdio: "inherit" });

const file = ".next-test/contact.php";
writeFileSync(
  file,
  readFileSync(file, "utf8")
    // Google's public test secret: accepts every token.
    .replace(/define\('RECAPTCHA_SECRET_KEY', '[^']*'\)/, "define('RECAPTCHA_SECRET_KEY', '6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe')")
    .replace(/define\('RECIPIENT_EMAIL', '[^']*'\)/, "define('RECIPIENT_EMAIL', 'leads@example.test')")
    .replace(/define\('SITE_DOMAIN', '[^']*'\)/, "define('SITE_DOMAIN', 'example.test')"),
);

const php = process.env.PHP_BIN ?? (process.platform === "win32" ? "C:/php/php.exe" : "php");
const settings = ["SMTP=127.0.0.1", "smtp_port=2525", "sendmail_from=noreply@example.test"];
if (process.platform === "win32") settings.push(`extension_dir=${php.replace(/php\.exe$/i, "ext")}`, "extension=openssl");
const server = spawn(php, [...settings.flatMap((s) => ["-d", s]), "-S", "localhost:3100", "-t", ".next-test"], { stdio: "inherit" });
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => server.kill());
server.on("exit", (code) => process.exit(code ?? 0));
