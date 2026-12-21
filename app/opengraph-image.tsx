import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "AXIUMarket — Le marché de proximité en direct sur WhatsApp";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  let iconSrc: string | null = null;
  try {
    const iconData = await readFile(
      join(process.cwd(), "public/icons/icon-192x192.png"),
      "base64"
    );
    iconSrc = `data:image/png;base64,${iconData}`;
  } catch {
    iconSrc = null;
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background:
            "linear-gradient(135deg, #FFFFFF 0%, #E8FFFE 58%, #CEF4F2 100%)",
          color: "#432323",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
          }}
        >
          {iconSrc && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={iconSrc}
              alt="AXIUMarket"
              width={84}
              height={84}
              style={{
                borderRadius: "20px",
                border: "3px solid #E19F00",
              }}
            />
          )}
          <div
            style={{
              display: "flex",
              fontSize: "44px",
              fontWeight: 800,
              letterSpacing: "-0.02em",
            }}
          >
            <span style={{ color: "#432323" }}>AXIUM</span>
            <span style={{ color: "#E19F00", fontWeight: 400 }}>arket</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            maxWidth: "960px",
          }}
        >
          <div
            style={{
              fontSize: "62px",
              fontWeight: 900,
              lineHeight: 1.12,
              color: "#432323",
            }}
          >
            Le marché de votre ville au bout des doigts
          </div>
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.4,
              color: "#5A3333",
            }}
          >
            Découvrez les articles des boutiques locales et finalisez vos
            commandes en direct sur WhatsApp.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid rgba(67, 35, 35, 0.12)",
            paddingTop: "24px",
            fontSize: "24px",
            fontWeight: 700,
          }}
        >
          <span style={{ color: "#0D9488" }}>
            Boutiques locales · Produits vérifiés · Commande WhatsApp
          </span>
          <span style={{ color: "#E19F00" }}>market.axium.cc</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
