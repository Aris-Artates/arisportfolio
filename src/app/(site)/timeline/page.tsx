import type { Metadata } from "next";
import { Deck } from "@/components/deck";
import { Maintenance } from "@/components/maintenance";
import { getMilestones, getRouteStatus } from "@/content/queries";

export async function generateMetadata(): Promise<Metadata> {
  const status = await getRouteStatus("/timeline");
  return {
    title: "Timeline",
    description: "What Aris Artates has done since 2021: study, video editing, QA and development.",
    ...(status?.state === "maintenance" && { robots: { index: false } }),
  };
}

export default async function TimelinePage() {
  const status = await getRouteStatus("/timeline");
  if (status?.state === "maintenance") return <Maintenance status={status} />;

  const milestones = await getMilestones();

  return (
    <>
      <h1 className="visually-hidden">Timeline</h1>
      <Deck
        entries={milestones.map(({ id, title, summary, startedOn, endedOn, photo }) => ({
          id,
          title,
          summary,
          startedOn,
          endedOn,
          photo,
        }))}
      />
    </>
  );
}
