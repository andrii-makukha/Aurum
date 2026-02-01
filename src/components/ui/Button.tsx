"use client";

import * as React from "react";
import Link from "next/link";

type Variant = "primary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  /**
   * If true — renders child element (Link/a) but keeps button styles.
   * Use like:
   * <Button asChild><Link href="/de/kontakt">Kontakt</Link></Button>
   */
  asChild?: boolean;
  children: React.ReactNode;
};

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

/**
 * A tiny Slot-like helper without extra deps:
 * - If asChild: clone the single child and merge className/props.
 */
function AsChild({
                   children,
                   className,
                   ...rest
                 }: { children: React.ReactNode; className?: string } & Record<string, any>) {
  const child = React.Children.only(children) as React.ReactElement<any>;
  return React.cloneElement(child, {
    ...rest,
    className: cn(child.props?.className, className),
  });
}

const base =
    "inline-flex items-center justify-center gap-2 rounded-xl uppercase tracking-widest transition select-none " +
    "disabled:opacity-60 disabled:cursor-not-allowed " +
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black";

const sizes: Record<Size, string> = {
  sm: "px-4 py-2 text-xs",
  md: "px-6 py-3 text-sm",
  lg: "px-7 py-3.5 text-sm md:text-base",
};

const variants: Record<Variant, string> = {
  primary:
      "bg-gradient-to-r from-gold to-gold-light text-black shadow-gold hover:shadow-gold",
  outline:
      "border border-gold/35 bg-black/30 text-gold hover:border-gold/70 hover:bg-black/40",
  ghost:
      "bg-transparent text-gold/90 hover:bg-black/35 hover:text-gold",
  danger:
      "border border-red-500/35 bg-black/30 text-red-100 hover:border-red-400/60 hover:bg-black/40",
};

function Spinner() {
  return (
      <span
          aria-hidden="true"
          className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent opacity-70"
      />
  );
}

export default function Button({
                                 variant = "primary",
                                 size = "md",
                                 loading = false,
                                 asChild = false,
                                 className,
                                 disabled,
                                 children,
                                 ...props
                               }: ButtonProps) {
  const isDisabled = Boolean(disabled || loading);

  const cls = cn(base, sizes[size], variants[variant], className);

  if (asChild) {
    // We support Link/a/etc. by cloning the child.
    // Note: "disabled" doesn't exist on <a>, so we apply aria-disabled + pointer-events.
    return (
        <AsChild
            className={cn(cls, isDisabled && "pointer-events-none")}
            aria-disabled={isDisabled ? true : undefined}
        >
          {children}
        </AsChild>
    );
  }

  return (
      <button className={cls} disabled={isDisabled} {...props}>
        {loading ? <Spinner /> : null}
        <span className={cn(loading && "opacity-80")}>{children}</span>
      </button>
  );
}

/**
 * Optional convenience wrapper for Next.js Link with the same button styles.
 * Usage:
 * <ButtonLink href="/de/galerie" variant="outline">Galerie</ButtonLink>
 */
export function ButtonLink({
                             href,
                             variant = "outline",
                             size = "md",
                             className,
                             children,
                             ...rest
                           }: Omit<React.ComponentProps<typeof Link>, "className" | "children"> & {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
}) {
  return (
      <Link
          href={href}
          className={cn(base, sizes[size], variants[variant], className)}
          {...rest}
      >
        {children}
      </Link>
  );
}