type NameTileProps = Readonly<{ name: string }>;

/** Square with the first letters of a project or a group. Decorative: the name goes next to it. */
export function NameTile({ name }: NameTileProps) {
  return (
    <span
      aria-hidden
      className="grid size-9 shrink-0 place-items-center rounded-md bg-secondary text-[0.8125rem] font-semibold text-secondary-foreground"
    >
      {name.trim().slice(0, 2)}
    </span>
  );
}
