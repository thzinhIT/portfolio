"use client";

import type { CSSProperties } from "react";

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
  backClassName = "text-[#B4A1FB]",
}: FlipTextProps) {
  const frontChars = Array.from(text);
  const backChars = Array.from(backText ?? text);
  const total = Math.max(frontChars.length, backChars.length);
  const stepMs = total > 18 ? Math.max(16, Math.round(460 / total)) : 28;

  // Group into word tokens and space tokens so multi-word titles wrap cleanly
  const tokens: Array<
    | { type: "space"; key: string }
    | {
        type: "word";
        key: string;
        chars: Array<{ front: string; back: string; index: number }>;
      }
  > = [];

  let currentWord: Array<{ front: string; back: string; index: number }> = [];

  for (let i = 0; i < total; i++) {
    const front = frontChars[i] ?? "\u00A0";
    const back = backChars[i] ?? "\u00A0";

    if (front === " " && back === " ") {
      if (currentWord.length > 0) {
        tokens.push({ type: "word", key: `w-${i}`, chars: currentWord });
        currentWord = [];
      }
      tokens.push({ type: "space", key: `s-${i}` });
    } else {
      currentWord.push({
        front: front === " " ? "\u00A0" : front,
        back: back === " " ? "\u00A0" : back,
        index: i,
      });
    }
  }

  if (currentWord.length > 0) {
    tokens.push({ type: "word", key: `w-end`, chars: currentWord });
  }

  return (
    <span className={`v3-flip ${className}`}>
      <span className="sr-only">{text}</span>
      <span className="v3-flip-line" aria-hidden="true">
        {tokens.map((token) =>
          token.type === "space" ? (
            <span key={token.key} className="v3-flip-space">
              {"\u00A0"}
            </span>
          ) : (
            <span key={token.key} className="v3-flip-word">
              {token.chars.map(({ front, back, index }) => (
                <span key={index} className="v3-flip-char">
                  <span
                    className="v3-flip-inner"
                    style={
                      {
                        "--flip-delay": `${index * stepMs}ms`,
                      } as CSSProperties
                    }
                  >
                    <span className="v3-flip-front">{front}</span>
                    <span className={`v3-flip-back ${backClassName}`}>
                      {back}
                    </span>
                  </span>
                </span>
              ))}
            </span>
          )
        )}
      </span>
    </span>
  );
}
