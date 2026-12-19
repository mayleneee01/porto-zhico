import FadeIn from './FadeIn';

export default function SectionTitle({ number, children }: { number?: string; children: string }) {
  return (
    <FadeIn className="section-heading">
      {number && <span aria-hidden="true">{number}</span>}
      <h2>{children}</h2>
    </FadeIn>
  );
}
