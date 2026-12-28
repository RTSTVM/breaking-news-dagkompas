import { describe, expect, it } from "vitest";
import { amsTime, buildPublicData } from "@/data/publicApi";

const n = (id: string, score: number, at: string, rubriek = "Economie") => ({ id, headline_nl: id, rubriek, score, verified_at: at, sources: [{ name: "BBC", url: "https://bbc.com" }] });
const now = Date.parse("2026-11-25T12:00:00Z");

describe("Public news data", () => {
  it("shows times in Europe/Amsterdam", () => { expect(amsTime("2026-11-25T03:03:00Z")).toBe("04:03"); });
  it("top news = 4 highest scores of last 24h", () => {
    const d = buildPublicData({ news: [n("a", 1, "2026-11-25T11:00Z"), n("b", 9, "2026-11-24T10:00Z"), n("c", 5, "2026-11-25T10:00Z"), n("d", 4, "2026-11-25T09:00Z"), n("e", 3, "2026-11-25T08:00Z"), n("f", 2, "2026-11-25T07:00Z")] }, {}, now);
    expect(d.topNews.map(i => i.id)).toEqual(["c", "d", "e", "f"]);
  });
  it("videos: newest 6 by produced_at, duration m:ss", () => {
    const v = (h: number, d: number) => ({ cluster_id: `v${h}`, headline_nl: "x", duration_s: d, video_url: "https://x/v.mp4", thumb_url: "https://x/t.jpg", produced_at: `2026-11-25T0${h}:00:00Z` });
    const out = buildPublicData({}, { videos: [v(1, 5), v(7, 31), v(3, 65), v(2, 0), v(5, 600), v(4, 1), v(6, 59)] }, now).latestVideos;
    expect(out.map(i => i.id.split("-")[0])).toEqual(["v7", "v6", "v5", "v4", "v3", "v2"]);
    expect(out.map(i => i.duration)).toEqual(["0:31", "0:59", "10:00", "0:01", "1:05", "0:00"]);
  });
  it("everything from the feed is verified", () => {
    expect(buildPublicData({ news: [n("a", 1, "2026-11-25T11:00Z")] }, {}, now).latest[0]?.status).toBe("geverifieerd");
  });
  it("live topics: updates, video, sources and Amsterdam dates", () => {
    const live = { topics: [{ id: "de-aanval-op-cuba", title: "De aanval op Cuba", since: "2026-12-28T08:00:00Z", updated: "2026-12-28T13:09:00Z", summary: "Wat we weten", count: 2, updates: [
      { cluster_id: "c1", time: "2026-12-28T13:09:00Z", headline: "Nieuwe update", text: "Tekst", sources: [{ name: "AFP", url: "https://afp.com" }], kind: "update" },
      { cluster_id: "c2", time: "2026-12-26T23:30:00Z", headline: "Video-update", text: "", sources: [], kind: "video", video_url: "https://x/v.mp4", thumb_url: "https://x/t.jpg", duration_s: 35 },
    ] }] };
    const d = buildPublicData({}, {}, now, {}, live);
    expect(d.live[0]?.title).toBe("De aanval op Cuba");
    expect(d.live[0]?.updates.map(u => u.time)).toEqual(["14:09", "00:30"]);
    expect(d.live[0]?.updates.map(u => u.day)).toEqual(["maandag 28 december", "zondag 27 december"]);
    expect(d.live[0]?.updates[1]?.duration).toBe("0:35");
    expect(d.live[0]?.updates[1]?.videoUrl).toBe("https://x/v.mp4");
    expect(d.live[0]?.updates[0]?.sources[0]?.name).toBe("AFP");
    expect(buildPublicData({}, {}, now).live).toEqual([]);
  });
  it("show: only when video and thumb exist, duration m:ss, Dutch date", () => {
    const v = { show: { date: "2026-11-25", title: "Breaking News - de uitzending", duration_s: 244, video_url: "https://x/s.mp4", thumb_url: "https://x/s.jpg" } };
    const s = buildPublicData({}, v, now).show;
    expect(s?.title).toBe("Breaking News - de uitzending");
    expect(s?.duration).toBe("4:04");
    expect(s?.date).toBe("woensdag 25 november 2026");
    expect(buildPublicData({}, {}, now).show).toBeNull();
    expect(buildPublicData({}, { show: { title: "x" } }, now).show).toBeNull();
  });
});
