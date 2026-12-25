export default [
  {
    t: 'Trinta dias viram passado', arq: 'Assinatura.java', lang: 'java',
    pedido: 'A assinatura vence 30 dias depois do pagamento.',
    ia: 'Fiz a conta em milissegundos, bem explicada, sem número solto.',
    cod: `public class Assinatura {
    // dias * horas * minutos * segundos * milissegundos
»    private static final long VALIDADE = 30 * 24 * 60 * 60 * 1000;

    public static long vencimento(long pagoEm) {
        return pagoEm + VALIDADE;
    }
}`,
    pistas: [
      ['Imprimir VALIDADE', '-1702967296'],
      ['Trocar 30 por 20 dias e imprimir', '1728000000'],
    ],
    opcoes: ['A conta é feita em int e estoura antes de virar long', 'Falta converter o resultado para double', 'O mês pode ter 31 dias', 'Constante não pode receber uma conta'],
    porque: 'Todos os números da conta são int, então o Java multiplica em int. O maior int é 2.147.483.647, e a conta passa disso e dá a volta para o negativo. O long só entra depois, tarde demais. Com 20 dias funciona, e por isso um teste curto não pega.',
    depois: [['10:00', 'Versão publicada.'], ['10:01', 'Quem paga recebe um vencimento 19 dias no passado.'], ['10:30', 'O sistema bloqueia clientes que acabaram de pagar.']],
    certo: `private static final Duration VALIDADE = Duration.ofDays(30);

public static Instant vencimento(Instant pagoEm) {
    return pagoEm.plus(VALIDADE);
}`,
    regra: 'Conta entre int dá int, mesmo quando o resultado vai para um long.',
    peca: 'Use Duration e Instant para tempo. Mostre um teste com 1, 30 e 365 dias.',
    fonte: ['Java: classe Duration', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/Duration.html'],
  },
  {
    t: 'Dez não é igual a dez', arq: 'Conferencia.java', lang: 'java',
    pedido: 'Conferir se o valor pago é igual ao valor da fatura.',
    ia: 'Usei BigDecimal e equals, como manda a boa prática para dinheiro.',
    cod: `public boolean confere(BigDecimal fatura, BigDecimal pago) {
»    return fatura.equals(pago);
}`,
    pistas: [
      ['Comparar 10.00 com 10.00', 'true'],
      ['Comparar 10.00 com 10.0', 'false'],
    ],
    opcoes: ['equals também compara o número de casas decimais', 'BigDecimal não serve para dinheiro', 'Deveria usar == no lugar de equals', 'Falta arredondar a fatura para cima'],
    porque: 'Para BigDecimal, 10.0 e 10.00 têm o mesmo valor, mas escalas diferentes, e equals olha as duas coisas. Quem compara só o valor é compareTo, que devolve zero quando são iguais.',
    depois: [['09:00', 'Versão publicada. No teste, os valores vinham sempre com duas casas.'], ['11:15', 'Um parceiro começa a enviar 10.0 em vez de 10.00.'], ['11:20', 'Pagamentos certos ficam marcados como divergentes.'], ['16:00', 'A equipe confere centenas de faturas à mão.']],
    certo: `public boolean confere(BigDecimal fatura, BigDecimal pago) {
    return fatura.compareTo(pago) == 0;
}`,
    regra: 'Para saber se dois BigDecimal valem o mesmo, use compareTo.',
    peca: 'Compare valores com compareTo e teste 10, 10.0 e 10.00.',
    fonte: ['Java: BigDecimal.equals', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html'],
  },
  {
    t: 'Faxina durante a festa', arq: 'Convites.java', lang: 'java',
    pedido: 'Tirar da lista os convites vencidos.',
    ia: 'Percorro a lista e removo cada vencido. Simples de ler.',
    cod: `public void removerVencidos(List<Convite> convites, LocalDate hoje) {
    for (Convite c : convites) {
        if (c.validade().isBefore(hoje)) {
»            convites.remove(c);
        }
    }
}`,
    pistas: [
      ['Lista sem nenhum vencido', 'Nenhum erro. Lista intacta.'],
      ['Lista de 4, com o primeiro vencido', 'java.util.ConcurrentModificationException'],
    ],
    opcoes: ['Muda a lista enquanto ela está sendo percorrida', 'isBefore deveria ser isAfter', 'List não tem o método remove', 'LocalDate precisa de fuso horário'],
    porque: 'O for percorre a lista com um iterador, que percebe a mudança e para com erro. Pior: dependendo da posição do item, não há erro nenhum, e um convite é pulado. O método removeIf faz a tarefa com segurança.',
    depois: [['00:00', 'A tarefa da madrugada começa.'], ['00:00', 'Primeiro convite vencido: exceção, e a tarefa para.'], ['Dia 7', 'Convites vencidos ainda abrem a porta do evento.']],
    certo: `convites.removeIf(c -> c.validade().isBefore(hoje));`,
    regra: 'Não mude uma lista enquanto percorre ela com for.',
    peca: 'Use removeIf ou crie uma lista nova. Teste com vencidos no começo, no meio e no fim.',
    fonte: ['Java: Collection.removeIf', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html'],
  },
  {
    t: 'O registro que sabe demais', arq: 'PagamentoService.java', lang: 'java',
    pedido: 'Registrar as tentativas de pagamento para investigar falhas.',
    ia: 'Adicionei um log completo. Vai facilitar muito o suporte!',
    cod: `public Recibo pagar(PagamentoPedido pedido) {
»    log.info("Tentativa: cartao={} cvv={} cliente={}",
»            pedido.cartao(), pedido.cvv(), pedido.clienteId());

    Recibo recibo = operadora.cobrar(pedido);

    log.info("Pagamento {} aprovado", recibo.id());
    return recibo;
}`,
    pistas: [
      ['Ler o arquivo de log', 'INFO Tentativa: cartao=4000000000000002 cvv=123 cliente=77'],
      ['Ver quem acessa os logs', '38 pessoas, 2 empresas terceirizadas\nGuardados por 12 meses.'],
    ],
    opcoes: ['Grava cartão e código de segurança no log', 'Deveria usar log.debug na aprovação', 'As chaves {} não funcionam em log', 'O log deixa o pagamento lento demais'],
    porque: 'Log é copiado, guardado por meses e lido por muita gente. O que entra ali vaza junto. O código de segurança do cartão nem pode ser guardado depois da compra. Para investigar, bastam o id do pedido e os quatro últimos números.',
    depois: [['Dia 1', 'Versão publicada.'], ['Dia 40', 'Uma cópia dos logs vai para uma ferramenta externa.'], ['Dia 90', 'A ferramenta sofre um vazamento.'], ['Dia 91', 'Milhares de cartões completos estão à venda.']],
    certo: `log.info("Tentativa: pedido={} cartaoFinal={} cliente={}",
        pedido.id(), pedido.ultimosQuatro(), pedido.clienteId());`,
    regra: 'Log responde o que aconteceu. Nunca guarda senha, cartão ou documento.',
    peca: 'Liste os dados que cada linha de log grava e remova tudo o que for pessoal ou secreto.',
    fonte: ['OWASP: o que registrar em logs', 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html'],
  },
  {
    t: 'O formatador de todos', arq: 'Datas.java', lang: 'java',
    pedido: 'Formatar datas em vários pontos do sistema sem criar objetos à toa.',
    ia: 'Deixei uma instância só, compartilhada. Economiza memória.',
    cod: `public final class Datas {
»    private static final SimpleDateFormat FORMATO =
            new SimpleDateFormat("dd/MM/yyyy");

    public static String formatar(Date data) {
»        return FORMATO.format(data);
    }
}`,
    pistas: [
      ['Formatar mil datas, uma por vez', '1000 corretas.'],
      ['Formatar mil datas em 8 threads', '961 corretas, 39 trocadas com a data de outra thread.'],
    ],
    opcoes: ['SimpleDateFormat não pode ser usado por várias threads', 'O formato deveria ser yyyy-MM-dd', 'static impede de formatar datas antigas', 'Falta fechar o formatador'],
    porque: 'SimpleDateFormat guarda um rascunho interno enquanto trabalha. Com duas requisições ao mesmo tempo, uma escreve no rascunho da outra. DateTimeFormatter não muda depois de criado, então pode ser compartilhado sem medo.',
    depois: [['Segunda', 'Versão publicada. Tudo certo nos testes.'], ['Sexta, 18h', 'Muitos acessos ao mesmo tempo.'], ['Sexta, 18h10', 'Boletos saem com o vencimento de outra pessoa.'], ['Segunda', 'Ninguém consegue repetir o erro na própria máquina.']],
    certo: `private static final DateTimeFormatter FORMATO =
        DateTimeFormatter.ofPattern("dd/MM/yyyy");

public static String formatar(LocalDate data) {
    return data.format(FORMATO);
}`,
    regra: 'Antes de compartilhar um objeto, confira se ele aguenta várias threads.',
    peca: 'Use java.time. Diga quais objetos estáticos deste código são seguros entre threads.',
    fonte: ['Java: SimpleDateFormat e threads', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/text/SimpleDateFormat.html'],
  },
  {
    t: 'O switch sem default', arq: 'Frete.java', lang: 'java',
    pedido: 'Calcular o prazo de cada tipo de entrega.',
    ia: 'Atenção: falta o default! Sem ele o código pode falhar.',
    cod: `public enum Entrega { RETIRADA, NORMAL, EXPRESSA }

public static int prazoEmDias(Entrega tipo) {
    return switch (tipo) {
        case RETIRADA -> 0;
        case NORMAL -> 7;
        case EXPRESSA -> 1;
    };
}`,
    pistas: [
      ['Compilar o código como está', 'Compilação concluída.'],
      ['Acrescentar AGENDADA ao enum e compilar', 'erro: a expressão switch não cobre todos os valores de entrada'],
    ],
    opcoes: ['Sem default, um tipo novo passa despercebido', 'Falta break em cada case', 'switch não pode devolver valor', 'O enum deveria ser texto'],
    porque: 'Quando o switch devolve um valor e a entrada é um enum, o compilador exige todos os casos. Se alguém criar um tipo novo, o código para de compilar aqui, e a pessoa é obrigada a decidir. Um default esconderia essa pergunta.',
    depois: [['Mês 1', 'Versão publicada, sem surpresas.'], ['Mês 4', 'Criam a entrega AGENDADA.'], ['Mês 4', 'O compilador aponta este método, e o prazo é definido antes de publicar.']],
    regra: 'Deixe o compilador avisar do caso novo. Um default pode calar esse aviso.',
    peca: 'Use switch com valor sobre o enum, sem default, para o compilador cobrar os casos novos.',
    fonte: ['Java: expressões switch', 'https://docs.oracle.com/en/java/javase/21/language/switch-expressions-and-statements.html'],
  },
  {
    t: 'A transação de mentira', arq: 'TransferenciaService.java', lang: 'java',
    pedido: 'Transferir saldo: ou as duas contas mudam, ou nenhuma muda.',
    ia: 'Anotei com @Transactional. Se algo falhar, o Spring desfaz.',
    cod: `@Service
public class TransferenciaService {

    public void processar(Transferencia t) {
        validar(t);
»        executar(t);
    }

»    @Transactional
    public void executar(Transferencia t) {
        contas.debitar(t.origem(), t.valor());
        contas.creditar(t.destino(), t.valor());
    }
}`,
    pistas: [
      ['Chamar processar com destino inválido', 'Erro ao creditar.\nOrigem: -200,00   Destino: sem mudança'],
      ['Chamar executar de outra classe, com destino inválido', 'Erro ao creditar.\nOrigem: sem mudança   Destino: sem mudança'],
    ],
    opcoes: ['A chamada interna não passa pelo Spring, e a transação não abre', 'debitar deveria vir depois de creditar', 'Falta um try/catch em volta', '@Transactional só funciona em consultas'],
    porque: 'O Spring abre a transação em um intermediário que envolve o objeto. Quando a própria classe chama seu método, a chamada vai direto e pula esse intermediário. A anotação está lá, mas não faz nada.',
    depois: [['14:00', 'Versão publicada.'], ['14:32', 'Uma transferência falha no meio.'], ['14:32', 'O dinheiro saiu de uma conta e não chegou na outra.'], ['Dia 3', 'A soma das contas não fecha.']],
    certo: `@Transactional
public void processar(Transferencia t) {
    validar(t);
    contas.debitar(t.origem(), t.valor());
    contas.creditar(t.destino(), t.valor());
}`,
    regra: 'Anotação não prova nada. Force a falha no meio e veja se tudo voltou.',
    peca: 'Escreva um teste com banco real em que o crédito falha e confira se o débito foi desfeito.',
    fonte: ['Spring: como o @Transactional funciona', 'https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html'],
  },
  {
    t: 'Que horas são no servidor?', arq: 'Lembrete.java', lang: 'java',
    pedido: 'Mandar um lembrete às 9h da manhã, no horário de São Paulo.',
    ia: 'Comparo a hora atual com 9. Funcionou aqui no meu teste!',
    cod: `public boolean horaDeEnviar() {
»    LocalDateTime agora = LocalDateTime.now();
    return agora.getHour() == 9;
}`,
    pistas: [
      ['Rodar no computador de quem programou', 'Fuso: America/Sao_Paulo\nEnvia às 9h.'],
      ['Rodar no servidor', 'Fuso: UTC\nEnvia às 6h de São Paulo.'],
    ],
    opcoes: ['Usa o fuso da máquina, e não o de São Paulo', 'getHour começa a contar do 1', 'LocalDateTime não tem hora', 'Deveria comparar com "09"'],
    porque: 'LocalDateTime.now() usa o fuso configurado na máquina. No seu computador é o de São Paulo, e em servidor costuma ser UTC, três horas à frente. Diga sempre qual fuso você quer, e receba o relógio de fora para poder testar.',
    depois: [['Dia 1', 'Versão publicada.'], ['Dia 2, 6h', 'Milhares de celulares tocam cedo demais.'], ['Dia 2, 7h', 'Muita gente desliga as notificações para sempre.']],
    certo: `private static final ZoneId SAO_PAULO = ZoneId.of("America/Sao_Paulo");

public boolean horaDeEnviar(Clock relogio) {
    return ZonedDateTime.now(relogio.withZone(SAO_PAULO)).getHour() == 9;
}`,
    regra: 'Hora sem fuso é só um número. Diga de onde ela é.',
    peca: 'Receba um Clock, use ZoneId explícito e teste com a máquina em UTC.',
    fonte: ['Java: ZonedDateTime', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/ZonedDateTime.html'],
  },
];
