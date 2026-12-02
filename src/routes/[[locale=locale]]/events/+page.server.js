import { getPastEvents, pageMeta } from "~/contentData.server.js";

export function load({ params, url }) {
  const locale = params.locale ?? "ja";
  const title = locale === "ja" ? "過去のイベント" : "Past events";

  return {
    locale,
    events: getPastEvents(locale),
    meta: pageMeta({
      title: `${title} — Follow The Bass`,
      description:
        locale === "ja"
          ? "Follow The Bassが東京を中心に開催する360°スタイルのベースミュージックイベント。フライヤーや出演者情報をご覧ください。"
          : "Flyers and lineups from Follow The Bass 360° bass music events in Tokyo and beyond.",
      locale,
      url
    })
  };
}
