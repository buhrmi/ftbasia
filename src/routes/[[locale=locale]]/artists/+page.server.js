import { getArtistIndex, pageMeta } from "~/contentData.server.js";

export function load({ params, url }) {
  const locale = params.locale ?? "ja";
  const title = locale === "ja" ? "アーティスト" : "Artists";

  return {
    locale,
    artists: getArtistIndex(locale),
    meta: pageMeta({
      title: `${title} — Follow The Bass`,
      description:
        locale === "ja"
          ? "Follow The Bassの360°スタイルのベースミュージックイベントを彩るアーティストのプロフィール。"
          : "Meet the artists featured in Follow The Bass 360° bass music events.",
      locale,
      url
    })
  };
}
