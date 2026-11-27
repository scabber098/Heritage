import { cn } from "@/lib/utils";

export default function GlassPanel({ children, className, as: Tag = "div" }) {
  return <Tag className={cn("glass rounded-lg", className)}>{children}</Tag>;
}
