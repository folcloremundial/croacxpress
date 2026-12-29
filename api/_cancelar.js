// Fecha um pagamento ainda não pago, na loja em que ele nasceu ('stripe:cs_...' ou 'mp:ORD...').
import { cancelarOrdem } from './_mercadopago.js';
import { cancelarSessao } from './_stripe.js';
export const cancelarCompra = (c) => (c.startsWith('mp:') ? cancelarOrdem(c.slice(3)) : cancelarSessao(c.slice(7)));
