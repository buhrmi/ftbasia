import { error } from "@sveltejs/kit";
import { getArtistIndex, getProfile, getTaggedNews, pageMeta } from "~/contentData.server.js";

export function load({ params, url }) {
  const locale = params.locale ?? "ja";
  const profile = getProfile("event", params.slug, locale);
  if (!profile) error(404, "Event not found");

  return {
    locale,
    profile,
    artists: getArtistIndex(locale),
    news: getTaggedNews("event", profile.slug, locale),
    meta: pageMeta({
      title: profile.name,
      description: profile.bio,
      locale,
      url
    })
  };
}
