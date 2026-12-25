// Aulas e exercícios acrescentados ao curso. O formato está explicado em aulas.js.
// apoio é o código que usa o que a pessoa escreveu: roda junto nos testes e aparece na tela.

// exercícios extras das nove primeiras aulas, pela chave da aula
export const EXTRAS = {
  1: [
    { t: 'Desconto de zero', tipo: 'conserte', pedido: 'O método deveria calcular quanto se desconta de um preço. Com 10% de 200, o certo é 20, mas sai 0.', cod: `static int desconto(int preco, int porcento) {
    return porcento / 100 * preco;
}`, sol: `static int desconto(int preco, int porcento) {
    return preco * porcento / 100;
}`, testes: [[[200, 10], 20], [[50, 50], 25], [[99, 0], 0]], dica: 'Quanto dá 10 / 100 com inteiros? Troque a ordem: multiplique antes de dividir.' },
    { t: 'Quantas caixas?', tipo: 'escreva', pedido: 'Diga quantas caixas são necessárias para guardar todos os itens. Se sobrar um item, ele precisa de mais uma caixa. Exemplo: 11 itens, 5 por caixa, são 3 caixas.', ini: `static int caixas(int itens, int porCaixa) {
    // escreva aqui
    return 0;
}`, sol: `static int caixas(int itens, int porCaixa) {
    return (itens + porCaixa - 1) / porCaixa;
}`, testes: [[[10, 5], 2], [[11, 5], 3], [[1, 12], 1], [[0, 6], 0]], dica: 'A divisão entre inteiros arredonda para baixo. Some porCaixa - 1 aos itens antes de dividir.' },
  ],
  2: [
    { t: 'Todo mundo é criança', tipo: 'conserte', pedido: 'A partir de 12 anos é "Adolescente", e a partir de 18 é "Adulto". O método responde "Criança" para qualquer idade. A ordem das condições importa.', cod: `static String faixa(int idade) {
    if (idade >= 0) {
        return "Criança";
    } else if (idade >= 12) {
        return "Adolescente";
    }
    return "Adulto";
}`, sol: `static String faixa(int idade) {
    if (idade >= 18) {
        return "Adulto";
    } else if (idade >= 12) {
        return "Adolescente";
    }
    return "Criança";
}`, testes: [[[5], 'Criança'], [[12], 'Adolescente'], [[17], 'Adolescente'], [[18], 'Adulto']], dica: 'O primeiro teste que servir encerra a busca. Comece pelo mais exigente.' },
    { t: 'Ano bissexto', tipo: 'escreva', pedido: 'Um ano é bissexto quando é divisível por 4. Exceção: os divisíveis por 100 não são, a menos que também sejam divisíveis por 400.', ini: `static boolean bissexto(int ano) {
    // escreva aqui
    return false;
}`, sol: `static boolean bissexto(int ano) {
    if (ano % 400 == 0) {
        return true;
    }
    return ano % 4 == 0 && ano % 100 != 0;
}`, testes: [[[2028], true], [[2026], false], [[1900], false], [[2000], true]], dica: 'Trate primeiro o caso do 400. Depois combine as outras duas condições com &&.' },
  ],
  3: [
    { t: 'O fatorial zerado', tipo: 'conserte', pedido: 'O fatorial de 5 é 1 × 2 × 3 × 4 × 5, ou seja, 120. O método sempre devolve 0.', cod: `static int fatorial(int n) {
    int resultado = 0;
    for (int i = 1; i <= n; i++) {
        resultado *= i;
    }
    return resultado;
}`, sol: `static int fatorial(int n) {
    int resultado = 1;
    for (int i = 1; i <= n; i++) {
        resultado *= i;
    }
    return resultado;
}`, testes: [[[5], 120], [[1], 1], [[0], 1], [[3], 6]], dica: 'Zero vezes qualquer número dá zero. De que valor uma multiplicação deve partir?' },
    { t: 'Maior divisor comum', tipo: 'escreva', pedido: 'Encontre o maior número que divide os dois valores sem deixar resto. Exemplo: para 12 e 18, é 6.', ini: `static int maiorDivisor(int a, int b) {
    // escreva aqui
    return 0;
}`, sol: `static int maiorDivisor(int a, int b) {
    while (b != 0) {
        int resto = a % b;
        a = b;
        b = resto;
    }
    return a;
}`, testes: [[[12, 18], 6], [[7, 5], 1], [[10, 5], 5], [[48, 36], 12]], dica: 'Um caminho simples: teste de 1 até a, e guarde o último número que divide os dois.' },
  ],
  4: [
    { t: 'Distância negativa', tipo: 'conserte', pedido: 'A distância entre dois pontos nunca é negativa, venha qual vier primeiro.', cod: `static int distancia(int a, int b) {
    return a - b;
}`, sol: `static int distancia(int a, int b) {
    if (a > b) {
        return a - b;
    }
    return b - a;
}`, testes: [[[10, 4], 6], [[4, 10], 6], [[3, 3], 0], [[-2, 5], 7]], dica: 'Subtraia sempre o menor do maior.' },
    { t: 'Dentro do limite', tipo: 'escreva', pedido: 'Devolva o próprio valor se ele estiver entre o mínimo e o máximo. Se passar, devolva o limite que ele ultrapassou. É assim que um jogo impede o volume de ir além de 100.', ini: `static int limitar(int valor, int minimo, int maximo) {
    // escreva aqui
    return 0;
}`, sol: `static int limitar(int valor, int minimo, int maximo) {
    if (valor < minimo) {
        return minimo;
    }
    if (valor > maximo) {
        return maximo;
    }
    return valor;
}`, testes: [[[50, 0, 100], 50], [[130, 0, 100], 100], [[-5, 0, 100], 0], [[100, 0, 100], 100]], dica: 'São três casos: abaixo, acima e dentro. Cada um tem o seu return.' },
  ],
  5: [
    { t: 'Falta uma palavra', tipo: 'conserte', pedido: 'O método conta os espaços e responde uma palavra a menos. Um texto vazio tem zero palavras. As palavras são sempre separadas por um espaço só.', cod: `static int contarPalavras(String texto) {
    int total = 0;
    for (int i = 0; i < texto.length(); i++) {
        if (texto.charAt(i) == ' ') {
            total++;
        }
    }
    return total;
}`, sol: `static int contarPalavras(String texto) {
    if (texto.length() == 0) {
        return 0;
    }
    int total = 1;
    for (int i = 0; i < texto.length(); i++) {
        if (texto.charAt(i) == ' ') {
            total++;
        }
    }
    return total;
}`, testes: [[['aprender a programar'], 3], [['oi'], 1], [[''], 0]], dica: 'Três palavras têm dois espaços entre elas. E o texto vazio é um caso à parte.' },
    { t: 'A cifra de César', tipo: 'escreva', pedido: 'Avance cada letra minúscula no alfabeto e volte ao início depois do z. Com passo 3, "xyz" vira "abc". O que não for letra minúscula fica como está.', ini: `static String cifrar(String texto, int passo) {
    String resultado = "";
    // escreva aqui
    return resultado;
}`, sol: `static String cifrar(String texto, int passo) {
    String resultado = "";
    for (int i = 0; i < texto.length(); i++) {
        char letra = texto.charAt(i);
        if (letra >= 'a' && letra <= 'z') {
            resultado += (char) ('a' + (letra - 'a' + passo) % 26);
        } else {
            resultado += letra;
        }
    }
    return resultado;
}`, testes: [[['abc', 3], 'def'], [['xyz', 3], 'abc'], [['oi, bia', 1], 'pj, cjb'], [['', 5], '']], dica: "letra - 'a' dá a posição, de 0 a 25. Some o passo, use % 26 e volte para letra com (char) ('a' + posição)." },
  ],
  6: [
    { t: 'A troca que perde um valor', tipo: 'conserte', pedido: 'O método deveria inverter o vetor, mas perde metade dos números. Ao trocar dois valores, um deles precisa ser guardado antes.', cod: `static int[] inverter(int[] v) {
    for (int i = 0; i < v.length / 2; i++) {
        int outro = v.length - 1 - i;
        v[i] = v[outro];
        v[outro] = v[i];
    }
    return v;
}`, sol: `static int[] inverter(int[] v) {
    for (int i = 0; i < v.length / 2; i++) {
        int outro = v.length - 1 - i;
        int guardado = v[i];
        v[i] = v[outro];
        v[outro] = guardado;
    }
    return v;
}`, testes: [[[[1, 2, 3]], [3, 2, 1]], [[[4, 8]], [8, 4]], [[[7]], [7]], [[[]], []]], dica: 'Depois da primeira troca, o valor antigo de v[i] já sumiu. Guarde-o em uma variável antes.' },
    { t: 'Acima da média', tipo: 'escreva', pedido: 'Conte quantas notas ficaram acima da média da turma. Sempre há pelo menos uma nota. Cuidado: a média pode ter casas decimais.', ini: `static int acimaDaMedia(int[] notas) {
    // 1. some as notas
    // 2. calcule a média
    // 3. conte quem passou dela
    return 0;
}`, sol: `static int acimaDaMedia(int[] notas) {
    int soma = 0;
    for (int nota : notas) {
        soma += nota;
    }
    double media = soma * 1.0 / notas.length;
    int total = 0;
    for (int nota : notas) {
        if (nota > media) {
            total++;
        }
    }
    return total;
}`, testes: [[[[5, 7, 9]], 1], [[[10, 10]], 0], [[[1, 2, 2]], 2], [[[3]], 0]], dica: 'São duas repetições, uma depois da outra. Multiplique a soma por 1.0 para a média não perder as casas decimais.' },
  ],
  7: [
    { t: 'O produto que não existe', tipo: 'conserte', pedido: 'O método soma os preços dos itens, mas quebra quando um deles não está no cardápio. Itens desconhecidos devem ser ignorados.', cod: `static int totalDaConta(String[] itens) {
    Map<String, Integer> precos = new HashMap<>();
    precos.put("café", 5);
    precos.put("pão", 3);

    int total = 0;
    for (String item : itens) {
        total += precos.get(item);
    }
    return total;
}`, sol: `static int totalDaConta(String[] itens) {
    Map<String, Integer> precos = new HashMap<>();
    precos.put("café", 5);
    precos.put("pão", 3);

    int total = 0;
    for (String item : itens) {
        if (precos.containsKey(item)) {
            total += precos.get(item);
        }
    }
    return total;
}`, testes: [[[['café', 'pão']], 8], [[['café', 'bolo']], 5], [[['café', 'café']], 10], [[[]], 0]], dica: { java: 'Antes de ler, pergunte com precos.containsKey(item).', cs: 'Antes de ler, pergunte com precos.ContainsKey(item).' } },
    { t: 'Anagramas', tipo: 'escreva', pedido: 'Duas palavras são anagramas quando usam as mesmas letras, na mesma quantidade, como "roma" e "amor".', ini: `static boolean anagramas(String a, String b) {
    Map<Character, Integer> letras = new HashMap<>();
    // conte as letras de a, depois desconte as de b
    return false;
}`, sol: `static boolean anagramas(String a, String b) {
    if (a.length() != b.length()) {
        return false;
    }
    Map<Character, Integer> letras = new HashMap<>();
    for (int i = 0; i < a.length(); i++) {
        char letra = a.charAt(i);
        if (!letras.containsKey(letra)) {
            letras.put(letra, 0);
        }
        letras.put(letra, letras.get(letra) + 1);
    }
    for (int i = 0; i < b.length(); i++) {
        char letra = b.charAt(i);
        if (!letras.containsKey(letra) || letras.get(letra) == 0) {
            return false;
        }
        letras.put(letra, letras.get(letra) - 1);
    }
    return true;
}`, testes: [[['roma', 'amor'], true], [['roma', 'ramo'], true], [['casa', 'saca'], true], [['aab', 'abb'], false], [['ovo', 'ovos'], false]], dica: 'Se os tamanhos são diferentes, já acabou. Senão, cada letra de b precisa ainda ter saldo na contagem de a.' },
  ],
  8: [
    { t: 'Mexeu no que não era seu', tipo: 'conserte', pedido: 'O relatório soma os valores antigos com os dobrados. Para 1 e 2, seria 3 mais 6, total 9. Sai 12, porque um método altera o vetor que recebeu.', fn: 'relatorio', cod: `static int[] dobrados(int[] valores) {
    for (int i = 0; i < valores.length; i++) {
        valores[i] = valores[i] * 2;
    }
    return valores;
}

static int somar(int[] valores) {
    int soma = 0;
    for (int valor : valores) {
        soma += valor;
    }
    return soma;
}

static int relatorio(int[] valores) {
    int[] novos = dobrados(valores);
    return somar(valores) + somar(novos);
}`, sol: `static int[] dobrados(int[] valores) {
    int[] resultado = new int[valores.length];
    for (int i = 0; i < valores.length; i++) {
        resultado[i] = valores[i] * 2;
    }
    return resultado;
}

static int somar(int[] valores) {
    int soma = 0;
    for (int valor : valores) {
        soma += valor;
    }
    return soma;
}

static int relatorio(int[] valores) {
    int[] novos = dobrados(valores);
    return somar(valores) + somar(novos);
}`, testes: [[[[1, 2]], 9], [[[5]], 15], [[[]], 0]], dica: 'Crie um vetor novo, do mesmo tamanho, e preencha esse. O original fica como estava.' },
    { t: 'O frete em camadas', tipo: 'escreva', exige: 'reto', pedido: 'O método funciona, mas tem três níveis de if. Reescreva sem else e sem um if dentro do outro. Os testes garantem que o resultado não mudou.', ini: `static int frete(int valor, boolean assinante, boolean expresso) {
    int resultado;
    if (!assinante) {
        if (valor < 100) {
            if (expresso) {
                resultado = 40;
            } else {
                resultado = 20;
            }
        } else {
            resultado = 10;
        }
    } else {
        resultado = 0;
    }
    return resultado;
}`, sol: `static int frete(int valor, boolean assinante, boolean expresso) {
    if (assinante) {
        return 0;
    }
    if (valor >= 100) {
        return 10;
    }
    if (expresso) {
        return 40;
    }
    return 20;
}`, testes: [[[50, true, true], 0], [[100, false, true], 10], [[99, false, true], 40], [[99, false, false], 20]], dica: 'Quem é assinante sai primeiro. Depois, quem comprou 100 ou mais. O que sobra é simples.' },
  ],
  9: [
    { t: 'O nome de usuário', tipo: 'conserte', pedido: 'Um nome de usuário deve ter de 3 a 20 caracteres, só com letras e números. Hoje o método aceita até comando de banco de dados.', cod: `static boolean usuarioValido(String nome) {
    return nome.length() >= 3;
}`, sol: `static boolean usuarioValido(String nome) {
    if (nome.length() < 3 || nome.length() > 20) {
        return false;
    }
    for (int i = 0; i < nome.length(); i++) {
        if (!Character.isLetterOrDigit(nome.charAt(i))) {
            return false;
        }
    }
    return true;
}`, testes: [[['bia'], true], [['maria2026'], true], [['ab'], false], [["x'; DROP"], false], [['aaaaaaaaaaaaaaaaaaaaa'], false], [[''], false]], dica: { java: 'Confira o tamanho dos dois lados. Depois percorra o texto com Character.isLetterOrDigit.', cs: 'Confira o tamanho dos dois lados. Depois percorra o texto com char.IsLetterOrDigit.' } },
    { t: 'Força da senha', tipo: 'escreva', pedido: 'Dê um ponto para cada item cumprido: 12 caracteres ou mais, ao menos um número, ao menos uma maiúscula e ao menos uma minúscula. O resultado vai de 0 a 4.', ini: `static int forca(String senha) {
    // escreva aqui
    return 0;
}`, sol: `static int forca(String senha) {
    boolean numero = false;
    boolean maiuscula = false;
    boolean minuscula = false;
    for (int i = 0; i < senha.length(); i++) {
        char letra = senha.charAt(i);
        if (Character.isDigit(letra)) {
            numero = true;
        }
        if (Character.isUpperCase(letra)) {
            maiuscula = true;
        }
        if (Character.isLowerCase(letra)) {
            minuscula = true;
        }
    }
    int pontos = 0;
    if (senha.length() >= 12) { pontos++; }
    if (numero) { pontos++; }
    if (maiuscula) { pontos++; }
    if (minuscula) { pontos++; }
    return pontos;
}`, testes: [[['CavaloAzul2026'], 4], [['cavalo'], 1], [['12345678901234'], 2], [['Abc1'], 3], [[''], 0]], dica: 'Use uma variável boolean para cada item e marque true quando encontrar. Some os pontos só no final.' },
  ],
};

