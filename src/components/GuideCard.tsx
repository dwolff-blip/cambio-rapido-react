export function GuideCard() {
  return (
    <section className="card info-card" aria-labelledby="guide-heading">
      <h2 id="guide-heading">Como funciona o Câmbio Rápido</h2>
      <ol className="guide-list">
        <li>Digite o valor que deseja converter ou escolha um atalho rápido.</li>
        <li>
          Selecione a moeda de origem e a moeda de destino (use <strong>⇄</strong> para inverter).
        </li>
        <li>Veja o resultado instantaneamente e copie ou compartilhe com um clique.</li>
      </ol>
      <p className="muted-text">
        As cotações são consultadas em tempo real via APIs públicas (<strong>Frankfurter</strong> e{" "}
        <strong>AwesomeAPI</strong>) e possuem caráter informativo (câmbio comercial, sem IOF ou
        taxas bancárias).
      </p>
    </section>
  );
}
