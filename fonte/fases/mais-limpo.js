const REFATORAR = ['Catálogo de refatorações, de Martin Fowler', 'https://refactoring.com/catalog/'];

export default [
  {
    t: 'Verdadeiro, falso, verdadeiro', arq: 'Relatorio.java', lang: 'java',
    pedido: 'O relatório agora pode sair resumido, sem valores ou em PDF.',
    ia: 'Acrescentei três opções ao método. Ficou bem flexível!',
    cod: `»public Arquivo gerar(Mes mes, boolean resumido, boolean semValores, boolean pdf) {
    // 90 linhas com if (resumido), if (semValores) e if (pdf)
}

// em outra classe, para enviar a um parceiro externo
»Arquivo a = relatorio.gerar(mes, true, false, true);`,
    pistas: [
      ['Perguntar à equipe o que a chamada faz', '4 pessoas, 3 respostas diferentes.'],
      ['Abrir o arquivo que foi para o parceiro', 'Contém os valores de todos os contratos.'],
    ],
    opcoes: ['Quem lê a chamada não sabe o que cada true significa', 'boolean ocupa memória demais', 'Método não pode ter quatro parâmetros', 'Falta um valor padrão para o mês'],
    porque: 'Três valores soltos na chamada são fáceis de trocar e impossíveis de revisar. O segundo deveria ser true, e ninguém percebeu. Dê nome às opções: um método para cada caso real, ou um tipo que descreva o formato.',
    depois: [['Segunda', 'O relatório vai para o parceiro.'], ['Terça', 'O parceiro pergunta por que recebeu os contratos dos outros.'], ['Quarta', 'A revisão mostra que o erro estava visível, mas ilegível.']],
    certo: `public Arquivo paraParceiro(Mes mes) { ... }   // sem valores, em PDF
public Arquivo paraDiretoria(Mes mes) { ... }  // completo, em PDF

Arquivo a = relatorio.paraParceiro(mes);`,
    regra: 'Se a chamada precisa de explicação, o nome está no lugar errado.',
    peca: 'Troque parâmetros booleanos por métodos com nome ou por um tipo próprio.',
    fonte: REFATORAR,
  },
  {
    t: 'O número sem nome', arq: 'Cobranca.cs', lang: 'cs',
    pedido: 'A multa por atraso mudou de 2% para 1%.',
    ia: 'Pronto! Troquei o valor da multa.',
    cod: `public decimal TotalEmAtraso(Fatura f) =>
    f.Valor + f.Valor * 0.01m;

public string Aviso(Fatura f) =>
»    $"Total com multa: {f.Valor * 1.02m:N2}";

public bool PodeNegativar(Fatura f) =>
    f.DiasDeAtraso > 30;`,
    pistas: [
      ['Calcular a fatura de R$ 100,00', 'Cobrado: 101,00\nAviso enviado: 102,00'],
      ['Procurar 0.02 no projeto', 'Nenhum resultado.'],
    ],
    opcoes: ['A mesma multa aparece em outro lugar, com o valor antigo', 'decimal não aceita 0.01', 'O aviso deveria ser em inglês', 'Trinta dias é pouco para negativar'],
    porque: 'A multa estava escrita de duas formas: 0.02 e 1.02. Quem procurou uma não achou a outra. Um número com significado precisa de um nome e de um lugar só. Aí a mudança é feita uma vez.',
    depois: [['Dia 1', 'Versão publicada.'], ['Dia 5', 'Clientes recebem aviso de um valor e cobrança de outro.'], ['Dia 6', 'O suporte não sabe qual está certo.']],
    certo: `private const decimal MultaPorAtraso = 0.01m;

public decimal TotalEmAtraso(Fatura f) =>
    f.Valor * (1 + MultaPorAtraso);

public string Aviso(Fatura f) =>
    $"Total com multa: {TotalEmAtraso(f):N2}";`,
    regra: 'Número com significado ganha nome e mora em um lugar só.',
    peca: 'Encontre todas as formas em que esta regra aparece no projeto e reúna em uma constante.',
    fonte: REFATORAR,
  },
  {
    t: 'A fábrica de uma peça só', arq: 'Saudacao.java', lang: 'java',
    pedido: 'Mostrar "Bom dia", "Boa tarde" ou "Boa noite".',
    ia: 'Fiz uma arquitetura extensível, pronta para crescer.',
    cod: `»public interface EstrategiaDeSaudacao {
    boolean aplicavel(LocalTime hora);
    String texto();
}
»public abstract class SaudacaoBase implements EstrategiaDeSaudacao { ... }
public class SaudacaoManha extends SaudacaoBase { ... }
public class SaudacaoTarde extends SaudacaoBase { ... }
public class SaudacaoNoite extends SaudacaoBase { ... }
»public class FabricaDeSaudacao { ... }
public class ConfiguracaoDeSaudacao { ... }`,
    pistas: [
      ['Contar arquivos e linhas', '7 arquivos, 164 linhas'],
      ['Perguntar quais outras saudações estão previstas', 'Nenhuma.'],
    ],
    opcoes: ['Cria camadas para uma variação que não existe', 'Interface não pode ter dois métodos', 'Falta uma classe para a madrugada', 'As classes deveriam ser private'],
    porque: 'Cada camada custa leitura, e aqui nenhuma resolve um problema real. Padrões de projeto ajudam quando a variação já apareceu. Antes disso, o código simples é mais fácil de entender e de mudar, inclusive para virar algo maior um dia.',
    depois: [['Dia 1', 'Versão publicada. Funciona.'], ['Mês 2', 'Pedem para trocar o horário da tarde.'], ['Mês 2', 'Quem chegou agora leva uma manhã para achar onde mudar.']],
    certo: `public static String saudacao(LocalTime hora) {
    if (hora.isBefore(LocalTime.NOON)) return "Bom dia";
    if (hora.isBefore(LocalTime.of(18, 0))) return "Boa tarde";
    return "Boa noite";
}`,
    regra: 'Espere a segunda necessidade real antes de criar a abstração.',
    peca: 'Escreva a versão mais simples que atende ao pedido. Só proponha abstração se eu citar uma variação real.',
    fonte: ['Martin Fowler: você não vai precisar disso', 'https://martinfowler.com/bliki/Yagni.html'],
  },
  {
    t: 'Parecidos, mas não iguais', arq: 'Validacoes.cs', lang: 'cs',
    pedido: 'Validar o nome do cliente e o nome do produto.',
    ia: 'Há código repetido aqui! Junte tudo em um método só.',
    cod: `public static bool NomeDeClienteValido(string nome) =>
    !string.IsNullOrWhiteSpace(nome) && nome.Length <= 100;

public static bool NomeDeProdutoValido(string nome) =>
    !string.IsNullOrWhiteSpace(nome) && nome.Length <= 100;`,
    pistas: [
      ['Perguntar quem define cada limite', 'Cliente: regra do cadastro nacional.\nProduto: espaço na etiqueta da loja.'],
      ['Ver as mudanças pedidas para o próximo mês', 'Produto: até 60 letras.\nCliente: sem mudança.'],
    ],
    opcoes: ['Código repetido é sempre um defeito', 'O limite deveria ser 255', 'Falta validar números no nome', 'IsNullOrWhiteSpace não aceita acentos'],
    porque: 'As linhas são iguais hoje por coincidência. São duas regras, de donos diferentes, que mudam por motivos diferentes. Juntar criaria um método com um if para cada caso logo na primeira mudança. Repetição ruim é a da mesma regra em dois lugares.',
    depois: [['Dia 1', 'Versão publicada.'], ['Mês 2', 'O limite do produto muda para 60.'], ['Mês 2', 'Uma linha alterada, e o cadastro de clientes nem percebe.']],
    regra: 'Junte o que muda pelo mesmo motivo, não o que apenas se parece.',
    peca: 'Antes de unir trechos parecidos, diga se eles representam a mesma regra e quem pediria a mudança de cada um.',
    fonte: ['Sandi Metz: a abstração errada', 'https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction'],
  },
  {
    t: 'A lista que não veio', arq: 'Buscador.java', lang: 'java',
    pedido: 'Buscar os cursos de uma pessoa.',
    ia: 'Se não achar nada, devolvo null para indicar que não tem.',
    cod: `public List<Curso> cursosDe(long pessoaId) {
    List<Curso> cursos = repository.porPessoa(pessoaId);
    if (cursos.isEmpty()) {
»        return null;
    }
    return cursos;
}

// na tela
for (Curso c : buscador.cursosDe(id)) { mostrar(c); }`,
    pistas: [
      ['Abrir a tela de quem tem 2 cursos', 'Java\nKubernetes'],
      ['Abrir a tela de quem acabou de se cadastrar', 'NullPointerException'],
    ],
    opcoes: ['Devolve null onde uma lista vazia já responderia', 'isEmpty deveria ser size() == 1', 'O for não funciona com List', 'A busca deveria lançar erro quando não acha'],
    porque: 'Uma lista vazia já diz "nenhum curso", e o for simplesmente não roda. Com null, cada lugar que chama precisa lembrar de um if extra, e um dia alguém esquece. O método ainda ficou maior do que precisava.',
    depois: [['09:00', 'Versão publicada. Quem testou já tinha cursos.'], ['09:05', 'A primeira pessoa nova se cadastra e vê uma tela de erro.'], ['Dia 2', 'Metade dos novos cadastros desiste.']],
    certo: `public List<Curso> cursosDe(long pessoaId) {
    return repository.porPessoa(pessoaId);
}`,
    regra: 'Nenhum resultado é uma lista vazia, não null.',
    peca: 'Nunca devolva null para coleções. Teste com uma pessoa recém-cadastrada.',
    fonte: ['Java: Collections.emptyList', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html'],
  },
  {
    t: 'Não é que não possa', arq: 'Acesso.cs', lang: 'cs',
    pedido: 'Só entra quem está com a conta ativa e com o e-mail confirmado.',
    ia: 'A condição cobre os dois casos. Pode confiar.',
    cod: `public bool PodeEntrar(Usuario u)
{
    bool naoAtivo = !u.Ativo;
    bool emailNaoConfirmado = !u.EmailConfirmado;

»    return !(naoAtivo && emailNaoConfirmado);
}`,
    pistas: [
      ['Testar conta ativa e e-mail confirmado', 'PodeEntrar = True'],
      ['Testar conta bloqueada e e-mail confirmado', 'PodeEntrar = True'],
    ],
    opcoes: ['A negação dupla esconde que basta uma condição para entrar', 'bool não aceita o sinal !', 'Falta um else no final', 'As variáveis deveriam ser static'],
    porque: 'Negar "não ativo e não confirmado" quer dizer "ativo ou confirmado". O pedido era "ativo e confirmado". Com nomes negativos e uma negação por fora, quase ninguém percebe na leitura. Escrita no positivo, a regra fica igual à frase do pedido.',
    depois: [['Dia 1', 'Versão publicada.'], ['Dia 12', 'Uma conta bloqueada por fraude continua entrando.'], ['Dia 13', 'Três pessoas leem a linha e dizem que está certa.']],
    certo: `public bool PodeEntrar(Usuario u) => u.Ativo && u.EmailConfirmado;`,
    regra: 'Escreva condições no positivo, do jeito que você falaria.',
    peca: 'Reescreva as condições sem negação dupla e teste todas as combinações de verdadeiro e falso.',
    fonte: REFATORAR,
  },
  {
    t: 'Menos um em estoque', arq: 'Estoque.java', lang: 'java',
    pedido: 'Somar o estoque de um produto em todas as lojas.',
    ia: 'Quando a loja não responde, devolvo -1, como é de costume.',
    cod: `public int quantidade(Loja loja, String produto) {
    try {
        return loja.consultar(produto);
    } catch (LojaForaDoArException e) {
»        return -1;
    }
}

public int total(List<Loja> lojas, String produto) {
»    return lojas.stream().mapToInt(l -> quantidade(l, produto)).sum();
}`,
    pistas: [
      ['Somar 3 lojas com 5 unidades cada', '15'],
      ['Repetir com uma loja fora do ar', '9'],
    ],
    opcoes: ['O código de erro -1 entra na soma como se fosse quantidade', 'sum() não aceita mais de duas lojas', 'int é pequeno demais para estoque', 'O catch deveria devolver 1'],
    porque: 'Quando o erro tem a mesma cara do resultado, alguém vai somar os dois. Nove parece um número normal, e ninguém desconfia. Deixe claro que não há resposta: uma exceção, um OptionalInt ou um tipo que obrigue quem chama a decidir.',
    depois: [['11:00', 'Uma loja perde a conexão.'], ['11:00', 'O painel mostra 9 em vez de avisar.'], ['17:00', 'O sistema compra peças que já existiam.']],
    certo: `public OptionalInt quantidade(Loja loja, String produto) {
    try {
        return OptionalInt.of(loja.consultar(produto));
    } catch (LojaForaDoArException e) {
        return OptionalInt.empty();
    }
}
// total() agora precisa decidir: avisar que uma loja não respondeu`,
    regra: 'Erro não pode ter a mesma cara de um resultado.',
    peca: 'Não use números especiais para indicar erro. Mostre o que a tela exibe quando uma loja não responde.',
    fonte: ['Java: OptionalInt', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/OptionalInt.html'],
  },
];
