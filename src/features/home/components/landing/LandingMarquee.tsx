const BRANDS = ["Porsche", "BMW", "Ducati", "Audi", "Yamaha", "Ford", "Kawasaki"];
const WORDS = ["Build", "Share", "Ride", "Modify", "Follow", "Garage"];

type RowProps = { items: string[]; direction: "left" | "right"; big?: boolean };

// One row repeated twice: moving it -50% and starting again makes an endless loop
function MarqueeRow({ items, direction, big = false }: RowProps) {
  const loop = [...items, ...items];
  return (
    <div className="flex overflow-hidden">
      <ul
        aria-hidden={big}
        className={`flex w-max shrink-0 items-center ${direction === "left" ? "speek-marquee-left" : "speek-marquee-right"}`}
      >
        {loop.map((item, index) => (
          <li key={`${item}-${index}`} className="flex items-center">
            <span
              className={
                big
                  ? "px-8 font-display text-5xl font-bold text-base-content/12 uppercase italic lg:px-12 lg:text-[64px]"
                  : "px-8 font-display text-xl font-semibold tracking-[0.12em] text-base-content/40 uppercase lg:px-10 lg:text-[28px]"
              }
            >
              {item}
            </span>
            <span aria-hidden className={`size-2 rounded-full ${big ? "bg-base-content/25" : "bg-primary/80"}`} />
          </li>
        ))}
      </ul>
    </div>
  );
}

// Figma Landing v2 · Marquee: brands moving left and big faint words moving right, with faded sides
export default function LandingMarquee() {
  return (
    <section aria-label="Brands in the community" className="speek-fade-x flex flex-col gap-6 py-10">
      <MarqueeRow items={BRANDS} direction="left" />
      <MarqueeRow items={WORDS} direction="right" big />
    </section>
  );
}
