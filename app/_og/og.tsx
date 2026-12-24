import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const file = (name: string) => readFile(join(process.cwd(), "app/_og", name));

// next/og can't read woff2 or variable fonts, so this is one weight as a ttf.
async function options() {
  return { ...ogSize, fonts: [{ name: "Allo", data: await file("allo-400.ttf"), weight: 400 as const }] };
}

/** The share image most pages use: the site name, a title and a line of context. */
export async function renderOg(title: string, kicker: string) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#12131a",
          color: "#ffffff",
          fontFamily: "Allo",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, opacity: 0.8 }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: "#a3b2ff" }} />
          Miguel Batalha
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 30, color: "#a3b2ff" }}>{kicker}</div>
          <div style={{ fontSize: 68, lineHeight: 1.12, letterSpacing: -1.5, maxWidth: 980, textWrap: "balance" }}>
            {title}
          </div>
        </div>
      </div>
    ),
    await options()
  );
}

/** The Effort Keeper page's share image: the name over the island. */
export async function renderEffortKeeperOg() {
  const island = `data:image/jpeg;base64,${(await file("island.jpg")).toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "48px 64px 0",
          background: "#ffffff",
          color: "#1a1f3c",
          fontFamily: "Allo",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
          <div style={{ fontSize: 84, letterSpacing: -1.7 }}>Effort Keeper</div>
          <div style={{ fontSize: 32, color: "#5a5f7d" }}>Miguel Batalha</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={island} width={1072} height={468} style={{ marginTop: 28, borderRadius: "24px 24px 0 0" }} />
      </div>
    ),
    await options()
  );
}
