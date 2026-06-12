import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

/** Intrinsic dimensions of public/logo.png — update when replacing the file. */
const LOGO_WIDTH = 1231;
const LOGO_HEIGHT = 475;

const widthBySize = {
  xs: 108,
  sm: 128,
  md: 152,
  lg: 176,
} as const;

export type RoleFitLogoSize = keyof typeof widthBySize;

export function RoleFitLogo({
  size = "md",
  href = "/",
  priority = false,
  className,
}: {
  size?: RoleFitLogoSize;
  href?: string | null;
  priority?: boolean;
  className?: string;
}) {
  const width = widthBySize[size];

  const image = (
    <Image
      src="/logo.png"
      alt="RoleFit"
      width={LOGO_WIDTH}
      height={LOGO_HEIGHT}
      priority={priority}
      unoptimized
      className={cn(
        "h-auto max-w-full bg-transparent object-contain object-left",
        className,
      )}
      style={{ width }}
    />
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex shrink-0 items-center">
        {image}
      </Link>
    );
  }

  return image;
}
