import * as React from "react";

type ContainerProps<T extends React.ElementType> = {
  as?: T;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  children: React.ReactNode;
} & Omit<React.ComponentPropsWithoutRef<T>, "as" | "size" | "className" | "children">;

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

const widths = {
  sm: "max-w-4xl",
  md: "max-w-5xl",
  lg: "max-w-7xl",
  xl: "max-w-[90rem]",
} as const;

/**
 * Container — consistent page gutters + centered max-width.
 *
 * Usage:
 * <Container>...</Container>
 * <Container as="section" size="lg" className="pt-16 pb-24">...</Container>
 */
export default function Container<T extends React.ElementType = "div">({
                                                                         as,
                                                                         size = "lg",
                                                                         className,
                                                                         children,
                                                                         ...rest
                                                                       }: ContainerProps<T>) {
  const Comp = (as || "div") as React.ElementType;

  return (
      <Comp
          className={cn(
              "mx-auto w-full px-6",
              widths[size],
              className
          )}
          {...rest}
      >
        {children}
      </Comp>
  );
}