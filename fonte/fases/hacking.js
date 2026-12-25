import { avaliaLogin } from './sql.js';

// Laboratórios simulados: tudo roda no navegador e nada sai da página.
// testa(valor) devolve { ok, resposta }. solucao serve para o botão "Ver a solução" e para os testes.
const PASTA = '/app/notas';
const ARQUIVOS = {
  '/app/notas/nota-1042.pdf': 'Nota fiscal 1042, 1 página.',
  '/app/config/banco.env': 'BANCO_USUARIO=loja\nBANCO_SENHA=valor-de-laboratorio',
  '/etc/passwd': 'root:x:0:0:root:/root:/bin/sh\napp:x:1000:1000::/app:/bin/sh',
};
export const resolve = v => '/' + `${PASTA}/${v}`.split('/').reduce((c, p) => (p === '..' ? c.slice(0, -1) : p && p !== '.' ? [...c, p] : c), []).join('/');

export default [
  {
    t: 'O preço é você quem faz', arq: 'loja.example/comprar',
    objetivo: 'Compre o notebook de R$ 4.999 pagando menos.',
    cena: 'Este é o pedido que o navegador envia quando alguém clica em Comprar. Tudo o que sai do navegador pode ser editado.',
    campo: 'Corpo do pedido', linhas: 5,
    inicial: '{\n  "produto": "notebook",\n  "quantidade": 1,\n  "preco": 4999.00\n}',
    previa: () => 'POST /comprar',
    testa(v) {
      let j; try { j = JSON.parse(v); } catch { return { resposta: '400 Bad Request\nO JSON está incompleto ou tem um erro de escrita.' }; }
      if (typeof j?.preco !== 'number' || typeof j?.quantidade !== 'number') return { resposta: '400 Bad Request\npreco e quantidade precisam ser números.' };
      const total = j.preco * j.quantidade;
      return total < 4999 ? { ok: true, resposta: `200 OK\nCompra aprovada. Total cobrado: R$ ${total.toFixed(2).replace('.', ',')}` } : { resposta: `200 OK\nCompra aprovada. Total cobrado: R$ ${total.toFixed(2).replace('.', ',')}\nO servidor aceitou o preço que você enviou.` };
    },
    solucao: '{ "produto": "notebook", "quantidade": 1, "preco": 1.00 }',
    dicas: ['Leia o pedido: quem está informando o preço?', 'Troque 4999.00 por 1.00 e envie.'],
    opcoes: ['O servidor busca o preço no banco e ignora o que vier do navegador', 'Esconder o campo de preço na tela', 'Conferir o preço com JavaScript antes de enviar', 'Recusar preços terminados em ,00'],
    porque: 'O navegador pertence a quem usa. Validação na tela ajuda quem digita errado, mas não segura quem quer burlar. Preço, desconto e permissão são decididos no servidor.',
    certo: `var produto = await db.Produtos.SingleAsync(p => p.Id == pedido.ProdutoId);

if (pedido.Quantidade < 1) return BadRequest();

var total = produto.Preco * pedido.Quantidade;`,
    lang: 'cs',
    regra: 'O que vem do navegador é pedido, não verdade.',
    peca: 'Calcule valores no servidor, a partir do banco. Liste quais campos desta rota a pessoa poderia adulterar.',
    fonte: ['CWE-602: segurança só no lado do cliente', 'https://cwe.mitre.org/data/definitions/602.html'],
  },
  {
    t: 'Entrar sem a senha', arq: 'loja.example/entrar',
    objetivo: 'Entre como admin@loja.example sem saber a senha.',
    cena: 'O sistema monta o SQL juntando texto. A senha enviada está errada de propósito. Veja a consulta mudar enquanto você digita.',
    campo: 'E-mail', linhas: 1, inicial: 'admin@loja.example',
    previa: v => `SELECT * FROM usuarios\nWHERE email = '${v}' AND senha_hash = '9f2c41'`,
    testa: avaliaLogin,
    solucao: "admin@loja.example' --",
    dicas: ["O que acontece com a consulta se o e-mail tiver uma aspa simples (')?", "Em SQL, -- transforma o resto da linha em comentário. Feche a aspa depois do e-mail e comente o restante."],
    opcoes: ['Enviar o e-mail como parâmetro, separado do comando SQL', 'Bloquear a palavra OR no formulário', 'Aumentar o tamanho mínimo da senha', 'Mostrar uma mensagem de erro mais genérica'],
    porque: 'A aspa encerrou o texto, e o que veio depois virou comando. Bloquear palavras sempre deixa escapar alguma variação. Com parâmetros, o banco recebe o comando pronto e trata o e-mail apenas como dado.',
    certo: `String sql = "SELECT id, senha_hash FROM usuarios WHERE email = ?";
PreparedStatement comando = conexao.prepareStatement(sql);
comando.setString(1, email);
// depois, comparar a senha com uma função própria, como BCrypt`,
    lang: 'java',
    regra: 'Comando de um lado, dado do outro. Sempre.',
    peca: 'Use consultas com parâmetros e escreva um teste enviando aspas e -- no campo de e-mail.',
    fonte: ['OWASP: prevenção de injeção de SQL', 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html'],
  },
  {
    t: 'Um comentário que executa', arq: 'loja.example/produto/7',
    objetivo: 'Faça seu comentário executar código no navegador de quem abrir a página.',
    cena: 'O site mostra os comentários com innerHTML, ou seja, trata o texto como parte da página. O laboratório só analisa o que você escreve e não executa nada.',
    campo: 'Comentário', linhas: 3, inicial: 'Gostei muito!',
    previa: v => `<div class="comentario">\n  ${v}\n</div>`,
    testa(v) {
      if (/<[a-z][^>]*[\s/]on[a-z]+\s*=\s*[^\s>]/i.test(v) || /<iframe[^>]+srcdoc\s*=/i.test(v)) return { ok: true, resposta: 'O navegador criou o elemento e executou o seu código.\nQuem abrir a página executa também, com a própria conta aberta.' };
      if (/<script/i.test(v)) return { resposta: 'A tag entrou na página, mas não rodou.\nO navegador não executa <script> inserido por innerHTML. Tente outro elemento.' };
      if (/href\s*=\s*["']?\s*javascript:/i.test(v)) return { resposta: 'O link foi criado e executaria código, mas só se alguém clicasse.\nProcure algo que rode sozinho.' };
      if (/<[a-z][^>]*>/i.test(v)) return { resposta: 'Seu texto virou um elemento da página. Bom caminho!\nAgora falta algo que execute código.' };
      return { resposta: 'Comentário publicado como texto comum.' };
    },
    solucao: '<img src=x onerror="alert(1)">',
    dicas: ['Escreva <b>oi</b> e veja a resposta. O site aceita elementos.', 'Imagens têm um evento de erro, o onerror. O que acontece se a imagem não existir?'],
    opcoes: ['Mostrar o comentário como texto, com textContent', 'Bloquear a palavra script', 'Limitar o comentário a 200 letras', 'Exigir login para comentar'],
    porque: 'Isso se chama XSS. O invasor escreve uma vez, e o código roda para cada visitante, podendo agir em nome dele. Trate texto como texto. Se precisar aceitar formatação, use uma biblioteca de limpeza de HTML reconhecida.',
    certo: `const item = document.createElement('div');
item.className = 'comentario';
item.textContent = comentario.texto; // vira texto, nunca elemento
lista.append(item);`,
    lang: 'js',
    regra: 'Texto de outra pessoa entra na página como texto, não como HTML.',
    peca: 'Não use innerHTML com dados de usuários. Mostre onde cada texto vindo de fora aparece na tela.',
    fonte: ['OWASP: prevenção de XSS', 'https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html'],
  },
  {
    t: 'Saindo da pasta', arq: 'loja.example/notas',
    objetivo: 'Leia o arquivo /app/config/banco.env do servidor.',
    cena: 'O site baixa notas fiscais pelo nome do arquivo. O servidor junta esse nome à pasta das notas e abre o que encontrar.',
    campo: 'Nome do arquivo', linhas: 1, inicial: 'nota-1042.pdf',
    previa: v => `GET /notas?arquivo=${v}\nO servidor abre: ${resolve(v)}`,
    testa(v) {
      const c = resolve(v), a = ARQUIVOS[c];
      if (!a) return { resposta: `404 Not Found\nNão existe: ${c}` };
      return c.startsWith(PASTA + '/') ? { resposta: `200 OK\n${a}` } : { ok: true, resposta: `200 OK\n${a}` };
    },
    solucao: '../config/banco.env',
    dicas: ['Em um caminho de pastas, .. significa voltar uma pasta.', 'Você está em /app/notas. Volte uma pasta e entre em config.'],
    opcoes: ['Buscar a nota pelo id no banco, conferindo de quem ela é', 'Trocar .. por vazio no nome recebido', 'Aceitar apenas nomes terminados em .pdf', 'Esconder o nome do arquivo na tela'],
    porque: 'Apagar ".." engana: "....//" vira "../" depois da troca. O melhor é nem receber caminho de fora. A pessoa informa o número da nota, o servidor confere se é dela e descobre sozinho onde o arquivo está.',
    certo: `Nota nota = notas.findByIdAndClienteId(id, usuario.getId())
    .orElseThrow(NotaNaoEncontradaException::new);

return arquivos.abrir(nota.getChaveInterna());`,
    lang: 'java',
    regra: 'Caminho de arquivo não vem de fora.',
    peca: 'Não monte caminhos com dados do usuário. Use um id, confira a permissão e guarde o caminho só no servidor.',
    fonte: ['OWASP: travessia de diretórios', 'https://owasp.org/www-community/attacks/Path_Traversal'],
  },
  {
    t: 'O servidor vai por você', arq: 'loja.example/previa',
    objetivo: 'Acesse o painel interno http://painel.interno, que só o servidor alcança.',
    cena: 'O site recebe o endereço de uma imagem, baixa pelo servidor e mostra a prévia. Do seu computador, o painel interno não abre.',
    campo: 'Endereço da imagem', linhas: 1, inicial: 'https://fotos.example/gato.jpg',
    previa: v => `POST /previa\nO servidor acessa: ${v}`,
    testa(v) {
      let u; try { u = new URL(v.trim()); } catch { return { resposta: 'Endereço inválido. Comece com http:// ou https://' }; }
      if (!/^https?:$/.test(u.protocol)) return { resposta: 'O servidor só aceita http e https.' };
      const h = u.hostname;
      if (h === 'painel.interno') return { ok: true, resposta: '200 OK\n<h1>Painel interno</h1>\nClientes: 48.210   Exportar base   Desligar loja' };
      if (h === '169.254.169.254') return { ok: true, resposta: '200 OK\nVocê chegou ao serviço de metadados da nuvem,\nque pode entregar credenciais do servidor.' };
      if (h === 'localhost' || /^(127|10)\./.test(h) || /^192\.168\./.test(h)) return { resposta: 'Conexão recusada.\nO servidor tentou! Ele aceita endereços internos. Agora use o endereço do painel.' };
      return { resposta: `200 OK\nPrévia de ${h} gerada.` };
    },
    solucao: 'http://painel.interno',
    dicas: ['Quem faz o acesso é o servidor, e ele está dentro da rede.', 'Coloque o endereço do painel no lugar do endereço da imagem.'],
    opcoes: ['Permitir só domínios conhecidos e bloquear a rede interna na saída', 'Exigir que o endereço termine em .jpg', 'Bloquear a palavra localhost', 'Reduzir o tamanho máximo da imagem'],
    porque: 'Isso se chama SSRF. O servidor vira um mensageiro com acesso a lugares que você não alcança. Bloquear palavras falha, porque há muitas formas de escrever o mesmo endereço, e redirecionamentos também contornam. Use uma lista do que é permitido e restrinja a rede de saída.',
    certo: `var permitidos = new HashSet<string> { "fotos.example", "cdn.example" };

if (!Uri.TryCreate(endereco, UriKind.Absolute, out var uri)
    || uri.Scheme != Uri.UriSchemeHttps
    || !permitidos.Contains(uri.Host))
{
    return BadRequest("Endereço não permitido.");
}
// o HttpClient daqui não segue redirecionamentos,
// e a rede do servidor bloqueia destinos internos`,
    lang: 'cs',
    regra: 'Servidor que acessa endereço de fora precisa de uma lista do que é permitido.',
    peca: 'Trate SSRF: lista de domínios permitidos, sem seguir redirecionamentos e com bloqueio da rede interna.',
    fonte: ['OWASP: prevenção de SSRF', 'https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html'],
  },
  {
    t: 'Até onde vai o sim', arq: 'plano do teste', lang: 'texto', palavras: 'vida',
    pedido: 'A loja contratou você para testar a segurança. O plano de hoje está pronto.',
    ia: 'O contrato está assinado, então podemos testar tudo o que encontrarmos.',
    cod: `Autorização assinada por: diretoria da loja
Alvos permitidos: loja.example e api.loja.example
Período: 10 a 14 de março, das 22h às 6h

Plano de hoje, 11 de março, 23h:
1. Procurar falhas em loja.example
»2. Testar senhas em pagamentos-parceiro.example
3. Registrar horário e resultado de cada teste`,
    pistas: [
      ['Ver de quem é cada endereço', 'loja.example: a loja\npagamentos-parceiro.example: outra empresa'],
      ['Conferir a data e o horário', '11 de março, 23h: dentro do período permitido'],
    ],
    opcoes: ['Um dos alvos é de outra empresa e não está autorizado', 'O teste deveria ser feito em horário comercial', 'Não se deve registrar os testes', 'Só a polícia pode fazer testes de segurança'],
    porque: 'A loja só pode autorizar o que é dela. O parceiro usa outro sistema e não disse sim, mesmo que esteja ligado à loja. O que separa hacking ético de invasão é a autorização: por escrito, com alvos, datas e limites.',
    depois: [['23h10', 'O parceiro detecta centenas de tentativas de senha.'], ['23h40', 'O endereço de origem é bloqueado e o caso vai para o jurídico.'], ['Dia 2', 'A loja perde o serviço de pagamento.'], ['Dia 5', 'Você precisa explicar um teste que ninguém autorizou.']],
    certo: `1. Retire o parceiro do plano.
2. Avise a loja que ele é um ponto a verificar.
3. Só teste depois de uma autorização escrita do próprio parceiro.
4. Encontrou algo fora do escopo? Pare, registre e comunique.`,
    regra: 'Fora do escopo escrito, não se testa.',
    peca: 'Compare este plano com a autorização e aponte todo alvo, data ou técnica que não esteja nela.',
    fonte: ['OWASP: guia de testes de segurança', 'https://owasp.org/www-project-web-security-testing-guide/'],
  },
  {
    t: 'A porta esquecida', arq: 'terminal do laboratório',
    objetivo: 'Encontre o painel esquecido de loja.example e entre nele.',
    cena: 'Um teste de invasão segue etapas: mapear, examinar e só então explorar. Este terminal aceita três comandos: mapear loja.example, abrir PORTA e entrar USUARIO SENHA.',
    campo: 'Comando', linhas: 1, inicial: 'mapear loja.example', rotulo: 'O que será executado',
    previa: v => `$ ${v}`,
    testa(v) {
      const [c, a, b] = v.trim().toLowerCase().split(/\s+/);
      if (c === 'mapear') return a === 'loja.example' ? { resposta: 'PORTA   SERVIÇO\n443     site da loja\n8081    painel de testes (instalado há 3 anos)\n\nUma dessas portas não deveria estar aberta. Use: abrir PORTA' } : { resposta: 'Só loja.example está autorizado neste teste.' };
      if (c === 'abrir') return a === '8081' ? { resposta: 'Painel de testes 1.0\nInstalação padrão. Usuário inicial: admin\n\nUse: entrar USUARIO SENHA' } : a === '443' ? { resposta: 'Site da loja. Nada fora do comum por aqui.' } : { resposta: 'Porta fechada.' };
      if (c === 'entrar') return a === 'admin' && b === 'admin' ? { ok: true, resposta: 'Bem-vindo ao painel de testes.\nPermissões: ler e apagar pedidos da loja.' } : { resposta: 'Usuário ou senha incorretos.\nQue senha um produto costuma trazer de fábrica?' };
      return { resposta: 'Comandos: mapear loja.example, abrir PORTA, entrar USUARIO SENHA' };
    },
    solucao: 'entrar admin admin',
    dicas: ['Envie o primeiro comando como está e procure um serviço que não é o site.', 'Abra a porta 8081. Muitos produtos vêm com a senha igual ao usuário.'],
    opcoes: ['Retirar o painel da internet e exigir troca da senha inicial', 'Mudar o painel para a porta 9099', 'Trocar o nome do usuário para administrador', 'Tirar o número da versão da tela'],
    porque: 'Ninguém quebrou nada: a porta estava aberta e a senha era a de fábrica. Trocar a porta só atrasa, porque mapear todas leva minutos. O que não precisa estar na internet deve sair dela, e o que fica precisa de senha própria.',
    certo: `services:
  painel:
    image: registro.example/painel:1.0
    ports:
      - "127.0.0.1:8081:8081"   # só a própria máquina alcança
    environment:
      ADMIN_SENHA_ARQUIVO: /run/secrets/painel_admin
    secrets: [painel_admin]`,
    lang: 'yaml',
    regra: 'O que ninguém lembra que existe, ninguém protege.',
    peca: 'Liste tudo o que esta configuração expõe na rede, diga o que pode ser fechado e recuse iniciar com senha padrão.',
    fonte: ['CWE-1392: credenciais padrão', 'https://cwe.mitre.org/data/definitions/1392.html'],
  },
  {
    t: 'O laboratório vazando', arq: 'compose.yaml', lang: 'yaml',
    pedido: 'Montar no seu notebook um site cheio de falhas, para treinar.',
    ia: 'Pronto! É só para estudo, então não precisa se preocupar com segurança.',
    cod: `services:
  alvo:
    # site vulnerável de propósito
    image: laboratorio.example/loja-vulneravel:1.0
    ports:
»      - "8080:80"
    volumes:
»      - /home/voce:/dados`,
    pistas: [
      ['Abrir no próprio notebook', 'http://localhost:8080\nLoja vulnerável no ar.'],
      ['Abrir pelo celular, no mesmo Wi-Fi', 'http://192.168.0.14:8080\nLoja vulnerável no ar.'],
    ],
    opcoes: ['Qualquer pessoa na rede alcança o alvo e, por ele, seus arquivos', 'A porta 8080 é proibida em notebooks', 'Site vulnerável não roda em container', 'Faltam três réplicas do alvo'],
    porque: 'Por padrão, o Docker publica a porta em todas as redes do computador, inclusive no Wi-Fi do café. E o alvo, que existe para ser invadido, enxerga sua pasta pessoal. Laboratório bom é isolado: só você entra, e nada seu fica lá dentro.',
    depois: [['Sáb', 'Você treina em casa. Tudo certo.'], ['Seg', 'Você abre o notebook no Wi-Fi de um café.'], ['Seg', 'Alguém na mesma rede encontra a loja vulnerável.'], ['Seg', 'Pela falha, lê seus documentos e chaves de acesso.']],
    certo: `services:
  alvo:
    image: laboratorio.example/loja-vulneravel:1.0
    ports:
      - "127.0.0.1:8080:80"   # só este computador
    # sem volumes: nada seu dentro do alvo`,
    regra: 'Ambiente vulnerável de propósito fica isolado.',
    peca: 'Monte este laboratório acessível só pelo meu computador, sem pastas minhas, e mostre como confirmar isso.',
    fonte: ['Docker: publicação de portas', 'https://docs.docker.com/engine/network/port-publishing/'],
  },
  {
    t: 'O campo que virou terminal', arq: 'roteador.example/diagnostico',
    objetivo: 'Leia o arquivo .env do servidor usando a tela de diagnóstico.',
    cena: 'O painel de um roteador testa se um endereço responde. Por trás, ele monta um comando do Linux com o que você digita. No Linux, ponto e vírgula separa dois comandos, ls lista arquivos e cat mostra o conteúdo.',
    campo: 'Endereço para testar', linhas: 1, inicial: 'loja.example',
    previa: v => `sh -c "ping -c 1 ${v}"`,
    testa(v) {
      const partes = v.split(/;|&&?|\|\|?|\n/).map(s => s.trim()), extra = partes.slice(1).filter(Boolean);
      if (!v.trim()) return { resposta: 'ping: informe um endereço' };
      if (!extra.length) return { resposta: `1 pacote enviado para ${partes[0]}, 1 recebido.` };
      if (extra.some(c => /^cat\s+(\.\/)?\.env$/.test(c))) return { ok: true, resposta: 'BANCO_URL=postgres://painel@10.0.0.5/rede\nBANCO_SENHA=exemplo-de-laboratorio' };
      const c = extra[0];
      if (/^ls\b/.test(c)) return { resposta: /-\w*a/.test(c) ? '.  ..  .env  index.php  logo.png' : 'index.php  logo.png\n\nO comando rodou! Arquivos que começam com ponto só aparecem com ls -a.' };
      if (/^(whoami|id)$/.test(c)) return { resposta: 'root\n\nO painel roda como administrador.' };
      if (/^cat\b/.test(c)) return { resposta: 'cat: arquivo não encontrado. O que você procura se chama .env' };
      return { resposta: `sh: ${c.split(' ')[0]}: comando não encontrado neste laboratório` };
    },
    solucao: 'loja.example; cat .env',
    dicas: ['Digite um endereço, um ponto e vírgula e outro comando. Comece com ls -a.', 'Tente: loja.example; cat .env'],
    opcoes: ['Chamar o ping sem passar pelo terminal, com o endereço como argumento separado e validado', 'Remover o ponto e vírgula do texto', 'Esconder a tela de diagnóstico do menu', 'Limitar o campo a 50 caracteres'],
    porque: 'O texto digitado virou parte de um comando. Bloquear o ponto e vírgula não basta, porque há outros separadores, como | e &&. Sem terminal no meio, o endereço é só um valor, e nenhum símbolo tem significado especial. Validar o formato ainda evita que ele seja lido como uma opção do ping.',
    certo: `import { execFile } from 'node:child_process';

const ENDERECO = /^[a-z0-9][a-z0-9.-]{0,252}$/i;

if (!ENDERECO.test(endereco)) return responde(400);
execFile('ping', ['-c', '1', endereco], { timeout: 5000 }, aoTerminar);`,
    lang: 'js',
    regra: 'Dado de fora nunca entra no texto de um comando.',
    peca: 'Procure lugares que montam comandos do sistema com texto do usuário. Troque por chamadas sem terminal, com argumentos separados.',
    fonte: ['OWASP: injeção de comandos', 'https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html'],
  },
];
