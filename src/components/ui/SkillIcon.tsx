import Image from "next/image";
import type { SkillToolId } from "@/lib/types";

const iconSrc: Record<SkillToolId, string> = {
  "after-effects": "/icons/after-effects.png",
  premiere: "/icons/premiere-pro.png",
  photoshop: "/icons/photoshop.png",
  illustrator: "/icons/illustrator.png",
  blender: "/icons/blender.png",
  davinci: "/icons/davinci-resolve.png",
};

type SkillIconProps = {
  toolId: SkillToolId;
  size?: number;
};

export function SkillIcon({ toolId, size = 28 }: SkillIconProps) {
  return (
    <Image
      src={iconSrc[toolId]}
      alt=""
      width={size}
      height={size}
      className="shrink-0 object-contain"
    />
  );
}
