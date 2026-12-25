import { paraCs, maiuscula, nomesDe } from './traduz.js';
import { NOVAS, EXTRAS } from './mais-aulas.js';

// Cada aula tem uma explicação, um exemplo que roda e quatro exercícios, do mais guiado ao mais livre:
// preveja (o que aparece?), monte (ponha em ordem), conserte (ache o erro) e escreva (faça do zero).
// O código é escrito em Java e traduzido para C#. Em "monte", extra são linhas que não servem.
const BASE = [
  {
    t: 'Variáveis e contas', resumo: 'Guardar valores e calcular.',
    texto: ['Uma variável guarda um valor com um nome. Em Java e C#, ela também tem um tipo: int para números inteiros, double para números com casas decimais.', 'O sinal = guarda um valor, e não compara. As contas usam +, -, * e /. O sinal % dá o resto da divisão.', 'Cuidado: a divisão entre dois inteiros descarta as casas decimais. 7 / 2 dá 3. Para ter 3.5, um dos lados precisa ser double, como em 7 / 2.0.'],
    exemplo: 'int preco = 30;\nint quantidade = 3;\nint total = preco * quantidade;\n\nSystem.out.println("Total: " + total);',
    ex: [
      { t: 'Divisão e resto', cod: 'int a = 7;\nint b = 2;\nSystem.out.println(a / b);\nSystem.out.println(a % b);', porque: 'São dois inteiros: 7 / 2 dá 3, e sobra 1.' },
      { t: 'Calcule o troco', pedido: 'Monte um método que recebe o preço e o valor pago, e devolve o troco.', sol: 'static int troco(int preco, int pago) {\n    int diferenca = pago - preco;\n    return diferenca;\n}', extra: ['int diferenca = preco - pago;'], testes: [[[30, 50], 20], [[99, 100], 1], [[10, 10], 0]], dica: 'O troco é o que sobra do valor pago.' },
      { t: 'A média errada', pedido: 'A média de 7 e 8 deveria ser 7.5, mas está saindo 7. Conserte.', cod: 'static double media(int a, int b) {\n    return (a + b) / 2;\n}', sol: 'static double media(int a, int b) {\n    return (a + b) / 2.0;\n}', testes: [[[7, 8], 7.5], [[10, 10], 10], [[0, 5], 2.5]], dica: 'A soma e o 2 são inteiros. O que acontece se o 2 virar 2.0?' },
      { t: 'Tudo em segundos', pedido: 'Escreva o método que transforma horas, minutos e segundos no total de segundos. Exemplo: 1 hora, 2 minutos e 3 segundos são 3723.', ini: 'static int emSegundos(int horas, int minutos, int segundos) {\n    // escreva aqui\n    return 0;\n}', sol: 'static int emSegundos(int horas, int minutos, int segundos) {\n    return horas * 3600 + minutos * 60 + segundos;\n}', testes: [[[1, 2, 3], 3723], [[0, 1, 0], 60], [[0, 0, 45], 45], [[24, 0, 0], 86400]], dica: 'Uma hora tem 3600 segundos, e um minuto tem 60.' },
    ],
  },
  {
    t: 'Decisões', resumo: 'Fazer o programa escolher um caminho.',
    texto: ['O if executa um bloco só quando a condição é verdadeira. O else cobre o outro caso, e else if testa mais opções, em ordem. Só o primeiro que servir é executado.', 'Para comparar, use ==, !=, <, >, <= e >=. O resultado é um valor verdadeiro ou falso.', 'Combine condições com && (as duas precisam valer) e || (basta uma). Preste atenção nos limites: "a partir de 18" é >= 18, e não > 18.'],
    exemplo: 'int idade = 17;\n\nif (idade >= 18) {\n    System.out.println("Pode entrar");\n} else {\n    System.out.println("Faltam " + (18 - idade) + " anos");\n}',
    ex: [
      { t: 'Qual caminho?', cod: 'int nota = 7;\nif (nota > 7) {\n    System.out.println("A");\n} else if (nota >= 5) {\n    System.out.println("B");\n} else {\n    System.out.println("C");\n}', porque: '7 não é maior que 7, então o primeiro teste falha. O segundo vale, e o resto é ignorado.' },
      { t: 'Frete grátis', pedido: 'Compras a partir de 200 não pagam frete. As outras pagam 25.', sol: 'static int frete(int valor) {\n    if (valor >= 200) {\n        return 0;\n    }\n    return 25;\n}', extra: ['if (valor <= 200) {'], testes: [[[250], 0], [[200], 0], [[199], 25]], dica: 'O return encerra o método. Depois do if, sobra só o caso com frete.' },
      { t: 'Quem pode dirigir', pedido: 'Só pode dirigir quem tem 18 anos ou mais e também tem carteira. Há dois erros na condição.', cod: 'static boolean podeDirigir(int idade, boolean temCarteira) {\n    return idade > 18 || temCarteira;\n}', sol: 'static boolean podeDirigir(int idade, boolean temCarteira) {\n    return idade >= 18 && temCarteira;\n}', testes: [[[18, true], true], [[17, true], false], [[30, false], false], [[40, true], true]], dica: 'As duas condições precisam valer. E quem tem exatamente 18?' },
      { t: 'Nível do jogador', pedido: 'Devolva "Ouro" a partir de 1000 pontos, "Prata" a partir de 500 e "Bronze" abaixo disso.', ini: 'static String nivel(int pontos) {\n    // escreva aqui\n    return "";\n}', sol: 'static String nivel(int pontos) {\n    if (pontos >= 1000) {\n        return "Ouro";\n    }\n    if (pontos >= 500) {\n        return "Prata";\n    }\n    return "Bronze";\n}', testes: [[[1000], 'Ouro'], [[999], 'Prata'], [[500], 'Prata'], [[499], 'Bronze'], [[0], 'Bronze']], dica: 'Comece pelo valor mais alto. Assim, cada teste seguinte já sabe que o anterior falhou.' },
    ],
  },
  {
    t: 'Repetição', resumo: 'Repetir sem copiar e colar.',
    texto: ['O for tem três partes: onde começa, até quando continua e o que muda a cada volta. Em for (int i = 1; i <= 3; i++), o i vale 1, 2 e 3.', 'O while repete enquanto a condição for verdadeira. Use quando você não sabe quantas voltas serão.', 'Toda repetição precisa caminhar para o fim. Se nada muda dentro do while, ele nunca termina. É comum usar uma variável de fora para acumular o resultado.'],
    exemplo: 'int soma = 0;\n\nfor (int i = 1; i <= 3; i++) {\n    soma += i;\n    System.out.println("Volta " + i + ", soma " + soma);\n}',
    ex: [
      { t: 'Só os pares', cod: 'int soma = 0;\nfor (int i = 1; i <= 4; i++) {\n    if (i % 2 == 0) {\n        soma += i;\n    }\n}\nSystem.out.println(soma);', porque: 'Só 2 e 4 têm resto zero na divisão por 2. A soma é 6.' },
      { t: 'De 1 até n', pedido: 'Some todos os números de 1 até n, incluindo o n.', sol: 'static int somarAte(int n) {\n    int soma = 0;\n    for (int i = 1; i <= n; i++) {\n        soma += i;\n    }\n    return soma;\n}', extra: ['for (int i = 1; i < n; i++) {'], testes: [[[4], 10], [[1], 1], [[100], 5050]], dica: 'A soma começa em zero, fora da repetição. O return vem depois dela.' },
      { t: 'O laço sem fim', pedido: 'Este método conta quantos algarismos um número positivo tem, mas nunca termina. Conserte.', cod: 'static int contarDigitos(int n) {\n    int total = 0;\n    while (n > 0) {\n        total++;\n    }\n    return total;\n}', sol: 'static int contarDigitos(int n) {\n    int total = 0;\n    while (n > 0) {\n        total++;\n        n = n / 10;\n    }\n    return total;\n}', testes: [[[7], 1], [[10], 2], [[2026], 4]], dica: 'Dividir um inteiro por 10 tira o último algarismo.' },
      { t: 'Número primo', pedido: 'Um número é primo quando é maior que 1 e só pode ser dividido, sem resto, por 1 e por ele mesmo.', ini: 'static boolean ehPrimo(int n) {\n    // escreva aqui\n    return false;\n}', sol: 'static boolean ehPrimo(int n) {\n    if (n < 2) {\n        return false;\n    }\n    for (int i = 2; i < n; i++) {\n        if (n % i == 0) {\n            return false;\n        }\n    }\n    return true;\n}', testes: [[[7], true], [[8], false], [[2], true], [[1], false], [[97], true], [[91], false]], dica: 'Teste cada divisor de 2 até n - 1. Se algum der resto zero, não é primo.' },
    ],
  },
  {
    t: 'Métodos', resumo: 'Dar nome a um pedaço de código e reaproveitar.',
    texto: ['Um método recebe valores, faz um trabalho e devolve um resultado com return. A primeira linha diz o que ele devolve, como se chama e o que recebe.', 'Bons métodos fazem uma coisa só, e o nome conta qual é. Quando a mesma regra aparece duas vezes, ela merece um método.', 'Ao receber um int, o método trabalha com uma cópia. Mudar o parâmetro não altera a variável de quem chamou.'],
    exemplo: 'static int dobro(int numero) {\n    return numero * 2;\n}\n\nSystem.out.println(dobro(5));\nSystem.out.println(dobro(dobro(5)));',
    ex: [
      { t: 'Cópia ou original?', cod: 'static int maisUm(int n) {\n    n = n + 1;\n    return n;\n}\n\nint x = 5;\nmaisUm(x);\nSystem.out.println(x);\nSystem.out.println(maisUm(x));', porque: 'O método mexe em uma cópia, e a primeira chamada ignora o resultado. Por isso x continua 5. Na última linha, o valor devolvido é mostrado.' },
      { t: 'O maior de três', pedido: 'Devolva o maior dos três números.', sol: 'static int maiorDeTres(int a, int b, int c) {\n    int maior = a;\n    if (b > maior) {\n        maior = b;\n    }\n    if (c > maior) {\n        maior = c;\n    }\n    return maior;\n}', extra: ['if (c < maior) {'], testes: [[[1, 2, 3], 3], [[9, 2, 3], 9], [[1, 8, 3], 8], [[-5, -2, -9], -2]], dica: 'Suponha que o primeiro é o maior. Depois compare com os outros.' },
      { t: 'Um método usa o outro', pedido: 'contarPares deveria dizer quantos dos três números são pares. O erro está no método que ela usa.', fn: 'contarPares', cod: 'static boolean ehPar(int n) {\n    return n % 2 == 1;\n}\n\nstatic int contarPares(int a, int b, int c) {\n    int total = 0;\n    if (ehPar(a)) { total++; }\n    if (ehPar(b)) { total++; }\n    if (ehPar(c)) { total++; }\n    return total;\n}', sol: 'static boolean ehPar(int n) {\n    return n % 2 == 0;\n}\n\nstatic int contarPares(int a, int b, int c) {\n    int total = 0;\n    if (ehPar(a)) { total++; }\n    if (ehPar(b)) { total++; }\n    if (ehPar(c)) { total++; }\n    return total;\n}', testes: [[[2, 4, 5], 2], [[1, 3, 5], 0], [[0, 2, 8], 3]], dica: 'Que resto um número par deixa quando é dividido por 2?' },
      { t: 'Potência', pedido: 'Multiplique o número por ele mesmo, tantas vezes quanto o expoente. Expoente zero dá 1. Faça com repetição.', ini: 'static int potencia(int numero, int expoente) {\n    // escreva aqui\n    return 0;\n}', sol: 'static int potencia(int numero, int expoente) {\n    int resultado = 1;\n    for (int i = 0; i < expoente; i++) {\n        resultado *= numero;\n    }\n    return resultado;\n}', testes: [[[2, 3], 8], [[5, 1], 5], [[9, 0], 1], [[2, 10], 1024]], dica: 'Comece o resultado em 1 e multiplique a cada volta.' },
    ],
  },
  {
    t: 'Textos', resumo: 'Percorrer, contar e transformar palavras.',
    texto: ['Um texto é uma sequência de caracteres, e cada um tem uma posição. A primeira é 0. Em "Bia", a última posição é 2, embora o tamanho seja 3.', 'Caracteres usam aspas simples, como \'a\'. Textos usam aspas duplas, como "a".', 'Um texto nunca muda: ao juntar com +, nasce um novo. E ao percorrer, vá da posição 0 até antes do tamanho.'],
    exemplo: 'String nome = "Bia";\n\nSystem.out.println(nome.length());\nfor (int i = 0; i < nome.length(); i++) {\n    System.out.println(i + ": " + nome.charAt(i));\n}',
    ex: [
      { t: 'De trás para frente', cod: 'String s = "java";\nString r = "";\nfor (int i = s.length() - 1; i >= 0; i--) {\n    r += s.charAt(i);\n}\nSystem.out.println(r);', porque: 'O i começa na última posição e desce até 0, então as letras entram ao contrário.' },
      { t: 'Conte a letra', pedido: 'Diga quantas vezes uma letra aparece no texto.', sol: 'static int contarLetra(String texto, char letra) {\n    int total = 0;\n    for (int i = 0; i < texto.length(); i++) {\n        if (texto.charAt(i) == letra) {\n            total++;\n        }\n    }\n    return total;\n}', extra: ['for (int i = 1; i <= texto.length(); i++) {'], testes: [[['banana', 'a'], 3], [['java', 'j'], 1], [['', 'x'], 0], [['aaa', 'a'], 3]], dica: 'As posições vão de 0 até o tamanho menos 1.' },
      { t: 'Palíndromo', pedido: 'Um palíndromo é igual lido ao contrário, como "arara". O método quebra ao rodar. Leia o erro e conserte.', cod: 'static boolean palindromo(String texto) {\n    for (int i = 0; i < texto.length() / 2; i++) {\n        if (texto.charAt(i) != texto.charAt(texto.length() - i)) {\n            return false;\n        }\n    }\n    return true;\n}', sol: 'static boolean palindromo(String texto) {\n    for (int i = 0; i < texto.length() / 2; i++) {\n        if (texto.charAt(i) != texto.charAt(texto.length() - 1 - i)) {\n            return false;\n        }\n    }\n    return true;\n}', testes: [[['arara'], true], [['casa'], false], [['osso'], true], [['a'], true]], dica: 'Quando i vale 0, qual deveria ser a posição da última letra?' },
      { t: 'Esconda o cartão', pedido: 'Troque tudo por *, menos os 4 últimos caracteres. "12345678" vira "****5678".', ini: 'static String mascarar(String numero) {\n    // escreva aqui\n    return "";\n}', sol: 'static String mascarar(String numero) {\n    String resultado = "";\n    for (int i = 0; i < numero.length(); i++) {\n        if (i < numero.length() - 4) {\n            resultado += "*";\n        } else {\n            resultado += numero.charAt(i);\n        }\n    }\n    return resultado;\n}', testes: [[['12345678'], '****5678'], [['4111111111111234'], '************1234'], [['1234'], '1234'], [['99'], '99']], dica: 'Percorra o texto. Se a posição for menor que o tamanho menos 4, junte um asterisco.' },
    ],
  },
  {
    t: 'Vetores e listas', resumo: 'Trabalhar com muitos valores de uma vez.',
    texto: ['Um vetor guarda vários valores do mesmo tipo e tem tamanho fixo. A primeira posição é 0, e a última é o tamanho menos 1.', 'Para passar por todos sem se preocupar com posições, use o for de cada item. Ele evita o erro clássico de ir uma posição além do fim.', 'Quando não se sabe quantos itens virão, use uma lista. Ela começa vazia e cresce a cada item adicionado.'],
    exemplo: 'int[] notas = {7, 9, 5};\nint soma = 0;\n\nfor (int nota : notas) {\n    soma += nota;\n}\n\nSystem.out.println("Quantidade: " + notas.length);\nSystem.out.println("Média: " + soma / notas.length);',
    ex: [
      { t: 'Posições', cod: 'int[] v = {4, 8, 15};\nv[1] = v[0] + 1;\nSystem.out.println(v[1]);\nSystem.out.println(v.length);', porque: 'v[0] é o primeiro valor, 4. A segunda posição passa a valer 5. Trocar um valor não muda o tamanho.' },
      { t: 'O maior valor', pedido: 'Encontre o maior número do vetor. Ele pode ter só números negativos.', sol: 'static int maiorValor(int[] valores) {\n    int maior = valores[0];\n    for (int valor : valores) {\n        if (valor > maior) {\n            maior = valor;\n        }\n    }\n    return maior;\n}', extra: ['int maior = 0;'], testes: [[[[3, 9, 2]], 9], [[[5]], 5], [[[-8, -3, -10]], -3]], dica: 'Se todos forem negativos, começar em zero dá a resposta errada.' },
      { t: 'Uma posição a mais', pedido: 'O método deveria somar o vetor, mas quebra no final. Conserte.', cod: 'static int somar(int[] valores) {\n    int soma = 0;\n    for (int i = 0; i <= valores.length; i++) {\n        soma += valores[i];\n    }\n    return soma;\n}', sol: 'static int somar(int[] valores) {\n    int soma = 0;\n    for (int i = 0; i < valores.length; i++) {\n        soma += valores[i];\n    }\n    return soma;\n}', testes: [[[[1, 2, 3]], 6], [[[10]], 10], [[[]], 0]], dica: 'Com 3 itens, as posições são 0, 1 e 2. O i pode chegar a 3?' },
      { t: 'Separe os pares', pedido: 'Devolva uma lista só com os números pares, na mesma ordem.', ini: 'static List<Integer> pares(int[] valores) {\n    List<Integer> resultado = new ArrayList<>();\n    // escreva aqui\n    return resultado;\n}', sol: 'static List<Integer> pares(int[] valores) {\n    List<Integer> resultado = new ArrayList<>();\n    for (int valor : valores) {\n        if (valor % 2 == 0) {\n            resultado.add(valor);\n        }\n    }\n    return resultado;\n}', testes: [[[[1, 2, 3, 4]], [2, 4]], [[[7, 9]], []], [[[0, 6]], [0, 6]]], dica: { java: 'Percorra os valores e use resultado.add(valor) quando o resto por 2 for zero.', cs: 'Percorra os valores e use resultado.Add(valor) quando o resto por 2 for zero.' } },
    ],
  },
  {
    t: 'Mapas', resumo: 'Encontrar um valor pela chave.',
    texto: ['Um mapa liga uma chave a um valor, como o nome de um produto à quantidade em estoque. Em C#, ele se chama Dictionary.', 'Cada chave aparece uma vez só. Guardar de novo na mesma chave troca o valor antigo.', 'Antes de ler, confira se a chave existe. Contar coisas é o uso mais comum: comece em zero e some 1 a cada aparição.'],
    exemplo: 'Map<String, Integer> estoque = new HashMap<>();\nestoque.put("caneta", 10);\nestoque.put("caderno", 4);\nestoque.put("caneta", estoque.get("caneta") - 1);\n\nSystem.out.println("Canetas: " + estoque.get("caneta"));\nSystem.out.println("Tem lápis? " + estoque.containsKey("lápis"));',
    ex: [
      { t: 'A mesma chave', cod: 'Map<String, Integer> m = new HashMap<>();\nm.put("a", 1);\nm.put("b", 2);\nm.put("a", 5);\nSystem.out.println(m.size());\nSystem.out.println(m.get("a"));', porque: 'A chave "a" já existia, então o valor foi trocado. Continuam sendo duas chaves.' },
      { t: 'Conte as palavras', pedido: 'Monte um mapa com quantas vezes cada palavra aparece.', sol: 'static Map<String, Integer> contar(String[] palavras) {\n    Map<String, Integer> total = new HashMap<>();\n    for (String palavra : palavras) {\n        if (!total.containsKey(palavra)) {\n            total.put(palavra, 0);\n        }\n        total.put(palavra, total.get(palavra) + 1);\n    }\n    return total;\n}', extra: ['if (total.containsKey(palavra)) {'], testes: [[[['sim', 'não', 'sim']], { sim: 2, não: 1 }], [[['oi']], { oi: 1 }], [[[]], {}]], dica: 'Se a palavra ainda não está no mapa, ela começa em zero. Depois, some 1 sempre.' },
      { t: 'Sempre repetido?', pedido: 'O método deveria dizer se há número repetido, mas responde sim para qualquer vetor. A ordem das linhas importa.', cod: 'static boolean temRepetido(int[] valores) {\n    Map<Integer, Boolean> vistos = new HashMap<>();\n    for (int valor : valores) {\n        vistos.put(valor, true);\n        if (vistos.containsKey(valor)) {\n            return true;\n        }\n    }\n    return false;\n}', sol: 'static boolean temRepetido(int[] valores) {\n    Map<Integer, Boolean> vistos = new HashMap<>();\n    for (int valor : valores) {\n        if (vistos.containsKey(valor)) {\n            return true;\n        }\n        vistos.put(valor, true);\n    }\n    return false;\n}', testes: [[[[1, 2, 3]], false], [[[1, 2, 1]], true], [[[]], false]], dica: 'Ele guarda o número e logo pergunta se o número está guardado. Primeiro pergunte, depois guarde.' },
      { t: 'A letra campeã', pedido: 'Devolva o caractere que mais aparece no texto. Em caso de empate, fica o que surgiu primeiro. O texto nunca vem vazio.', ini: 'static char maisFrequente(String texto) {\n    Map<Character, Integer> total = new HashMap<>();\n    // 1. conte cada caractere\n    // 2. encontre o de maior contagem\n    return \' \';\n}', sol: 'static char maisFrequente(String texto) {\n    Map<Character, Integer> total = new HashMap<>();\n    for (int i = 0; i < texto.length(); i++) {\n        char letra = texto.charAt(i);\n        if (!total.containsKey(letra)) {\n            total.put(letra, 0);\n        }\n        total.put(letra, total.get(letra) + 1);\n    }\n    char melhor = texto.charAt(0);\n    for (int i = 0; i < texto.length(); i++) {\n        if (total.get(texto.charAt(i)) > total.get(melhor)) {\n            melhor = texto.charAt(i);\n        }\n    }\n    return melhor;\n}', testes: [[['banana'], 'a'], [['abc'], 'a'], [['xyzz'], 'z'], [['q'], 'q']], dica: 'Conte primeiro. Depois percorra o texto de novo e troque só quando a contagem for maior, não igual.' },
    ],
  },
  {
    t: 'Código limpo', resumo: 'Escrever para quem vai ler depois.',
    texto: ['Código é lido muito mais vezes do que é escrito. Nomes claros valem mais do que comentários, e cada regra deve morar em um lugar só.', 'Trate os casos inválidos no começo e saia com return. Assim o caminho principal não fica escondido dentro de vários ifs.', 'Refatorar é melhorar a forma sem mudar o resultado. Por isso os testes vêm antes: eles avisam se algo mudou. Cuidado também com métodos que alteram um vetor recebido, porque ele não é uma cópia.'],
    exemplo: 'static int precoFinal(int preco, boolean clienteNovo) {\n    if (preco <= 0) {\n        return 0;\n    }\n    if (clienteNovo) {\n        return preco - 10;\n    }\n    return preco;\n}\n\nSystem.out.println(precoFinal(100, true));\nSystem.out.println(precoFinal(100, false));\nSystem.out.println(precoFinal(-5, true));',
    ex: [
      { t: 'O efeito escondido', cod: 'static int maior(int[] v) {\n    if (v[0] < v[1]) {\n        v[0] = v[1];\n    }\n    return v[0];\n}\n\nint[] notas = {4, 9};\nSystem.out.println(maior(notas));\nSystem.out.println(notas[0]);', porque: 'O método parecia só responder, mas alterou o vetor. Diferente de um int, o vetor recebido é o original. A nota 4 virou 9.' },
      { t: 'Saia cedo', pedido: 'Entrega grátis só para quem é assinante e compra 50 ou mais. Monte tratando primeiro quem fica de fora.', sol: 'static boolean entregaGratis(boolean assinante, int valor) {\n    if (!assinante) {\n        return false;\n    }\n    return valor >= 50;\n}', extra: ['if (assinante) {'], testes: [[[true, 50], true], [[true, 49], false], [[false, 500], false]], dica: 'Quem não é assinante sai logo na primeira condição.' },
      { t: 'A regra em dois lugares', pedido: 'O desconto passou de 10 para 20 em compras a partir de 100. Mudaram só um dos lugares. Conserte, de preferência deixando a regra em um lugar só.', fn: 'totalComFrete', cod: 'static int total(int valor) {\n    if (valor >= 100) {\n        return valor - 20;\n    }\n    return valor;\n}\n\nstatic int totalComFrete(int valor, int frete) {\n    if (valor >= 100) {\n        return valor - 10 + frete;\n    }\n    return valor + frete;\n}', sol: 'static int total(int valor) {\n    if (valor >= 100) {\n        return valor - 20;\n    }\n    return valor;\n}\n\nstatic int totalComFrete(int valor, int frete) {\n    return total(valor) + frete;\n}', testes: [[[100, 15], 95], [[99, 15], 114], [[200, 0], 180]], dica: 'totalComFrete pode chamar total e só somar o frete.' },
      { t: 'Refatore sem quebrar', pedido: 'Este método já funciona, mas é difícil de ler. Reescreva sem else e sem um if dentro do outro. Os testes garantem que o resultado não mudou.', exige: 'reto', ini: 'static String situacao(int nota, int faltas) {\n    if (faltas <= 10) {\n        if (nota >= 7) {\n            return "Aprovado";\n        } else {\n            if (nota >= 5) {\n                return "Recuperação";\n            } else {\n                return "Reprovado";\n            }\n        }\n    } else {\n        return "Reprovado por falta";\n    }\n}', sol: 'static String situacao(int nota, int faltas) {\n    if (faltas > 10) {\n        return "Reprovado por falta";\n    }\n    if (nota >= 7) {\n        return "Aprovado";\n    }\n    if (nota >= 5) {\n        return "Recuperação";\n    }\n    return "Reprovado";\n}', testes: [[[9, 11], 'Reprovado por falta'], [[7, 10], 'Aprovado'], [[6, 0], 'Recuperação'], [[4, 0], 'Reprovado'], [[5, 10], 'Recuperação']], dica: 'Comece por quem tem mais de 10 faltas e saia com return. Depois, uma condição de cada vez.' },
    ],
  },
  {
    t: 'Código seguro', resumo: 'Desconfiar da entrada e validar de verdade.',
    texto: ['Todo dado que vem de fora pode estar errado, por engano ou de propósito. Validar é decidir o que se aceita antes de usar.', 'Prefira dizer o que é permitido a listar o que é proibido. Uma lista de proibições sempre esquece alguma coisa.', 'Teste os casos estranhos: vazio, zero, negativo, grande demais. É ali que moram as falhas que você viu nas fases de revisão.'],
    exemplo: 'static boolean soNumeros(String texto) {\n    if (texto.length() == 0) {\n        return false;\n    }\n    for (int i = 0; i < texto.length(); i++) {\n        if (!Character.isDigit(texto.charAt(i))) {\n            return false;\n        }\n    }\n    return true;\n}\n\nSystem.out.println(soNumeros("2026"));\nSystem.out.println(soNumeros("20x6"));\nSystem.out.println(soNumeros(""));',
    ex: [
      { t: 'Senha aceita?', cod: 'String senha = "abc123";\nint numeros = 0;\nfor (int i = 0; i < senha.length(); i++) {\n    if (Character.isDigit(senha.charAt(i))) {\n        numeros++;\n    }\n}\nSystem.out.println(numeros);\nSystem.out.println(numeros >= 1 && senha.length() >= 12);', porque: 'Há três números, mas o texto tem só 6 caracteres. Com &&, as duas condições precisam valer.' },
      { t: 'Só o permitido', pedido: 'De um CPF digitado com pontos e traço, fique só com os números.', sol: 'static String soDigitos(String texto) {\n    String limpo = "";\n    for (int i = 0; i < texto.length(); i++) {\n        if (Character.isDigit(texto.charAt(i))) {\n            limpo += texto.charAt(i);\n        }\n    }\n    return limpo;\n}', extra: ['if (texto.charAt(i) != \'.\') {'], testes: [[['529.982.247-25'], '52998224725'], [['abc'], ''], [['1 2 3'], '123']], dica: 'Tirar só o ponto deixa passar o traço e as letras. Aceite apenas o que é número.' },
      { t: 'O saque negativo', pedido: 'O método devolve o saldo após o saque. Se o saque não for válido, o saldo não muda. Alguém descobriu como ganhar dinheiro com ele.', cod: 'static int sacar(int saldo, int valor) {\n    if (valor > saldo) {\n        return saldo;\n    }\n    return saldo - valor;\n}', sol: 'static int sacar(int saldo, int valor) {\n    if (valor <= 0 || valor > saldo) {\n        return saldo;\n    }\n    return saldo - valor;\n}', testes: [[[100, 30], 70], [[100, 200], 100], [[100, -50], 100], [[100, 100], 0], [[100, 0], 100]], dica: 'Quanto dá 100 menos -50?' },
      { t: 'Desafio final: valide um CPF', pedido: 'O CPF vem só com números. Ele é válido se tem 11 algarismos, se eles não são todos iguais e se os dois últimos conferem.\n\nPrimeiro verificador: multiplique os 9 primeiros por 10, 9, 8… até 2 e some. Multiplique a soma por 10 e pegue o resto por 11. Se der 10, vale 0.\n\nSegundo verificador: o mesmo com os 10 primeiros, começando do 11.', fn: 'cpfValido', ini: 'static int verificador(String cpf, int quantos) {\n    // soma os primeiros algarismos com seus pesos\n    return 0;\n}\n\nstatic boolean cpfValido(String cpf) {\n    // use o método verificador duas vezes\n    return false;\n}', sol: 'static int verificador(String cpf, int quantos) {\n    int soma = 0;\n    for (int i = 0; i < quantos; i++) {\n        soma += (cpf.charAt(i) - \'0\') * (quantos + 1 - i);\n    }\n    int resto = soma * 10 % 11;\n    return resto == 10 ? 0 : resto;\n}\n\nstatic boolean cpfValido(String cpf) {\n    if (cpf.length() != 11) {\n        return false;\n    }\n    boolean iguais = true;\n    for (int i = 0; i < cpf.length(); i++) {\n        if (!Character.isDigit(cpf.charAt(i))) {\n            return false;\n        }\n        if (cpf.charAt(i) != cpf.charAt(0)) {\n            iguais = false;\n        }\n    }\n    if (iguais) {\n        return false;\n    }\n    return verificador(cpf, 9) == cpf.charAt(9) - \'0\'\n        && verificador(cpf, 10) == cpf.charAt(10) - \'0\';\n}', testes: [[['52998224725'], true], [['52998224724'], false], [['52998224715'], false], [['11111111111'], false], [['123'], false], [['5299822472x'], false], [[''], false]], dica: 'Para transformar o caractere em número, subtraia \'0\'. Em verificador, o peso de cada posição é quantos + 1 - i.' },
    ],
  },
];

