"use client";

interface FlipTextProps {
  text: string;
  backText?: string;
  className?: string;
  backClassName?: string;
}

export function FlipText({
  text,
  backText,
  className = "",
  backClassName = "text-[#d4ff47]",
}: FlipTextProps) {
  return (
    <span className={`v3-flip ${className}`}>
      <span className="v3-flip-inner">
        <span className="v3-flip-front">{text}</span>
        <span className={`v3-flip-back ${backClassName}`} aria-hidden="true">
          {backText ?? text}
        </span>
      </span>
    </span>
  );
}
