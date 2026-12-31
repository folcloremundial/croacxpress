---
name: croacxpress-master
description: Constituição técnica, artística, de gameplay, segurança e operação do CroacXpress. Obrigatória para qualquer agente que leia, planeje, implemente, revise ou teste código do jogo neste repositório (folcloremundial/croacxpress).
---

# CroacXpress — Constituição Mestre

Esta skill é a referência obrigatória e permanente para todo trabalho no CroacXpress. Deve ser lida antes de qualquer tarefa no jogo, inclusive correções pequenas, revisões, refatorações, geração de assets ou mudanças de configuração. As regras abaixo definem o padrão mínimo de qualidade técnica, visual, de gameplay e segurança.

## 0. Precedência, escopo e conduta

1. Aplique estas regras a todo conteúdo do jogo neste repositório, incluindo código, shaders, cenas, mapas, assets, áudio, interface, APIs, catálogo, portais e testes.
2. Preserve a arquitetura e os padrões já existentes. Antes de propor uma nova abstração, confirme que ela é necessária e compatível com o projeto.
3. Em caso de conflito, prevalecem requisitos explícitos mais recentes do autor para a tarefa, desde que não reduzam segurança, não violem o teto de performance e não contradigam uma regra marcada como inegociável. Sinalize conflitos em vez de escolher silenciosamente.
4. Não invente resultados de testes, métricas, contagens de triângulos, validações ou comportamento observado. Diferencie claramente o que foi verificado, inferido e ainda precisa ser validado.
5. Não faça deploy, merge, publicação, alteração de segredos ou mudança de configuração externa sem autorização explícita.

## 1. Economia de cota, pesquisa cirúrgica e testes

### Leitura mínima necessária
- Antes de editar, identifique o ponto de entrada e leia somente os arquivos diretamente relacionados à tarefa e suas dependências imediatas.
- Não faça varredura recursiva do projeto, leitura indiscriminada de diretórios ou inspeção de arquivos sem relação demonstrável com o problema.
- Se a tarefa envolver uma mecânica, localize primeiro sua implementação, os módulos chamados diretamente e o teste específico correspondente.
- Amplie a leitura somente quando uma dependência, contrato ou efeito colateral exigir. Explique brevemente por que a ampliação é necessária.

### Testes direcionados
- Não execute a suíte completa de regressão por iniciativa própria.
- Rode apenas os testes específicos da funcionalidade, mapa ou mecânica modificada e, quando viável, uma checagem rápida de inicialização do jogo.
- A regressão geral só deve ser executada quando o autor solicitar explicitamente. Se houver uma etapa formal de entrega final/merge com instrução expressa para regressão, siga essa autorização.
- Não aumente o escopo dos testes por conveniência. Informe exatamente quais comandos foram executados e seus resultados.
- Se não houver teste automatizado específico, faça a menor validação manual ou estática útil e registre a limitação.

### Orçamento absoluto de geometria
- O teto máximo absoluto do jogo é **92.000 triângulos**. É um limite rígido, especialmente crítico no capítulo Ninho das Nuvens.
- Sempre que adicionar ou alterar geometria, vegetação, partículas, cenário, props ou elementos repetidos, avalie a contagem de triângulos antes e depois.
- Use medição real quando a infraestrutura do projeto permitir. Se não for possível medir, não invente números: descreva a estimativa, o método e a validação pendente.
- Reaproveite geometrias, instâncias, sprites e materiais compartilhados; reduza segmentos e subdivisões desnecessários; evite duplicação de malhas.
- Partículas decorativas devem preferir sprites/points ou soluções equivalentes de baixo custo, sem criar malhas trianguladas desnecessárias.
- Nunca aceite uma alteração que ultrapasse 92.000 triângulos. Se a cena já estiver próxima do teto, trate qualquer acréscimo como orçamento que precisa ser compensado por otimização.

## 2. Identidade visual, mapas, terreno, água e árvores