// A chave de cada aula nunca muda, porque o progresso guardado depende dela. A ordem pode mudar.
BASE.forEach((a, i) => { a.k = i + 1; });
for (const [k, lista] of Object.entries(EXTRAS)) {
  const ex = BASE[k - 1].ex; ex.forEach((e, i) => { e.k = i + 1; });
  ex.splice(k === '9' ? 3 : 4, 0, ...lista.map((e, i) => ({ k: i + 5, ...e }))); // o CPF continua no fim
}
const ORDEM = [1, 2, 3, 4, 5, 6, 'matriz', 7, 'busca', 'recursao', 'classes', 'proteger', 'conjunto', 'excecoes', 8, 9];
const AULAS = ORDEM.map(k => [...BASE, ...NOVAS].find(a => a.k === k));

export const TIPOS = ['preveja', 'monte', 'conserte', 'escreva'];
export const ROTULOS = { preveja: 'Preveja', monte: 'Monte', conserte: 'Conserte', escreva: 'Escreva' };
const interno = t => t.replace(/Integer/g, 'int').replace(/Boolean/g, 'boolean').replace(/Character/g, 'char').replace(/, /g, ',');

// Um convite para mexer no exemplo de cada aula antes dos exercícios.
const MUDE = [
  'Troque a quantidade para 5 e rode. Depois, mostre também o total com 10 de desconto.',
  'Mude a idade para 18. O que aparece? E se trocar >= por >?',
  'Faça o laço ir até 10. Tente adivinhar a soma antes de rodar.',
  'Crie um método que devolve o triplo e use-o com o número 5.',
  'Troque o nome pelo seu. Depois, mostre só a última letra.',
  'Acrescente a nota 10 ao vetor. A média mostrada está exata?',
  'Venda um caderno: diminua 1 da quantidade e mostre o resultado.',
  'Use o preço 5 com cliente novo. O resultado faz sentido? Conserte.',
  'Teste um texto com espaço no meio e outro com sinal de menos na frente.',
];
for (const [a, aula] of AULAS.entries()) {
  aula.n = a + 1; aula.mude ||= MUDE[aula.k - 1];
  aula.exemplo = { java: aula.exemplo, cs: paraCs(aula.exemplo) };
  aula.ex.forEach((e, i) => {
    e.n = i + 1; e.k ||= i + 1; e.tipo ||= TIPOS[e.k - 1]; e.id = `aula${aula.k}-${e.k}`; e.aula = aula;
    const uso = e.apoio || '', nomes = [...nomesDe(e.sol || ''), ...nomesDe(uso)];
    if (e.sol) {
      const decl = [...`${e.sol}\n${uso}`.matchAll(/static (\S+(?:<[^>]*>)?(?:\[\])*) (\w+)\(([^)]*)\)/g)].find(m => !e.fn || m[2] === e.fn);
      e.fn = { java: decl[2], cs: maiuscula(decl[2]) };
      e.t0 = interno(decl[1]); e.ps = decl[3].split(/, (?![^<]*>)/).map(p => interno(p.slice(0, p.lastIndexOf(' '))));
    }
    if (typeof e.dica === 'string') e.dica = { java: e.dica, cs: e.dica };
    for (const k of ['cod', 'ini', 'sol', 'apoio']) if (e[k]) e[k] = { java: e[k], cs: paraCs(e[k], nomes) };
    if (e.extra) e.extra = { java: e.extra, cs: e.extra.map(x => paraCs(x, nomes)) };
  });
}
export { AULAS };
export const EXERCICIOS = AULAS.flatMap(a => a.ex);
