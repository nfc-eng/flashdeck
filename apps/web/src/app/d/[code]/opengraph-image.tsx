import { ImageResponse } from "next/og";

import { cardsInDeck, shareByCode } from "@flashdeck/db";
import { database } from "@/server/db";

import { themeInk, themePaper } from "../../manifest";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image(props: { params: Promise<{ code: string }> }) {
  const { code } = await props.params;
  const share = await shareByCode(await database(), code);
  const count = share ? (await cardsInDeck(await database(), share.deck_id)).length : 0;
  const title = share && !share.revoked_at ? share.title : "Flashdeck";
  return new ImageResponse(
    <div
      style={{
        background: themePaper,
        color: themeInk,
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 80,
      }}
    >
      <div style={{ fontSize: 28, letterSpacing: 0 }}>Flashdeck</div>
      <div style={{ fontSize: 72, marginTop: 16 }}>{title}</div>
      <div style={{ fontSize: 32, marginTop: 24 }}>{`${count} cards`}</div>
    </div>,
    size,
  );
}
