import { fileURLToPath } from "node:url";
import QRCode from "qrcode";
import siteMeta from "../content/site-meta.json" with { type: "json" };

const siteUrl = process.env.SITE_URL ?? siteMeta.siteUrl;

const options = {
  type: "svg",
  margin: 1,
  width: 256,
  errorCorrectionLevel: "M",
  color: {
    dark: "#1f2923",
    light: "#fffdf8",
  },
};

for (const [file, url] of [
  ["site-qr.svg", siteUrl],
  ["site-qr-en.svg", new URL("/en/", siteUrl).href],
]) {
  await QRCode.toFile(fileURLToPath(new URL(`../public/${file}`, import.meta.url)), url, options);
  console.log(`Generated ${file} for ${url}`);
}
