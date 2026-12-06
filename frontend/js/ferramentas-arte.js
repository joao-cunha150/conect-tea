// ============================================================
// Ilustrações da Central de ferramentas — uma vinheta vetorial por ferramenta, no mesmo sistema visual:
// cartões brancos/escuros arredondados, um tom de destaque (--c) por ferramenta, barras de texto neutras.
// As classes (k, t, t2, f, s, w, m, m2) são definidas em css/central.css e seguem os temas claro e escuro.
// ToolArt.<id> devolve o SVG (viewBox 200 × 120). Decorativo: aria-hidden.
// ============================================================
(function (root) {
  const S = (inner) => `<svg viewBox="0 0 200 120" aria-hidden="true" focusable="false">${inner}</svg>`;
  const check = (x, y) => `<path class="w" d="M${x} ${y}l3.4 3.6 6.6-7.6"/>`;

  const ART = {
    // Como estou: termômetro de 1 a 5
    estou: S(`<rect class="k" x="16" y="24" width="168" height="72" rx="16"/>
      <rect class="m" x="34" y="38" width="64" height="6" rx="3"/><rect class="m2" x="34" y="49" width="40" height="5" rx="2.5"/>
      <circle class="t" cx="46" cy="76" r="8"/><circle class="t" cx="76" cy="76" r="8"/><circle class="t" cx="106" cy="76" r="8"/>
      <circle class="f" cx="138" cy="76" r="14"/><path class="w" d="M132 77q6 6 12 0"/><circle class="wf" cx="133.5" cy="72" r="1.6"/><circle class="wf" cx="142.5" cy="72" r="1.6"/>
      <circle class="t" cx="168" cy="76" r="8"/>`),
    // Mapa do meu momento: energia × conforto
    mapa: S(`<rect class="k" x="40" y="12" width="120" height="96" rx="16"/>
      <rect class="t" x="50" y="22" width="48" height="36" rx="8"/><rect class="t2" x="102" y="22" width="48" height="36" rx="8"/>
      <rect class="t2" x="50" y="62" width="48" height="36" rx="8"/><rect class="t" x="102" y="62" width="48" height="36" rx="8"/>
      <circle class="m" cx="70" cy="80" r="3"/><circle class="m" cx="82" cy="70" r="3.5"/><circle class="m" cx="94" cy="58" r="4"/>
      <circle class="ring" cx="118" cy="46" r="14"/><circle class="f" cx="118" cy="46" r="8"/><circle class="wf" cx="118" cy="46" r="2.6"/>`),
    // O que estou precisando: mensagem montada
    precisando: S(`<path class="k" d="M32 20h96a14 14 0 0 1 14 14v34a14 14 0 0 1-14 14H64l-20 16V82h-12a14 14 0 0 1-14-14V34a14 14 0 0 1 14-14z" transform="translate(4 0)"/>
      <rect class="f" x="42" y="32" width="28" height="28" rx="9"/><rect class="wf" x="51" y="40" width="4" height="12" rx="2"/><rect class="wf" x="58" y="40" width="4" height="12" rx="2"/>
      <rect class="m" x="80" y="36" width="52" height="6" rx="3"/><rect class="m" x="80" y="48" width="38" height="6" rx="3"/><rect class="m2" x="42" y="68" width="76" height="5" rx="2.5"/>
      <rect class="t2" x="120" y="70" width="64" height="34" rx="14"/><circle class="f" cx="138" cy="87" r="4"/><circle class="f" cx="152" cy="87" r="4"/><circle class="f" cx="166" cy="87" r="4"/>`),
    // Cartões de comunicação: cartas em leque com som
    comunicacao: S(`<g transform="rotate(-13 100 78)"><rect class="t" x="62" y="26" width="70" height="56" rx="12"/></g>
      <g transform="rotate(13 100 78)"><rect class="t2" x="68" y="26" width="70" height="56" rx="12"/></g>
      <rect class="k" x="64" y="22" width="72" height="62" rx="14"/>
      <path class="f" d="M84 50h7l9-8v28l-9-8h-7z"/><path class="s2" d="M107 49a8 8 0 0 1 0 12M113 44a15 15 0 0 1 0 22"/>
      <rect class="m" x="78" y="74" width="44" height="5" rx="2.5"/>`),
    // Simulador: conversa com opções de resposta
    simulador: S(`<circle class="f" cx="30" cy="30" r="11"/><rect class="wf" x="25" y="26" width="10" height="3.4" rx="1.7"/><rect class="wf" x="25" y="32" width="6" height="3.4" rx="1.7"/>
      <rect class="k" x="48" y="16" width="92" height="28" rx="14"/><rect class="m" x="60" y="26" width="52" height="6" rx="3"/><rect class="m2" x="60" y="35" width="30" height="4" rx="2"/>
      <rect class="f" x="70" y="52" width="100" height="26" rx="13"/><rect class="wm" x="84" y="62" width="58" height="6" rx="3"/>
      <circle class="t2" cx="176" cy="65" r="9"/>
      <rect class="pill" x="22" y="88" width="48" height="22" rx="11"/><rect class="pill" x="76" y="88" width="48" height="22" rx="11"/><rect class="pill on" x="130" y="88" width="48" height="22" rx="11"/>
      <rect class="m" x="32" y="97" width="28" height="4" rx="2"/><rect class="m" x="86" y="97" width="28" height="4" rx="2"/><rect class="f" x="140" y="97" width="28" height="4" rx="2"/>`),
    // Comunicador visual: três cartões com símbolo formando a mensagem e o alto-falante
    comunicador: S(`<rect class="k" x="14" y="18" width="44" height="52" rx="10"/><circle class="f" cx="36" cy="38" r="9"/><rect class="m2" x="24" y="54" width="24" height="5" rx="2.5"/>
      <rect class="k" x="64" y="18" width="44" height="52" rx="10"/><rect class="t" x="76" y="29" width="20" height="18" rx="5"/><rect class="m2" x="74" y="54" width="24" height="5" rx="2.5"/>
      <rect class="k" x="114" y="18" width="44" height="52" rx="10"/><path class="s2" d="M126 44l6 6 12-14"/><rect class="m2" x="124" y="54" width="24" height="5" rx="2.5"/>
      <rect class="k" x="14" y="80" width="144" height="24" rx="12"/><rect class="m" x="28" y="89" width="84" height="6" rx="3"/>
      <circle class="f" cx="176" cy="92" r="14"/><path class="w" d="M170 88h3l4-4v16l-4-4h-3zM181 88q3 4 0 8"/>`),
    // Checklist: passos e progresso
    checklist: S(`<rect class="k" x="26" y="14" width="148" height="92" rx="16"/>
      <rect class="f" x="40" y="28" width="16" height="16" rx="5"/>${check(43.4, 36.4)}<rect class="m2" x="66" y="33" width="64" height="6" rx="3"/>
      <rect class="f" x="40" y="52" width="16" height="16" rx="5"/>${check(43.4, 60.4)}<rect class="m2" x="66" y="57" width="82" height="6" rx="3"/>
      <rect class="ring2" x="40" y="76" width="16" height="16" rx="5"/><rect class="m" x="66" y="81" width="52" height="6" rx="3"/>`),
    // Minha Rotina: cartões em sequência, com horário, figura e marcação, e a barra de progresso
    rotina: S(`<rect class="k" x="30" y="10" width="140" height="26" rx="10"/><rect class="f" x="38" y="15" width="16" height="16" rx="5"/>${check(41.4, 23.4)}<rect class="m2" x="62" y="20" width="60" height="6" rx="3"/>
      <rect class="k" x="30" y="42" width="140" height="26" rx="10"/><rect class="f" x="38" y="47" width="16" height="16" rx="5"/>${check(41.4, 55.4)}<rect class="m2" x="62" y="52" width="74" height="6" rx="3"/>
      <rect class="k" x="30" y="74" width="140" height="26" rx="10"/><rect class="ring2" x="38" y="79" width="16" height="16" rx="5"/><rect class="m" x="62" y="84" width="50" height="6" rx="3"/>
      <rect class="t" x="30" y="107" width="140" height="6" rx="3" opacity=".5"/><rect class="f" x="30" y="107" width="94" height="6" rx="3"/>`),
    // Agora e depois: etapas em sequência
    agora: S(`<rect class="f" x="22" y="16" width="118" height="38" rx="14"/><rect class="wm" x="38" y="29" width="54" height="6" rx="3"/><rect class="wm2" x="38" y="40" width="34" height="4" rx="2"/>
      <path class="s2" d="M60 59v8m-5-4 5 5 5-5"/>
      <rect class="k" x="44" y="70" width="110" height="26" rx="12"/><rect class="m" x="58" y="79" width="48" height="5" rx="2.5"/><rect class="m2" x="58" y="88" width="30" height="4" rx="2"/>
      <rect class="t" x="66" y="102" width="102" height="14" rx="7" opacity=".7"/>`),
    // Modo foco: disco de tempo
    foco: S(`<circle class="track" cx="100" cy="60" r="38"/>
      <circle class="arc" cx="100" cy="60" r="38" stroke-dasharray="150 239" transform="rotate(-90 100 60)"/>
      <rect class="m" x="80" y="52" width="40" height="9" rx="4.5"/><rect class="m2" x="88" y="66" width="24" height="5" rx="2.5"/>
      <circle class="f" cx="100" cy="22" r="5"/>`),
    // Cronômetro
    cronometro: S(`<rect class="f" x="92" y="10" width="16" height="9" rx="3"/><rect class="f" x="140" y="26" width="12" height="7" rx="3" transform="rotate(40 146 29)"/>
      <circle class="k" cx="100" cy="66" r="40"/><circle class="ring3" cx="100" cy="66" r="40"/>
      <rect class="m" x="98.5" y="32" width="3" height="7" rx="1.5"/><rect class="m" x="98.5" y="93" width="3" height="7" rx="1.5"/><rect class="m" x="63" y="64.5" width="7" height="3" rx="1.5"/><rect class="m" x="130" y="64.5" width="7" height="3" rx="1.5"/>
      <path class="s" d="M100 66V44"/><path class="s" d="M100 66l14 9" opacity=".55"/><circle class="f" cx="100" cy="66" r="5"/>`),
    // Agenda e lembretes
    agenda: S(`<rect class="k" x="36" y="22" width="128" height="88" rx="16"/><path class="f" d="M36 46v-8a16 16 0 0 1 16-16h96a16 16 0 0 1 16 16v8z"/>
      <rect class="ring2" x="64" y="12" width="7" height="18" rx="3.5"/><rect class="ring2" x="129" y="12" width="7" height="18" rx="3.5"/>
      <circle class="m" cx="62" cy="64" r="4"/><circle class="m" cx="86" cy="64" r="4"/><circle class="m" cx="138" cy="64" r="4"/>
      <circle class="m" cx="62" cy="88" r="4"/><circle class="m" cx="86" cy="88" r="4"/><circle class="m" cx="112" cy="88" r="4"/>
      <circle class="t2" cx="112" cy="64" r="12"/><circle class="f" cx="112" cy="64" r="6"/><circle class="m" cx="138" cy="88" r="4"/>`),
    // Respiração guiada: círculos que crescem
    respiracao: S(`<circle class="t" cx="100" cy="60" r="52" opacity=".55"/><circle class="t" cx="100" cy="60" r="40"/><circle class="t2" cx="100" cy="60" r="28"/>
      <circle class="f" cx="100" cy="60" r="16"/><path class="w2" d="M92 56a10 10 0 0 1 10-6" /><circle class="f" cx="152" cy="40" r="4"/><circle class="t2" cx="46" cy="82" r="3"/><circle class="t2" cx="160" cy="88" r="2.4"/>`),
    // Meu ambiente ideal: luz, texto e movimento
    ambiente: S(`<rect class="k" x="20" y="16" width="160" height="88" rx="16"/>
      <circle class="f" cx="56" cy="46" r="13"/><g class="s3"><path d="M56 22v5M56 65v5M32 46h5M75 46h5M39 29l3.5 3.5M69.5 59.5 73 63M73 29l-3.5 3.5M42.5 59.5 39 63"/></g>
      <rect class="m2" x="96" y="32" width="68" height="7" rx="3.5"/><rect class="t2" x="96" y="32" width="38" height="7" rx="3.5"/><circle class="f" cx="134" cy="35.5" r="7"/>
      <rect class="m2" x="96" y="56" width="68" height="7" rx="3.5"/><rect class="t2" x="96" y="56" width="52" height="7" rx="3.5"/><circle class="f" cx="148" cy="59.5" r="7"/>
      <rect class="m2" x="96" y="80" width="68" height="7" rx="3.5"/><rect class="t2" x="96" y="80" width="24" height="7" rx="3.5"/><circle class="f" cx="120" cy="83.5" r="7"/>`),
    // Modo crise: boia de salvamento
    crise: S(`<circle class="ring4" cx="100" cy="60" r="32"/>
      <g class="cut"><path d="M100 16v26M100 78v26M54 60h26M120 60h26"/></g>
      <circle class="t" cx="100" cy="60" r="18"/>`),
    // Meu kit de apoio: caixa com itens
    kit: S(`<circle class="t2" cx="72" cy="30" r="11"/><path class="w3" d="M72 36l-5-5a3.2 3.2 0 0 1 5-4 3.2 3.2 0 0 1 5 4z" transform="translate(0 0)"/>
      <circle class="t" cx="104" cy="22" r="11"/><rect class="f" x="99" y="17" width="10" height="10" rx="3"/>
      <circle class="t2" cx="134" cy="32" r="11"/><path class="w3" d="M129 33h10M134 28v10"/>
      <rect class="k" x="34" y="56" width="132" height="52" rx="14"/><rect class="f" x="28" y="44" width="144" height="20" rx="9"/>
      <rect class="k" x="90" y="58" width="20" height="14" rx="4"/><rect class="m" x="48" y="82" width="40" height="5" rx="2.5"/><rect class="m2" x="48" y="92" width="26" height="4" rx="2"/>`),
    // Preparador de mudanças: antes → depois
    mudanca: S(`<rect class="kd" x="14" y="26" width="68" height="62" rx="14"/><rect class="m" x="26" y="40" width="40" height="6" rx="3"/><rect class="m2" x="26" y="52" width="30" height="5" rx="2.5"/><rect class="m2" x="26" y="63" width="36" height="5" rx="2.5"/>
      <path class="s" d="M88 57h18m-7-7 7 7-7 7"/>
      <rect class="f" x="116" y="26" width="70" height="62" rx="14"/><rect class="wm" x="128" y="40" width="40" height="6" rx="3"/><rect class="wm2" x="128" y="52" width="30" height="5" rx="2.5"/><rect class="wm2" x="128" y="63" width="36" height="5" rx="2.5"/>
      <circle class="m" cx="86" cy="104" r="4"/><circle class="m" cx="100" cy="104" r="4"/><circle class="f" cx="114" cy="104" r="4"/>`),
  };
  root.ToolArt = ART;
})(window);
