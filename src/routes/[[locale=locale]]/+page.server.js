import {
  getUpcomingEvents,
  getNewsForIndex,
  pageMeta
} from "~/contentData.server.js";

export function load({ params, url }) {
  const locale = params.locale ?? "ja";
  const title =
    locale === "ja"
      ? "Follow The Bass — 360°スタイルのベースミュージックイベント"
      : "Follow The Bass — 360° Bass Music Events in Tokyo & Beyond";
  const description =
    locale === "ja"
      ? "Follow The Bassは、東京を中心に360°スタイルのベースミュージックイベントを企画・制作します。"
      : "Follow The Bass produces 360°-style bass music events in Tokyo and beyond.";

  return {
    locale,
    events: getUpcomingEvents(locale),
    news: getNewsForIndex(locale),
    meta: pageMeta({
      title,
      description,
      locale,
      url
    })
  };
}
