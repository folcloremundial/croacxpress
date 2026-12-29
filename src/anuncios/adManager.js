// Os espaços de anúncio. Só existem em tela parada (a pausa e as opções): no 3D, na loja, no pagamento, no passe e na nuvem nunca.
// Quem tem Sem Anúncios, o Passe Completo ou está em VIP_EMAILS (o presente é um passe) não vê nenhum.
// Fornecedor: o Google AdSense. O código dele entra no <head> (construir.mjs, NEXT_PUBLIC_ADSENSE_CLIENT) com os pedidos PAUSADOS por js/anuncio-pausa.js; o anúncio só
// existe quando o build também recebe NEXT_PUBLIC_ADSENSE_SLOT. Aqui os pedidos são soltos só enquanto o menu está aberto, e voltam a pausar ao fechar.
// Os anúncios automáticos (Auto ads) devem ficar DESLIGADOS no painel do AdSense: eles escolhem o lugar sozinhos. Domínios do Google: CSP em vercel.json.
export const ESPACOS = { pausa: 'PAUSA', opcoes: 'OPÇÕES' }, LARG = 320, ALTO = 50;
const { client: CLIENTE, slot: ESPACO } = typeof __ADSENSE__ !== 'undefined' ? __ADSENSE__ : {};
/** o bloco 320x50 do AdSense. mostrar(): há anúncio, a faixa pode aparecer. Devolve o que limpa tudo */
export const adsense = { montar(caixa, mostrar) {
  const fila = window.adsbygoogle; if (!fila?.loaded) return null;   // o código do Google não chegou (ou foi bloqueado): sem faixa
  const ins = document.createElement('ins'); ins.className = 'adsbygoogle'; for (const [k, v] of [['display', 'inline-block'], ['width', `${LARG}px`], ['height', `${ALTO}px`]]) ins.style.setProperty(k, v);
  for (const [k, v] of [['data-ad-client', CLIENTE], ['data-ad-slot', ESPACO], ['data-tag-for-child-directed-treatment', '1']]) ins.setAttribute(k, v);
  const olha = new MutationObserver(() => { if (ins.getAttribute('data-ad-status') === 'filled') mostrar(); }); olha.observe(ins, { attributes: true, attributeFilter: ['data-ad-status'] });
  caixa.append(ins); fila.requestNonPersonalizedAds = 1; fila.pauseAdRequests = 0; try { fila.push({}); } catch {}
  return () => { fila.pauseAdRequests = 1; olha.disconnect(); ins.remove(); };
} };
export function criarAnuncios({ livre, mostrarVazio = false }) {
  const A = { nome: null, alto: 0 }; let caixa = null, limpa = null, fornecedor = CLIENTE && ESPACO ? adsense : null;
  const css = (e, o) => { for (const k in o) e.style.setProperty(k, o[k]); };
  function tirar() { if (!A.nome) return; try { limpa?.(); } catch {} limpa = null; caixa.remove(); caixa = null; A.nome = null; A.alto = 0; }
  function por(nome) {
    caixa = document.createElement('div'); caixa.dataset.anuncio = nome; caixa.setAttribute('role', 'complementary'); caixa.setAttribute('aria-label', window.__idioma?.rotulo('Anúncio') ?? 'Anúncio');
    css(caixa, { position: 'absolute', left: '50%', bottom: '0', width: `${LARG}px`, height: `${ALTO}px`, transform: 'translateX(-50%)', 'z-index': '20', overflow: 'hidden', background: '#1d2b53', color: '#c2c3c7', 'font-family': 'monospace', 'font-size': '12px', 'line-height': `${ALTO}px`, 'text-align': 'center', opacity: '0', 'pointer-events': 'none' });   // invisível e fora do caminho até haver anúncio
    const minha = caixa, mostrar = () => { if (caixa !== minha) return; css(minha, { opacity: '1', 'pointer-events': 'auto' }); A.alto = ALTO; };
    for (const n of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click']) caixa.addEventListener(n, (e) => e.stopPropagation());   // tocar no anúncio não mexe no menu
    window.__deitado.caixa.append(caixa); A.nome = nome;
    if (fornecedor) try { limpa = fornecedor.montar(caixa, mostrar) ?? null; } catch {} else { caixa.textContent = 'ESPAÇO DE ANÚNCIO (TESTE)'; mostrar(); }
  }
  A.ligar = (f) => { tirar(); fornecedor = f; };
  /** a cada quadro: o nome da tela parada que está aberta, ou null no jogo */
  A.tela = (nome) => { const quer = nome && Object.hasOwn(ESPACOS, nome) && (fornecedor || mostrarVazio) && window.__deitado.caixa.clientHeight >= 360 && !livre() ? nome : null; if (quer === A.nome) return; tirar(); if (quer) por(quer); };
  return A;
}
