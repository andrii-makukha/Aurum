import fs from "node:fs";
import path from "node:path";

export const EMAIL_LOGO_CID = "aurumlogo@aurum";

// Cache in module scope (warm serverless instances)
let cachedLogo: Buffer | null = null;
let cachedPath: string | null = null;

function findLogoPath(): string | null {
  // Best option for Vercel: put file in /public
  const publicPath = path.join(process.cwd(), "public", "email-logo.png");
  if (fs.existsSync(publicPath)) return publicPath;

  // Dev fallback (works locally; can fail if not bundled)
  const srcPath = path.join(process.cwd(), "src", "assets", "email-logo.png");
  if (fs.existsSync(srcPath)) return srcPath;

  return null;
}

/**
 * Returns a CID attachment for embedding logo in email HTML:
 * <img src="cid:aurumlogo@aurum" />
 *
 * Recommended (Vercel-safe):
 *   public/email-logo.png
 *
 * Dev fallback:
 *   src/assets/email-logo.png
 */
export function getEmailLogoAttachment() {
  if (!cachedLogo) {
    const p = findLogoPath();
    if (!p) return null;

    cachedPath = p;
    cachedLogo = fs.readFileSync(p);
  }

  // Safety: if file is empty (shouldn't happen), return null
  if (!cachedLogo || cachedLogo.length === 0) return null;

  return {
    filename: "aurum-logo.png",
    content: cachedLogo,
    contentType: "image/png",
    cid: EMAIL_LOGO_CID,
  } as const;
}

/**
 * Optional helper (for debugging in dev):
 * lets you see which path is being used.
 */
export function getEmailLogoPathDebug() {
  if (process.env.NODE_ENV === "production") return undefined;
  return cachedPath ?? findLogoPath() ?? undefined;
}