### Pixel-Art 3D Sagrado
- Preserve a identidade Pixel-Art 3D do CroacXpress: pixel-art nítido, volumes tridimensionais legíveis, iluminação atmosférica agradável e sombras projetadas que ajudem a perceber profundidade.
- **Todas as texturas devem usar `THREE.NearestFilter`** nos filtros de magnificação e minificação aplicáveis. Não suavize, borre ou alise texturas para esconder pixels.
- Ao criar ou carregar texturas, confira explicitamente os filtros e mantenha consistência visual com os assets existentes.
- Efeitos, shaders e pós-processamento não devem destruir a leitura pixelada nem produzir serrilhado visual incoerente.

### Identidade dos capítulos
Cada capítulo deve manter identidade cromática própria e facilmente reconhecível:
- Vale do Brejo;
- Bosque dos Vaga-lumes;
- Pântano dos Sapos Mudos;
- Serra do Eco;
- Ninho das Nuvens;
- Lago Real.

Em todos os capítulos:
- mantenha relevo legível e silhuetas claras;
- faça a colisão acompanhar o formato visual real do terreno e dos objetos, inclusive copas de árvores quando forem escaláveis ou colidíveis;
- construa transições suaves entre materiais, alturas, áreas e estados ambientais;
- evite caixas invisíveis ou colisões genéricas que contradigam a geometria percebida;
- preserve acabamento, volume, densidade e nível de detalhe compatíveis com o restante do jogo. Não entregue modelos provisórios, blocos simplificados ou placeholders como resultado final.

### Água
- A água deve ter transparência, reflexos/brilhos estilizados e leitura visual compatível com o estilo do jogo.
- Nadar, mergulhar, emergir e atravessar a superfície precisam ter respostas visuais e físicas coerentes.
- Efeitos de mergulho e contato com a água devem ser leves, bem posicionados e sincronizados com a ação.
- A superfície não pode parecer uma placa opaca nem esconder de forma incoerente o personagem ou o ambiente submerso.

### Árvores
- Árvores escaláveis devem ter casca detalhada e orgânica; não use listras chapadas como substituto de textura/volume.
- As copas devem ser cheias e cobrir o topo do tronco sem falhas visuais evidentes.
- A colisão de escalada deve acompanhar o volume utilizável da árvore e impedir que o sapo atravesse a copa ou fique suspenso longe da superfície.
- Compartilhe geometrias e materiais entre exemplares quando isso reduzir custo sem deixar a floresta repetitiva.

## 3. Sapo, animação e movimento

### Princípio de animação orgânica
- Toda transição de pose deve usar suavização temporal (ease, blend ou interpolação adequada). Evite cortes abruptos, snaps e estados que durem apenas um quadro sem intenção expressiva.
- Preserve continuidade de velocidade e orientação entre estados. A animação deve responder ao controle sem parecer robótica.
- O sapo deve apresentar respiração sutil quando parado.
- Saltos e mega pulos precisam de antecipação, compressão/impulso e extensão coerentes; no ar, mantenha postura aerodinâmica.
- No pouso, recolha asas/planador gradualmente e integre o impacto à recuperação corporal, sem retração instantânea.
- Evite que animações cosméticas alterem indevidamente a posição lógica, a colisão ou o controle do personagem.

### Escalada
- Mãos, pés e barriga devem permanecer apoiados de forma convincente na superfície de pedra ou tronco.
- Alterne os membros durante a subida, com transferência de peso e pequenos ajustes corporais naturais.
- Evite deslizamento duro, membros atravessando a superfície, mãos/pés flutuando e mudanças instantâneas de orientação.
- A aderência visual deve corresponder à superfície efetiva de colisão.

### Nado e mergulho
- Na superfície, braços e pernas devem produzir movimento fluido e sincronizado com a velocidade.
- No mergulho, faça a transição de superfície para submerso de maneira suave, com partículas/bolhas de água leves e resposta visual no contato.
- A direção de nado, a orientação corporal e a animação devem permanecer coerentes entre si.

### Voo e Planador de Folha
- As mãos devem parecer fechadas segurando o cabo da folha, com micro movimentos naturais.
- O corpo deve inclinar-se nas curvas e acompanhar a direção do deslocamento.
- Véus/rastros de vento devem ter corpo e leitura visual suficientes, sem excesso de geometria.
- Colunas de ar devem manter o centro translúcido e nunca encobrir o sapo; o personagem precisa permanecer legível durante todo o voo.
- A abertura, sustentação e recolhimento do planador devem ser contínuos e sincronizados com o estado de movimento.

