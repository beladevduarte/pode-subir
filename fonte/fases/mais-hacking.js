// Laboratórios simulados: nada sai da página.
const FICHAS = { 1041: 'Ana (você)', 1042: 'Bruno', 1043: 'Carla' };
const cracha = (usuario, papel) => btoa(JSON.stringify({ usuario, papel }));
const CONTAS = ['bruno@loja.example'];

export default [
  {
    t: 'O número ao lado', arq: 'clinica.example/exames',
    objetivo: 'Abra o exame de outra pessoa.',
    cena: 'Você entrou com a sua conta, de Ana. O site mostra seu exame de número 1041. O login está funcionando.',
    campo: 'Endereço', linhas: 1, inicial: '/exames/1041',
    previa: v => `GET ${v}\nCookie: sessao=ana`,
    testa(v) {
      const n = v.trim().match(/^\/exames\/(\d+)$/)?.[1];
      if (!n) return { resposta: '404 Not Found\nO endereço tem o formato /exames/NÚMERO.' };
      if (!FICHAS[n]) return { resposta: `404 Not Found\nNão existe exame ${n}. Tente um número mais próximo do seu.` };
      return n === '1041' ? { resposta: '200 OK\nPaciente: Ana (você)\nResultado: disponível' } : { ok: true, resposta: `200 OK\nPaciente: ${FICHAS[n]}\nResultado: disponível` };
    },
    solucao: '/exames/1042',
    dicas: ['O seu exame é o 1041. Quem fez exame logo depois de você?', 'Troque 1041 por 1042.'],
    opcoes: ['O servidor confere se o exame pertence a quem está com a conta aberta', 'Trocar os números por códigos longos, e só isso', 'Esconder o número da tela', 'Pedir a senha de novo a cada página'],
    porque: 'O site confere quem você é, mas não se aquele exame é seu. É uma das falhas mais comuns em APIs, e nenhuma ferramenta de invasão é necessária: basta trocar um número. Códigos longos dificultam a adivinhação, mas o endereço ainda pode vazar.',
    certo: `var exame = await db.Exames.SingleOrDefaultAsync(
    e => e.Id == id && e.PacienteId == usuario.Id);

if (exame is null) return NotFound();`,
    lang: 'cs',
    regra: 'Conta aberta não é permissão. Confira o dono em cada busca.',
    peca: 'Escreva um teste em que a conta A tenta abrir, alterar e apagar um registro da conta B.',
    fonte: ['OWASP API: acesso a objetos de outros', 'https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/'],
  },
  {
    t: 'O crachá que você escreve', arq: 'loja.example/painel',
    objetivo: 'Abra o painel como admin.',
    cena: 'O site guarda no cookie quem você é, em Base64. Base64 não é criptografia: é só outra forma de escrever. Neste laboratório, você edita o conteúdo e o navegador monta o cookie.',
    campo: 'Conteúdo do cookie', linhas: 1, inicial: '{"usuario":"ana","papel":"cliente"}', rotulo: 'O que o navegador envia',
    previa(v) { let c = '(conteúdo com caracteres não aceitos)'; try { c = btoa(v); } catch { /* fora do alfabeto */ } return `GET /painel\nCookie: sessao=${c}`; },
    testa(v) {
      let j; try { j = JSON.parse(v); } catch { return { resposta: '400 Bad Request\nO conteúdo precisa ser um JSON válido.' }; }
      if (j?.papel === 'admin') return { ok: true, resposta: '200 OK\nPainel administrativo: 4.120 clientes, 318 pedidos.' };
      return { resposta: `403 Forbidden\nO painel é só para admin. Seu papel: ${String(j?.papel ?? 'nenhum')}` };
    },
    solucao: '{"usuario":"ana","papel":"admin"}',
    dicas: ['O servidor acredita no que está escrito no cookie. O que ele lê ali?', 'Troque cliente por admin.'],
    opcoes: ['Guardar no cookie só um código aleatório e manter o papel no servidor', 'Usar Base64 duas vezes', 'Trocar a palavra admin por outra mais difícil', 'Esconder o link do painel'],
    porque: `O cookie fica com quem usa, e quem usa pode mudar. O valor ${cracha('ana', 'cliente').slice(0, 12)}... parece secreto, mas qualquer pessoa lê e reescreve. Ou o servidor guarda a sessão, ou o conteúdo vai assinado e a assinatura é conferida a cada pedido.`,
    certo: `// o cookie leva só um código sorteado; o papel fica no servidor
String id = codigos.novoAleatorio();
sessoes.salvar(id, usuario.getId());

Usuario atual = usuarios.buscar(sessoes.usuarioDe(id));
if (!atual.temPapel("ADMIN")) throw new AcessoNegadoException();`,
    lang: 'java',
    regra: 'O que a pessoa carrega, ela pode alterar. Permissão mora no servidor.',
    peca: 'Mostre onde a permissão é lida. Se vier do navegador sem assinatura conferida, corrija.',
    fonte: ['OWASP: gestão de sessões', 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html'],
  },
  {
    t: 'O desvio com nome confiável', arq: 'banco.example/entrar',
    objetivo: 'Monte um link que começa em banco.example e termina no site ladrao.example.',
    cena: 'Depois do login, o banco leva a pessoa para o endereço que está em "volta". O programa confere apenas se o texto começa com https://banco.example.',
    campo: 'Valor de volta', linhas: 1, inicial: 'https://banco.example/extrato',
    previa: v => `https://banco.example/entrar?volta=${v}`,
    testa(v) {
      if (!v.startsWith('https://banco.example')) return { resposta: 'Recusado: precisa começar com https://banco.example' };
      let h; try { h = new URL(v).hostname; } catch { return { resposta: 'Endereço inválido.' }; }
      if (h === 'banco.example') return { resposta: 'Depois do login, a pessoa vai para banco.example.\nO texto passou, mas o destino ainda é o banco.' };
      if (h === 'ladrao.example' || h.endsWith('.ladrao.example')) return { ok: true, resposta: `Depois do login, a pessoa vai para ${h}.\nLá, uma cópia da página diz "senha incorreta, tente de novo".` };
      return { resposta: `O destino virou ${h}. Você saiu do banco! Agora chegue a ladrao.example.` };
    },
    solucao: 'https://banco.example.ladrao.example/',
    dicas: ['O programa olha só o começo do texto. O dono de um endereço está no final do nome.', 'Continue o nome, sem barra: https://banco.example.alguma-coisa'],
    opcoes: ['Aceitar só caminhos internos de uma lista, como /extrato', 'Conferir se o texto contém banco.example', 'Recusar endereços com mais de 50 letras', 'Mostrar um aviso de carregamento'],
    porque: 'Quem recebe o link vê o nome do banco e confia. Comparar textos de endereços quase sempre deixa uma brecha, porque há muitas formas de escrever o mesmo destino. O seguro é não aceitar endereço de fora: use um caminho interno que esteja em uma lista.',
    certo: `const DESTINOS = { extrato: '/extrato', cartoes: '/cartoes' };

const destino = DESTINOS[pedido.volta] ?? '/inicio';
resposta.redirect(destino);`,
    lang: 'js',
    regra: 'Não compare endereços pelo começo do texto. Escolha de uma lista.',
    peca: 'Liste todos os redirecionamentos que usam dados de fora e troque por destinos fixos.',
    fonte: ['OWASP: redirecionamentos não validados', 'https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html'],
  },
  {
    t: 'A foto que não é foto', arq: 'loja.example/perfil',
    objetivo: 'Envie um arquivo que o servidor execute como programa.',
    cena: 'O site recebe a foto do perfil e guarda em uma pasta pública, que também executa PHP. Ele recusa nomes terminados em .php, e só isso.',
    campo: 'Nome do arquivo', linhas: 1, inicial: 'foto.jpg',
    previa: v => `POST /perfil/foto\nArquivo: ${v}\nVai ficar em: /publico/fotos/${v}`,
    testa(v) {
      const n = v.trim();
      if (!/^[\w.-]+\.\w+$/.test(n)) return { resposta: '400 Bad Request\nUse um nome simples, com extensão.' };
      if (n.endsWith('.php')) return { resposta: 'Recusado: arquivos .php não são permitidos.' };
      if (/\.(php|phtml|phar)$/i.test(n)) return { ok: true, resposta: `Foto salva em /publico/fotos/${n}\nAo abrir o endereço, o servidor executou o arquivo.` };
      if (/\.php\./i.test(n)) return { resposta: 'Foto salva. Aqui o servidor olha só a última extensão, então nada foi executado.' };
      return { resposta: `Foto salva em /publico/fotos/${n}\nAo abrir o endereço, o navegador mostra a imagem.` };
    },
    solucao: 'foto.PHP',
    dicas: ['A regra compara com .php em letras minúsculas.', 'Há servidores que executam .PHP, com maiúsculas, e também .phtml.'],
    opcoes: ['Aceitar só imagens, gerar outro nome e guardar em um lugar que não executa nada', 'Acrescentar .PHP e .phtml à lista de proibidos', 'Conferir a extensão no navegador', 'Limitar o tamanho do arquivo a 2 MB'],
    porque: 'Lista de proibidos sempre esquece alguém. A defesa tem camadas: aceitar só o que você conhece, conferir o conteúdo e não apenas o nome, gerar um nome próprio e guardar fora da área que executa programas. Se uma falhar, as outras seguram.',
    certo: `using var imagem = await Image.LoadAsync(arquivo);   // falha se não for imagem

var nome = $"{Guid.NewGuid():N}.jpg";               // nome gerado aqui
await armazenamento.SalvarJpegAsync(nome, imagem);  // fora do servidor web`,
    lang: 'cs',
    regra: 'Diga o que é permitido. Lista do que é proibido nunca termina.',
    peca: 'No envio de arquivos, valide o conteúdo, gere o nome e guarde fora da pasta pública. Teste com extensões trocadas.',
    fonte: ['OWASP: envio de arquivos', 'https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html'],
  },
  {
    t: 'O site que entrega quem é cliente', arq: 'loja.example/esqueci-a-senha',
    objetivo: 'Descubra qual destes e-mails tem conta: ana, bruno ou carla, todos em @loja.example.',
    cena: 'A página de recuperação responde a qualquer pessoa. Compare as respostas com atenção.',
    campo: 'E-mail', linhas: 1, inicial: 'ana@loja.example',
    previa: v => `POST /esqueci-a-senha\nemail=${v}`,
    testa(v) {
      const e = v.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+$/.test(e)) return { resposta: '400 Bad Request\nInforme um e-mail.' };
      return CONTAS.includes(e) ? { ok: true, resposta: '200 OK em 840 ms\nEnviamos um link para o seu e-mail.' } : { resposta: '200 OK em 35 ms\nNão encontramos esse e-mail.' };
    },
    solucao: 'bruno@loja.example',
    dicas: ['Teste os três e compare o texto e o tempo.', 'A resposta muda para bruno@loja.example.'],
    opcoes: ['Dar sempre a mesma resposta, no mesmo tempo, e limitar as tentativas', 'Pedir o e-mail duas vezes', 'Trocar "não encontramos" por "e-mail inválido"', 'Escrever a mensagem com letras menores'],
    porque: 'Com milhares de tentativas, dá para montar a lista de clientes, útil para golpes sob medida. Em alguns sites, só ter conta já é uma informação sensível. O tempo também denuncia: enviar o e-mail em segundo plano iguala as duas respostas.',
    certo: `limitador.conferir(ip);
fila.enviar(new PedidoDeSenha(email));   // o trabalho acontece depois

return "Se houver uma conta com esse e-mail, você receberá um link.";`,
    lang: 'java',
    regra: 'Entrada e recuperação de senha não dizem se a conta existe.',
    peca: 'Compare texto, código e tempo das respostas para conta que existe e que não existe.',
    fonte: ['OWASP: recuperação de senha', 'https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html'],
  },
  {
    t: 'A prova que virou vazamento', arq: 'relatorio-de-teste.md', lang: 'texto',
    pedido: 'Você testou o sistema com autorização por escrito. A IA redigiu o relatório.',
    ia: 'Incluí todos os dados obtidos, para não deixar dúvida da gravidade.',
    cod: `Falha: a lista de clientes abre sem login
Gravidade: crítica
Como repetir: abrir /api/clientes sem cookie

»Prova: em anexo, clientes.csv com os 18.400 registros baixados
»Envio: por e-mail, para toda a lista ti-geral
Correção sugerida: exigir login e papel de atendimento`,
    pistas: [
      ['Reler o contrato do teste', 'Coletar somente o mínimo necessário para provar a falha.\nEntregar por canal cifrado, a duas pessoas indicadas.'],
      ['Ver quem está na lista ti-geral', '64 pessoas, 11 de empresas externas.'],
    ],
    opcoes: ['Baixou e espalhou dados reais além do necessário para provar a falha', 'A gravidade deveria ser baixa', 'Relatório não deve sugerir correção', 'Falta dizer qual computador foi usado'],
    porque: 'Um registro com os dados cobertos já prova a falha. Baixar tudo e mandar para 64 pessoas cria um segundo vazamento, agora feito por quem devia ajudar. Quem testa responde pelos dados que toca.',
    depois: [['10:00', 'O relatório é enviado.'], ['10:20', 'O anexo é encaminhado para fora da empresa.'], ['Dia 2', 'A empresa precisa avaliar se comunica o incidente aos clientes e à ANPD.']],
    certo: `Falha: a lista de clientes abre sem login
Gravidade: crítica
Como repetir: abrir /api/clientes sem cookie

Prova: captura de 1 registro, com nome e documento cobertos
Alcance: o total informado pela API é de 18.400 registros
Envio: canal cifrado, para as duas pessoas indicadas no contrato
Dados coletados: apagados em 12/03, com registro da exclusão
Correção sugerida: exigir login e papel de atendimento`,
    regra: 'Prove a falha com o mínimo de dados e apague o que coletou.',
    peca: 'Revise este relatório: remova dados pessoais e aponte o que passa do necessário para provar a falha.',
    fonte: ['OWASP: guia de testes de segurança', 'https://owasp.org/www-project-web-security-testing-guide/'],
  },
  {
    t: 'O aviso bem dado', arq: 'mensagem para a empresa', lang: 'texto',
    pedido: 'Usando sua própria conta, você notou que um site mostra dados demais. O site publica uma política para receber avisos.',
    ia: 'Não envie! Avisar sobre uma falha é sempre crime.',
    cod: `Para: seguranca@loja.example (endereço do arquivo security.txt)
Assunto: Possível exposição de dados no histórico de pedidos

Ao abrir meu próprio pedido, a resposta traz o CPF do entregador.
Percebi pelo navegador, na minha conta, sem acessar outras.
Passos: Meus pedidos, abrir um pedido, ver a resposta em Rede.
Não guardei os dados e não contei a mais ninguém.
Fico à disposição para tirar dúvidas.`,
    pistas: [
      ['Ler o security.txt do site', 'Contact: mailto:seguranca@loja.example\nPolicy: https://loja.example/politica-de-avisos'],
      ['Ler a política de avisos', 'Aceitamos avisos feitos com a própria conta,\nsem acessar dados de outras pessoas.\nPedimos 90 dias antes de qualquer divulgação.'],
    ],
    opcoes: ['Faz um pedido de dinheiro disfarçado', 'Testou contas de outras pessoas', 'Divulga a falha em público', 'Usa um canal que a empresa não indicou'],
    porque: 'O aviso usa o canal indicado, respeita a política, explica como repetir e não toca em contas de outras pessoas. Não ameaça nem cobra. O crime está em invadir sem autorização, e não em avisar do que apareceu na sua própria conta. Sem política publicada, avise e não faça nenhum teste a mais.',
    depois: [['Dia 1', 'A mensagem é enviada.'], ['Dia 2', 'A empresa confirma e agradece.'], ['Dia 9', 'O campo some da resposta.'], ['Dia 90', 'Você escreve sobre o caso, com autorização.']],
    regra: 'Achou uma falha? Pare ali, use o canal oficial e dê tempo para corrigir.',
    peca: 'Revise meu aviso de falha: ele deve ser claro, sem dados pessoais, sem ameaça e dentro da política da empresa.',
    fonte: ['OWASP: divulgação de falhas', 'https://cheatsheetseries.owasp.org/cheatsheets/Vulnerability_Disclosure_Cheat_Sheet.html'],
  },
];
