interface AdSlotProps {
  variant: "mobile" | "desktop";
  description: string;
}

export function AdSlot({ variant, description }: AdSlotProps) {
  return (
    <aside
      className={`ad-slot ad-slot-${variant}`}
      aria-label="Espaço publicitário"
    >
      <div className="ad-box-300x250">
        <span className="ad-label">PUBLICIDADE (300×250)</span>
        <p className="ad-placeholder-title">Espaço reservado para anúncio</p>
        <p className="ad-placeholder-desc">{description}</p>
      </div>
    </aside>
  );
}
