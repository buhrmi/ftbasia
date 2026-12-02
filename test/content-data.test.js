import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "bun:test";
import { fileURLToPath } from "node:url";
import {
  getNews,
  getNewsForIndex,
  getArtistIndex,
  getPastEvents,
  getUpcomingEvents,
  getProfile,
  getTaggedNews
} from "../src/contentData.server.js";
import { parseLocale } from "../src/params/locale.js";

const contentDirectory = fileURLToPath(new URL("../src/content/", import.meta.url));

describe("file-backed content", () => {
  test("accepts only supported explicit locales", () => {
    expect(parseLocale("en")).toBe("en");
    expect(parseLocale("ja")).toBe("ja");
    expect(parseLocale("fr")).toBeUndefined();
  });

  test("loads news in both locales with category, links, and artist tags", () => {
    const english = getNewsForIndex("en");
    const japanese = getNewsForIndex("ja");
    expect(english).toHaveLength(7);
    expect(japanese).toHaveLength(7);
    expect(english.map((article) => article.category)).toEqual([
      "feature",
      "event",
      "event",
      "announcement",
      "release",
      "interview",
      "release"
    ]);
    expect(english.map((article) => article.slug)).toContain(
      "bass2face-thursday-clash-chamba-da-nang"
    );
    expect(getNews("en", "gridline-ai-generated-daw")?.title).toBe(
      "Don't let AI generate your music, use this AI generated DAW instead"
    );

    const interview = getNews("en", "stefan-opens-up-after-8-years-in-tokyo");
    expect(interview?.tags.map(({ type, slug }) => ({ type, slug }))).toEqual([
      { type: "artist", slug: "stefan" }
    ]);
    expect(interview?.url).toBe("/en/news/stefan-opens-up-after-8-years-in-tokyo");
  });

  test("includes the 06S anniversary flyer, lineup, and ticket link", () => {
    const slug = "06s-25th-anniversary-at-womb";
    const english = getNews("en", slug);
    const japanese = getNews("ja", slug);
    const event = getProfile("event", slug, "en");
    const englishContent = readFileSync(join(contentDirectory, `news/${slug}/en.md`), "utf8");
    const japaneseContent = readFileSync(join(contentDirectory, `news/${slug}/ja.md`), "utf8");

    expect(english?.category).toBe("event");
    expect(english?.published_at).toBe("2026-11-05");
    expect(english?.tags.map(({ type, slug: tagSlug }) => ({ type, slug: tagSlug }))).toEqual([
      { type: "event", slug },
      { type: "artist", slug: "dj-aki" },
      { type: "artist", slug: "yellock" }
    ]);
    expect(japanese?.category).toBe("event");
    expect(event?.name).toBe("06S 25th Anniversary at WOMB");
    expect(event?.starts_at).toBe("2026-11-06");
    expect(event?.timezone).toBe("Asia/Tokyo");
    expect(event?.performers).toContain("Friction");
    expect(event?.links[0].url).toBe("https://womb.zaiko.io/en/e/womb110626");
    expect(getTaggedNews("event", slug, "en")).toHaveLength(1);
    expect(englishContent).toContain("Friday, November 6, 2026");
    expect(englishContent).toContain("https://womb.zaiko.io/en/e/womb110626");
    expect(englishContent).toContain("Friction");
    expect(englishContent).toContain("DJ AKi");
    expect(japaneseContent).toContain("2026年11月6日（金）");
    expect(japaneseContent).toContain("https://womb.zaiko.io/en/e/womb110626");
    expect(existsSync(join(contentDirectory, `news/${slug}/og.png`))).toBe(true);
  });

  test("includes the Bass2Face event, researched Chamba tag, and flyer", () => {
    const slug = "bass2face-thursday-clash-chamba-da-nang";
    const english = getNews("en", slug);
    const japanese = getNews("ja", slug);
    const chamba = getProfile("artist", "chamba", "en");
    const event = getProfile("event", slug, "en");
    const englishContent = readFileSync(join(contentDirectory, `news/${slug}/en.md`), "utf8");
    const japaneseContent = readFileSync(join(contentDirectory, `news/${slug}/ja.md`), "utf8");

    expect(english?.category).toBe("event");
    expect(english?.published_at).toBe("2026-11-05");
    expect(english?.tags.map(({ type, slug: tagSlug }) => ({ type, slug: tagSlug }))).toEqual([
      { type: "event", slug },
      { type: "artist", slug: "chamba" }
    ]);
    expect(japanese?.tags.map(({ type }) => type)).toEqual(["event", "artist"]);
    expect(event?.name).toBe("Thursday Clash: UK Takeover");
    expect(event?.starts_at).toBe("2026-11-05T22:00:00+07:00");
    expect(event?.timezone).toBe("Asia/Ho_Chi_Minh");
    expect(event?.location).toContain("Da Nang");
    expect(event?.performers).toContain("CHAMBA");
    expect(event?.links[0].url).toBe("https://likdo.asia/event/3082/");
    expect(getTaggedNews("event", slug, "en")).toHaveLength(1);
    expect(chamba?.name).toBe("CHAMBA");
    expect(chamba?.bio).toContain("UKF label spotlight");
    expect(chamba?.sources.some(({ url }) => url === "https://ukf.com/read/label-spotlight-yamatai/")).toBe(
      true
    );
    expect(englishContent).toContain("Thursday, November 5");
    expect(englishContent).toContain("https://likdo.asia/event/3082/");
    expect(englishContent).toContain("100,000 VND presale");
    expect(japaneseContent).toContain("11月5日（木）");
    expect(japaneseContent).toContain("https://likdo.asia/event/3082/");
    expect(existsSync(join(contentDirectory, `news/${slug}/og.png`))).toBe(true);
  });

  test("localizes artist profiles and media", () => {
    const stefan = getProfile("artist", "stefan", "ja");
    const stefanEnglish = getProfile("artist", "stefan", "en");
    expect(stefan?.name).toBe("Stefan");
    expect(stefanEnglish?.name).toBe("Stefan");
    expect(stefan?.role).toBe("アーティスト・創設者");
    expect(stefan?.bio).toContain("ウェブ開発者");
    expect(stefan?.media.every(({ alt }) => alt.includes("Stefan"))).toBe(true);
    expect(stefan?.links.some(({ url }) => url === "https://github.com/buhrmi")).toBe(true);
    expect(stefan?.links.some(({ url }) => url === "https://x.com/stefankatakana")).toBe(true);
    expect(stefan?.links.some(({ url }) => url === "https://www.instagram.com/stefankatakana")).toBe(
      true
    );
    expect(stefan?.interview).toEqual([]);
    expect(stefan?.media.map(({ kind }) => kind)).toEqual(["tiktok", "video", "image"]);
    expect(getProfile("artist", "stefan", "en")?.bio).toContain("web developer");
    expect(stefan?.slug).toBe("stefan");
    expect(stefanEnglish?.slug).toBe("stefan");
    expect(existsSync(join(contentDirectory, "artists/stefan.jpg"))).toBe(true);
    expect(getProfile("artist", "danangbassman", "en")).toBeUndefined();
    expect(getProfile("artist", "allen-mock", "en")?.links[0].url).toBe(
      "https://allenmock.bandcamp.com/"
    );
  });

  test("lists artists with localized profile URLs", () => {
    const english = getArtistIndex("en");
    const japanese = getArtistIndex("ja");
    expect(english).toHaveLength(6);
    expect(english.map(({ slug }) => slug)).toContain("stefan");
    expect(english.find(({ slug }) => slug === "stefan")?.url).toBe(
      "/en/artists/stefan"
    );
    expect(japanese.find(({ slug }) => slug === "stefan")?.url).toBe(
      "/artists/stefan"
    );
  });

  test("uses Stefan as the artist name in both locales", () => {
    for (const locale of ["ja", "en"]) {
      const profile = getProfile("artist", "stefan", locale);
      expect(profile?.name).toBe("Stefan");
      expect(profile?.media.every(({ alt }) => alt.includes("Stefan"))).toBe(true);
      expect(getTaggedNews("artist", "stefan", locale)).toHaveLength(1);
    }
    expect(existsSync(join(contentDirectory, "artists/stefan.jpg"))).toBe(true);
    expect(getProfile("artist", "buhrmi", "en")).toBeUndefined();
  });

  test("describes Stefan's current work and artistic restart", () => {
    const english = getProfile("artist", "stefan", "en").bio;
    const japanese = getProfile("artist", "stefan", "ja").bio;
    expect(english).toContain("web developer, DJ, and event producer");
    expect(english).toContain("supporting the bass music movement");
    expect(english).toContain("COVID-19 pandemic");
    expect(english).toContain("mobile DJ rig");
    expect(english).toContain("Da Nang");
    expect(english).toContain("360° bass music experience");
    expect(english).toContain("other DJs to take the center spot");
    expect(japanese).toContain("Stefan");
    expect(japanese).toContain("ウェブ開発者として働きながら");
    expect(japanese).toContain("COVID-19のパンデミック後");
    expect(japanese).toContain("機内持ち込みできるモバイルDJ機材");
    expect(japanese).toContain("ダナン");
    expect(japanese).toContain("ミーケービーチから");
    expect(japanese).toContain("360°スタイルのベースミュージック体験");
    expect(japanese).toContain("ほかのDJにも中心でプレイする機会");
    for (const bio of [english, japanese]) {
      expect(bio).toContain("Twitch");
      expect(bio).toContain("YouTube");
      expect(bio).not.toContain("New Sound For Japan");
      expect(bio).toContain("Follow The Bass");
    }
  });

  test("keeps Stefan's expanded interview details in the news article", () => {
    const english = readFileSync(
      join(contentDirectory, "news/stefan-opens-up-after-8-years-in-tokyo/en.md"),
      "utf8"
    );
    const japanese = readFileSync(
      join(contentDirectory, "news/stefan-opens-up-after-8-years-in-tokyo/ja.md"),
      "utf8"
    );
    expect(english).toContain("New Sound For Japan");
    expect(english).toContain("working as a web developer in Japan");
    expect(english).toContain("After the COVID-19 pandemic");
    expect(english).toContain("fits in my carry-on");
    expect(english).toContain("other DJs, too");
    expect(english).toContain("Tokyo Bass Music");
    expect(english).toContain("live on Twitch");
    expect(english).not.toContain("buhrmi");
    expect(english).toContain("**Stefan:**");
    expect(english).toContain("/en/artists/stefan");
    expect(japanese).toContain("New Sound For Japan");
    expect(japanese).toContain("ウェブ開発者として働きながら");
    expect(japanese).toContain("COVID-19のパンデミック後");
    expect(japanese).toContain("機内持ち込みできるモバイルDJ機材");
    expect(japanese).toContain("ほかのDJにも中心でプレイする機会");
    expect(japanese).not.toContain("Stefan");
    expect(japanese).toContain("Tokyo Bass Music");
    expect(japanese).toContain("Twitchでライブ配信");
    expect(japanese).not.toContain("buhrmi");
    expect(japanese).toContain("**ステファン:**");
    expect(japanese).toContain("/artists/stefan");
  });

  test("includes event details and tagged news on the event profile", () => {
    const event = getProfile("event", "tokyo-bass-conference", "ja");
    expect(event?.name).toBe("Tokyo Bass Conference feat. Far Too Loud");
    expect(event?.starts_at).toBe("2016-01-23T22:00:00+09:00");
    expect(event?.performers).toEqual(["Far Too Loud"]);
    expect(event?.work[0].title).toBe("ブッキング");
    expect(event?.flyer).toBe("2016-far-too-loud.jpg");
    expect(event?.links[0].url).toBe("https://www.facebook.com/TokyoBassMusic/");
    expect(getTaggedNews("artist", "stefan", "en")).toHaveLength(1);
    expect(getTaggedNews("artist", "stefan", "ja")).toHaveLength(1);
    expect(getProfile("event", "tokyo-bass-conference", "en")?.description).toContain(
      "booking process"
    );
  });

  test("lists past events with localized event links", () => {
    const asOf = new Date("2026-11-05T06:42:00.000Z");
    const english = getPastEvents("en", asOf);
    const japanese = getPastEvents("ja", asOf);
    expect(english).toHaveLength(1);
    expect(english[0].flyer).toBe("2016-far-too-loud.jpg");
    expect(english[0].url).toBe("/en/events/tokyo-bass-conference");
    expect(japanese[0].url).toBe("/events/tokyo-bass-conference");
  });

  test("lists upcoming events in start order", () => {
    const events = getUpcomingEvents("en", new Date("2026-11-05T06:42:00.000Z"));
    expect(events.map(({ slug }) => slug)).toEqual([
      "bass2face-thursday-clash-chamba-da-nang",
      "06s-25th-anniversary-at-womb"
    ]);
    expect(events[0].url).toBe("/en/events/bass2face-thursday-clash-chamba-da-nang");
    expect(events[1].flyer).toBe("06s-25th-anniversary-at-womb.png");
  });

  test("loads every profile in both locales", () => {
    for (const [type, directory] of [
      ["artist", "artists"],
      ["event", "events"]
    ]) {
      for (const filename of readdirSync(join(contentDirectory, directory))) {
        if (!filename.endsWith(".yml")) continue;
        const slug = filename.replace(/\.yml$/, "");
        expect(getProfile(type, slug, "ja")).toBeDefined();
        expect(getProfile(type, slug, "en")).toBeDefined();
      }
    }
  });

  test("returns no record for invalid or missing slugs", () => {
    expect(getNews("en", "../secret")).toBeUndefined();
    expect(getProfile("artist", "missing-artist", "en")).toBeUndefined();
    expect(getProfile("event", "missing-event", "ja")).toBeUndefined();
  });
});
