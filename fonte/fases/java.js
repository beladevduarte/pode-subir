// O sinal » no começo da linha marca onde está o problema. Fase sem » é código correto.
// Em opcoes, a primeira é a certa (nas fases corretas, nenhuma é). A tela embaralha.
export default [
  {
    t: 'O pedido do vizinho', arq: 'PedidoController.java', lang: 'java',
    pedido: 'O cliente precisa abrir a página de um pedido dele.',
    ia: 'Criei a rota. Só entra quem está com login feito, então está protegida.',
    cod: `@GetMapping("/pedidos/{id}")
public PedidoResposta buscar(@PathVariable Long id,
                             @AuthenticationPrincipal Usuario usuario) {
»    Pedido pedido = repository.findById(id)
        .orElseThrow(PedidoNaoEncontradoException::new);
    return PedidoResposta.de(pedido);
}`,
    pistas: [
      ['Abrir sem login', 'GET /pedidos/1042\n401 Unauthorized'],
      ['Abrir o pedido de outra conta', 'Login: bruno   Pedido 1042: pertence a carla\nGET /pedidos/1042\n200 OK  { "cliente": "Carla", "endereco": "Rua das Acácias, 80" }'],
    ],
    opcoes: ['Não confere se o pedido é de quem está pedindo', 'Falta exigir login na rota', 'O id deveria ser String, não Long', 'orElseThrow derruba o servidor quando o pedido não existe'],
    porque: 'Login responde quem é a pessoa. Falta a outra pergunta: ela pode ver este pedido? A variável usuario chega no método e nunca é usada, e esse é um ótimo sinal de alerta.',
    depois: [['09:12', 'Versão publicada.'], ['11:40', 'Um cliente troca 1042 por 1043 no endereço e vê o pedido de outra pessoa.'], ['14:05', 'Um script percorre todos os números, um por um.'], ['18:30', 'Nomes e endereços de toda a base foram copiados.']],
    certo: `Pedido pedido = repository
    .findByIdAndClienteId(id, usuario.getId())
    .orElseThrow(PedidoNaoEncontradoException::new);`,
    regra: 'Toda busca por id precisa conferir a quem o registro pertence.',
    peca: 'Garanta que cada pessoa só acesse os próprios registros e escreva um teste em que uma conta tenta abrir o registro de outra.',
    fonte: ['OWASP: acesso a objetos de outra pessoa', 'https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html'],
  },
  {
    t: 'Três balas de dez centavos', arq: 'Carrinho.java', lang: 'java',
    pedido: 'Somar o carrinho e conferir se o valor pago bate com o total.',
    ia: 'Pronto! Código simples e direto, sem dependências.',
    cod: `public class Carrinho {
    private final List<Item> itens = new ArrayList<>();

»    public double total() {
»        double total = 0;
        for (Item item : itens) {
            total += item.preco() * item.quantidade();
        }
        return total;
    }

»    public boolean pagamentoConfere(double valorPago) {
»        return valorPago == total();
    }
}`,
    pistas: [
      ['Testar 2 itens de R$ 5,00', 'total()                 10.0\npagamentoConfere(10.00) true'],
      ['Testar 3 itens de R$ 0,10', 'total()                 0.30000000000000004\npagamentoConfere(0.30)  false'],
    ],
    opcoes: ['double não guarda centavos com exatidão', 'A lista deveria ser um array', 'O laço ignora o último item', 'Falta um try/catch na soma'],
    porque: 'double trabalha em base binária e não consegue representar 0,10 exatamente. A diferença é minúscula, mas basta para uma comparação falhar. Para dinheiro, use BigDecimal criado a partir de texto, ou guarde centavos em número inteiro.',
    depois: [['08:00', 'Versão publicada. Os testes com valores redondos passaram.'], ['10:22', 'Pagamentos corretos começam a ser recusados.'], ['13:10', 'O suporte recebe comprovantes com o valor certo.'], ['17:45', 'O fechamento do caixa não bate, e ninguém encontra os centavos.']],
    certo: `public BigDecimal total() {
    return itens.stream()
        .map(i -> i.preco().multiply(BigDecimal.valueOf(i.quantidade())))
        .reduce(BigDecimal.ZERO, BigDecimal::add);
}

public boolean pagamentoConfere(BigDecimal valorPago) {
    return valorPago.compareTo(total()) == 0;
}`,
    regra: 'Dinheiro nunca vai em double nem em float.',
    peca: 'Use BigDecimal para valores em dinheiro, compare com compareTo e teste com centavos quebrados.',
    fonte: ['Documentação do BigDecimal', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html'],
  },
  {
    t: 'A consulta suspeita', arq: 'ClienteDao.java', lang: 'java',
    pedido: 'Buscar um cliente pelo e-mail digitado na tela.',
    ia: 'Fiz a consulta em SQL direto, sem framework.',
    cod: `public Optional<Cliente> buscarPorEmail(String email) throws SQLException {
    String sql = "SELECT id, nome FROM clientes "
               + "WHERE email = ?";

    try (Connection conexao = dataSource.getConnection();
         PreparedStatement comando = conexao.prepareStatement(sql)) {
        comando.setString(1, email);
        try (ResultSet linha = comando.executeQuery()) {
            if (!linha.next()) {
                return Optional.empty();
            }
            return Optional.of(new Cliente(linha.getLong("id"), linha.getString("nome")));
        }
    }
}`,
    pistas: [
      ["Buscar por ' OR '1'='1", 'Nenhum cliente encontrado.\nO texto foi procurado como se fosse um e-mail.'],
      ['Contar conexões após 10 mil buscas', 'Conexões abertas: 0\nConexões devolvidas: 10000'],
    ],
    opcoes: ['O SQL é montado com +, então permite injeção', 'A conexão com o banco nunca é fechada', 'Quando não encontra ninguém, devolve null', 'Falta conferir se a conta tem senha'],
    porque: 'O + só junta dois pedaços fixos de texto, escritos no próprio código. O que vem da pessoa entra pelo ?, separado do comando. E o try com parênteses fecha tudo sozinho, até quando dá erro.',
    depois: [['09:00', 'Versão publicada.'], ['12:30', 'Alguém tenta injetar SQL pela busca. Nada acontece.'], ['18:00', 'Dia tranquilo. Nenhuma conexão presa.']],
    regra: 'SQL só é perigoso quando um dado de fora vira parte do comando.',
    peca: 'Use parâmetros em toda consulta SQL e feche os recursos com try-with-resources.',
    fonte: ['OWASP: prevenção de injeção de SQL', 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html'],
  },
  {
    t: 'O erro que ninguém viu', arq: 'Checkout.java', lang: 'java',
    pedido: 'Cobrar o pedido e enviar a confirmação por e-mail.',
    ia: 'Tratei as exceções para a tela do cliente nunca quebrar.',
    cod: `public void finalizar(Pedido pedido) {
    try {
        pagamento.cobrar(pedido);
»    } catch (Exception e) {
»        // evita quebrar a tela do cliente
    }

    pedido.marcarComoPago();
    repository.save(pedido);
    email.enviarConfirmacao(pedido);
}`,
    pistas: [
      ['Pagar com cartão válido', 'Cobrança: aprovada\nPedido: PAGO\nE-mail: enviado'],
      ['Pagar com cartão recusado', 'Cobrança: RECUSADA\nPedido: PAGO\nE-mail: enviado\nRegistro de erros: vazio'],
    ],
    opcoes: ['O erro da cobrança some e o pedido segue como pago', 'O e-mail deveria sair antes de salvar', 'Falta um segundo try/catch no e-mail', 'O método deveria devolver boolean'],
    porque: 'O catch vazio transforma uma falha em sucesso. O programa continua como se a cobrança tivesse funcionado e nem deixa registro para alguém investigar.',
    depois: [['10:00', 'Versão publicada. Nenhum erro no painel.'], ['15:20', 'O serviço de pagamento fica fora do ar por 40 minutos.'], ['16:00', '312 pedidos são enviados sem cobrança.'], ['Dia 5', 'O financeiro descobre o prejuízo pela planilha.']],
    certo: `public void finalizar(Pedido pedido) {
    pagamento.cobrar(pedido); // se falhar, a exceção interrompe tudo

    pedido.marcarComoPago();
    repository.save(pedido);
    email.enviarConfirmacao(pedido);
}`,
    regra: 'Catch vazio esconde o problema. Trate o erro ou deixe ele subir.',
    peca: 'Não engula exceções. Se a cobrança falhar, o pedido não pode ser marcado como pago. Teste esse caminho.',
    fonte: ['CWE-390: erro detectado e ignorado', 'https://cwe.mitre.org/data/definitions/390.html'],
  },
  {
    t: 'A última unidade', arq: 'EstoqueService.java', lang: 'java',
    pedido: 'Baixar o estoque a cada compra e nunca vender sem ter.',
    ia: 'Confiro o estoque antes de vender e uso @Transactional para garantir.',
    cod: `@Transactional
public void comprar(Long produtoId) {
»    Produto produto = repository.findById(produtoId).orElseThrow();

»    if (produto.getEstoque() <= 0) {
        throw new SemEstoqueException();
    }

»    produto.setEstoque(produto.getEstoque() - 1);
    vendas.registrar(produtoId);
}`,
    pistas: [
      ['Comprar com estoque zerado', 'SemEstoqueException\nNenhuma venda registrada.'],
      ['Duas compras ao mesmo tempo, 1 em estoque', 'Compra A lê estoque: 1\nCompra B lê estoque: 1\nCompra A grava: 0\nCompra B grava: 0\nVendas registradas: 2'],
    ],
    opcoes: ['Duas compras juntas leem o mesmo estoque e ambas passam', 'O <= deveria ser apenas <', 'Falta chamar repository.save', '@Transactional não funciona em método público'],
    porque: 'Ler, conferir e gravar são três passos, e outra compra pode entrar no meio. No nível de isolamento comum dos bancos, @Transactional não impede isso. A saída é conferir e baixar em um único comando no banco, ou usar uma trava.',
    depois: [['20:00', 'Começa a promoção. Resta uma unidade.'], ['20:00', 'Duas pessoas clicam em comprar no mesmo instante.'], ['20:01', 'As duas recebem a confirmação.'], ['Dia 2', 'A loja cancela uma compra já paga e recebe uma reclamação pública.']],
    certo: `// no repository
@Modifying
@Query("UPDATE Produto p SET p.estoque = p.estoque - 1 "
     + "WHERE p.id = :id AND p.estoque > 0")
int baixarEstoque(@Param("id") Long id);

// no service
if (repository.baixarEstoque(produtoId) == 0) {
    throw new SemEstoqueException();
}
vendas.registrar(produtoId);`,
    regra: 'Conferir e depois gravar abre espaço para outra pessoa entrar no meio.',
    peca: 'Considere duas compras simultâneas da última unidade. Faça a baixa de forma atômica e escreva um teste com concorrência.',
    fonte: ['CWE-362: condição de corrida', 'https://cwe.mitre.org/data/definitions/362.html'],
  },
  {
    t: 'O teste que sempre passa', arq: 'CalculadoraDescontoTest.java', lang: 'java',
    pedido: 'Escrever um teste para o desconto de 10%.',
    ia: 'Teste criado e passando. Cobertura garantida!',
    cod: `@Test
void aplicaDescontoDeDezPorCento() {
    BigDecimal preco = new BigDecimal("100.00");
    BigDecimal esperado = new BigDecimal("90.00");
»    CalculadoraDesconto calculadora = mock(CalculadoraDesconto.class);
»    when(calculadora.aplicar(preco)).thenReturn(esperado);

    BigDecimal resultado = calculadora.aplicar(preco);

    assertEquals(esperado, resultado);
}`,
    pistas: [
      ['Rodar o teste', 'Tests run: 1, Failures: 0\nBUILD SUCCESS'],
      ['Quebrar a calculadora e rodar de novo', 'Alteração: aplicar() agora sempre devolve zero\nTests run: 1, Failures: 0\nBUILD SUCCESS'],
    ],
    opcoes: ['O teste usa uma calculadora falsa e nunca roda a verdadeira', 'assertEquals está com os valores na ordem errada', 'O nome do teste deveria estar em inglês', 'Falta testar o desconto de 20%'],
    porque: 'O teste ensina o objeto falso a responder 90 e depois confere se ele respondeu 90. A calculadora real pode estar quebrada. Objeto falso serve para o que está em volta, como banco e e-mail, e nunca para aquilo que você quer testar.',
    depois: [['09:30', 'Versão publicada com todos os testes verdes.'], ['10:15', 'Uma mudança quebra o desconto. Os testes continuam verdes.'], ['Dia 3', 'Clientes percebem que a promoção não funciona.'], ['Dia 4', 'A equipe deixa de confiar nos testes.']],
    certo: `@Test
void aplicaDescontoDeDezPorCento() {
    CalculadoraDesconto calculadora = new CalculadoraDesconto();

    BigDecimal resultado = calculadora.aplicar(new BigDecimal("100.00"));

    assertEquals(new BigDecimal("90.00"), resultado);
}`,
    regra: 'Teste bom falha quando o código quebra. Quebre de propósito e confira.',
    peca: 'Teste a classe real. Use mock só para dependências externas e me diga qual mudança no código faria cada teste falhar.',
    fonte: ['Martin Fowler: mocks e stubs', 'https://martinfowler.com/articles/mocksArentStubs.html'],
  },
  {
    t: 'Funciona até o cliente 127', arq: 'PermissaoPedido.java', lang: 'java',
    pedido: 'Conferir se o pedido pertence a quem está pedindo.',
    ia: 'Comparo os dois ids. Testei com vários clientes e funcionou.',
    cod: `public class PermissaoPedido {

    public void conferir(Pedido pedido, Usuario usuario) {
        Long dono = pedido.getClienteId();
        Long quemPede = usuario.getId();

»        if (dono != quemPede) {
            throw new AcessoNegadoException();
        }
    }
}`,
    pistas: [
      ['Cliente 42 abre o próprio pedido', 'Acesso liberado.'],
      ['Cliente 1042 abre o próprio pedido', 'dono = 1042, quemPede = 1042\nAcessoNegadoException'],
    ],
    opcoes: ['Compara objetos Long com !=, e não os valores', 'A exceção deveria ser devolvida com return', 'Ids não podem ser do tipo Long', 'O método deveria ser static'],
    porque: 'Long, com letra maiúscula, é um objeto. Com != o Java pergunta se é o mesmo objeto, e não o mesmo número. Ele reaproveita objetos de -128 a 127, então com ids pequenos parece funcionar. Use equals. O mesmo vale para String e Integer.',
    depois: [['Dia 1', 'Versão publicada. A loja tem 90 clientes.'], ['Dia 25', 'O cliente 128 não consegue abrir o próprio pedido.'], ['Dia 26', 'Ninguém consegue repetir o erro com as contas de teste, que têm ids baixos.'], ['Dia 40', 'Todo cliente novo está bloqueado.']],
    certo: `if (!Objects.equals(pedido.getClienteId(), usuario.getId())) {
    throw new AcessoNegadoException();
}`,
    regra: 'Em Java, objeto se compara com equals, não com ==.',
    peca: 'Compare Long, Integer e String com equals. Teste com ids maiores que 127.',
    fonte: ['Java: Long.valueOf', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Long.html#valueOf(long)'],
  },
  {
    t: 'O cupom usado duas vezes', arq: 'Cupom.java', lang: 'java',
    pedido: 'Impedir que o mesmo cupom seja usado mais de uma vez na compra.',
    ia: 'Guardo os cupons em um HashSet, que não aceita repetidos.',
    cod: `public class Cupom {
    private final String codigo;

    public Cupom(String codigo) {
        this.codigo = codigo;
    }

»    @Override
»    public boolean equals(Object outro) {
        return outro instanceof Cupom c && c.codigo.equals(codigo);
    }
}

// na compra
Set<Cupom> usados = new HashSet<>();
if (!usados.add(new Cupom(texto))) throw new CupomRepetidoException();`,
    pistas: [
      ['Comparar dois cupons NATAL', 'new Cupom("NATAL").equals(new Cupom("NATAL"))\ntrue'],
      ['Usar NATAL duas vezes na compra', 'Cupons usados: [NATAL, NATAL]\nDesconto aplicado duas vezes.'],
    ],
    opcoes: ['Tem equals, mas falta hashCode, e o HashSet não acha o repetido', 'HashSet aceita repetidos; o certo seria ArrayList', 'O campo codigo não pode ser final', 'equals deveria receber um Cupom, e não um Object'],
    porque: 'O HashSet usa o hashCode para decidir em que gaveta procurar, e só depois chama o equals. Sem hashCode próprio, dois cupons iguais quase sempre caem em gavetas diferentes e nunca são comparados. Os dois métodos andam juntos. Um record já cria ambos.',
    depois: [['Sex', 'Versão publicada para a promoção.'], ['Sáb', 'Alguém repete o cupom de 50% e leva o produto de graça.'], ['Sáb', 'O truque se espalha em grupos de ofertas.'], ['Seg', '380 pedidos saíram sem pagamento.']],
    certo: `// o record já traz equals e hashCode coerentes
public record Cupom(String codigo) { }`,
    regra: 'Escreveu equals? Escreva hashCode junto, ou use record.',
    peca: 'Garanta equals e hashCode com os mesmos campos e teste o objeto dentro de um HashSet.',
    fonte: ['Java: contrato de equals e hashCode', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode()'],
  },
  {
    t: 'O construtor sem atribuição', arq: 'Pedido.java', lang: 'java',
    pedido: 'Criar um pedido que não possa ser alterado depois de pronto.',
    ia: 'Usei um record com validação e uma cópia da lista.',
    cod: `public record Pedido(long id, List<Item> itens) {

    public Pedido {
        itens = List.copyOf(itens);
        if (itens.isEmpty()) {
            throw new IllegalArgumentException("Pedido sem itens");
        }
    }

    public int quantidadeDeItens() {
        return itens.size();
    }
}`,
    pistas: [
      ['Mudar a lista original depois de criar', 'lista.add(brinde)\npedido.quantidadeDeItens()  2, sem mudança'],
      ['Tentar mudar pela lista do pedido', 'pedido.itens().add(brinde)\nUnsupportedOperationException'],
    ],
    opcoes: ['O id nunca é guardado, porque falta this.id = id', 'Quem criou a lista ainda consegue alterar o pedido', 'O construtor deveria declarar os parâmetros', 'List.copyOf devolve sempre uma lista vazia'],
    porque: 'Essa é a forma compacta do construtor de um record: ela valida e ajusta os valores, e o Java guarda os campos no final. A cópia protege contra mudanças de fora. Só um cuidado: a lista não muda, mas os itens dentro dela também precisam ser imutáveis.',
    depois: [['09:00', 'Versão publicada.'], ['15:00', 'Outra parte do sistema mexe na lista original. O pedido continua igual.'], ['18:00', 'Notas e pedidos batem.']],
    regra: 'O que não muda não surpreende. Prefira dados imutáveis.',
    peca: 'Use record e cópias defensivas. Mostre em um teste que alterar a lista original não muda o objeto.',
    fonte: ['Java: List.copyOf', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection)'],
  },
  {
    t: 'Tentou de novo, cobrou de novo', arq: 'CobrancaService.java', lang: 'java',
    pedido: 'Se a rede falhar durante a cobrança, tentar mais uma vez.',
    ia: 'Agora a cobrança tenta até 3 vezes. Muito mais confiável!',
    cod: `public Recibo cobrar(Pedido pedido) {
    for (int tentativa = 1; tentativa <= 3; tentativa++) {
        try {
»            return operadora.cobrar(pedido.cartao(), pedido.total());
        } catch (TempoEsgotadoException e) {
            log.warn("Tentativa {} sem resposta, pedido {}", tentativa, pedido.id());
        }
    }
    throw new CobrancaIndisponivelException(pedido.id());
}`,
    pistas: [
      ['Operadora fora do ar', '3 tentativas. Nenhuma cobrança.'],
      ['Operadora cobra, mas a resposta demora', 'Tentativa 1 sem resposta\nTentativa 2 aprovada\nCobranças no cartão: 2'],
    ],
    opcoes: ['Sem resposta não quer dizer sem cobrança, e repetir cobra duas vezes', 'O for deveria começar em zero', 'Registrar o número do pedido expõe o cartão', 'Três tentativas são poucas'],
    porque: 'Quando o tempo se esgota, há duas possibilidades: o pedido não chegou, ou chegou e a resposta se perdeu. Daqui não dá para saber. A saída é mandar a mesma chave em todas as tentativas. A operadora reconhece a chave e não cobra de novo.',
    depois: [['Dia 1', 'Versão publicada. Tudo normal.'], ['Dia 9', 'A operadora fica lenta por 20 minutos.'], ['Dia 9', '430 pessoas são cobradas duas vezes, e algumas três.'], ['Dia 10', 'Começam os estornos e as reclamações.']],
    certo: `public Recibo cobrar(Pedido pedido) {
    // a mesma chave em todas as tentativas deste pedido
    String chave = "pedido-" + pedido.id();

    for (int tentativa = 1; tentativa <= 3; tentativa++) {
        try {
            return operadora.cobrar(chave, pedido.cartao(), pedido.total());
        } catch (TempoEsgotadoException e) {
            log.warn("Tentativa {} sem resposta, pedido {}", tentativa, pedido.id());
        }
    }
    throw new CobrancaIndisponivelException(pedido.id());
}`,
    regra: 'Antes de repetir, pergunte: e se a primeira vez funcionou?',
    peca: 'Esta operação pode ser repetida sem efeito duplicado? Use uma chave de idempotência e teste o caso em que a resposta se perde.',
    fonte: ['Stripe: pedidos idempotentes', 'https://docs.stripe.com/api/idempotent_requests'],
  },
];
