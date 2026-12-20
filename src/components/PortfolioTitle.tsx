// Each glyph has a continuous outline so Android font strokes cannot draw
// internal seams where two strokes meet.
const glyphs = {
  P: 'M2 72V2H31C65 2 65 46 31 46H16V72ZM16 14V34H30C45 34 45 14 30 14Z',
  O: 'M35 1C80 1 80 73 35 73C-10 73 -10 1 35 1ZM35 13C10 13 10 61 35 61C60 61 60 13 35 13Z',
  R: 'M2 72V2H35C63 2 66 36 43 41Q50 45 55 54L66 72H49L34 49Q31 44 23 44H16V72ZM16 14V32H33C48 32 48 14 33 14Z',
  T: 'M1 2H57V14H36V72H22V14H1Z',
  F: 'M2 72V2H51V14H16V31H46V43H16V72Z',
  L: 'M2 2H16V60H51V72H2Z',
  I: 'M2 2H16V72H2Z',
};
const letters = ['P','O','R','T','F','O','L','I','O'] as const;
const offsets = [0, 63, 139, 209, 273, 330, 408, 466, 490];

export default function PortfolioTitle() {
  return (
    <p className="portfolio-title">
      <span>Portfolio</span>
      <svg aria-hidden="true" viewBox="-1 -1 563 76" fillRule="evenodd">
        {letters.map((letter, index) => (
          <path key={index} d={glyphs[letter]} transform={`translate(${offsets[index]} 0)`} />
        ))}
      </svg>
    </p>
  );
}
