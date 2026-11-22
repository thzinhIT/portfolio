import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";

type ButtonVariant = "default" | "outline" | "secondary" | "ghost";
type ButtonSize = "default" | "sm" | "icon";

const variants: Record<ButtonVariant, string> = {
  default: "bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600",
  outline: "border border-slate-300 bg-transparent text-slate-900 hover:border-blue-500 hover:text-blue-600 dark:border-slate-700 dark:text-slate-100",
  secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700",
  ghost: "bg-transparent text-slate-900 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800",
};

const sizes: Record<ButtonSize, string> = {
  default: "h-10 px-5",
  sm: "h-9 px-4 text-xs",
  icon: "size-9 p-0",
};

type SharedProps = { variant?: ButtonVariant; size?: ButtonSize; className?: string };

export function Button({ variant = "default", size = "default", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & SharedProps) {
  return <button className={`inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`} {...props} />;
}

export function ButtonLink({ variant = "default", size = "default", className = "", ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & SharedProps) {
  return <a className={`inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${variants[variant]} ${sizes[size]} ${className}`} {...props} />;
}