## 4. VFX, SFX e música

### Efeitos visuais
- Priorize partículas leves em pontos/sprites, evitando malhas com triângulos quando não forem necessárias.
- Varie escala, cor, opacidade, velocidade e rotação para obter naturalidade sem excesso de partículas.
- Poeira deve se adaptar ao tipo e à altura do solo; não pode flutuar em uma altura genérica.
- Estrelinhas devem cintilar com variação sutil, não piscar de forma agressiva.
- Folhas devem seguir trajetórias orgânicas, incluindo zigue-zague quando adequado.
- Auras devem acompanhar o contorno e o volume reais do objeto — como nos potes de vaga-lumes — em vez de formar halos genéricos desconectados.
- Todo VFX deve respeitar legibilidade, identidade pixel-art e orçamento de 92.000 triângulos.

### Som e trilha
- SFX devem responder à ação e sincronizar com o instante visual correto: passos por tipo de terreno, carga e estouro do mega pulo, língua, coaxo musical, vento, água, escalada, pouso e interações.
- Diferencie materiais/terrenos quando isso melhorar a leitura tátil do mundo.
- Evite sons genéricos repetidos, atrasados ou acionados sem correspondência com a ação.
- A trilha deve ser dinâmica, acolhedora e coerente com a identidade de cada capítulo e com o momento do dia.
- Transições musicais devem respeitar a atmosfera e não cortar abruptamente, salvo quando houver intenção artística explícita.
- Evite sobreposição excessiva de SFX e música; preserve clareza e níveis confortáveis.

## 5. Mundo vivo: NPCs, diálogos, atividades e segredos

### NPCs e diálogos
- Moradores devem transmitir expressão e presença: reagem à proximidade do sapo e ao coaxo, com respostas coerentes com personalidade e contexto.
- Reações devem ser suaves e legíveis, sem disparos repetidos ou mudanças de estado involuntárias.
- Caixas de diálogo devem se adaptar a diferentes tamanhos e proporções de tela.
- A interface de diálogo jamais pode cobrir os botões de ação ou o analógico/controle virtual. Considere áreas seguras, orientação, escala e resolução.
- Texto deve permanecer legível, com quebra de linha e dimensionamento adequados; não corte conteúdo nem esconda controles essenciais.

### Atividades, progressão e segredos
- Corridas contra o tempo devem ter medalhas com metas calibradas, claras e alcançáveis por domínio da mecânica, não por inconsistência de colisão.
- Entregas de cartas devem comunicar origem, destino, objetivo e conclusão de forma compreensível.
- Colecionáveis e selos devem ter feedback visual/sonoro e registro de progresso confiável.
- Segredos devem ser descobertos por exploração e pistas ambientais coerentes; não os torne invisíveis por falhas de câmera ou colisão.
- Skins podem ter efeitos especiais, mas estes devem ser consistentes, legíveis e não oferecer vantagem injusta nem prejudicar performance ou visibilidade.
- Não quebre progresso salvo, recompensas já adquiridas ou compatibilidade do catálogo ao alterar atividades.

## 6. Negócio, segurança, catálogo e portais

### Preços e catálogo no servidor
- A validação de preço e elegibilidade deve ocorrer no servidor, usando `api/_catalogo.js` como referência central do catálogo quando aplicável.
- Faixa de preço obrigatória: skins comuns/convencionais de **R$ 2,90 a R$ 5,90**; skins Míticas a **R$ 7,90**.
- Nunca confie em preço, tipo de skin, desconto, propriedade VIP ou elegibilidade enviados pelo cliente. O servidor deve determinar os valores e validar a compra.
- A interface pode exibir preços, mas não é fonte de verdade. Mantenha consistência entre catálogo exibido e valor cobrado no servidor.
- Não altere preços, categorias ou regras comerciais sem solicitação explícita do autor.

### Trava parental
- A trava parental deve permanecer ativa. Não a remova, contorne, enfraqueça ou desative para facilitar testes, compras ou navegação.
- Mudanças no fluxo de compra, links externos, navegação ou conteúdo precisam preservar a proteção parental e validar o estado no ponto confiável do fluxo.
- Se uma tarefa exigir testar um fluxo protegido, use um método de teste que não desative a proteção em produção.

