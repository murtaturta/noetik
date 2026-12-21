import type { Story } from "./model";
export function Cover({ s, eager = false }: { s: Story; eager?: boolean }) {
  const tinted = s.effect === "Red duotone" || s.effect === "Custom tint";
  return (
    <span
      className={"cover" + (s.grain ? " grain" : "")}
      style={{
        backgroundColor: tinted
          ? s.effect === "Red duotone"
            ? "#ed3329"
            : s.color
          : undefined,
      }}
    >
      <img
        loading={eager ? "eager" : "lazy"}
        alt={s.alt}
        src={s.image}
        style={{
          filter: s.effect === "Original" ? "none" : "grayscale(1)",
          mixBlendMode: tinted ? "multiply" : "normal",
        }}
      />
    </span>
  );
}
