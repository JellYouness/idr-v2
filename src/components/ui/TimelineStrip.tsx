import type { CSSProperties } from "react";

/**
 * A two-track edit timeline drawn as rounded gradient clips. As the page
 * scrolls (ScrollFx), the clips are laid in one after another and a playhead
 * sweeps across. Decorative only.
 */

const UNITS = 24; // width of the strip in clip units
const LANE = 1.3; // track height in the same units
const GAP = 0.3;

const GRADIENTS = [
  "linear-gradient(90deg, #7f76ff 0%, #c7a4ff 45%, #ffd8fb 100%)",
  "linear-gradient(90deg, #ffe0fc 0%, #ff9cf0 100%)",
  "linear-gradient(270deg, #7f76ff 0%, #f5a6f0 60%, #ffe3fb 100%)",
  "linear-gradient(135deg, #ffe6fd 0%, #ff9ff1 100%)",
];

// [track, start, length, gradient]
const CLIPS: [number, number, number, number][] = [
  [0, -0.6, 3.6, 0],
  [0, 3.2, LANE, 3],
  [0, 4.7, 4.4, 1],
  [0, 9.5, LANE, 3],
  [0, 11.1, 5.2, 2],
  [0, 16.7, 2.6, 1],
  [0, 19.7, LANE, 3],
  [0, 21.3, 3.6, 0],
  [1, -1, 2.9, 2],
  [1, 2.2, 4.6, 1],
  [1, 7.1, LANE, 3],
  [1, 8.7, 6.8, 1],
  [1, 15.8, 2.4, 0],
  [1, 18.5, 5.8, 2],
];

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

export function TimelineStrip() {
  const height = LANE * 2 + GAP;

  return (
    <div
      aria-hidden
      data-timeline
      className="relative w-full overflow-hidden"
      style={{ aspectRatio: `${UNITS} / ${height + 0.6}` }}
    >
      <div className="absolute inset-x-0 top-[0.3%] bottom-0">
        {CLIPS.map(([track, start, length, g], i) => (
          <span
            key={i}
            data-clip
            className="absolute rounded-full"
            style={
              {
                left: pct(start, UNITS),
                width: pct(length, UNITS),
                top: pct(track * (LANE + GAP) + 0.3, height + 0.6),
                height: pct(LANE, height + 0.6),
                backgroundImage: `radial-gradient(120% 90% at 30% 20%, rgba(255,255,255,0.35), transparent 60%), ${GRADIENTS[g]}`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* Playhead */}
      <span data-playhead className="absolute top-0 bottom-0 left-0 w-px bg-white">
        <span className="absolute -top-px left-1/2 size-2.5 -translate-x-1/2 rounded-full bg-white" />
      </span>
    </div>
  );
}
