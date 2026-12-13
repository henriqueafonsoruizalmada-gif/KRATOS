# KRATOS • Forge Your Strength

[**Abrir KRATOS no GitHub Pages**](https://henriqueafonsoruizalmada-gif.github.io/KRATOS/)

PWA estática em português para adultos saudáveis. Primeira versão experimental. Não substitui avaliação médica nem prescrição de treinador. Não há testes máximos autoguiados.

## Executar e instalar

Com Python 3, rode `python3 -m http.server 8056 --directory docs` e acesse http://localhost:8056/. Para iPhone use HTTPS. Abra no Safari, escolha Compartilhar → Adicionar à Tela de Início e inicie pelo ícone ainda com internet. Espere o primeiro carregamento antes de desligar a rede. O Safari e a versão instalada podem manter armazenamentos separados.

Configure o perfil, registre as condições do dia e prepare a sessão. Abra cada exercício para ler as instruções. Registre séries uniformes e carga externa total, ou por braço na remada. Para omitir um exercício, informe zero nos campos correspondentes. Em Avaliações, registre apenas testes previamente realizados em condições comparáveis. Medidas são autorrelatadas, sem integração com sensores. A preensão não mede a força máxima de corpo inteiro. A recuperação cardíaca compara a frequência final com a de um minuto depois.

## Atualizar a publicação deste repositório

O site usa a raiz da branch `gh-pages`. A branch `main` contém o código-fonte, testes, documentação e triagem semanal. Alterar apenas o catálogo científico não exige uma nova publicação. Para lançar uma versão, atualize o cache em docs/sw.js, teste e envie o commit revisado para main. Na raiz de uma cópia atualizada, execute em Bash:

```bash
set -e
git fetch origin
test "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)"
release=$(git commit-tree HEAD:docs -p origin/gh-pages -m "Publicar $(git rev-parse --short HEAD)")
git push origin "$release:refs/heads/gh-pages"
```

Acompanhe o build em Actions. A variável KRATOS_URL permite rodar o teste em uma instalação já publicada, incluindo o caminho e a barra final. O teste usa dados fictícios locais.

## Publicação em repositório novo

Requer Git, GitHub CLI autenticada com permissão para criar repositórios, gravar workflows e administrar Pages. Configure `gh auth setup-git`. Na pasta extraída execute `bash publish.sh`. O script limita a conta, cria KRATOS público ou aceita o repositório público KRATOS vazio. Interrompe se houver uma main diferente e permite retomar a configuração do Pages se a main já corresponder ao commit local. Nunca força push. Não coloque backups pessoais nesta pasta. Se KRATOS já tiver sido criado vazio, confirme proprietário e ausência de commits antes de enviar a branch main manualmente e selecione Settings → Pages → Deploy from a branch → main → /docs. Verifique o build e o endereço em Pages.

## Componentes e persistência

- docs/app.js controla rotas por hash, formulários, histórico e gráficos. O volume exclui o peso corporal. Os gráficos de frequência incluem semanas vazias. O alerta de estagnação sinaliza três valores consecutivos iguais e não diagnostica platô.
- docs/engine.js calcula semanas corridas de sete dias desde a configuração, inclusive períodos sem treino. Semanas 1–2 de adaptação, 3–4 de força, 5–6 de potência, 7 de consolidação e 8 de recuperação. Disponibilidade limitada a três sessões, com ao menos 48 horas entre registros. Sono ruim e fadiga alta exigem descanso. Dor ou limitação bloqueia o treino. Fadiga moderada, sono regular, queda relatada ou grande carga esportiva reduzem a sessão.
- Duas sessões anteriores com folga, mesma carga e metas completas permitem até 2,5% de aumento nas fases de força e consolidação, ou uma repetição adicional sem carga. Arredonde para baixo conforme o equipamento. Novo ciclo mantém a base e retira movimentos com halteres incompletos nas duas últimas exposições do ciclo anterior. Cargas antigas sem uso por 21 dias são zeradas. Peso contextualiza a carga relativa e altura orienta a distância da parede. Não se infere força pela antropometria. As regras são escolhas conservadoras de projeto, sem validação clínica.
- docs/library.js contém 13 exercícios. docs/illustrations.js desenha duas ou três posições numeradas por exercício. Cada ficha aparece no treino e na biblioteca, inclusive offline. Para adicionar exercícios, mantenha os índices antigos e acrescente a ficha, as doses e a sequência no mesmo índice. O teste em engine.test.js exige uma sequência para toda a biblioteca.
- As sessões regulares incluem soco reto e chute frontal baixo no ar, sem carga externa, com repetições por lado. Nas semanas 5 e 6, as sessões elegíveis combinam flexão rápida na parede e salto baixo supervisionado. As sessões reduzidas preservam somente aquecimento, mobilidade, equilíbrio e recuperação. As sequências são ilustrativas. Não estimam potência ou força de impacto. As revisões contextualizam o treinamento, sem fundamentar individualmente todas as doses ou técnicas. A biblioteca não cobre periodização competitiva avançada.
- localStorage usa a chave kratos.1 na origem. Não há servidor de dados, sincronização ou criptografia. Em Configurações, use Restaurar backup JSON para transferir os dados entre instalações. A restauração valida o arquivo e solicita confirmação antes de substituir os dados. Outros scripts da mesma origem podem ler os dados. Limpeza do navegador ou remoção pelo sistema pode apagar registros. Exporte JSON periodicamente para local privado. Mantenha a chave em atualizações e migre o esquema antes de alterações incompatíveis.
- docs/sw.js armazena os arquivos locais. Incremente a versão do cache em cada release e atualize a lista de arquivos. Feche todas as janelas e reabra para ativar uma atualização. Links externos exigem conexão.

## Evidências e governança

studies.json contém DOI, PMID, PMCID e data quando presentes. PMID 41843416 e PMC12965823 representam a mesma publicação. A segunda revisão tem PMID 36834211. Consulte os links na aba Ciência.

.github/workflows/science.yml executa science.py às segundas, 07h17 UTC, e sob demanda. Consulta Europe PMC, incluindo registros PubMed, com janela móvel de 21 dias de indexação. A busca é seletiva e pode perder estudos. Sem API de IA, chaves ou serviços pagos. Requer Actions com escrita de conteúdo na main. Branch protegida pode impedir o commit. O Git mantém o histórico. A lista de candidatos fica no repositório, fora do aplicativo.

Classes A/B/C são triagem por termos de desenho, sem avaliação automática de qualidade metodológica. A comparação associa o tema a uma regra anterior e propõe revisão ou manutenção. Não interpreta resultados ou estima efeito. Antes de aprovar, um profissional deve verificar texto integral, população, comparador, dose, certeza, risco de viés, relevância esportiva, efeitos adversos e consistência com outras sínteses. Documentar decisão, justificativa e referências em PR. Exigir revisão e aprovação antes de alterar o motor e atualizar a descrição de protocolos em science.py. A automação só grava studies.json. Proteção de branch e aprovação obrigatória dependem do administrador do GitHub.

## Testes

Execute `node engine.test.js` com Node 24 e `python3 test_science.py`. Para o fluxo móvel, com o servidor local ativo, instale Playwright para Python e Chromium em /usr/bin/chromium e rode `python3 test.py`. O teste usa contexto descartável. Antes de uso real valide instalação, atualização e modo avião no iOS.
