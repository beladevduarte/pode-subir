export default [
  {
    t: 'A espera que trava todo mundo', arq: 'CotacaoController.cs', lang: 'cs',
    pedido: 'Mostrar a cotação do dólar, que vem de outro serviço.',
    ia: 'Usei .Result para simplificar. Assim não precisa de async.',
    cod: `[HttpGet("cotacao")]
public ActionResult<Cotacao> Obter()
{
»    var cotacao = servico.BuscarAsync("USD").Result;
    return Ok(cotacao);
}`,
    pistas: [
      ['Abrir uma vez', '200 OK em 210 ms'],
      ['Abrir 500 vezes ao mesmo tempo', 'Tempo médio: 28 s\nUso de CPU: 4%\nThreads: todas esperando'],
    ],
    opcoes: ['Cada pedido prende uma thread parada enquanto espera', 'A rota deveria ser POST', 'Falta guardar a cotação em uma variável static', 'Ok só aceita texto'],
    porque: 'Com .Result, a thread fica parada até a resposta chegar. Com muitos acessos, acabam as threads livres, e o site inteiro para, mesmo com o processador folgado. Com await, a thread atende outra pessoa enquanto espera.',
    depois: [['09:00', 'Versão publicada. Rápida nos testes.'], ['12:00', 'O serviço de cotação fica mais lento.'], ['12:03', 'O site todo trava, até as páginas sem cotação.'], ['12:20', 'Reiniciar resolve por cinco minutos.']],
    certo: `[HttpGet("cotacao")]
public async Task<ActionResult<Cotacao>> Obter(CancellationToken ct)
{
    var cotacao = await servico.BuscarAsync("USD", ct);
    return Ok(cotacao);
}`,
    regra: 'Se chamou algo assíncrono, use await até o fim. Nada de .Result ou .Wait().',
    peca: 'Mantenha async de ponta a ponta, repasse o CancellationToken e procure .Result e .Wait() no projeto.',
    fonte: ['Microsoft: boas práticas do ASP.NET Core', 'https://learn.microsoft.com/aspnet/core/fundamentals/best-practices'],
  },
  {
    t: 'O erro que derruba a casa', arq: 'Notificador.cs', lang: 'cs',
    pedido: 'Avisar por e-mail sem fazer o cliente esperar.',
    ia: 'Deixei como async void. Ele dispara e segue em frente.',
    cod: `public class Notificador(IEmail email)
{
»    public async void Avisar(Pedido pedido)
    {
        await email.EnviarAsync(pedido.Cliente, "Pedido recebido");
    }
}

// em outro arquivo
try { notificador.Avisar(pedido); }
catch (Exception e) { log.LogError(e, "Falha no aviso"); }`,
    pistas: [
      ['Enviar com o servidor de e-mail no ar', 'E-mail enviado.'],
      ['Enviar com o servidor de e-mail fora do ar', 'Unhandled exception. SmtpException\nO processo foi encerrado.'],
    ],
    opcoes: ['O erro de um async void escapa do catch e derruba o processo', 'Falta um return no método', 'O log deveria vir antes do envio', 'O e-mail precisa de um segundo catch vazio'],
    porque: 'Quem chama um async void não recebe uma Task, então não tem como esperar nem saber que falhou. A exceção aparece fora do try e encerra a aplicação. Para trabalhos que podem esperar, use uma fila com um serviço em segundo plano.',
    depois: [['15:00', 'Versão publicada.'], ['02:10', 'O servidor de e-mail reinicia.'], ['02:10', 'A loja inteira cai por causa de um aviso.'], ['02:11', 'Ela volta, tenta avisar e cai de novo.']],
    certo: `public Task Avisar(Pedido pedido, CancellationToken ct) =>
    email.EnviarAsync(pedido.Cliente, "Pedido recebido", ct);

// quem chama espera e trata
await notificador.Avisar(pedido, ct);`,
    regra: 'Método assíncrono devolve Task. async void só em evento de tela.',
    peca: 'Troque async void por Task e mostre o que acontece quando o envio falha.',
    fonte: ['Microsoft: programação assíncrona', 'https://learn.microsoft.com/dotnet/csharp/asynchronous-programming/async-scenarios'],
  },
  {
    t: 'Qualquer site é bem-vindo', arq: 'Program.cs', lang: 'cs',
    pedido: 'O site novo recebeu um erro de CORS ao chamar a API, que usa cookie de login.',
    ia: 'Resolvido! Liberei o CORS e o erro sumiu.',
    cod: `builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
»    .SetIsOriginAllowed(_ => true)
    .AllowAnyHeader()
    .AllowAnyMethod()
»    .AllowCredentials()));

app.UseCors();`,
    pistas: [
      ['Chamar a API pelo site novo', '200 OK'],
      ['Chamar por outro-site.example, com a conta aberta', '200 OK\nAccess-Control-Allow-Origin: https://outro-site.example\n{ "nome": "Carla", "saldo": 1840.50 }'],
    ],
    opcoes: ['Qualquer site pode ler dados usando o login da pessoa', 'AllowAnyHeader bloqueia o cookie', 'O CORS deveria ficar no navegador', 'Falta liberar também o método GET'],
    porque: 'O erro de CORS era uma proteção funcionando. A regra diz ao navegador quais sites podem ler respostas da API com o cookie da pessoa. Aceitar todos, com credenciais, abre a conta de quem visitar uma página maliciosa. A resposta certa é uma lista com os seus endereços.',
    depois: [['11:00', 'Versão publicada. O erro sumiu.'], ['Dia 9', 'Alguém espalha o link de um sorteio falso.'], ['Dia 9', 'A página lê os dados de quem está com a conta aberta.'], ['Dia 10', 'Nomes e saldos aparecem em um fórum.']],
    certo: `builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .WithOrigins("https://loja.example")
    .WithMethods("GET", "POST")
    .WithHeaders("Content-Type")
    .AllowCredentials()));`,
    regra: 'CORS se resolve com a lista dos seus sites, nunca com "todos".',
    peca: 'Configure CORS só para estes endereços e explique o que cada linha libera.',
    fonte: ['Microsoft: CORS no ASP.NET Core', 'https://learn.microsoft.com/aspnet/core/security/cors'],
  },
  {
    t: 'Onde foi que quebrou?', arq: 'ImportadorService.cs', lang: 'cs',
    pedido: 'Registrar falhas da importação e deixar o erro subir.',
    ia: 'Capturo, registro e lanço de novo. Nada fica escondido.',
    cod: `try
{
    await importador.ProcessarAsync(arquivo);
}
catch (Exception ex)
{
    log.LogError("Falha ao importar {Arquivo}", arquivo.Nome);
»    throw ex;
}`,
    pistas: [
      ['Importar um arquivo com erro na linha 80', 'FormatException\n   at ImportadorService.Executar() line 14'],
      ['Trocar por throw; e repetir', 'FormatException\n   at LeitorCsv.LerData() line 52\n   at Importador.ProcessarAsync() line 31\n   at ImportadorService.Executar() line 14'],
    ],
    opcoes: ['throw ex apaga o caminho até o lugar real do erro', 'Não se pode registrar antes de lançar', 'O catch deveria devolver null', 'Falta um finally vazio'],
    porque: 'throw ex recomeça o rastro a partir desta linha. Some justamente a parte que diz qual método falhou. Só throw; mantém tudo. E o log recebeu o nome do arquivo, mas não a exceção: passe ex como primeiro argumento.',
    depois: [['23:00', 'A importação da noite falha.'], ['08:00', 'O rastro aponta só para o catch.'], ['13:00', 'Cinco horas depois, encontram a data inválida.']],
    certo: `catch (Exception ex)
{
    log.LogError(ex, "Falha ao importar {Arquivo}", arquivo.Nome);
    throw;
}`,
    regra: 'Para relançar um erro, escreva só throw;',
    peca: 'Preserve o rastro das exceções e registre o objeto da exceção no log.',
    fonte: ['Microsoft: regra CA2200', 'https://learn.microsoft.com/dotnet/fundamentals/code-analysis/quality-rules/ca2200'],
  },
  {
    t: 'A porta que ignora a chave', arq: 'RelatoriosController.cs', lang: 'cs',
    pedido: 'A lista de relatórios é pública, mas excluir exige administrador.',
    ia: 'A lista ficou aberta, e a exclusão pede o papel de Admin.',
    cod: `[ApiController]
[Route("relatorios")]
»[AllowAnonymous]
public class RelatoriosController(Banco db) : ControllerBase
{
    [HttpGet]
    public Task<List<Relatorio>> Listar() => db.Relatorios.ToListAsync();

    [HttpDelete("{id}")]
»    [Authorize(Roles = "Admin")]
    public Task Excluir(int id) =>
        db.Relatorios.Where(r => r.Id == id).ExecuteDeleteAsync();
}`,
    pistas: [
      ['Excluir com a conta de Admin', '200 OK'],
      ['Excluir sem nenhuma conta', '200 OK'],
    ],
    opcoes: ['AllowAnonymous na classe anula o Authorize do método', 'O papel deveria se chamar Administrador', 'ExecuteDeleteAsync não apaga nada', 'A rota de exclusão deveria ser GET'],
    porque: 'No ASP.NET Core, AllowAnonymous vence Authorize, mesmo quando está na classe e o Authorize está no método. O código parece protegido na leitura. Só um teste sem login mostra a verdade.',
    depois: [['16:00', 'Versão publicada.'], ['Dia 5', 'Um robô testa endereços com DELETE.'], ['Dia 5', 'Relatórios de três anos são apagados sem login.']],
    certo: `[ApiController]
[Route("relatorios")]
[Authorize(Roles = "Admin")]
public class RelatoriosController(Banco db) : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public Task<List<Relatorio>> Listar() => db.Relatorios.ToListAsync();`,
    regra: 'Feche a classe inteira e abra só o que é público.',
    peca: 'Exija login por padrão e escreva um teste sem login para cada rota que altera dados.',
    fonte: ['Microsoft: autorização simples', 'https://learn.microsoft.com/aspnet/core/security/authorization/simple'],
  },
  {
    t: 'Faltou o ConfigureAwait?', arq: 'ClientesController.cs', lang: 'cs',
    pedido: 'Buscar um cliente pelo id em uma API ASP.NET Core.',
    ia: 'Cuidado: sem ConfigureAwait(false), isso vai travar em produção.',
    cod: `[HttpGet("{id:int}")]
[Authorize(Roles = "Atendimento")]
public async Task<ActionResult<ClienteResumo>> Buscar(int id, CancellationToken ct)
{
    var cliente = await db.Clientes
        .Where(c => c.Id == id)
        .Select(c => new ClienteResumo(c.Id, c.Nome))
        .FirstOrDefaultAsync(ct);

    return cliente is null ? NotFound() : cliente;
}`,
    pistas: [
      ['Fazer 500 acessos ao mesmo tempo', '500 respostas 200 OK\nTempo médio: 34 ms'],
      ['Buscar um id que não existe', '404 Not Found'],
    ],
    opcoes: ['Sem ConfigureAwait(false), a API trava', 'Devolve dados demais do cliente', 'FirstOrDefaultAsync dá erro quando não acha', 'Falta um .Result no final'],
    porque: 'ConfigureAwait(false) evita voltar ao contexto original, que existe em telas de computador e no ASP.NET antigo. O ASP.NET Core não tem esse contexto, então ali ele não faz falta. O conselho é real, mas de outro lugar. O resto está bom: papel exigido, só dois campos e cancelamento repassado.',
    depois: [['10:00', 'Versão publicada.'], ['10:30', 'O atendimento usa a busca sem lentidão.'], ['Dia 30', 'Nenhum incidente ligado a esta rota.']],
    regra: 'Conselho técnico tem endereço. Confira se vale para o seu caso.',
    peca: 'Ao sugerir uma boa prática, diga em qual tipo de aplicação ela é necessária e mostre a fonte.',
    fonte: ['Microsoft: perguntas sobre ConfigureAwait', 'https://devblogs.microsoft.com/dotnet/configureawait-faq/'],
  },
  {
    t: 'Traga tudo e depois escolha', arq: 'PedidoRepository.cs', lang: 'cs',
    pedido: 'Listar os pedidos de hoje.',
    ia: 'Busco os pedidos e filtro com LINQ. Limpo e legível!',
    cod: `public async Task<List<Pedido>> DeHoje(DateOnly hoje)
{
»    var pedidos = await db.Pedidos.ToListAsync();

    return pedidos
        .Where(p => p.Data == hoje)
        .OrderBy(p => p.Id)
        .ToList();
}`,
    pistas: [
      ['Rodar com 50 pedidos no banco', '3 pedidos em 9 ms'],
      ['Ver o SQL com 2 milhões de pedidos', 'SELECT * FROM Pedidos\n2.000.000 linhas lidas para devolver 312'],
    ],
    opcoes: ['Carrega a tabela inteira antes de filtrar', 'OrderBy deveria vir antes do Where', 'DateOnly não pode ser comparado', 'Falta um AsNoTracking no filtro'],
    porque: 'ToListAsync executa a consulta na hora. Tudo o que vem depois acontece na memória do servidor, e não no banco. Com o Where antes, o banco filtra, usa o índice e devolve só o necessário.',
    depois: [['Mês 1', 'Rápido, com poucos pedidos.'], ['Mês 10', 'A tela leva 40 segundos.'], ['Mês 11', 'O servidor fica sem memória no horário de pico.']],
    certo: `return await db.Pedidos
    .Where(p => p.Data == hoje)
    .OrderBy(p => p.Id)
    .ToListAsync();`,
    regra: 'Filtre no banco. ToList é a última coisa da consulta.',
    peca: 'Mostre o SQL gerado e quantas linhas ele lê com a tabela cheia.',
    fonte: ['Microsoft: consultas eficientes no EF Core', 'https://learn.microsoft.com/ef/core/performance/efficient-querying'],
  },
  {
    t: 'Dezenove e noventa', arq: 'LeitorDePrecos.cs', lang: 'cs',
    pedido: 'Ler os preços do arquivo do fornecedor, no formato 19.90.',
    ia: 'decimal.Parse resolve. Testei com 19.90 e deu certo.',
    cod: `public static decimal LerPreco(string texto)
{
»    return decimal.Parse(texto);
}`,
    pistas: [
      ['Rodar em máquina configurada em inglês', 'LerPreco("19.90") = 19.90'],
      ['Rodar em máquina configurada em português', 'LerPreco("19.90") = 1990'],
    ],
    opcoes: ['A leitura depende do idioma da máquina', 'decimal não guarda centavos', 'Falta arredondar para duas casas', 'O arquivo deveria ter o símbolo R$'],
    porque: 'Em português, o ponto separa milhares, então 19.90 vira 1990. Nenhum erro aparece, só um preço cem vezes maior. Dado que vem de arquivo tem formato fixo, e o código precisa dizer qual é.',
    depois: [['Segunda', 'O servidor novo é instalado em português.'], ['Terça', 'A caneca de R$ 19,90 aparece por R$ 1.990,00.'], ['Terça', 'As vendas param, e ninguém vê erro no log.']],
    certo: `public static decimal LerPreco(string texto) =>
    decimal.Parse(texto, NumberStyles.AllowDecimalPoint, CultureInfo.InvariantCulture);`,
    regra: 'Ao ler ou gravar arquivos, diga a cultura. Na tela, use a da pessoa.',
    peca: 'Use CultureInfo explícita em toda conversão e teste em pt-BR e en-US.',
    fonte: ['Microsoft: regra CA1305', 'https://learn.microsoft.com/dotnet/fundamentals/code-analysis/quality-rules/ca1305'],
  },
];
