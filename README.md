# KRATOS • Forge Your Strength

[Abrir o aplicativo](https://henriqueafonsoruizalmada-gif.github.io/KRATOS/)

Preparação física esportiva para adultos saudáveis. Priorize controle, recuperação e segurança. Em situações de risco, procure distância, abrigo e ajuda. As aulas são demonstrações individuais sem contato. Para treinar com outras pessoas, procure um instrutor qualificado. As orientações não substituem avaliação médica ou prescrição profissional.

## Primeira utilização

No iPhone, abra no Safari e use Compartilhar → Adicionar à Tela de Início. Abra com internet e aguarde o carregamento inicial. Depois, o service worker mantém as rotinas e os vídeos em cache. Ao atualizar, feche as janelas do app e reabra com internet. O Safari e o aplicativo instalado podem manter bancos de dados separados.

A navegação antiga foi substituída. Comece em Perfil, confira os valores sugeridos e preencha todos os campos. Usuários antigos precisam completar as novas perguntas. O diário mantém treinos e avaliações anteriores, sem os formulários antigos de avaliação. A meta escolhida determina a primeira rotina aberta.

- **Musculação** inclui hipertrofia, força e potência. Experiência, equipamento, sessões recentes e recuperação influenciam a proposta. Nunca teste o máximo sozinho nem treine com dor.
- **Corrida** inclui base, corrida contínua e intervalos controlados. A opção de intervalos exige histórico de corrida confortável por 30 minutos e condições favoráveis. O plano inicial intercala dois trechos de dois minutos fortes, sem esforço máximo, com três minutos caminhando. Use aquecimento e volta à calma.
- **Artes marciais** contém cinco vídeos esquemáticos de seis segundos, legendados e sem áudio, em Kickboxing, Jiu-Jitsu e Muay Thai. Use Ver aulas e vídeos ou prepare a sessão. Os diagramas são ilustrativos. Não ensinam contato, imobilizações ou combate real.
- **Diário** lista sessões, histórico de avaliações, evolução por exercício e backup. Para exercícios com halter, o gráfico mostra kg. Nos demais, mostra séries × repetições ou tempo informado. Séries unilaterais são registradas por lado.

No Perfil, informe sintomas, sono e fadiga a cada dia de treino e sempre que houver mudanças. Salvar abre a rotina da meta escolhida ou a orientação de pausa. Cada modalidade explica seu objetivo. O botão **Ilustrações e explicações** alterna entre o guia completo e uma lista compacta e guarda a escolha no aparelho. O registro de resultados é opcional e fica no Diário. As opções são alternativas, não uma lista para completar no mesmo dia. Fora da divisão de academia, o intervalo padrão é de 48 horas. A oitava semana é leve. Há reduções e pausas por sintomas, desempenho, sono e rotina. As faixas de água e alimentação são registros aproximados, não metas clínicas. Cargas externas partem do histórico ou da referência informada e são zeradas após 21 dias sem registro do exercício. Duas sessões recentes concluídas com folga podem aumentar repetições ou duração, sem aumento automático do peso.

## Trocas

Em cada exercício preparado, use **Trocar agora** ou escolha um intervalo de 1, 2, 4, 6 ou 8 semanas. Há também troca somente manual. As escolhas são salvas por posição da rotina e conjunto de alternativas, independentemente dos demais exercícios. O prazo padrão parte do salvamento do perfil ou da última mudança desse padrão. Alterar o prazo individual ou trocar manualmente reinicia somente o prazo daquela posição. A próxima alternativa é calculada quando a sessão é preparada, sem agendamento externo. Modificações de equipamento ou elegibilidade podem mudar as alternativas. Restrições de segurança sempre prevalecem.

## Evidências e limites

- [ACSM, 2026](https://pubmed.ncbi.nlm.nih.gov/41843416/) e [texto completo](https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/) são a mesma publicação sobre força, hipertrofia e desempenho.
- [Revisão sistemática, 2023](https://pubmed.ncbi.nlm.nih.gov/36834211/) sobre treinamento resistido em esportes olímpicos de combate.
- [OMS](https://www.who.int/news-room/fact-sheets/detail/physical-activity) sobre atividade física.

As doses, prazos de troca e critérios de triagem são escolhas do aplicativo, sem validação clínica. O app não estima potência de impacto. O fluxo science.yml consulta o Europe PMC às segundas às 07h17 UTC e registra candidatos em studies.json. A classificação é preliminar, por desenho de estudo. Exigir avaliação humana de relevância, qualidade, segurança e aprovação antes de alterar o protocolo. Nenhuma alteração automática de prescrição. Sem IA paga.

## Dados, testes e publicação

localStorage usa a chave kratos.1 na origem. Os dados ficam sem criptografia e sem sincronização. Scripts da mesma origem podem acessá-los. Limpar os dados do navegador pode apagar os registros. Em Perfil ou Diário, exporte o JSON para local privado. Restaurar substitui os dados após confirmação.

Use Node 24 e Python 3. Execute `node engine.test.js`, `python3 test_science.py` e `python3 -m http.server 8057 --directory docs`. Em outro terminal, rode `python3 test.py` com Playwright e Chromium em /usr/bin/chromium. Para testar produção, defina KRATOS_URL incluindo a barra final. Para gerar novamente os vídeos, use Node com sharp instalado e FFmpeg com libx264 e execute `node videos.mjs`.

A branch main armazena o código. A raiz de gh-pages recebe a árvore de docs. Em atualizações, incremente a versão do cache de sw.js e mantenha os índices de exercícios para compatibilidade. Após testes, com a main revisada e sincronizada, execute `git fetch origin` e `git push origin "$(git commit-tree HEAD:docs -p origin/gh-pages -m 'Publicar KRATOS')":refs/heads/gh-pages`. Verifique o resultado em Actions e teste no endereço público.


## Fichas de academia

Escolha Academia no Perfil e selecione Hipertrofia para usar as faixas da ficha original. Força reduz a faixa dos dois primeiros exercícios de A, B e C para 6–8 em praticantes experientes. Potência usa uma sessão própria e não avança A–D. Selecione 8 semanas para revisar os exercícios a cada oito semanas desde a ativação de Academia. Os prazos antigos são preservados. A fase de recuperação acompanha o calendário geral do perfil.

A sequência contínua é A (peito, ombros, tríceps), B (costas, bíceps, deltoide posterior), C (pernas, panturrilha, abdômen) e D (ombros). Concluir sem cargas salva apenas presença. Registrar pelo Diário permite acompanhar resultados. Há pelo menos 24 horas entre fichas e 48 horas entre A, B e D. Um exemplo é segunda, quarta, quinta e sexta, com sábado leve opcional. O teto semanal inclui todas as sessões do app. Iniciantes, rotina intensa e outros esportes podem reduzir a frequência. O volume original é alto para os ombros. Revise com um profissional antes de adotá-lo.

As regras em docs/gym.js são heurísticas. Cada prazo vencido alterna as variações sem duas execuções recentes concluídas com folga no período. Uma posição por ficha alterna mesmo com progresso. Escolha Somente manual para fixar um exercício. O menor incremento é sugerido após duas sessões recentes no topo da faixa com folga e a mesma carga positiva. O app não converte pesos entre aparelhos. Os desenhos esquemáticos representam padrões de movimento e não a geometria de cada máquina.

## Potência de peitoral

Nas duas primeiras semanas ou durante a fase de base, o app prioriza flexões controladas na parede. A partir da terceira semana, se houver experiência e recuperação adequada, Academia oferece supino na máquina, halteres no banco reto ou flexão rápida na parede. Use ⇄ para mudar a opção. Com halteres, use banco estável ou escolha a parede. O bloco com carga substitui o exercício de empurrar anterior e mantém 2 séries de 4 repetições com 120 segundos de pausa. A dose é uma escolha conservadora do app. Os registros de potência são separados dos supinos de força e hipertrofia e não geram sugestões automáticas de peso. A quinta sessão de musculação em Academia e a oitava semana são leves. Não há estimativa de potência ou impacto a partir de kg e repetições.
