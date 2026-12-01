import { pageMeta } from "~/contentData.server.js";

export function load({ params, url }) {
  const locale = params.locale ?? "ja";
  const title =
    locale === "ja"
      ? "会場パートナー — 360°ドラムンベースイベント"
      : "360° Drum & Bass Venue Partnerships";

  return {
    locale,
    meta: pageMeta({
      title: `${title} — Follow The Bass`,
      description:
        locale === "ja"
          ? "Follow The Bassの360°スタイルのドラムンベースイベントを、あなたの会場で。会場パートナーについてご相談ください。"
          : "Host a Follow The Bass 360°-style drum & bass event. Explore a venue partnership.",
      locale,
      url
    })
  };
}
