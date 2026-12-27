import { cn } from "@/lib/utils";

/** Its direct children rise a little as they scroll into view. Browsers without scroll timelines simply show them. */
export function Reveal({ className, ...props }: React.ComponentProps<"div">) {
  return <div {...props} className={cn("reveal", className)} />;
}
