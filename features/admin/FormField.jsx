import { cn } from "@/lib/utils";

export const inputClass =
  "w-full rounded-md border border-ivory/15 bg-charcoal px-3 text-ivory outline-none transition-colors placeholder:text-muted focus:border-gold aria-invalid:border-danger";

export default function FormField({ label, htmlFor, error, hint, className, children }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={htmlFor} className="text-sm text-ivory">
        {label}
      </label>
      {children}
      {hint && !error ? <p className="text-xs text-muted">{hint}</p> : null}
      {error ? (
        <p id={`${htmlFor}-error`} className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
