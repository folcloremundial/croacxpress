// Os ícones do site, desenhados ponto a ponto numa grade de 12 × 12, como os do jogo. Cada letra é uma cor: '#' é a cor do texto em volta (currentColor),
// e as outras vêm da paleta do jogo. Viram SVG dentro da página: nenhum arquivo a mais para baixar.
const COR = { '#': 'currentColor', v: '#008751', V: '#00e436', r: '#ff004d', w: '#7e2553', o: '#ffa300', y: '#ffec27', b: '#29adff', n: '#1d2b53', p: '#fff1e8', k: '#ffccaa', m: '#ab5236', g: '#c2c3c7', R: '#ff77a8', l: '#83769c' };
const D = {
  menu: '............|############|############|............|............|############|############|............|............|############|############|............',
  fechar: '............|.##......##.|.###....###.|..###..###..|...######...|....####....|....####....|...######...|..###..###..|.###....###.|.##......##.|............',
  jogar: '...##.......|...####.....|...######...|...########.|...#########|...#########|...########.|...######...|...####.....|...##.......|............|............',
  baixar: '.....##.....|.....##.....|.....##.....|.....##.....|..########..|...######...|....####....|.....##.....|##........##|##........##|############|############',
  inicio: '.....rr.....|....rrrr....|...rrrrrr...|..rrrrrrrr..|.rrrrrrrrrr.|rrrrrrrrrrrr|.kkkkkkkkkk.|.kkbbkkmmkk.|.kkbbkkmmkk.|.kkkkkkmokk.|.kkkkkkmmkk.|.mmmmmmmmmm.',
  guia: '............|.llllllllll.|lllllllllllll|llpllllllrll|lpppllllrlol|llpllllllyll|llllllllllll|llllllllllll|llll....llll|lll......lll|ll........ll|............',
  historia: '............|mmmmm..mmmmm|mpppppppppmm|mpggppppggpm|mpppppmppppm|mpggppmpggpm|mpppppmppppm|mpggppmpggpm|mpppppmppppm|mppppmmppppm|mmmmm..mmmmm|............',
  personagens: '............|..VV....VV..|.VppV..VppV.|.VpnVVVVpnV.|.VVVVVVVVVV.|VVVVVVVVVVVV|VRVVVVVVVVRV|VVnVVVVVVnVV|.VVnnnnnnVV.|..vvkkkkvv..|...vkkkkv...|............',
  wiki: '............|.mmmmmmmmm..|mwwwwwwwwwm.|mwwwyywwwwm.|mwwyywwywwm.|mwwwwwyywwm.|mwwwwyywwwm.|mwwwwwwwwwm.|mwwwyywwwwm.|mwwwwwwwwwm.|mppppppppppm|.mmmmmmmmmm.',
  novidades: '............|.....yy.....|.....yy.....|....yyyy....|yyyyyyyyyyyy|.yyypyypyyy.|..yynyynyy..|..yyyyyyyy..|..yyyyyyyy..|.yyyy..yyyy.|.yoo....ooy.|............',
  sobre: '............|.rrr....rrr.|rrprr..rrrrr|rprrrrrrrrrr|rrrrrrrrrrrr|rrrrrrrrrrrw|.rrrrrrrrrw.|..rrrrrrrw..|...rrrrrw...|....rrrw....|.....rw.....|............',
  suporte: '............|...bbbbbb...|..bbbbbbbb..|.bbpb..bpbb.|.bbb....bbb.|.pp......pp.|.pp......pp.|.bbb....bbb.|.bbpb..bpbb.|..bbbbbbbb..|...bbbbbb...|............',
  reclamacoes: '............|.........oo.|.......oooo.|.ooooooooyo.|ooooooooopo.|ooooooooopo.|ooooooooopo.|.ooooooooyo.|..oo...oooo.|..ooo....oo.|..ooo.......|............',
  sugestoes: '....yyyy....|...yyyyyy...|..yypyyyyy..|..ypyyyyyy..|..yyyyyyyy..|..yyyooyyy..|...yyooyy...|....yooy....|....gggg....|....llll....|....gggg....|.....ll.....',
  termos: '............|..kkkkkkk...|..kllllkkk..|..kkkkkkkk..|..klllllkk..|..kkkkkkkk..|..klllllkk..|..kkkkkkkk..|..kklkkrrk..|..klklkrrk..|..kkkkkkkk..|............',
  privacidade: '....gggg....|...gg..gg...|..gg....gg..|..gg....gg..|.oooooooooo.|.oyyyyyyyyo.|.oyyynnyyyo.|.oyyynnyyyo.|.oyyyynyyyo.|.oyyynnyyyo.|.oyyyyyyyyo.|.oooooooooo.',
  contato: '............|............|kkkkkkkkkkkk|kkmkkkkkkmkk|kkkmkkkkmkkk|kkkkmkkmkkkk|kkkkkmrkkkkk|kkkkkkkkkkkk|kkkkkkkkkkkk|kkkkkkkkkkkk|mmmmmmmmmmmm|............',
  android: '...nnnnnn...|..nnnnnnnn..|..nVVVVVVn..|..nVVVVVVn..|..nVpVVpVn..|..nVVVVVVn..|..nVnnnnVn..|..nVVVVVVn..|..nvvvvvvn..|..nnnnnnnn..|..nnnggnnn..|...nnnnnn...',
  esquerda: '............|......nn....|.....nnn....|....nnnn....|...nnnnn....|..nnnnnn....|..nnnnnn....|...nnnnn....|....nnnn....|.....nnn....|......nn....|............',
  direita: '............|....nn......|....nnn.....|....nnnn....|....nnnnn...|....nnnnnn..|....nnnnnn..|....nnnnn...|....nnnn....|....nnn.....|....nn......|............',
  pc: '............|nnnnnnnnnnnn|nbbbbbbbbbbn|nbpbbbbbbbbn|nbbbbyybbbbn|nbbbyyyybbbn|nvvvvvvvvvvn|nvvvvvvvvvvn|nnnnnnnnnnnn|.....ll.....|...llllll...|............',
};
/** o desenho em SVG: cada sequência de pontos iguais de uma linha vira um traço só */
export function icone(nome, classe = '') {
  const cor = {}; D[nome].split('|').forEach((l, y) => { for (let x = 0; x < 12;) { const c = l[x]; let n = 1; while (x + n < 12 && l[x + n] === c) n++; if (COR[c]) cor[c] = `${cor[c] ?? ''}M${x} ${y}h${n}v1h-${n}z`; x += n; } });
  return `<svg class="icone${classe ? ` ${classe}` : ''}" viewBox="0 0 12 12" aria-hidden="true" shape-rendering="crispEdges">${Object.entries(cor).map(([c, d]) => `<path fill="${COR[c]}" d="${d}"/>`).join('')}</svg>`;
}
