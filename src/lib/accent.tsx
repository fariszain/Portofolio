import { Fragment, type ReactNode } from "react";

export type AccentWord = { text: string; accent: boolean };

/**
 * Copy marks accent words with asterisks: "the *whole* product".
 * A marked phrase may span several words: "*when it's needed*".
 * Returns the words with their accent flag; asterisks are removed.
 */
export function splitAccent(text: string): AccentWord[] {
  let open = false;
  return text
    .trim()
    .split(/\s+/)
    .map((raw) => {
      let word = raw;
      let accent = open;
      if (word.startsWith("*")) {
        word = word.slice(1);
        accent = true;
        open = true;
      }
      // Closing mark may sit before trailing punctuation: "*needed*."
      const close = word.match(/\*([.,;:!?)]*)$/);
      if (close) {
        word = word.slice(0, close.index) + close[1];
        open = false;
      }
      return { text: word, accent };
    });
}

/** Plain text without the accent marks, for labels and metadata. */
export const stripAccent = (text: string) => text.replace(/\*/g, "");

/** Renders marked copy as text with accent words in `<em className="accent">`. */
export function Accent({ children }: { children: string }): ReactNode {
  const words = splitAccent(children);
  return words.map((word, index) => (
    <Fragment key={index}>
      {word.accent ? <em className="accent">{word.text}</em> : word.text}
      {index < words.length - 1 ? " " : null}
    </Fragment>
  ));
}
