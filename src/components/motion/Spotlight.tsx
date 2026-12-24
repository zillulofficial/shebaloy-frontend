"use client";

/** A soft light follows the pointer over every child that has the class "spotlight". */
export function Spotlight(props: React.ComponentProps<"div">) {
  return (
    <div
      {...props}
      onPointerMove={(e) => {
        const tile = (e.target as Element).closest<HTMLElement>(".spotlight");
        if (!tile) return;
        const box = tile.getBoundingClientRect();
        tile.style.setProperty("--x", `${e.clientX - box.left}px`);
        tile.style.setProperty("--y", `${e.clientY - box.top}px`);
      }}
    />
  );
}
