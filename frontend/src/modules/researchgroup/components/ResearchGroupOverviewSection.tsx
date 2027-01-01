import { type ResearchGroupDetail } from '@/modules/researchgroup/types/researchGroup';

type ResearchGroupOverviewSectionProps = Readonly<{
  group: ResearchGroupDetail;
}>;

export function ResearchGroupOverviewSection({ group }: ResearchGroupOverviewSectionProps) {
  return (
    <section>
      <h1 className="text-display">{group.name}</h1>
      {group.description && (
        <p className="mt-2 max-w-3xl text-base text-muted-foreground">{group.description}</p>
      )}
    </section>
  );
}
