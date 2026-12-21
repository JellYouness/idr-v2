import type { StatsContent } from "@/lib/types";

type StatsSectionProps = { stats: StatsContent };

/**
 * A band of big figures that float past at different speeds, between two
 * lines of text sliding in opposite directions as the page scrolls.
 */
export function StatsSection({ stats }: StatsSectionProps) {
  const line = Array.from({ length: 4 }, () => stats.marquee.join("  ·  ")).join("  ·  ");
  // Each figure floats at its own depth and sits at its own height.
  const layout = [
    { speed: "1.35", className: "lg:mt-0" },
    { speed: "0.8", className: "lg:mt-40" },
    { speed: "1.15", className: "lg:mt-12" },
    { speed: "0.9", className: "lg:mt-56" },
  ];

  return (
    <section
      aria-label="In numbers"
      className="section-tone-dark relative overflow-hidden bg-background py-24 text-foreground md:py-36"
    >
      <div aria-hidden className="whitespace-nowrap">
        <p
          data-marquee="1"
          className="text-outline text-[clamp(3.5rem,11vw,10rem)] font-semibold uppercase leading-none tracking-tight"
        >
          {line}
        </p>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-14 px-6 py-20 md:px-10 lg:grid-cols-4 lg:py-28">
        {stats.items.map((item, i) => (
          <div key={item.label} data-speed={layout[i]?.speed ?? "1"} className={layout[i]?.className}>
            <p className="text-[clamp(3.5rem,8vw,7.5rem)] font-semibold leading-none tracking-tight">
              {item.prefix}
              {item.count !== undefined ? (
                <span data-count={item.count}>{item.count}</span>
              ) : (
                item.value
              )}
              {item.suffix}
            </p>
            <p className="mt-4 max-w-[16rem] text-xs font-medium uppercase tracking-[0.2em] text-muted">
              {item.label}
            </p>
          </div>
        ))}
      </div>

      <div aria-hidden className="whitespace-nowrap">
        <p
          data-marquee="-1"
          className="text-[clamp(3.5rem,11vw,10rem)] font-semibold uppercase leading-none tracking-tight text-foreground/90"
        >
          {line}
        </p>
      </div>
    </section>
  );
}
