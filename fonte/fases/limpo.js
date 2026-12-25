export default [
  {
    t: 'O comentário que mente', arq: 'Sessao.java', lang: 'java',
    pedido: 'A sessão do banco digital deve expirar depois de 30 minutos parada.',
    ia: 'Pronto! Deixei comentado para ficar bem claro.',
    cod: `public final class Sessao {

    // expira depois de 30 minutos sem uso
»    private static final Duration LIMITE = Duration.ofHours(30);

    private Instant ultimoUso;

    public Sessao(Instant agora) {
        this.ultimoUso = agora;
    }

    public void registrarUso(Instant agora) {
        this.ultimoUso = agora;
    }

    public boolean expirou(Instant agora) {
        return ultimoUso.plus(LIMITE).isBefore(agora);
    }
}`,
    pistas: [
      ['Conferir depois de 10 minutos parada', 'expirou: false'],
      ['Conferir depois de 2 horas parada', 'expirou: false'],
    ],
    opcoes: ['O limite é de 30 horas, e não de 30 minutos', 'Duration não funciona com Instant', 'A sessão deveria ser guardada em texto', 'Falta o método que encerra a sessão'],
    porque: 'O comentário diz uma coisa, e o código faz outra. Quem executa é o código. Comentário não é testado por ninguém, então envelhece sem avisar. Um nome como LIMITE_SEM_USO já explica, e um teste garante o valor.',
    depois: [['Dia 1', 'Versão publicada. A revisão leu o comentário e aprovou.'], ['Dia 12', 'Uma pessoa esquece a conta aberta no computador da biblioteca.'], ['Dia 12', 'Três horas depois, outra pessoa abre o navegador. A sessão ainda vale.'], ['Dia 13', 'O dinheiro já saiu da conta.']],
    certo: `private static final Duration LIMITE_SEM_USO = Duration.ofMinutes(30);

@Test
void expiraDepoisDeTrintaMinutos() {
    var inicio = Instant.parse("2026-01-10T10:00:00Z");
    var sessao = new Sessao(inicio);

    assertFalse(sessao.expirou(inicio.plus(Duration.ofMinutes(29))));
    assertTrue(sessao.expirou(inicio.plus(Duration.ofMinutes(31))));
}`,
    regra: 'Leia o código, não o comentário. Se os dois discordam, um está errado.',
    peca: 'Compare cada comentário com o que o código faz. Troque os que só repetem o código por nomes melhores e por testes.',
    fonte: ['Google: o que procurar em uma revisão', 'https://google.github.io/eng-practices/review/reviewer/looking-for.html'],
  },
  {
    t: 'Só estava conferindo', arq: 'Cupom.java', lang: 'java',
    pedido: 'Mostrar na tela do carrinho se o cupom digitado é válido.',
    ia: 'Criei o método ehValido. A tela chama sempre que o carrinho muda.',
    cod: `public class Cupom {

    private int usosRestantes;

    public Cupom(int usosRestantes) {
        this.usosRestantes = usosRestantes;
    }

    public boolean ehValido() {
        if (usosRestantes == 0) {
            return false;
        }
»        usosRestantes--;
        return true;
    }
}`,
    pistas: [
      ['Perguntar uma vez, com 1 uso restante', 'ehValido: true'],
      ['Perguntar duas vezes, com 1 uso restante', 'ehValido: true\nehValido: false'],
    ],
    opcoes: ['O método que deveria só conferir gasta o cupom', 'O número de usos deveria ser double', 'Falta um comentário no método', 'O nome da classe deveria estar no plural'],
    porque: 'Pelo nome, ehValido é uma pergunta, e perguntar não deveria mudar nada. Quem chama não tem como adivinhar que cada consulta gasta um uso. Separe os dois: um método responde, outro usa.',
    depois: [['09:00', 'Campanha no ar, com 500 cupons.'], ['09:20', 'Cada visita ao carrinho gasta vários usos.'], ['09:45', 'O cupom acaba. Só 60 pedidos foram feitos.'], ['10:30', 'O atendimento recebe centenas de reclamações.']],
    certo: `public boolean ehValido() {
    return usosRestantes > 0;
}

public void usar() {
    if (!ehValido()) {
        throw new IllegalStateException("Cupom esgotado");
    }
    usosRestantes--;
}`,
    regra: 'Método que responde não altera. Método que altera avisa pelo nome.',
    peca: 'Liste os métodos que devolvem um valor e também mudam algum estado. Separe a consulta da mudança.',
    fonte: ['Martin Fowler: separar consulta de comando', 'https://martinfowler.com/bliki/CommandQuerySeparation.html'],
  },
  {
    t: 'Muitos returns', arq: 'Saque.java', lang: 'java',
    pedido: 'Recusar saques inválidos e dizer o motivo.',
    ia: 'Fiz com saídas antecipadas, uma para cada caso.',
    cod: `public enum Resposta { APROVADO, VALOR_INVALIDO, CONTA_BLOQUEADA, SALDO_INSUFICIENTE }

public Resposta avaliar(Conta conta, long centavos) {
    if (centavos <= 0) {
        return Resposta.VALOR_INVALIDO;
    }
    if (conta.bloqueada()) {
        return Resposta.CONTA_BLOQUEADA;
    }
    if (centavos > conta.saldoEmCentavos()) {
        return Resposta.SALDO_INSUFICIENTE;
    }
    return Resposta.APROVADO;
}`,
    pistas: [
      ['Sacar -50 e sacar mais que o saldo', 'VALOR_INVALIDO\nSALDO_INSUFICIENTE'],
      ['Sacar o saldo exato', 'APROVADO'],
    ],
    opcoes: ['Um método só pode ter um return', 'Falta um else em cada if', 'Quem tem o saldo exato é recusado', 'Valores negativos são aprovados'],
    porque: 'Cada caso inválido sai logo no começo, e o caminho principal fica reto no final. É mais fácil de ler do que ifs dentro de ifs. A regra de um único return é antiga e não ajuda aqui. O método avalia e não mexe no saldo, como o nome diz.',
    depois: [['Dia 1', 'Versão publicada.'], ['Dia 20', 'Surge um novo motivo de recusa. A mudança tem três linhas.'], ['Dia 90', 'Nenhuma reclamação sobre saques.']],
    regra: 'Trate os casos inválidos primeiro e saia. O caminho principal fica reto.',
    peca: 'Troque condições aninhadas por saídas antecipadas, sem mudar o comportamento. Mostre os testes antes e depois.',
    fonte: ['Refactoring: condições aninhadas', 'https://refactoring.com/catalog/replaceNestedConditionalWithGuardClauses.html'],
  },
  {
    t: 'Só dei uma organizada', arq: 'Avaliacoes.java', lang: 'java',
    pedido: 'Reorganizar o cálculo da média, sem mudar o que ele faz. Produto sem avaliação continua com média zero.',
    ia: 'Troquei doze linhas por quatro. Mesmo resultado, muito mais limpo!',
    cod: `// antes: somava em um for e devolvia 0 se a lista viesse vazia
public double media(List<Avaliacao> avaliacoes) {
    return avaliacoes.stream()
        .mapToInt(Avaliacao::nota)
        .average()
»        .getAsDouble();
}`,
    pistas: [
      ['Média de 4 e 5', '4.5'],
      ['Média de um produto novo', 'NoSuchElementException: No value present'],
    ],
    opcoes: ['Sem avaliações, o método agora quebra em vez de devolver zero', 'average arredonda a nota para inteiro', 'stream altera a lista original', 'Código com menos linhas é sempre mais lento'],
    porque: 'Refatorar é mudar a forma sem mudar o comportamento. A versão nova perdeu o caso da lista vazia. average devolve um valor opcional justamente porque pode não haver média, e orElse(0) preserva a regra antiga. Sem testes, ninguém percebe a diferença.',
    depois: [['11:00', 'Versão publicada. Os produtos conhecidos funcionam.'], ['11:30', 'A loja cadastra 40 lançamentos, sem avaliações.'], ['11:31', 'As páginas dos lançamentos dão erro 500.'], ['12:15', 'A versão antiga volta ao ar.']],
    certo: `public double media(List<Avaliacao> avaliacoes) {
    return avaliacoes.stream()
        .mapToInt(Avaliacao::nota)
        .average()
        .orElse(0);
}

@Test
void produtoSemAvaliacaoTemMediaZero() {
    assertEquals(0, media(List.of()));
}`,
    regra: 'Antes de refatorar, tenha testes. Inclua o vazio.',
    peca: 'Antes de reorganizar, escreva testes do comportamento atual, com lista vazia e com um item. Depois mude e rode os mesmos testes.',
    fonte: ['Java: OptionalDouble', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/OptionalDouble.html'],
  },
  {
    t: 'O plano que saiu de graça', arq: 'Cobranca.cs', lang: 'cs',
    pedido: 'Criar o plano Anual, de 990 reais.',
    ia: 'Adicionei o Anual na lista de planos e na página de preços.',
    cod: `public enum Plano { Mensal, Trimestral, Anual }

public static decimal Preco(Plano plano)
{
    switch (plano)
    {
        case Plano.Mensal:
            return 99m;
        case Plano.Trimestral:
            return 279m;
»        default:
»            return 0m;
    }
}`,
    pistas: [
      ['Preço do plano Mensal', '99'],
      ['Preço do plano Anual', '0'],
    ],
    opcoes: ['O plano novo cai no default e custa zero', 'decimal não serve para dinheiro', 'enum não aceita três valores', 'O switch precisa de um break depois do return'],
    porque: 'A lista de planos mora em um lugar, e os preços em outro. Quem acrescenta um plano precisa lembrar de todos. O default transformou o esquecimento em um valor possível, sem erro nenhum. Um caso desconhecido deve falhar alto.',
    depois: [['Seg 10:00', 'Versão publicada. O Anual aparece na página.'], ['Seg 10:05', 'Primeira assinatura anual: R$ 0,00.'], ['Qui', 'Já são 312 assinaturas de graça.'], ['Sex', 'A empresa decide honrar todas por um ano.']],
    certo: `public static decimal Preco(Plano plano) => plano switch
{
    Plano.Mensal => 99m,
    Plano.Trimestral => 279m,
    Plano.Anual => 990m,
    _ => throw new ArgumentOutOfRangeException(nameof(plano), plano, "Plano sem preço"),
};`,
    regra: 'O caso que você não previu deve dar erro, e não um valor qualquer.',
    peca: 'Ao criar este tipo novo, liste todos os lugares que decidem pelo tipo. Faça o caso desconhecido lançar erro e teste todos os valores do enum.',
    fonte: ['Microsoft: expressão switch', 'https://learn.microsoft.com/dotnet/csharp/language-reference/operators/switch-expression'],
  },
  {
    t: 'Tudo é texto', arq: 'Transferencia.cs', lang: 'cs',
    pedido: 'Transferir dinheiro entre duas contas.',
    ia: 'Método criado e já ligado na tela. Compilou de primeira!',
    cod: `public void Transferir(string origem, string destino, decimal valor)
{
    contas.Debitar(origem, valor);
    contas.Creditar(destino, valor);
}

public void AoConfirmar(Formulario tela)
{
    var minhaConta = sessao.Conta;
    var contaDestino = tela.ContaDestino;

»    Transferir(contaDestino, minhaConta, tela.Valor);
}`,
    pistas: [
      ['Compilar', 'Compilação com êxito. 0 avisos.'],
      ['Ana transfere 100 para Bia', 'Ana: +100\nBia: -100'],
    ],
    opcoes: ['As contas foram passadas na ordem trocada', 'decimal perde os centavos', 'Falta um return no método', 'O nome da tela deveria ser em inglês'],
    porque: 'Origem e destino são dois textos, e para o compilador tanto faz a ordem. Quando valores diferentes têm o mesmo tipo, trocar um pelo outro não dá erro. Nomear os argumentos já ajuda. Tipos próprios vão além: fazem o compilador conferir.',
    depois: [['15:00', 'Versão publicada.'], ['15:08', 'Uma pessoa envia 100 reais e recebe 100 reais.'], ['15:30', 'O truque circula em um grupo de mensagens.'], ['16:10', 'O serviço sai do ar com milhares de contas a corrigir.']],
    certo: `public record ContaOrigem(string Numero);
public record ContaDestino(string Numero);

public void Transferir(ContaOrigem origem, ContaDestino destino, decimal valor)
{
    contas.Debitar(origem.Numero, valor);
    contas.Creditar(destino.Numero, valor);
}

// trocar a ordem agora não compila
Transferir(new ContaOrigem(sessao.Conta), new ContaDestino(tela.ContaDestino), tela.Valor);`,
    regra: 'Se dois parâmetros do mesmo tipo podem ser trocados, um dia serão.',
    peca: 'Procure métodos com parâmetros vizinhos do mesmo tipo. Use tipos próprios ou argumentos nomeados, e teste quem perde e quem recebe.',
    fonte: ['Microsoft: argumentos nomeados', 'https://learn.microsoft.com/dotnet/csharp/programming-guide/classes-and-structs/named-and-optional-arguments'],
  },
  {
    t: 'A regra que conhece o banco', arq: 'Assinatura.java', lang: 'java',
    pedido: 'Cobrar multa de 10% de quem cancela a assinatura antes de 12 meses. A regra precisa de testes.',
    ia: 'A regra está pronta. Para testar, é só subir o banco de dados e o servidor de e-mail.',
    cod: `public class Assinatura {

    public long cancelar(String id) throws Exception {
»        var conexao = DriverManager.getConnection(System.getenv("BANCO_URL"));
        var busca = conexao.prepareStatement(
            "SELECT meses, valor FROM assinaturas WHERE id = ?");
        busca.setString(1, id);
        var linha = busca.executeQuery();
        linha.next();

        long multa = linha.getInt("meses") < 12 ? linha.getLong("valor") / 10 : 0;

»        new ClienteDeEmail(System.getenv("EMAIL_URL")).avisarCancelamento(id, multa);
        return multa;
    }
}`,
    pistas: [
      ['Testar a multa sem banco de dados', 'SQLException: conexão recusada'],
      ['Testar com o banco de homologação', 'Passou em 9 s.\n1 e-mail enviado para um cliente real.'],
    ],
    opcoes: ['A regra da multa está presa ao banco e ao e-mail', 'A consulta permite injeção de SQL', 'O operador ? : não pode ser usado com dinheiro', 'O método deveria ser privado'],
    porque: 'A regra cabe em uma linha, mas para testá-la é preciso ligar o mundo inteiro. Banco e e-mail são detalhes que mudam. A regra do negócio não deveria conhecer nenhum dos dois. Separe: uma parte decide, outra busca os dados e avisa. De quebra, a conexão aberta aqui nunca é fechada.',
    depois: [['Mês 1', 'Versão publicada, sem testes, porque testar dá trabalho.'], ['Mês 4', 'A multa muda para 6 meses em uma parte do sistema e não na outra.'], ['Mês 5', 'O banco de dados é trocado. A regra da multa quebra junto.'], ['Mês 6', 'Clientes são cobrados errado e pedem o dinheiro de volta.']],
    certo: `// decide: não sabe de banco nem de e-mail
public record Assinatura(int meses, long valorEmCentavos) {

    public long multa() {
        return meses < 12 ? valorEmCentavos / 10 : 0;
    }
}

// o teste roda em milésimos de segundo
@Test
void quemCompletaDozeMesesNaoPagaMulta() {
    assertEquals(0, new Assinatura(12, 9900).multa());
    assertEquals(990, new Assinatura(11, 9900).multa());
}`,
    regra: 'Se para testar uma conta é preciso um banco de dados, a conta está no lugar errado.',
    peca: 'Separe a regra de negócio do acesso ao banco e do envio de mensagens. Quero testar a regra sem ligar nada externo.',
    fonte: ['Microsoft: princípios de arquitetura', 'https://learn.microsoft.com/dotnet/architecture/modern-web-apps-azure/architectural-principles'],
  },
  {
    t: 'Leia o erro até o fim', arq: 'erro de produção',
    objetivo: 'Descubra em qual linha do seu projeto o erro nasceu.',
    cena: 'O pacote do seu projeto é br.loja. Os outros são de bibliotecas. Responda com arquivo e linha, como Arquivo.java:10.',
    campo: 'Arquivo e linha', linhas: 1, inicial: 'PedidoController.java:41', rotulo: 'O registro completo',
    previa: () => `ServletException: falha ao processar POST /pedidos
    at br.loja.web.PedidoController.criar(PedidoController.java:41)
    at org.servidor.Filtro.executa(Filtro.java:212)
Caused by: PedidoException: não foi possível fechar o pedido
    at br.loja.pedido.PedidoService.fechar(PedidoService.java:58)
    at br.loja.web.PedidoController.criar(PedidoController.java:38)
Caused by: NullPointerException
    at java.util.Objects.requireNonNull(Objects.java:233)
    at br.loja.frete.CalculadoraFrete.calcular(CalculadoraFrete.java:27)
    at br.loja.pedido.PedidoService.fechar(PedidoService.java:54)`,
    testa(v) {
      const c = v.trim().toLowerCase().replace(/\s+/g, '');
      if (/^calculadorafrete(\.java)?:27$/.test(c)) return { ok: true, resposta: 'É aí. O endereço chegou nulo na conta do frete.\nPedidos para retirar na loja não têm endereço.' };
      if (c.includes('objects')) return { resposta: 'Essa linha é do próprio Java. Ela só avisou.\nQuem do seu projeto chamou?' };
      if (c.includes('pedidocontroller')) return { resposta: 'Aí o erro só passou. Ele já veio de dentro.\nProcure o último "Caused by".' };
      if (c.includes('pedidoservice')) return { resposta: 'Perto. O serviço chamou quem falhou.\nQual linha está logo acima dele, no último "Caused by"?' };
      if (c.includes('filtro')) return { resposta: 'Esse arquivo é de uma biblioteca, não do seu projeto.' };
      return { resposta: 'Responda com arquivo e linha, como Arquivo.java:10.' };
    },
    solucao: 'CalculadoraFrete.java:27',
    dicas: ['Cada "Caused by" chega mais perto da origem. O último é a causa.', 'No último "Caused by", procure a primeira linha que começa com br.loja.'],
    venceu: 'Achou a origem. Qual é a correção?', titulo: 'Causa encontrada',
    opcoes: ['Decidir o que fazer quando o pedido é para retirar na loja, e testar esse caso', 'Pôr um catch vazio em volta da conta do frete', 'Inventar um endereço quando ele vier nulo', 'Aumentar o tempo de espera do servidor'],
    porque: 'A mensagem do topo é a consequência. A causa está no último "Caused by", na primeira linha que é do seu projeto. Dali vem a pergunta certa: por que o endereço pode ser nulo? Colar só a primeira linha na IA costuma render um remendo no lugar errado.',
    certo: `public long calcular(Pedido pedido) {
    if (pedido.retiraNaLoja()) {
        return 0;
    }
    return tabela.precoPara(pedido.endereco());
}`,
    lang: 'java',
    regra: 'O topo diz onde estourou. O último "Caused by" diz por quê.',
    peca: 'Este é o registro completo do erro. Aponte a causa original, explique como o dado chegou assim e só então proponha a correção, com um teste.',
    fonte: ['Java: a classe Throwable e suas causas', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html'],
  },
];
