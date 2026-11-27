import Link from "next/link";

import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const variants = {
  primary: "bg-gold text-charcoal hover:bg-ivory border border-transparent",
  ghost: "border border-gold/40 text-ivory hover:border-gold hover:bg-gold/10",
  glass: "glass text-ivory hover:bg-ivory/10",
};

const sizes = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6 text-sm",
  lg: "h-13 px-8 text-base",
};

export default function Button({
  variant = "primary",
  size = "md",
  loading = false,
  className,
  children,
  ...rest
}) {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-md font-medium tracking-wide",
    "transition-colors duration-200 select-none",
    "disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
    className,
  );

  if (rest.href !== undefined) {
    return (
      <Link className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  const { type, disabled, ...buttonProps } = rest;

  return (
    <button
      type={type ?? "button"}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...buttonProps}
    >
      {loading ? (
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
      ) : null}
      {children}
    </button>
  );
}
