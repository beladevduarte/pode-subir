export default [
  {
    t: 'A busca que busca demais', arq: 'ProdutosController.cs', lang: 'cs',
    pedido: 'Criar a busca de produtos por nome.',
    ia: 'Usei Entity Framework, que já protege contra injeção de SQL.',
    cod: `[HttpGet("busca")]
public async Task<List<Produto>> Buscar(string termo)
{
»    var sql = $"SELECT * FROM Produtos WHERE Nome LIKE '%{termo}%'";

    return await db.Produtos
»        .FromSqlRaw(sql)
        .AsNoTracking()
        .ToListAsync();
}`,
    pistas: [
      ['Buscar por caneca', '3 produtos encontrados.'],
      ["Buscar por um texto com aspas: d'água", "SqlException: Incorrect syntax near 'água'."],
    ],
    opcoes: ['O termo digitado vira parte do comando SQL', 'AsNoTracking impede a leitura dos dados', 'A rota deveria ser POST', 'Falta paginar o resultado'],
    porque: 'O Entity Framework protege quando você deixa ele montar a consulta. Aqui o texto já chega pronto em FromSqlRaw, com o que a pessoa digitou dentro. Se uma aspa quebra a busca, ela também permite mudar o comando.',
    depois: [['09:00', 'Versão publicada.'], ['09:47', 'Uma busca com aspas gera erro. Alguém percebe.'], ['10:20', 'A busca passa a devolver linhas de outras tabelas.'], ['11:00', 'E-mails e hashes de senha vazam pela página de produtos.']],
    certo: `return await db.Produtos
    .Where(p => p.Nome.Contains(termo))
    .AsNoTracking()
    .ToListAsync();`,
    regra: 'Usar um ORM não protege o SQL que você monta à mão.',
    peca: 'Faça a consulta com LINQ ou com parâmetros. Não monte SQL juntando texto. Teste a busca com aspas.',
    fonte: ['Microsoft: consultas SQL no EF Core', 'https://learn.microsoft.com/ef/core/querying/sql-queries'],
  },
  {
    t: 'O perfil que virou chefe', arq: 'PerfilController.cs', lang: 'cs',
    pedido: 'A pessoa pode mudar o próprio nome e telefone.',
    ia: 'Rota protegida, e o id vem do login. Ninguém altera o perfil de outra pessoa.',
    cod: `public class Usuario
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string Telefone { get; set; } = "";
    public bool Administrador { get; set; }
}

[Authorize]
[HttpPut("perfil")]
»public async Task<IActionResult> Atualizar(Usuario dados)
{
    dados.Id = User.ObterId();
»    db.Usuarios.Update(dados);
    await db.SaveChangesAsync();
    return NoContent();
}`,
    pistas: [
      ['Enviar o id de outra pessoa', 'O id enviado foi ignorado.\nSó o próprio perfil mudou.'],
      ['Enviar um campo a mais', 'PUT /perfil\n{ "nome": "Bia", "telefone": "…", "administrador": true }\n204 No Content'],
    ],
    opcoes: ['Quem envia pode mudar qualquer campo, até Administrador', 'Falta exigir login', 'NoContent esconde o erro', 'O telefone deveria ser número'],
    porque: 'A rota recebe a entidade inteira do banco. Tudo o que existe na classe pode ser enviado, mesmo que não apareça na tela. Receba um tipo próprio, só com os campos que podem mudar.',
    depois: [['14:00', 'Versão publicada.'], ['16:32', 'Alguém acrescenta "administrador": true ao pedido.'], ['16:33', 'A conta passa a ter acesso ao painel interno.'], ['17:10', 'Preços são alterados por uma conta de cliente.']],
    certo: `public record AtualizarPerfil(string Nome, string Telefone);

[Authorize]
[HttpPut("perfil")]
public async Task<IActionResult> Atualizar(AtualizarPerfil dados)
{
    var usuario = await db.Usuarios.SingleAsync(u => u.Id == User.ObterId());
    usuario.Nome = dados.Nome;
    usuario.Telefone = dados.Telefone;
    await db.SaveChangesAsync();
    return NoContent();
}`,
    regra: 'Receba só os campos que a pessoa pode mudar.',
    peca: 'Crie um tipo de entrada separado da entidade do banco, apenas com os campos editáveis.',
    fonte: ['OWASP: atribuição em massa', 'https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html'],
  },
  {
    t: 'Funciona até lotar', arq: 'CambioService.cs', lang: 'cs',
    pedido: 'Consultar a cotação da moeda em um serviço externo.',
    ia: 'Tudo assíncrono, e o using libera a conexão no final.',
    cod: `public async Task<decimal> CotacaoAsync(string moeda)
{
»    using var http = new HttpClient();
    var codigo = Uri.EscapeDataString(moeda);
    var url = $"https://cambio.example/v1/{codigo}";

    var cotacao = await http.GetFromJsonAsync<Cotacao>(url);

    return cotacao?.Valor
        ?? throw new CotacaoIndisponivelException(moeda);
}`,
    pistas: [
      ['Fazer 1 consulta', 'USD 5.42 em 180 ms'],
      ['Fazer 30 mil consultas em um minuto', 'Portas em TIME_WAIT: 27814\nHttpRequestException: não foi possível abrir nova conexão'],
    ],
    opcoes: ['Cria um HttpClient por chamada e esgota as portas da máquina', 'Falta .Result depois do await', 'A URL permite injeção de SQL', 'O throw deveria devolver zero'],
    porque: 'Ao descartar o HttpClient, a porta usada ainda fica reservada pelo sistema por um tempo. Com muito acesso, as portas acabam. O HttpClient foi feito para ser reaproveitado, e o IHttpClientFactory cuida disso.',
    depois: [['Seg', 'Versão publicada. Tudo rápido.'], ['Sex 19:00', 'O movimento sobe.'], ['Sex 19:12', 'O servidor não consegue abrir novas conexões.'], ['Sex 19:13', 'Reiniciar resolve por dez minutos. Depois cai de novo.']],
    certo: `// Program.cs
builder.Services.AddHttpClient<CambioService>(http =>
    http.BaseAddress = new Uri("https://cambio.example/v1/"));

// CambioService.cs
public class CambioService(HttpClient http)
{
    public async Task<decimal> CotacaoAsync(string moeda)
    {
        var codigo = Uri.EscapeDataString(moeda);
        var cotacao = await http.GetFromJsonAsync<Cotacao>(codigo);
        return cotacao?.Valor
            ?? throw new CotacaoIndisponivelException(moeda);
    }
}`,
    regra: 'Funcionar uma vez não prova que funciona com muita gente.',
    peca: 'Use IHttpClientFactory e explique como este código se comporta com milhares de chamadas por minuto.',
    fonte: ['Microsoft: como usar o HttpClient', 'https://learn.microsoft.com/dotnet/fundamentals/networking/http/httpclient-guidelines'],
  },
  {
    t: 'Parece injeção', arq: 'CategoriaService.cs', lang: 'cs',
    pedido: 'Listar os produtos de uma categoria com SQL próprio.',
    ia: 'Usei FromSql, do EF Core, com o nome da categoria no texto.',
    cod: `public Task<List<Produto>> DaCategoriaAsync(
    string categoria, CancellationToken cancelar)
{
    return db.Produtos
        .FromSql($"SELECT * FROM Produtos WHERE Categoria = {categoria}")
        .AsNoTracking()
        .ToListAsync(cancelar);
}`,
    pistas: [
      ['Ver o SQL que chega ao banco', "SELECT * FROM Produtos WHERE Categoria = @p0\n@p0 = 'livros'"],
      ["Enviar x' OR 1=1 --", "0 produtos.\n@p0 = 'x'' OR 1=1 --'"],
    ],
    opcoes: ['A categoria entra direto no SQL e permite injeção', 'Falta um await antes do return', 'AsNoTracking apaga os produtos da memória', 'O CancellationToken cancela toda consulta'],
    porque: 'Parece a primeira fase, mas é diferente. FromSql recebe o texto interpolado como FormattableString e transforma cada valor em parâmetro. O perigo está em montar o texto antes e passar para FromSqlRaw.',
    depois: [['09:00', 'Versão publicada.'], ['13:15', 'Uma tentativa de injeção é tratada como nome de categoria. Zero resultados.'], ['18:00', 'Nenhum incidente.']],
    regra: 'Antes de acusar, veja o que a biblioteca faz com o dado.',
    peca: 'Mostre o SQL final que esta consulta envia ao banco e diga quais valores vão como parâmetro.',
    fonte: ['Microsoft: consultas SQL no EF Core', 'https://learn.microsoft.com/ef/core/querying/sql-queries'],
  },
  {
    t: 'Cinco mil viagens ao banco', arq: 'RelatorioService.cs', lang: 'cs',
    pedido: 'Listar os pedidos com o nome de cada cliente.',
    ia: 'Relatório pronto. Testei com 5 pedidos e ficou instantâneo.',
    cod: `public async Task<List<LinhaRelatorio>> GerarAsync()
{
    var linhas = new List<LinhaRelatorio>();
    var pedidos = await db.Pedidos.AsNoTracking().ToListAsync();

»    foreach (var pedido in pedidos)
    {
»        var cliente = await db.Clientes
»            .SingleAsync(c => c.Id == pedido.ClienteId);
        linhas.Add(new LinhaRelatorio(pedido.Id, cliente.Nome, pedido.Total));
    }

    return linhas;
}`,
    pistas: [
      ['Rodar com 5 pedidos', 'Tempo: 12 ms\nConsultas ao banco: 6'],
      ['Rodar com 5 mil pedidos', 'Tempo: 11,8 s\nConsultas ao banco: 5001'],
    ],
    opcoes: ['Faz uma consulta ao banco para cada pedido', 'A lista deveria ser um array', 'AsNoTracking deixa a leitura lenta', 'Falta um try/catch dentro do laço'],
    porque: 'É o problema conhecido como N+1: uma consulta para a lista e mais uma para cada item. Com poucos dados, ninguém nota. Peça tudo em uma consulta só e traga apenas as colunas necessárias.',
    depois: [['Mês 1', 'Relatório rápido. A loja tem 80 pedidos.'], ['Mês 6', 'O relatório leva 12 segundos.'], ['Mês 7', 'Três pessoas abrem juntas e o banco fica lento para a loja inteira.'], ['Mês 7', 'As compras começam a falhar por causa de um relatório.']],
    certo: `public Task<List<LinhaRelatorio>> GerarAsync() =>
    db.Pedidos
        .Select(p => new LinhaRelatorio(p.Id, p.Cliente.Nome, p.Total))
        .ToListAsync();`,
    regra: 'Consulta dentro de laço quase sempre é problema.',
    peca: 'Evite consultas dentro de laços e me diga quantas idas ao banco este código faz com 10 mil registros.',
    fonte: ['Microsoft: consultas eficientes no EF Core', 'https://learn.microsoft.com/ef/core/performance/efficient-querying'],
  },
  {
    t: 'A mesma regra, duas vezes', arq: 'Precos.cs', lang: 'cs',
    pedido: 'Cliente ouro tem 10% de desconto a partir de R$ 300, no carrinho e na nota.',
    ia: 'Criei um método para o carrinho e outro para a nota fiscal.',
    cod: `public decimal TotalCarrinho(Cliente c, decimal v)
{
»    if (c.Tipo == 2 && v > 300) return v - v * 0.1m;
    return v;
}

public decimal TotalNota(Cliente c, decimal v)
{
»    if (c.Tipo == 2 && v >= 300) return v - v * 0.1m;
    return v;
}`,
    pistas: [
      ['Comprar R$ 500 como ouro', 'Carrinho: 450.0\nNota:     450.0'],
      ['Comprar exatamente R$ 300 como ouro', 'Carrinho: 300\nNota:     270.0'],
    ],
    opcoes: ['A regra foi copiada e as cópias já são diferentes', 'decimal não serve para dinheiro', 'Métodos não podem ter dois return', 'Falta deixar os métodos assíncronos'],
    porque: 'Um lado usa > e o outro usa >=. Quando a regra mora em dois lugares, cedo ou tarde eles discordam. E nomes como v e Tipo == 2 fazem ninguém perceber. Uma regra, um lugar, com nomes que explicam.',
    depois: [['Dia 1', 'Versão publicada.'], ['Dia 9', 'Uma compra de R$ 300 é cobrada sem desconto, mas a nota sai com R$ 270.'], ['Dia 12', 'O desconto muda para 12%. Só um dos métodos é atualizado.'], ['Dia 30', 'Notas e pagamentos não batem no fechamento.']],
    certo: `private const decimal MinimoParaDesconto = 300m;
private const decimal DescontoOuro = 0.10m;

// usado pelo carrinho e pela nota
public decimal TotalComDesconto(Cliente cliente, decimal subtotal)
{
    var temDesconto = cliente.Tipo == TipoCliente.Ouro
        && subtotal >= MinimoParaDesconto;

    return temDesconto ? subtotal * (1 - DescontoOuro) : subtotal;
}`,
    regra: 'Cada regra de negócio mora em um lugar só, com nomes que a explicam.',
    peca: 'Procure se essa regra já existe no projeto antes de criar outra. Dê nome aos números e teste o valor exato do limite.',
    fonte: ['CWE-1041: código redundante', 'https://cwe.mitre.org/data/definitions/1041.html'],
  },
  {
    t: 'O carrinho de todo mundo', arq: 'Program.cs', lang: 'cs',
    pedido: 'Manter o carrinho enquanto a pessoa navega pela loja.',
    ia: 'Registrei como Singleton. Assim o carrinho não se perde entre as páginas.',
    cod: `public class Carrinho
{
    public List<Item> Itens { get; } = new();
}

var builder = WebApplication.CreateBuilder(args);
»builder.Services.AddSingleton<Carrinho>();

var app = builder.Build();
app.MapPost("/carrinho", (Item item, Carrinho carrinho) =>
{
    carrinho.Itens.Add(item);
    return carrinho.Itens;
});
app.Run();`,
    pistas: [
      ['Adicionar dois itens no mesmo navegador', 'Itens: caneca, camiseta'],
      ['Abrir o carrinho em outro computador', 'Itens: caneca, camiseta'],
    ],
    opcoes: ['Existe um único carrinho, dividido por todas as pessoas', 'A lista precisa ser um vetor', 'MapPost não aceita dois parâmetros', 'O carrinho some a cada página'],
    porque: 'Singleton é uma única instância para o programa inteiro. Serve para o que é igual para todos, como uma configuração. Dado de uma pessoa precisa ficar ligado a ela, na sessão ou no banco. No teste com um usuário só, o erro não aparece.',
    depois: [['10:00', 'Versão publicada. A equipe testa e aprova.'], ['10:04', 'Duas pessoas compram ao mesmo tempo.'], ['10:05', 'Cada uma vê os produtos da outra no carrinho.'], ['10:30', 'Um pedido sai com 57 itens de gente desconhecida.']],
    certo: `app.MapPost("/carrinho", async (Item item, ClaimsPrincipal pessoa, LojaDb db) =>
{
    var dono = pessoa.FindFirstValue(ClaimTypes.NameIdentifier)!;
    db.ItensDoCarrinho.Add(new ItemDoCarrinho(dono, item.ProdutoId));
    await db.SaveChangesAsync();
    return await db.ItensDoCarrinho.Where(i => i.Dono == dono).ToListAsync();
}).RequireAuthorization();`,
    regra: 'Singleton guarda o que é de todos. Nunca o que é de alguém.',
    peca: 'Liste os serviços registrados como Singleton e diga se algum guarda dados de uma pessoa. Teste com dois usuários ao mesmo tempo.',
    fonte: ['Microsoft: tempo de vida dos serviços', 'https://learn.microsoft.com/dotnet/core/extensions/dependency-injection#service-lifetimes'],
  },
  {
    t: 'O desconto que some', arq: 'Clientes.cs', lang: 'cs',
    pedido: 'Clientes premium têm 20% de desconto. Os outros, nenhum.',
    ia: 'Usei herança. O compilador deu um aviso, e resolvi com a palavra new.',
    cod: `public class Cliente
{
    public decimal Desconto() => 0m;
}

public class ClientePremium : Cliente
{
»    public new decimal Desconto() => 0.20m;
}

public static decimal Total(Cliente cliente, decimal valor)
{
    return valor * (1 - cliente.Desconto());
}`,
    pistas: [
      ['new ClientePremium().Desconto()', '0,20'],
      ['Total(new ClientePremium(), 100)', '100'],
    ],
    opcoes: ['new esconde o método em vez de substituir, e o total ignora o desconto', 'Uma classe não pode herdar de Cliente', '0.20m representa 0,2%', 'Total não pode ser static'],
    porque: 'Com new, passam a existir dois métodos com o mesmo nome. Quem decide qual roda é o tipo da variável, e em Total ela é Cliente. Para o objeto decidir, o método base precisa ser virtual, e o novo, override. O aviso do compilador era sobre isso.',
    depois: [['Dia 1', 'Versão publicada. O teste do método Desconto passa.'], ['Dia 2', 'Clientes premium pagam o preço cheio.'], ['Dia 15', 'Os cancelamentos do plano triplicam.'], ['Dia 16', 'Alguém enfim testa o total, e não só o desconto.']],
    certo: `public class Cliente
{
    public virtual decimal Desconto() => 0m;
}

public class ClientePremium : Cliente
{
    public override decimal Desconto() => 0.20m;
}`,
    regra: 'Aviso do compilador é uma pergunta. Entenda antes de calar.',
    peca: 'Explique cada aviso do compilador antes de removê-lo. Teste o desconto pelo caminho que o cliente usa, até o total.',
    fonte: ['Microsoft: quando usar override e new', 'https://learn.microsoft.com/dotnet/csharp/programming-guide/classes-and-structs/knowing-when-to-use-override-and-new-keywords'],
  },
];
