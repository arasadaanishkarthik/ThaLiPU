/** Small olive "live" dot; the ping is hidden for reduced-motion users. */
export default function PulseDot() {
  return (
    <span className="relative inline-flex h-2 w-2" aria-hidden>
      <span className="absolute inset-0 animate-ping rounded-full bg-olive opacity-40 motion-reduce:hidden" style={{ animationDuration: "2.4s" }} />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-olive" />
    </span>
  );
}
