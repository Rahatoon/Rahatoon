import Image from "next/image";
import { publicAssetExists } from "@/lib/media";

type Props = {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
};

export function AssetImage({ src, alt, sizes, priority }: Props) {
  if (!publicAssetExists(src)) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-full w-full items-center justify-center border border-dashed border-[var(--window-border)] p-4 text-center"
      >
        <span className="font-mono text-2xs text-foreground-muted">
          Image not added yet: {src}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      className="object-cover"
      priority={priority}
    />
  );
}
