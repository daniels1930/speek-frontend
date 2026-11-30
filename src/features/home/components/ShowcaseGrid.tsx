import { fillWithExamples } from "../services/showcase.service";
import type { ShowcaseCardData } from "../types";
import ShowcaseCard from "./ShowcaseCard";

type ShowcaseGridProps = {
  cards: ShowcaseCardData[];
  /** featured: big card on the left (Featured vehicles); builds: wide card first (Popular builds) */
  layout: "featured" | "builds";
  /** First page only: fill the bento with Figma examples when there are fewer than 5 cards */
  fillEmpty?: boolean;
};

/**
 * Bento of 5 cards on desktop, as in the Figma. With fewer vehicles the free spots take the Figma example cards;
 * extra pages of "Load more" (more than 5) use a simple grid. Mobile always stacks the cards.
 */
export default function ShowcaseGrid({ cards: realCards, layout, fillEmpty = true }: ShowcaseGridProps) {
  const cards = fillEmpty ? fillWithExamples(realCards, layout) : realCards;
  const highlightIndex = layout === "featured" ? 2 : 4;

  if (cards.length === 5) {
    // Column A (narrow: tall + short card) and column B (wide card + two halves), swapped for builds
    const narrow = layout === "featured" ? [0, 2] : [3, 4];
    const wide = layout === "featured" ? [1] : [0];
    const halves = layout === "featured" ? [3, 4] : [1, 2];
    const byIndex = cards;

    const columnA = (
      <div className="flex flex-col gap-4 lg:w-[40%]">
        {narrow.map((i, position) => (
          <ShowcaseCard
            key={byIndex[i].id}
            card={byIndex[i]}
            index={i}
            isHighlighted={i === highlightIndex}
            className={position === 0 ? "lg:h-[420px]" : "lg:h-[300px]"}
          />
        ))}
      </div>
    );
    const columnB = (
      <div className="flex flex-col gap-4 lg:flex-1">
        {wide.map((i) => (
          <ShowcaseCard key={byIndex[i].id} card={byIndex[i]} index={i} isHighlighted={i === highlightIndex} className="lg:h-[300px]" />
        ))}
        <div className="grid gap-4 sm:grid-cols-2">
          {halves.map((i) => (
            <ShowcaseCard key={byIndex[i].id} card={byIndex[i]} index={i} isHighlighted={i === highlightIndex} className="lg:h-[420px]" />
          ))}
        </div>
      </div>
    );

    return (
      <div className="flex flex-col gap-4 lg:flex-row">
        {layout === "featured" ? columnA : columnB}
        {layout === "featured" ? columnB : columnA}
      </div>
    );
  }

  return (
    <div className={`grid gap-4 sm:grid-cols-2 ${cards.length >= 3 ? "lg:grid-cols-3" : ""}`}>
      {cards.map((card, index) => (
        <ShowcaseCard key={card.id} card={card} index={index} isHighlighted={index === highlightIndex} className="h-[420px]" />
      ))}
    </div>
  );
}
