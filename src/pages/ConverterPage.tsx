import { AdSlot } from "../components/AdSlot";
import { ConverterCard } from "../components/ConverterCard";
import { GuideCard } from "../components/GuideCard";
import { HighlightsCard } from "../components/HighlightsCard";
import { HistoryCard } from "../components/HistoryCard";
import { InteractiveChart } from "../components/InteractiveChart";

export function ConverterPage() {
  return (
    <div className="container page-layout">
      <div className="primary-column">
        <ConverterCard />
        <InteractiveChart />

        <AdSlot
          variant="mobile"
          description="Compatível com Google AdSense ou patrocínio direto de fintechs e casas de câmbio."
        />

        <HistoryCard />
        <GuideCard />
      </div>

      <aside className="sidebar-column" aria-label="Barra lateral">
        <AdSlot
          variant="desktop"
          description="Bloco 300×250 otimizado para monetização sem atrapalhar o uso da ferramenta."
        />
        <HighlightsCard />
      </aside>
    </div>
  );
}
