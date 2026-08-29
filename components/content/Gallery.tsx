import Image from "next/image";

import { displaySrc, imageSize } from "@/lib/media";
import type { GalleryItem } from "@/lib/schema";

/* ==================================================================
   The variable length gallery, spec section 5.

   The layout adapts to the count rather than assuming one. Two items
   and fourteen items both have to look deliberate: no empty cells, no
   overflow, and nothing at all when the gallery is empty.

     1        full width, large
     2 to 3   single row, equal width
     4 to 8   two column masonry, respecting each aspect
     9+       three column masonry, "show all" after twelve
     span 2   breaks out to full width wherever it falls

   The masonry is a CSS multi-column flow rather than a grid, which is
   what makes it hold together with no JavaScript: columns pack by
   height on their own, and `column-span: all` is exactly the breakout
   behaviour the spec asks for.
   ================================================================== */

const EXPAND_AFTER = 12;

type Layout = "single" | "row" | "masonry";

function layoutFor(count: number): Layout {
  if (count === 1) return "single";
  if (count <= 3) return "row";
  return "masonry";
}

function sizesFor(layout: Layout, columns: number, span: boolean): string {
  if (layout === "single" || span) {
    return "(max-width: 1120px) 100vw, 1120px";
  }
  if (layout === "row") {
    return `(max-width: 640px) 100vw, ${Math.round(1120 / columns)}px`;
  }
  return columns >= 3
    ? "(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 360px"
    : "(max-width: 640px) 100vw, 550px";
}

async function Item({
  item,
  layout,
  columns,
  priority,
}: {
  item: GalleryItem;
  layout: Layout;
  columns: number;
  priority: boolean;
}) {
  const span = item.span === 2;
  const src = displaySrc(item);
  const { width, height } = await imageSize(src, item.aspect);
  const sizes = sizesFor(layout, columns, span);

  return (
    <figure className={span ? "gallery-span" : undefined}>
      {item.type === "video" ? (
        /* No autoplay here. Autoplay on scroll is an enhancement that
           needs JavaScript; controls work whether or not it loads. */
        <video
          className="gallery-media"
          controls
          loop
          muted
          playsInline
          preload="none"
          poster={item.poster}
          width={width}
          height={height}
        >
          <source src={item.src} type="video/mp4" />
          {item.alt}
        </video>
      ) : (
        <a href={item.src}>
          <Image
            className="gallery-media"
            src={src}
            alt={item.alt}
            width={width}
            height={height}
            sizes={sizes}
            priority={priority}
          />
        </a>
      )}
      <figcaption>{item.caption}</figcaption>
    </figure>
  );
}

export async function Gallery({ items }: { items: GalleryItem[] }) {
  /* An empty gallery renders nothing at all: no broken frames, no
     placeholder boxes, no heading left hanging over white space. */
  if (items.length === 0) return null;

  const layout = layoutFor(items.length);
  const columns =
    layout === "row" ? items.length : items.length >= 9 ? 3 : 2;

  const style = { "--cols": columns, "--cols-sm": Math.min(columns, 2) } as React.CSSProperties;

  if (layout === "single") {
    const only = items[0]!;
    return (
      <div className="gallery-single">
        <Item item={only} layout="single" columns={1} priority />
      </div>
    );
  }

  if (layout === "row") {
    return (
      <div className="gallery-row" style={style}>
        {items.map((item, index) => (
          <Item
            key={item.src}
            item={item}
            layout="row"
            columns={columns}
            priority={index === 0}
          />
        ))}
      </div>
    );
  }

  const shown = items.length > EXPAND_AFTER ? items.slice(0, EXPAND_AFTER) : items;
  const hidden = items.length > EXPAND_AFTER ? items.slice(EXPAND_AFTER) : [];

  return (
    <>
      <div className="gallery-masonry" style={style}>
        {shown.map((item, index) => (
          <Item
            key={item.src}
            item={item}
            layout="masonry"
            columns={columns}
            priority={index === 0}
          />
        ))}
      </div>

      {hidden.length > 0 ? (
        /* details, not a button: the expander works with scripting off,
           and print reveals it regardless. */
        <details className="gallery-more">
          <summary>
            Show all {items.length} items
          </summary>
          <div className="gallery-masonry" style={style}>
            {hidden.map((item) => (
              <Item
                key={item.src}
                item={item}
                layout="masonry"
                columns={columns}
                priority={false}
              />
            ))}
          </div>
        </details>
      ) : null}
    </>
  );
}
