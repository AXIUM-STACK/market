import { type ReactNode, type HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
  bordered?: boolean;
  hoverable?: boolean;
}

export function Card({
  children,
  className = "",
  bordered = true,
  hoverable = true,
  ...props
}: CardProps) {
  return (
    <div
      className={`card bg-base-100 ${bordered ? "border border-base-200" : ""} ${
        hoverable
          ? "transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
          : ""
      } ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardBody({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`card-body p-4 sm:p-5 ${className}`.trim()}>{children}</div>;
}

export function CardTitle({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <h3 className={`card-title text-base sm:text-lg font-bold ${className}`.trim()}>{children}</h3>;
}