export const NOVAS = [
  {
    k: 'matriz', t: 'Repetição dentro de repetição', resumo: 'Tabelas, mapas de jogo e comparações.',
    texto: ['Uma repetição pode ficar dentro de outra. Para cada volta da de fora, a de dentro dá todas as suas voltas. Com 3 linhas e 4 colunas, são 12 passos.', 'Uma matriz é um vetor de vetores: cada linha é um vetor. Em m[1][0], o primeiro número escolhe a linha, e o segundo, a coluna.', 'Use nomes diferentes para cada contador, como linha e coluna. E lembre que o trabalho se multiplica: mil itens comparados com mil itens dão um milhão de passos.'],
    exemplo: `for (int linha = 1; linha <= 4; linha++) {
    String desenho = "";
    for (int i = 0; i < linha; i++) {
        desenho += "#";
    }
    System.out.println(desenho);
}`,
    mude: 'Faça a escada ter 6 degraus. Depois, tente desenhá-la de cabeça para baixo.',
    ex: [
      { t: 'Linha e coluna', cod: `int[][] m = { new int[]{1, 2}, new int[]{3, 4} };
System.out.println(m[1][0]);
System.out.println(m[0][0] + m[1][1]);`, porque: 'm[1][0] é a segunda linha, primeira coluna: 3. A soma usa os dois cantos, 1 e 4.' },
      { t: 'Some a tabela inteira', pedido: 'Some todos os números da matriz, passando por cada linha e por cada valor dela.', sol: `static int somarTudo(int[][] tabela) {
    int soma = 0;
    for (int[] linha : tabela) {
        for (int valor : linha) {
            soma += valor;
        }
    }
    return soma;
}`, extra: ['for (int valor : tabela[0]) {'], testes: [[[[[1, 2], [3, 4]]], 10], [[[[5]]], 5], [[[[1, 1, 1], [2, 2, 2]]], 9]], dica: 'A repetição de fora pega uma linha. A de dentro percorre essa linha.' },
      { t: 'Contou em dobro', pedido: 'Conte quantos pares de números iguais existem. Em 2, 2 há um par só. O método compara cada número até com ele mesmo.', cod: `static int paresIguais(int[] v) {
    int pares = 0;
    for (int i = 0; i < v.length; i++) {
        for (int j = 0; j < v.length; j++) {
            if (v[i] == v[j]) {
                pares++;
            }
        }
    }
    return pares;
}`, sol: `static int paresIguais(int[] v) {
    int pares = 0;
    for (int i = 0; i < v.length; i++) {
        for (int j = i + 1; j < v.length; j++) {
            if (v[i] == v[j]) {
                pares++;
            }
        }
    }
    return pares;
}`, testes: [[[[2, 2]], 1], [[[1, 2, 3]], 0], [[[4, 4, 4]], 3], [[[]], 0]], dica: 'O j só precisa olhar para quem vem depois do i. Onde ele deve começar?' },
      { t: 'A diagonal', pedido: 'Em uma tabela com o mesmo número de linhas e colunas, some os valores da diagonal que desce da esquerda para a direita.', ini: `static int diagonal(int[][] tabela) {
    // escreva aqui
    return 0;
}`, sol: `static int diagonal(int[][] tabela) {
    int soma = 0;
    for (int i = 0; i < tabela.length; i++) {
        soma += tabela[i][i];
    }
    return soma;
}`, testes: [[[[[1, 2], [3, 4]]], 5], [[[[1, 0, 0], [0, 1, 0], [0, 0, 1]]], 3], [[[[7]]], 7]], dica: 'Na diagonal, a linha e a coluna têm o mesmo número. Uma repetição basta.' },
      { t: 'Jogo da velha', tipo: 'escreva', pedido: 'No tabuleiro 3 por 3, 0 é casa vazia, 1 e 2 são os jogadores. Devolva quem completou uma linha ou uma coluna. Se ninguém completou, devolva 0. As diagonais ficam de fora desta vez.', ini: `static int vencedor(int[][] t) {
    // escreva aqui
    return 0;
}`, sol: `static int vencedor(int[][] t) {
    for (int i = 0; i < 3; i++) {
        if (t[i][0] != 0 && t[i][0] == t[i][1] && t[i][1] == t[i][2]) {
            return t[i][0];
        }
        if (t[0][i] != 0 && t[0][i] == t[1][i] && t[1][i] == t[2][i]) {
            return t[0][i];
        }
    }
    return 0;
}`, testes: [[[[[1, 1, 1], [2, 2, 0], [0, 0, 0]]], 1], [[[[2, 1, 0], [2, 1, 0], [2, 0, 1]]], 2], [[[[1, 2, 1], [2, 1, 2], [2, 1, 2]]], 0], [[[[0, 0, 0], [0, 0, 0], [0, 0, 0]]], 0]], dica: 'Com o mesmo i, confira a linha i e a coluna i. Três casas vazias também são iguais, então descarte o zero.' },
    ],
  },
  {
    k: 'busca', t: 'Procurar e ordenar', resumo: 'Encontrar rápido e pôr em ordem.',
    texto: ['Para achar um valor em um vetor qualquer, é preciso olhar um por um. Quando não está lá, o costume é devolver -1, porque nenhuma posição é negativa.', 'Se o vetor já está em ordem, dá para cortar o problema ao meio: olhe o do meio e descarte a metade em que o valor não pode estar. É a busca binária. Em um milhão de itens, bastam cerca de 20 passos.', 'Para ordenar, uma ideia simples é procurar o menor e trazê-lo para a frente, depois o segundo menor, e assim por diante. No trabalho, use a ordenação pronta da linguagem. Aqui, o objetivo é entender como ela pensa.'],
    exemplo: `int[] v = {2, 5, 8, 12, 20, 31, 47};
int alvo = 31;
int inicio = 0;
int fim = v.length - 1;

while (inicio <= fim) {
    int meio = (inicio + fim) / 2;
    System.out.println("Olhando " + v[meio]);
    if (v[meio] == alvo) {
        break;
    }
    if (v[meio] < alvo) {
        inicio = meio + 1;
    } else {
        fim = meio - 1;
    }
}`,
    mude: 'Procure o 2 e conte os passos. Depois, procure um número que não existe.',
    ex: [
      { t: 'A troca', cod: `int[] v = {9, 4, 7};
int guardado = v[0];
v[0] = v[1];
v[1] = guardado;
System.out.println(v[0] + " " + v[1] + " " + v[2]);`, porque: 'O 9 foi guardado antes de ser coberto pelo 4, e depois entrou na segunda posição. É a troca usada em quase toda ordenação.' },
      { t: 'Onde está?', pedido: 'Devolva a posição do valor procurado, ou -1 se ele não estiver no vetor.', sol: `static int posicao(int[] valores, int alvo) {
    for (int i = 0; i < valores.length; i++) {
        if (valores[i] == alvo) {
            return i;
        }
    }
    return -1;
}`, extra: ['if (valores[i] != alvo) {'], testes: [[[[5, 8, 2], 8], 1], [[[5, 8, 2], 9], -1], [[[7], 7], 0], [[[], 1], -1]], dica: 'O return -1 só pode acontecer depois de olhar todos.' },
      { t: 'A busca que trava', pedido: 'Esta busca binária às vezes não termina: ela continua olhando para o mesmo item. Conserte.', cod: `static int buscar(int[] v, int alvo) {
    int inicio = 0;
    int fim = v.length - 1;
    while (inicio <= fim) {
        int meio = (inicio + fim) / 2;
        if (v[meio] == alvo) {
            return meio;
        }
        if (v[meio] < alvo) {
            inicio = meio;
        } else {
            fim = meio;
        }
    }
    return -1;
}`, sol: `static int buscar(int[] v, int alvo) {
    int inicio = 0;
    int fim = v.length - 1;
    while (inicio <= fim) {
        int meio = (inicio + fim) / 2;
        if (v[meio] == alvo) {
            return meio;
        }
        if (v[meio] < alvo) {
            inicio = meio + 1;
        } else {
            fim = meio - 1;
        }
    }
    return -1;
}`, testes: [[[[1, 3, 5, 7, 9], 9], 4], [[[1, 3, 5, 7, 9], 1], 0], [[[1, 3, 5], 4], -1], [[[], 2], -1]], dica: 'O item do meio já foi conferido e não é ele. A próxima faixa não deve incluí-lo.' },
      { t: 'Ponha em ordem', pedido: 'Devolva o vetor do menor para o maior, sem usar a ordenação pronta.', ini: `static int[] ordenar(int[] v) {
    // para cada posição, traga o menor dos que faltam
    return v;
}`, sol: `static int[] ordenar(int[] v) {
    for (int i = 0; i < v.length; i++) {
        int menor = i;
        for (int j = i + 1; j < v.length; j++) {
            if (v[j] < v[menor]) {
                menor = j;
            }
        }
        int guardado = v[i];
        v[i] = v[menor];
        v[menor] = guardado;
    }
    return v;
}`, testes: [[[[3, 1, 2]], [1, 2, 3]], [[[5, 5, 1]], [1, 5, 5]], [[[9, -4, 0, 7]], [-4, 0, 7, 9]], [[[]], []]], dica: 'Guarde a posição do menor, e não o valor. No fim da repetição de dentro, troque os dois de lugar.' },
      { t: 'Dois que somam', tipo: 'escreva', pedido: 'Diga se existem dois números diferentes do vetor, em posições diferentes, que somados dão o total pedido.', ini: `static boolean temPar(int[] v, int total) {
    // escreva aqui
    return false;
}`, sol: `static boolean temPar(int[] v, int total) {
    for (int i = 0; i < v.length; i++) {
        for (int j = i + 1; j < v.length; j++) {
            if (v[i] + v[j] == total) {
                return true;
            }
        }
    }
    return false;
}`, testes: [[[[1, 4, 6], 10], true], [[[1, 4, 6], 8], false], [[[5, 2], 7], true], [[[5], 10], false]], dica: 'Compare cada número só com os que vêm depois dele. Assim, nenhum é somado com ele mesmo.' },
    ],
  },
  {
    k: 'recursao', t: 'Recursão', resumo: 'Um método que chama a si mesmo.',
    texto: ['Um método pode chamar a si mesmo para resolver uma versão menor do mesmo problema. É útil para pastas dentro de pastas, comentários com respostas e árvores.', 'Toda recursão precisa de duas partes: um caso que responde na hora, sem chamar de novo, e um passo que diminui o problema.', 'Cada chamada espera a seguinte terminar. Sem o caso de parada, elas se acumulam até o programa quebrar por falta de espaço.'],
    exemplo: `static void contagem(int n) {
    if (n == 0) {
        System.out.println("Pode subir!");
        return;
    }
    System.out.println(n);
    contagem(n - 1);
}

contagem(3);`,
    mude: 'Troque de lugar as duas últimas linhas do método. O que muda na ordem? Preveja antes de rodar.',
    ex: [
      { t: 'Na volta', cod: `static void mostrar(int n) {
    if (n == 0) {
        return;
    }
    mostrar(n - 1);
    System.out.println(n);
}

mostrar(3);`, porque: 'Cada chamada só escreve depois que a seguinte termina. A mais funda, com n igual a 1, escreve primeiro.' },
      { t: 'Some os algarismos', pedido: 'A soma dos algarismos de 123 é 6. Some o último algarismo com o resultado do resto do número.', sol: `static int somaDigitos(int n) {
    if (n < 10) {
        return n;
    }
    return n % 10 + somaDigitos(n / 10);
}`, extra: ['return n % 10 + somaDigitos(n - 10);'], testes: [[[123], 6], [[7], 7], [[9005], 14]], dica: 'n % 10 é o último algarismo. n / 10 é o número sem ele.' },
      { t: 'Sem hora para parar', pedido: 'O método deveria somar de 1 até n, mas nunca para. Falta a parte que responde na hora.', cod: `static int somaAte(int n) {
    return n + somaAte(n - 1);
}`, sol: `static int somaAte(int n) {
    if (n == 0) {
        return 0;
    }
    return n + somaAte(n - 1);
}`, testes: [[[4], 10], [[1], 1], [[0], 0], [[100], 5050]], dica: 'Quanto é a soma até zero? Responda isso antes de chamar de novo.' },
      { t: 'Fibonacci', pedido: 'Na sequência 0, 1, 1, 2, 3, 5, 8, cada número é a soma dos dois anteriores. Devolva o número da posição n, começando do zero.', ini: `static int fibonacci(int n) {
    // escreva aqui
    return 0;
}`, sol: `static int fibonacci(int n) {
    if (n < 2) {
        return n;
    }
    return fibonacci(n - 1) + fibonacci(n - 2);
}`, testes: [[[0], 0], [[1], 1], [[6], 8], [[15], 610]], dica: 'As posições 0 e 1 respondem na hora. As outras somam as duas anteriores.' },
      { t: 'Texto ao contrário', tipo: 'escreva', pedido: 'Inverta o texto usando recursão: o inverso de "sol" é o inverso de "ol" seguido de "s".', ini: `static String inverso(String texto) {
    // escreva aqui
    return "";
}`, sol: `static String inverso(String texto) {
    if (texto.length() == 0) {
        return "";
    }
    return inverso(texto.substring(1)) + texto.charAt(0);
}`, testes: [[['sol'], 'los'], [['a'], 'a'], [[''], ''], [['subir'], 'ribus']], dica: { java: 'texto.substring(1) devolve o texto sem a primeira letra. O texto vazio responde na hora.', cs: 'texto.Substring(1) devolve o texto sem a primeira letra. O texto vazio responde na hora.' } },
    ],
  },
  {
    k: 'classes', t: 'Classes e objetos', resumo: 'Juntar dados e ações em um tipo seu.',
    texto: ['Uma classe é um molde. Ela junta dados, chamados campos, e ações, chamadas métodos. Um objeto é uma peça feita com esse molde, criada com new.', 'O construtor tem o mesmo nome da classe e prepara o objeto. Quando um parâmetro tem o mesmo nome de um campo, this diz que você fala do campo.', 'A variável não guarda o objeto, e sim o caminho até ele. Se duas variáveis apontam para o mesmo objeto, mudar por uma aparece na outra.'],
    exemplo: `class Personagem {
    private String nome;
    private int vida = 100;

    public Personagem(String nome) {
        this.nome = nome;
    }

    public void sofrer(int dano) {
        vida -= dano;
    }

    public String resumo() {
        return nome + ": " + vida;
    }
}

Personagem lia = new Personagem("Lia");
Personagem davi = new Personagem("Davi");
lia.sofrer(30);

System.out.println(lia.resumo());
System.out.println(davi.resumo());`,
    mude: 'Crie um método curar, que aumenta a vida, e use-o na Lia.',
    ex: [
      { t: 'Dois nomes, um objeto', cod: `class Contador {
    private int valor = 0;

    public void somar() {
        valor++;
    }

    public int atual() {
        return valor;
    }
}

Contador a = new Contador();
Contador b = a;
Contador c = new Contador();
a.somar();
b.somar();
System.out.println(a.atual());
System.out.println(c.atual());`, porque: 'Só houve dois new. As variáveis a e b apontam para o mesmo contador, que somou duas vezes. O c é outro objeto e continua em zero.' },
      { t: 'O placar', pedido: 'Monte uma classe que começa com zero ponto, soma o que for marcado e informa o total.', sol: `class Placar {
    private int pontos = 0;
    public void marcar(int valor) {
        pontos += valor;
    }
    public int total() {
        return pontos;
    }
}`, extra: ['private int pontos = 10;'], apoio: `static int jogar(int[] jogadas) {
    Placar placar = new Placar();
    for (int jogada : jogadas) {
        placar.marcar(jogada);
    }
    return placar.total();
}`, testes: [[[[3, 2]], 5], [[[]], 0], [[[10, 10, 1]], 21]], dica: 'Comece pela classe e pelo campo. Depois, um método de cada vez, cada um com a sua chave de fechar.' },
      { t: 'O preço que não pega', pedido: 'Todo produto criado fica com preço zero. O construtor recebe o valor, mas não o guarda no objeto.', cod: `class Produto {
    private int preco;

    public Produto(int preco) {
        preco = preco;
    }

    public int comTaxa(int taxa) {
        return preco + taxa;
    }
}`, sol: `class Produto {
    private int preco;

    public Produto(int preco) {
        this.preco = preco;
    }

    public int comTaxa(int taxa) {
        return preco + taxa;
    }
}`, apoio: `static int precoFinal(int preco, int taxa) {
    Produto produto = new Produto(preco);
    return produto.comTaxa(taxa);
}`, testes: [[[50, 5], 55], [[10, 0], 10], [[0, 3], 3]], dica: 'Dentro do construtor, preco é o parâmetro. Como dizer que você fala do campo?' },
      { t: 'A carteira', pedido: 'Complete a classe. Ela começa vazia, recebe depósitos, permite gastar e informa o saldo.', ini: `class Carteira {
    private int saldo = 0;

    public void depositar(int valor) {
        // escreva aqui
    }

    public void gastar(int valor) {
        // escreva aqui
    }

    public int quantoTem() {
        return 0;
    }
}`, sol: `class Carteira {
    private int saldo = 0;

    public void depositar(int valor) {
        saldo += valor;
    }

    public void gastar(int valor) {
        saldo -= valor;
    }

    public int quantoTem() {
        return saldo;
    }
}`, apoio: `static int movimentar(int deposito, int gasto) {
    Carteira carteira = new Carteira();
    carteira.depositar(deposito);
    carteira.gastar(gasto);
    return carteira.quantoTem();
}`, testes: [[[100, 30], 70], [[50, 50], 0], [[20, 0], 20]], dica: 'Os três métodos usam o mesmo campo, saldo. Dois mudam o valor, e o último só o devolve.' },
      { t: 'O relógio', tipo: 'escreva', pedido: 'Escreva a classe Relogio. Ela recebe hora e minuto, avança a quantidade de minutos pedida e volta a 0 depois das 23:59. Os métodos são avancar, hora e minuto.', ini: `class Relogio {
    private int minutos;

    public Relogio(int hora, int minuto) {
        // dica: guarde tudo em minutos
    }

    public void avancar(int quantos) {
    }

    public int hora() {
        return 0;
    }

    public int minuto() {
        return 0;
    }
}`, sol: `class Relogio {
    private int minutos;

    public Relogio(int hora, int minuto) {
        minutos = hora * 60 + minuto;
    }

    public void avancar(int quantos) {
        minutos = (minutos + quantos) % (24 * 60);
    }

    public int hora() {
        return minutos / 60;
    }

    public int minuto() {
        return minutos % 60;
    }
}`, apoio: `static String depois(int hora, int minuto, int quantos) {
    Relogio relogio = new Relogio(hora, minuto);
    relogio.avancar(quantos);
    return relogio.hora() + "h" + relogio.minuto();
}`, testes: [[[10, 30, 45], '11h15'], [[23, 50, 20], '0h10'], [[8, 0, 0], '8h0'], [[0, 0, 1500], '1h0']], dica: 'O dia tem 24 * 60 minutos. Use a divisão para obter a hora e o resto para obter o minuto.' },
    ],
  },
  {
    k: 'proteger', t: 'Objetos que se protegem', resumo: 'Regras que ninguém consegue pular.',
    texto: ['Um campo private só pode ser alterado pelos métodos da própria classe. Assim, toda mudança passa por um lugar em que dá para conferir se ela é válida.', 'A ideia é que o objeto nunca fique em um estado impossível, como uma conta com depósito negativo ou uma sala com mais gente do que cadeiras.', 'Um método pode devolver verdadeiro ou falso para dizer se a ação foi aceita. Quem chama decide o que mostrar, e a regra continua protegida.'],
    exemplo: `class Conta {
    private int saldo;

    public Conta(int inicial) {
        saldo = inicial;
    }

    public boolean sacar(int valor) {
        if (valor <= 0 || valor > saldo) {
            return false;
        }
        saldo -= valor;
        return true;
    }

    public int extrato() {
        return saldo;
    }
}

Conta conta = new Conta(100);
if (!conta.sacar(500)) {
    System.out.println("Saque recusado");
}
conta.sacar(40);
System.out.println(conta.extrato());`,
    mude: 'Tente escrever conta.saldo = 1000 no final. Leia o erro e apague a linha.',
    ex: [
      { t: 'Recusado e aceito', cod: `class Tanque {
    private int litros = 30;

    public boolean usar(int quanto) {
        if (quanto > litros) {
            return false;
        }
        litros -= quanto;
        return true;
    }

    public int nivel() {
        return litros;
    }
}

Tanque t = new Tanque();
t.usar(20);
t.usar(15);
t.usar(10);
System.out.println(t.nivel());`, porque: 'Depois de usar 20, sobram 10. O pedido de 15 é recusado e não muda nada. O de 10 cabe exatamente, e o tanque zera.' },
      { t: 'Estoque sem buraco', pedido: 'Monte uma classe que só retira do estoque quando há quantidade suficiente.', sol: `class Estoque {
    private int quantidade;
    public Estoque(int inicial) {
        quantidade = inicial;
    }
    public void retirar(int pedido) {
        if (pedido > 0 && pedido <= quantidade) {
            quantidade -= pedido;
        }
    }
    public int restante() {
        return quantidade;
    }
}`, extra: ['if (pedido > 0 || pedido <= quantidade) {'], apoio: `static int depoisDosPedidos(int inicial, int[] pedidos) {
    Estoque estoque = new Estoque(inicial);
    for (int pedido : pedidos) {
        estoque.retirar(pedido);
    }
    return estoque.restante();
}`, testes: [[[10, [3, 4]], 3], [[5, [9]], 5], [[5, [-2]], 5], [[6, [6]], 0]], dica: 'As duas condições precisam valer: o pedido ser positivo e caber no estoque.' },
      { t: 'Depósito que tira', pedido: 'Alguém descobriu que depositar um valor negativo tira dinheiro da conta. Recuse depósitos que não sejam positivos.', cod: `class Cofrinho {
    private int total = 0;

    public void guardar(int valor) {
        total += valor;
    }

    public int quanto() {
        return total;
    }
}`, sol: `class Cofrinho {
    private int total = 0;

    public void guardar(int valor) {
        if (valor > 0) {
            total += valor;
        }
    }

    public int quanto() {
        return total;
    }
}`, apoio: `static int guardarTudo(int[] valores) {
    Cofrinho cofrinho = new Cofrinho();
    for (int valor : valores) {
        cofrinho.guardar(valor);
    }
    return cofrinho.quanto();
}`, testes: [[[[10, 5]], 15], [[[10, -5]], 10], [[[-1]], 0]], dica: 'A conferência fica dentro do método, para ninguém conseguir pular.' },
      { t: 'O cofre que trava', pedido: 'Escreva a classe Cofre. Ela recebe a senha certa. O método abrir devolve se a tentativa acertou. Depois de 3 erros, o cofre trava e recusa até a senha certa.', ini: `class Cofre {
    private String senha;

    public Cofre(String senha) {
        this.senha = senha;
    }

    public boolean abrir(String tentativa) {
        // escreva aqui
        return false;
    }
}`, sol: `class Cofre {
    private String senha;
    private int erros = 0;

    public Cofre(String senha) {
        this.senha = senha;
    }

    public boolean abrir(String tentativa) {
        if (erros >= 3) {
            return false;
        }
        if (tentativa.equals(senha)) {
            return true;
        }
        erros++;
        return false;
    }
}`, apoio: `static boolean abreDepoisDe(int erros) {
    Cofre cofre = new Cofre("azul");
    for (int i = 0; i < erros; i++) {
        if (cofre.abrir("verde")) {
            return false;
        }
    }
    return cofre.abrir("azul");
}`, testes: [[[0], true], [[2], true], [[3], false], [[5], false]], dica: 'Crie um campo para contar os erros. A primeira coisa que abrir confere é se o cofre já travou.' },
      { t: 'A sala de cinema', tipo: 'escreva', pedido: 'Escreva a classe Sala. Ela recebe o total de lugares. reservar aceita só quantidades positivas que ainda cabem, e diz se deu certo. livres informa quantos lugares sobram.', ini: `class Sala {
    // crie o campo que falta

    public Sala(int lugares) {
    }

    public boolean reservar(int quantos) {
        return false;
    }

    public int livres() {
        return 0;
    }
}`, sol: `class Sala {
    private int vagas;

    public Sala(int lugares) {
        vagas = lugares;
    }

    public boolean reservar(int quantos) {
        if (quantos <= 0 || quantos > vagas) {
            return false;
        }
        vagas -= quantos;
        return true;
    }

    public int livres() {
        return vagas;
    }
}`, apoio: `static String vender(int lugares, int[] pedidos) {
    Sala sala = new Sala(lugares);
    int recusados = 0;
    for (int pedido : pedidos) {
        if (!sala.reservar(pedido)) {
            recusados++;
        }
    }
    return sala.livres() + " livres, " + recusados + " recusados";
}`, testes: [[[10, [4, 6]], '0 livres, 0 recusados'], [[10, [8, 3, 2]], '0 livres, 1 recusados'], [[5, [0, -1]], '5 livres, 2 recusados']], dica: 'O construtor recebe os lugares e guarda em um campo. Reservar confere antes de diminuir.' },
    ],
  },
  {
    k: 'conjunto', t: 'Objetos trabalhando juntos', resumo: 'Listas de objetos e classes que usam outras.',
    texto: ['Programas de verdade são feitos de objetos que conversam. Um carrinho tem produtos, uma turma tem estudantes, e um pedido tem itens.', 'Uma classe pode guardar uma lista de objetos de outra. Quem está fora pede o total ao carrinho, sem precisar saber como ele guarda os itens.', 'Cada classe deve cuidar do que é dela. O produto sabe o próprio preço. O carrinho sabe somar. Se um método só usa dados de outra classe, talvez ele more no lugar errado.'],
    exemplo: `class Musica {
    private String nome;
    private int segundos;

    public Musica(String nome, int segundos) {
        this.nome = nome;
        this.segundos = segundos;
    }

    public int duracao() {
        return segundos;
    }
}

class Playlist {
    private List<Musica> musicas = new ArrayList<>();

    public void incluir(Musica musica) {
        musicas.add(musica);
    }

    public int duracaoTotal() {
        int total = 0;
        for (Musica musica : musicas) {
            total += musica.duracao();
        }
        return total;
    }
}

Playlist treino = new Playlist();
treino.incluir(new Musica("Subida", 200));
treino.incluir(new Musica("Descida", 160));
System.out.println(treino.duracaoTotal() + " segundos");`,
    mude: 'Inclua mais uma música. Depois, crie na Playlist um método que diz quantas músicas há.',
    ex: [
      { t: 'O mesmo objeto na lista', cod: `class Tarefa {
    private boolean feita = false;

    public void concluir() {
        feita = true;
    }

    public boolean pronta() {
        return feita;
    }
}

List<Tarefa> lista = new ArrayList<>();
Tarefa estudar = new Tarefa();
lista.add(estudar);
lista.add(new Tarefa());
estudar.concluir();

int prontas = 0;
for (Tarefa tarefa : lista) {
    if (tarefa.pronta()) {
        prontas++;
    }
}
System.out.println(prontas);`, porque: 'A lista guarda o caminho até o objeto, não uma cópia. Ao concluir a tarefa pela variável, ela também aparece concluída dentro da lista.' },
      { t: 'O carrinho', pedido: 'Monte o carrinho. A classe Produto já existe, e cada produto informa o próprio valor.', sol: `class Carrinho {
    private List<Produto> itens = new ArrayList<>();
    public void incluir(Produto produto) {
        itens.add(produto);
    }
    public int total() {
        int soma = 0;
        for (Produto item : itens) {
            soma += item.valor();
        }
        return soma;
    }
}`, extra: ['soma = item.valor();'], apoio: `class Produto {
    private int preco;

    public Produto(int preco) {
        this.preco = preco;
    }

    public int valor() {
        return preco;
    }
}

static int comprar(int[] precos) {
    Carrinho carrinho = new Carrinho();
    for (int preco : precos) {
        carrinho.incluir(new Produto(preco));
    }
    return carrinho.total();
}`, testes: [[[[10, 20]], 30], [[[]], 0], [[[5, 5, 5]], 15]], dica: 'Somar é acumular: o novo valor se junta ao que já havia.' },
      { t: 'Sempre o primeiro', pedido: 'maisCaro deveria devolver o nome do prato mais caro, mas devolve sempre o primeiro da lista. O cardápio nunca está vazio.', fn: 'escolher', cod: `class Cardapio {
    private List<Prato> pratos = new ArrayList<>();

    public void incluir(Prato prato) {
        pratos.add(prato);
    }

    public String maisCaro() {
        Prato melhor = pratos.get(0);
        for (int i = 0; i < pratos.size(); i++) {
            Prato prato = pratos.get(i);
            if (prato.preco() > melhor.preco()) {
                prato = melhor;
            }
        }
        return melhor.nome();
    }
}`, sol: `class Cardapio {
    private List<Prato> pratos = new ArrayList<>();

    public void incluir(Prato prato) {
        pratos.add(prato);
    }

    public String maisCaro() {
        Prato melhor = pratos.get(0);
        for (int i = 0; i < pratos.size(); i++) {
            Prato prato = pratos.get(i);
            if (prato.preco() > melhor.preco()) {
                melhor = prato;
            }
        }
        return melhor.nome();
    }
}`, apoio: `class Prato {
    private String titulo;
    private int valor;

    public Prato(String titulo, int valor) {
        this.titulo = titulo;
        this.valor = valor;
    }

    public String nome() {
        return titulo;
    }

    public int preco() {
        return valor;
    }
}

static String escolher(String[] nomes, int[] precos) {
    Cardapio cardapio = new Cardapio();
    for (int i = 0; i < nomes.length; i++) {
        cardapio.incluir(new Prato(nomes[i], precos[i]));
    }
    return cardapio.maisCaro();
}`, testes: [[[['sopa', 'peixe', 'salada'], [20, 45, 18]], 'peixe'], [[['sopa'], [20]], 'sopa'], [[['bolo', 'torta'], [9, 12]], 'torta']], dica: 'Leia a atribuição em voz alta: quem recebe o valor é o que está à esquerda do sinal de igual.' },
      { t: 'O ranking', pedido: 'Escreva a classe Ranking. registrar guarda o nome e os pontos. lider devolve o nome de quem tem mais pontos. No empate, fica quem chegou primeiro. Sem ninguém, devolva "ninguém".', ini: `class Ranking {
    // guarde o que precisar

    public void registrar(String nome, int pontos) {
    }

    public String lider() {
        return "";
    }
}`, sol: `class Ranking {
    private String melhor = "ninguém";
    private int recorde = -1;

    public void registrar(String nome, int pontos) {
        if (pontos > recorde) {
            melhor = nome;
            recorde = pontos;
        }
    }

    public String lider() {
        return melhor;
    }
}`, apoio: `static String quemGanhou(String[] nomes, int[] pontos) {
    Ranking ranking = new Ranking();
    for (int i = 0; i < nomes.length; i++) {
        ranking.registrar(nomes[i], pontos[i]);
    }
    return ranking.lider();
}`, testes: [[[['Lia', 'Davi'], [10, 25]], 'Davi'], [[['Lia', 'Davi'], [10, 10]], 'Lia'], [[[], []], 'ninguém'], [[['Bia'], [0]], 'Bia']], dica: 'Nem sempre é preciso guardar tudo. Basta lembrar quem lidera e com quantos pontos.' },
      { t: 'A biblioteca', tipo: 'escreva', pedido: 'Escreva a classe Biblioteca. incluir acrescenta um título. emprestar só dá certo se o título existe e não está emprestado. devolver libera o título de novo.', ini: `class Biblioteca {
    private Map<String, Boolean> emprestados = new HashMap<>();

    public void incluir(String titulo) {
    }

    public boolean emprestar(String titulo) {
        return false;
    }

    public void devolver(String titulo) {
    }
}`, sol: `class Biblioteca {
    private Map<String, Boolean> emprestados = new HashMap<>();

    public void incluir(String titulo) {
        emprestados.put(titulo, false);
    }

    public boolean emprestar(String titulo) {
        if (!emprestados.containsKey(titulo) || emprestados.get(titulo)) {
            return false;
        }
        emprestados.put(titulo, true);
        return true;
    }

    public void devolver(String titulo) {
        if (emprestados.containsKey(titulo)) {
            emprestados.put(titulo, false);
        }
    }
}`, apoio: `static String usar(String[] acoes) {
    Biblioteca biblioteca = new Biblioteca();
    biblioteca.incluir("Vidas Secas");
    String resultado = "";
    for (String acao : acoes) {
        if (acao.equals("devolver")) {
            biblioteca.devolver("Vidas Secas");
        } else if (biblioteca.emprestar(acao)) {
            resultado += "S";
        } else {
            resultado += "N";
        }
    }
    return resultado;
}`, testes: [[[['Vidas Secas']], 'S'], [[['Vidas Secas', 'Vidas Secas']], 'SN'], [[['Vidas Secas', 'devolver', 'Vidas Secas']], 'SS'], [[['Outro']], 'N']], dica: 'O mapa liga cada título a verdadeiro (emprestado) ou falso (livre). Confira a existência antes de ler.' },
    ],
  },
  {
    k: 'excecoes', t: 'Erros e exceções', resumo: 'Avisar que algo deu errado e se recuperar.',
    texto: ['Quando um método não consegue cumprir o que promete, ele pode lançar uma exceção com throw. A execução para ali e volta até alguém que saiba tratar.', 'O try marca o trecho que pode falhar, e o catch diz o que fazer com a falha. O que vem depois da linha que falhou, dentro do try, não é executado.', 'Trate só o que você sabe resolver, e nunca deixe um catch vazio: ele esconde o problema. Uma boa mensagem diz o que houve e ajuda quem vai consertar.'],
    exemplo: `static int dividirConta(int total, int pessoas) {
    if (pessoas <= 0) {
        throw new IllegalArgumentException("Precisa de ao menos uma pessoa");
    }
    return total / pessoas;
}

try {
    System.out.println(dividirConta(90, 3));
    System.out.println(dividirConta(90, 0));
    System.out.println("Esta linha não aparece");
} catch (IllegalArgumentException e) {
    System.out.println("Erro: " + e.getMessage());
}
System.out.println("O programa continua");`,
    mude: 'Apague o try e o catch, deixando só as chamadas. O que acontece com a última linha?',
    ex: [
      { t: 'O que é pulado', cod: `int etapa = 1;
try {
    etapa = 2;
    int x = Integer.parseInt("dez");
    etapa = 3;
} catch (NumberFormatException e) {
    System.out.println("não é número");
}
System.out.println(etapa);`, porque: 'A conversão de "dez" falha, e o resto do try é pulado. A etapa já valia 2 e não chega a 3.' },
      { t: 'Leia um número', pedido: 'Transforme o texto em número. Se não for possível, devolva -1 em vez de quebrar.', sol: `static int lerNumero(String texto) {
    try {
        return Integer.parseInt(texto);
    } catch (NumberFormatException e) {
        return -1;
    }
}`, extra: ['return Integer.parseInt("0");'], testes: [[['42'], 42], [['abc'], -1], [[''], -1], [['7'], 7]], dica: 'O que pode falhar fica no try. O plano B fica no catch.' },
      { t: 'O catch vazio', pedido: 'Quando o saque passa do saldo, a tela mostra o saldo como se tudo tivesse dado certo. Mostre "Recusado: " seguido da mensagem do erro.', fn: 'sacar', cod: `static int debitar(int saldo, int valor) {
    if (valor > saldo) {
        throw new IllegalStateException("saldo insuficiente");
    }
    return saldo - valor;
}

static String sacar(int saldo, int valor) {
    int novo = saldo;
    try {
        novo = debitar(saldo, valor);
    } catch (IllegalStateException e) {
    }
    return "Saldo: " + novo;
}`, sol: `static int debitar(int saldo, int valor) {
    if (valor > saldo) {
        throw new IllegalStateException("saldo insuficiente");
    }
    return saldo - valor;
}

static String sacar(int saldo, int valor) {
    try {
        return "Saldo: " + debitar(saldo, valor);
    } catch (IllegalStateException e) {
        return "Recusado: " + e.getMessage();
    }
}`, testes: [[[100, 30], 'Saldo: 70'], [[100, 200], 'Recusado: saldo insuficiente'], [[50, 50], 'Saldo: 0']], dica: { java: 'Dentro do catch, devolva "Recusado: " + e.getMessage().', cs: 'Dentro do catch, devolva "Recusado: " + e.Message.' } },
      { t: 'Some o que der', pedido: 'Some os textos que são números inteiros e ignore os outros. Um texto inválido não pode interromper a soma.', ini: `static int somarValidos(String[] textos) {
    int soma = 0;
    // escreva aqui
    return soma;
}`, sol: `static int somarValidos(String[] textos) {
    int soma = 0;
    for (String texto : textos) {
        try {
            soma += Integer.parseInt(texto);
        } catch (NumberFormatException e) {
            soma += 0;
        }
    }
    return soma;
}`, testes: [[[['10', 'x', '5']], 15], [[['um', 'dois']], 0], [[['7']], 7], [[[]], 0]], dica: 'Se o try ficar em volta da repetição, o primeiro erro encerra tudo. Coloque-o dentro dela.' },
      { t: 'Recuse com clareza', tipo: 'escreva', fn: 'cadastrar', pedido: 'Escreva validar: ele devolve a própria idade se ela estiver entre 0 e 130. Fora disso, lança uma exceção com a mensagem "Idade inválida: " seguida do número.', ini: `static int validar(int idade) {
    // escreva aqui
    return idade;
}`, sol: `static int validar(int idade) {
    if (idade < 0 || idade > 130) {
        throw new IllegalArgumentException("Idade inválida: " + idade);
    }
    return idade;
}`, apoio: `static String cadastrar(int idade) {
    try {
        return "Cadastro com " + validar(idade) + " anos";
    } catch (IllegalArgumentException e) {
        return e.getMessage();
    }
}`, testes: [[[30], 'Cadastro com 30 anos'], [[-1], 'Idade inválida: -1'], [[131], 'Idade inválida: 131'], [[0], 'Cadastro com 0 anos'], [[130], 'Cadastro com 130 anos']], dica: { java: 'Use throw new IllegalArgumentException("Idade inválida: " + idade);', cs: 'Use throw new ArgumentException("Idade inválida: " + idade);' } },
    ],
  },
];
