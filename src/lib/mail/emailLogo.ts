import fs from "node:fs";
import path from "node:path";

/**
 * Returns a CID attachment for embedding logo in email HTML:
 * <img src="cid:aurumlogo@aurum" />
 *
 * Place your file at: src/assets/email-logo.png
 */
export function getEmailLogoAttachment() {
  const logoPath = path.join(process.cwd(), "src", "assets", "email-logo.png");

  if (!fs.existsSync(logoPath)) return null;

  const content = fs.readFileSync(logoPath);

  return {
    filename: "aurum-logo.png",
    content,
    contentType: "image/png",
    cid: "aurumlogo@aurum",
  } as const;
}