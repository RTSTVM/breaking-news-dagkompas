import { createFileRoute } from "@tanstack/react-router";
import { PublicLiveTopic } from "@/components/PublicNews";
import { getPublicData } from "@/data/publicApi";

export const Route = createFileRoute("/live/$id")({
  loader: async ({ params, context }) => {
    const data = await context.queryClient.ensureQueryData({ queryKey: ["public-news"], queryFn: getPublicData });
    return { topic: data.live.find(item => item.id === params.id) ?? null };
  },
  head: ({ loaderData }) => {
    const topic = loaderData?.topic;
    const title = topic ? `${topic.title} - live updates | Breaking News` : "Live updates | Breaking News";
    const description = topic?.summary || "Volg het laatste nieuws over dit onderwerp met live updates van Breaking News.";
    return { meta: [
      { title }, { name: "description", content: description },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    ] };
  },
  component: LivePage,
});

function LivePage() {
  const { id } = Route.useParams();
  return <PublicLiveTopic id={id} />;
}
