import {
  getUpcomingEvents,
  getNewsForIndex,
  pageMeta
} from "~/contentData.server.js";

export function load({ params, url }) {
  const locale = params.locale ?? "ja";
  const title =
    locale === "ja"
      ? "Follow The Bass — 360°スタイルのドラムンベースイベント"
      : "Follow The Bass — 360° Drum & Bass Events in Tokyo & Beyond";
  const description =
    locale === "ja"
      ? "Follow The Bassは、東京を中心に360°スタイルのドラムンベースイベントを企画・制作します。"
      : "Follow The Bass produces 360°-style drum & bass events in Tokyo and beyond.";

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
