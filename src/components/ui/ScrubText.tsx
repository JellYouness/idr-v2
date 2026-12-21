/**
 * Text whose words light up one after another as the reader scrolls
 * (animated by ScrollFx). Without scripts, or with reduced motion, it is
 * plain readable text.
 */
export function ScrubText({ text, className = "" }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <p data-scrub-words className={className}>
      {words.map((word, i) => (
        <span key={i} data-word className="inline">
          {word}
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </p>
  );
}
