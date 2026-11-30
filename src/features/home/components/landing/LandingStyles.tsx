// Animations of the landing (Figma 00 · Landing v2). React hoists this <style> once, even if many sections render it.
// Everything that moves is inside "no-preference", so people who ask for less motion see a still page
const CSS = `
@property --speek-glow-angle { syntax: "<angle>"; inherits: false; initial-value: 0deg; }

/* "Let me glow": a light that travels around the border on hover */
.speek-glow { position: relative; isolation: isolate; }
.speek-glow::after {
  content: ""; position: absolute; inset: 0; z-index: 2; padding: 1.5px; border-radius: inherit; pointer-events: none;
  background: conic-gradient(from var(--speek-glow-angle), transparent 0 62%, rgb(255 255 255 / 0.9) 74%, #e8001c 84%, transparent 94%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude;
  opacity: 0; transition: opacity 0.35s ease;
}
.speek-glow:hover::after, .speek-glow:focus-visible::after { opacity: 1; }

/* Edges that melt into the page, so nothing looks cut */
.speek-fade-x { mask-image: linear-gradient(to right, transparent, #000 12%, #000 88%, transparent); }
.speek-fade-radial { mask-image: radial-gradient(ellipse 50% 50% at 50% 50%, #000 40%, transparent 78%); }

@media (prefers-reduced-motion: no-preference) {
  .speek-glow::after { animation: speek-glow-spin 2.8s linear infinite; }
  .speek-marquee-left { animation: speek-marquee 38s linear infinite; }
  .speek-marquee-right { animation: speek-marquee 46s linear infinite reverse; }
  .speek-drift { animation: speek-drift 9s ease-in-out infinite alternate; }
  .speek-float { animation: speek-float 6s ease-in-out infinite alternate; }
  .speek-float-slow { animation: speek-float 8s ease-in-out -3s infinite alternate-reverse; }
}

@keyframes speek-glow-spin { to { --speek-glow-angle: 360deg; } }
@keyframes speek-marquee { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(-50%, 0, 0); } }
@keyframes speek-drift {
  0% { transform: translate3d(-8%, 0, 0) scale(1); }
  50% { transform: translate3d(6%, -6%, 0) scale(1.12); }
  100% { transform: translate3d(10%, 4%, 0) scale(0.95); }
}
@keyframes speek-float {
  from { transform: translate3d(0, 0, 0) rotate(-4deg); }
  to { transform: translate3d(24px, -22px, 0) rotate(3deg); }
}
`;

export default function LandingStyles() {
  return (
    <style href="speek-landing-motion" precedence="default">
      {CSS}
    </style>
  );
}