### Segredos e dados privados
- **Nunca exponha `VIP_EMAILS` em páginas, bundles, HTML, JavaScript público, respostas de API públicas, logs acessíveis ao cliente ou repositórios de assets públicos.**
- Mantenha listas de e-mails, tokens, chaves, credenciais e regras privilegiadas no servidor ou em armazenamento seguro de ambiente.
- Não copie segredos para código cliente, documentação pública, commits, fixtures distribuídas ou mensagens de erro.
- Ao modificar autenticação/autorização, aplique menor privilégio e valide permissões no servidor em cada operação sensível.
- Mensagens de erro ao cliente devem ser úteis sem revelar dados internos.

### Portais externos e redirecionamentos
- Redirecionamentos para itch.io, Newgrounds e Game Jolt devem ser seguros e restritos a destinos aprovados.
- Não aceite URLs arbitrárias fornecidas pelo usuário/cliente como destino de redirect.
- Prefira allowlist explícita de hosts e validação no servidor; rejeite esquemas perigosos, destinos inesperados e tentativas de open redirect.
- Preserve a trava parental antes de permitir saída para portal externo.
- Links externos devem abrir de forma segura, com atributos e políticas adequadas ao contexto, sem permitir acesso indevido à janela/opener.

## 7. Fluxo obrigatório de trabalho

Antes de implementar:
1. Leia esta skill e o `CLAUDE.md` aplicável.
2. Resuma em uma frase o comportamento esperado e identifique o arquivo/ponto de entrada mais provável.
3. Inspecione somente os arquivos diretamente necessários e dependências imediatas.
4. Identifique riscos para colisão, animação, performance, orçamento de triângulos, salvamento, interface e segurança, conforme o escopo.
5. Defina o teste específico que será executado; não planeje regressão completa sem solicitação expressa.

Durante a implementação:
1. Faça a menor alteração coesa que resolva a tarefa.
2. Preserve APIs, formatos de dados e compatibilidade existentes, salvo quando a tarefa exigir mudança.
3. Mantenha a qualidade artística final; não deixe placeholders ou atalhos visuais como entrega.
4. Para mudanças de geometria/VFX, avalie o impacto de triângulos e otimize antes de concluir.
5. Para catálogo, compras, dados VIP e redirects, mantenha validação e autoridade no servidor.

Antes de concluir:
1. Revise o diff para confirmar que somente arquivos pertinentes foram alterados.
2. Execute apenas os testes direcionados autorizados e uma checagem rápida de inicialização quando aplicável.
3. Informe arquivos alterados, comportamento implementado, testes executados e resultados.
4. Declare explicitamente qualquer validação pendente, incluindo medição de triângulos quando não realizada.
5. Nunca declare que uma regra foi satisfeita sem evidência.

## 8. Checklist de conformidade por tarefa

- [ ] Skill e CLAUDE.md aplicável foram consultados.
- [ ] Leitura limitada aos arquivos necessários; ampliações justificadas.
- [ ] Alteração respeita identidade Pixel-Art 3D e filtros `THREE.NearestFilter`.
- [ ] Animação, movimento, colisão e feedback estão coerentes, quando aplicável.
- [ ] Geometria/VFX respeitam o teto absoluto de 92.000 triângulos; impacto antes/depois foi avaliado.
- [ ] Interface funciona em telas diferentes e não cobre controles, quando aplicável.
- [ ] NPCs, atividades, progressão e recompensas preservam comportamento e dados, quando aplicável.
- [ ] Catálogo e preços são validados no servidor; trava parental permanece ativa.
- [ ] `VIP_EMAILS` e demais segredos não são expostos; redirects usam destinos permitidos.
- [ ] Som e música estão sincronizados e coerentes, quando aplicável.
- [ ] Apenas testes direcionados foram executados; regressão completa somente com autorização explícita.
- [ ] Diff revisado e limitações/validações pendentes declaradas.

**Regra final:** se uma solução funcionar tecnicamente, mas comprometer a identidade artística, a fluidez, a colisão, a performance, a segurança ou a experiência do jogador, ela não está pronta para ser entregue.
