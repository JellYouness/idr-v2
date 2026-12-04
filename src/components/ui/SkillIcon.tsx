import Image from "next/image";
import type { SkillToolId } from "@/lib/types";

const iconSrc: Partial<Record<SkillToolId, string>> = {
  "after-effects": "/icons/aftereffects-svgrepo-com.svg",
  premiere: "/icons/premiere-svgrepo-com.svg",
  photoshop: "/icons/photoshop-svgrepo-com.svg",
  illustrator: "/icons/illustrator-svgrepo-com.svg",
  blender: "/icons/Blender.svg",
};

/** Two-letter tile for tools without a logo file yet (same tile shape as the Adobe icons). */
const monogram: Partial<Record<SkillToolId, string>> = {
  davinci: "Dr",
};

type SkillIconProps = {
  toolId: SkillToolId;
  size?: number;
};

export function SkillIcon({ toolId, size = 28 }: SkillIconProps) {
  const src = iconSrc[toolId];
  if (!src) {
    return (
      <span
        aria-hidden
        style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}
        className="inline-flex shrink-0 items-center justify-center rounded-[22%] bg-[#232a3a] font-semibold leading-none text-[#c9d4ff] opacity-90"
      >
        {monogram[toolId] ?? "?"}
      </span>
    );
  }
  return (
    <Image
      src={src}
      alt=""
      width={size}
      height={size}
      className="shrink-0 object-contain opacity-90"
    />
  );
}
