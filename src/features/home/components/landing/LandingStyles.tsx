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

/* Hero SPEEK: white light at the start, glowing red at the end */
.speek-light-white { color: #f5f5f7; text-shadow: 0 0 24px rgb(255 255 255 / 0.55), 0 0 90px rgb(255 255 255 / 0.25); }
.speek-light-red { color: #e8001c; text-shadow: 0 0 18px rgb(232 0 28 / 0.9), 0 0 60px rgb(232 0 28 / 0.6), 0 0 140px rgb(232 0 28 / 0.35); }

@media (prefers-reduced-motion: no-preference) {
  .speek-light-in { animation: speek-light-in 1.4s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
  .speek-pulse { animation: speek-light-in 1.4s cubic-bezier(0.2, 0.8, 0.2, 1) both, speek-pulse 2.6s ease-in-out 1.4s infinite alternate; }
  .speek-glow::after { animation: speek-glow-spin 2.8s linear infinite; }
  .speek-marquee-left { animation: speek-marquee 38s linear infinite; }
  .speek-marquee-right { animation: speek-marquee 46s linear infinite reverse; }
  .speek-drift { animation: speek-drift 9s ease-in-out infinite alternate; }
  .speek-float { animation: speek-float 6s ease-in-out infinite alternate; }
  .speek-float-slow { animation: speek-float 8s ease-in-out -3s infinite alternate-reverse; }
}

@keyframes speek-light-in {
  0% { opacity: 0; filter: blur(16px); }
  60% { opacity: 1; filter: blur(0); }
  100% { opacity: 1; filter: blur(0); }
}
@keyframes speek-pulse {
  from { text-shadow: 0 0 18px rgb(232 0 28 / 0.9), 0 0 60px rgb(232 0 28 / 0.6), 0 0 140px rgb(232 0 28 / 0.35); }
  to { text-shadow: 0 0 26px rgb(232 0 28 / 1), 0 0 90px rgb(232 0 28 / 0.75), 0 0 200px rgb(232 0 28 / 0.45); }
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
