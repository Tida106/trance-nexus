// Decorative twinkling dots behind the hero. Pure CSS: opacity blink per dot
// plus one slow hue-rotate on the layer (both GPU-composited, no JS at runtime).
const COLORS = ['#FF3B5C', '#FF8A1F', '#FFD21F', '#2EE56B', '#14D8E8', '#3D7BFF', '#B04DFF'];
const SIZES = [5, 6, 7, 8, 10, 12, 14];

// Seeded PRNG so server and client render identical markup.
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(5);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const range = (a, b) => a + rand() * (b - a);

const DOTS = Array.from({ length: 130 }, (_, i) => {
  const side = pick(['L', 'R', 'L', 'R', 'C', 'C']);
  const x = side === 'L' ? range(1, 28) : side === 'R' ? range(72, 99) : range(28, 72);
  return {
    x: x.toFixed(1),
    y: range(3, 96).toFixed(1),
    s: pick(SIZES),
    c: COLORS[i % 7],
    delay: range(0, 4).toFixed(2),
    dur: range(2.2, 4.4).toFixed(2),
  };
});

export default function HeroDots() {
  return (
    <div id="neon-dots" aria-hidden="true">
      {DOTS.map((d, i) => (
        <i
          key={i}
          style={{
            left: `${d.x}%`,
            top: `${d.y}%`,
            width: d.s,
            height: d.s,
            '--c': d.c,
            animationDelay: `${d.delay}s`,
            animationDuration: `${d.dur}s`,
          }}
        />
      ))}
    </div>
  );
}
