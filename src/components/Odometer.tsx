import type { CSSProperties } from "react";

/**
 * Rolls each digit of an already formatted number into place. The visible glyphs are CSS
 * generated content, so the DOM text stays the plain value for screen readers and copying.
 */
export default function Odometer({ value }: { value: string }) {
  const chars = Array.from(value);
  return (
    <span className="odometer">
      <span className="visually-hidden">{value}</span>
      <span aria-hidden="true">
        {chars.map((char, i) =>
          // Keyed from the right so units stay units when the number grows.
          /\d/.test(char) ? (
            <span
              key={chars.length - i}
              className="odometer-digit"
              style={{ "--digit": char } as CSSProperties}
            />
          ) : (
            <span key={chars.length - i} className="odometer-char" data-char={char} />
          ),
        )}
      </span>
    </span>
  );
}
