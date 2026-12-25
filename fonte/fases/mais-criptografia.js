/* 1. Base64 */
const BILHETE = 'cofre 4417', EM_BASE64 = btoa(BILHETE);

/* 2. Vigenère: a palavra se repete embaixo do texto */
const PALAVRA = 'java', AVISO = 'a reuniao mudou para a sala do fundo';
const vigenere = (s, k, sinal) => {
  let i = 0; const p = k.toLowerCase().replace(/[^a-z]/g, '');
  return p ? s.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 97 + sinal * (p.charCodeAt(i++ % p.length) - 97) + 26) % 26 + 97)) : s;
};
const VIGENERE = vigenere(AVISO, PALAVRA, 1);

/* 3. a mesma troca em todas as letras, com uma chave de 0 a 255 */
const CHAVE = 42, RECADO = 'encontro as nove na ponte', BYTES = [...RECADO].map(c => c.charCodeAt(0) ^ CHAVE);
const abre = k => BYTES.map(b => { const n = b ^ k; return n >= 32 && n < 127 ? String.fromCharCode(n) : '·'; }).join('');
const numero = v => (/^\d+$/.test(v.trim()) && +v <= 255 ? +v : null);

export default [
  {
    t: 'Parece cifrado, mas não é', arq: 'configuracao.txt',
    objetivo: 'Leia o segredo guardado neste arquivo.',
    cena: 'O sistema guardou a combinação "criptografada" em Base64. Cada 4 símbolos representam 3 letras, e a tabela é pública: não existe chave. Escreva um palpite e veja como ele fica em Base64. O texto tem uma palavra, um espaço e quatro números.',
    campo: 'Seu palpite', linhas: 1, inicial: 'senha 1234', rotulo: 'Comparação',
    previa(v) { let b = '(use letras sem acento)'; try { b = btoa(v); } catch { /* fora do alfabeto */ } let n = 0; while (n < b.length && b[n] === EM_BASE64[n]) n++; return `No arquivo:  ${EM_BASE64}\nSeu palpite: ${b}\nIguais no começo: ${Math.floor(n / 4) * 3} letras`; },
    testa: v => (v.trim() === BILHETE ? { ok: true, resposta: `Segredo lido: ${BILHETE}\nNenhuma chave foi necessária.` } : { resposta: 'Ainda não é igual. Use um decodificador de Base64 ou acerte o começo aos poucos.' }),
    solucao: BILHETE,
    dicas: ['A palavra é um lugar onde se guarda dinheiro. Digite e compare.', `Todo navegador decodifica. No console, escreva atob("${EM_BASE64}").`],
    venceu: 'Segredo lido. O que faltou?', titulo: 'Segredo lido',
    opcoes: ['Cifrar de verdade, com uma chave guardada em um cofre de segredos', 'Usar Base64 duas vezes', 'Trocar Base64 por hexadecimal', 'Mudar o nome do arquivo'],
    porque: 'Base64 existe para transportar dados em texto, não para esconder. Quem conhece o formato lê na hora, sem chave. Vale o mesmo para hexadecimal e para código embaralhado. Se não há chave, não há criptografia.',
    regra: 'Sem chave, não há segredo. Base64 é só outra forma de escrever.',
    peca: 'Aponte onde Base64 está sendo usado como se fosse criptografia e proponha um cofre de segredos.',
    fonte: ['RFC 4648: Base64', 'https://www.rfc-editor.org/rfc/rfc4648'],
  },
  {
    t: 'A cifra indecifrável', arq: 'mensagem interceptada',
    objetivo: 'Descubra a palavra-chave de quatro letras.',
    cena: 'A cifra de Vigenère usa uma palavra: cada letra dela define um deslocamento diferente. Durante séculos, foi chamada de indecifrável. Você sabe que a mensagem começa com "a reuniao". A letra "a" na chave não muda nada, "b" avança uma posição, "c" avança duas.',
    campo: 'Palavra-chave', linhas: 1, inicial: 'aaaa', rotulo: 'A mensagem com essa palavra',
    previa: v => `Cifrada:   ${VIGENERE}\nDecifrada: ${vigenere(VIGENERE, v, -1)}`,
    testa: v => (v.trim().toLowerCase() === PALAVRA ? { ok: true, resposta: `Mensagem lida: ${AVISO}` } : { resposta: 'Ainda não. Acerte uma letra da chave por vez, comparando com "a reuniao".' }),
    solucao: PALAVRA,
    dicas: [`A primeira letra era "a" e virou "${VIGENERE[0]}". Essa é a primeira letra da chave.`, 'É também o nome de uma linguagem de programação.'],
    venceu: 'Código quebrado. O que entregou a chave?', titulo: 'Código quebrado',
    opcoes: ['A chave curta se repete, e um trecho conhecido revela a palavra', 'A mensagem estava em português', 'Faltaram letras maiúsculas', 'A palavra-chave deveria ser um nome próprio'],
    porque: 'Quem conhece um pedaço da mensagem calcula a chave. E, como ela se repete, dá para quebrar até sem isso, contando letras de quatro em quatro. Cifras modernas como o AES são feitas para resistir mesmo quando o atacante conhece muitos textos e seus resultados.',
    regra: 'Suponha que alguém conhece parte da mensagem. A cifra precisa aguentar.',
    peca: 'Esta cifra resiste a quem conhece parte do texto original? Se não, indique uma biblioteca padrão.',
    fonte: ['Simon Singh: a cifra de Vigenère', 'https://www.simonsingh.net/The_Black_Chamber/vigenere_cipher.html'],
  },
  {
    t: 'Uma chave pequena demais', arq: 'recado.bin',
    objetivo: 'Encontre o número usado como chave, de 0 a 255.',
    cena: 'O programa combinou cada letra com o mesmo número, usando XOR, uma operação que se desfaz com o mesmo número. No fim do recado há a palavra "ponte". Mude o número e observe.',
    campo: 'Chave (0 a 255)', linhas: 1, inicial: '0', rotulo: 'O recado com essa chave',
    previa: v => `Bytes: ${BYTES.slice(0, 12).join(' ')} ...\nTexto: ${numero(v) === null ? '(digite um número de 0 a 255)' : abre(numero(v))}`,
    testa: v => (numero(v) === CHAVE ? { ok: true, resposta: `Recado lido: ${RECADO}\nUm computador testa as 256 chaves em menos de um piscar de olhos.` } : { resposta: 'Ainda não forma uma frase.' }),
    solucao: String(CHAVE),
    dicas: [`O espaço vale 32 na tabela de letras. Um dos bytes é ${32 ^ CHAVE}, que aparece entre as palavras.`, 'A chave está entre 40 e 45.'],
    venceu: 'Chave encontrada. Que tamanho de chave resolve?', titulo: 'Chave encontrada',
    opcoes: ['128 bits ou mais, sorteados por um gerador seguro', 'Um número de quatro dígitos', 'A data de criação do arquivo', 'O nome de quem escreveu, em maiúsculas'],
    porque: 'Com 256 possibilidades, basta tentar todas. Cada bit a mais dobra o trabalho: com 128 bits, nem todos os computadores do mundo juntos terminariam. Mas isso só vale se a chave for sorteada. Uma data ou um nome reduz as opções a uma lista curta.',
    regra: 'Chave boa é longa e sorteada, não inventada.',
    peca: 'Mostre como a chave é gerada e quantas possibilidades existem de verdade.',
    fonte: ['OWASP: armazenamento com criptografia', 'https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html'],
  },
  {
    t: 'O sorteio previsível', arq: 'CodigoDeAcesso.java', lang: 'java',
    pedido: 'Gerar o código do link que recupera a senha.',
    ia: 'O código é aleatório e tem 16 letras. Ninguém adivinha.',
    cod: `public class CodigoDeAcesso {
»    private static final Random SORTEIO = new Random();

    public static String novo() {
»        return String.format("%016x", SORTEIO.nextLong());
    }
}`,
    pistas: [
      ['Gerar 3 códigos', 'Três códigos diferentes, sem padrão visível.'],
      ['Usar um programa público com 1 código conhecido', 'Estado interno encontrado.\nPróximo código previsto: correto'],
    ],
    opcoes: ['Random é previsível para quem viu um resultado anterior', 'O código deveria ter só números', 'static repete sempre o mesmo código', 'nextLong não pode ser escrito em hexadecimal'],
    porque: 'Random serve para jogos e simulações. O estado dele tem só 48 bits, e quem vê um código consegue calcular os seguintes. A pessoa pede a recuperação da própria senha, depois a da vítima, e prevê o link. SecureRandom foi feito para isso.',
    depois: [['Dia 1', 'Versão publicada.'], ['Dia 20', 'Alguém pede o link da própria conta e anota o código.'], ['Dia 20', 'Pede o link de outra conta e calcula o código dela.'], ['Dia 21', 'Contas trocam de dono sem nenhum e-mail aberto.']],
    certo: `private static final SecureRandom SORTEIO = new SecureRandom();

public static String novo() {
    byte[] b = new byte[32];
    SORTEIO.nextBytes(b);
    return Base64.getUrlEncoder().withoutPadding().encodeToString(b);
}`,
    regra: 'Código que protege algo sai de um gerador seguro.',
    peca: 'Troque Random por SecureRandom em tudo o que é código, senha ou chave, e dê prazo curto aos links.',
    fonte: ['Java: SecureRandom', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/security/SecureRandom.html'],
  },
  {
    t: 'O certificado que aceita qualquer um', arq: 'ClienteDePagamento.cs', lang: 'cs',
    pedido: 'A chamada à operadora falha com erro de certificado.',
    ia: 'Resolvido! Ajustei a validação, e a conexão continua com HTTPS.',
    cod: `var handler = new HttpClientHandler
{
    // evita o erro de certificado
»    ServerCertificateCustomValidationCallback = (_, _, _, _) => true
};

var cliente = new HttpClient(handler)
{
    BaseAddress = new Uri("https://api.operadora.example")
};`,
    pistas: [
      ['Ver por que o certificado falhava', 'O certificado da operadora venceu ontem.'],
      ['Pôr um servidor falso no caminho', 'Certificado: emitido por "qualquer-um"\nConexão aceita. Dados do cartão recebidos pelo servidor falso.'],
    ],
    opcoes: ['Aceita qualquer servidor que diga ser a operadora', 'HTTPS não funciona com HttpClient', 'O endereço deveria usar http', 'Falta um segundo handler de reserva'],
    porque: 'O HTTPS faz duas coisas: esconde a conversa e confirma com quem você fala. Sem a segunda, você manda dados cifrados direto para o impostor. O erro era um aviso verdadeiro, e a solução era a operadora renovar o certificado.',
    depois: [['16:00', 'Versão publicada. O erro sumiu.'], ['Dia 2', 'A operadora renova o certificado, mas ninguém desfaz a mudança.'], ['Dia 80', 'Uma rede comprometida desvia as chamadas.'], ['Dia 80', 'Cartões são copiados, e tudo parece normal.']],
    certo: `var cliente = new HttpClient
{
    BaseAddress = new Uri("https://api.operadora.example")
};
// certificado vencido: avise a operadora
// certificado interno: instale a autoridade da empresa no servidor`,
    regra: 'Erro de certificado se investiga. Nunca se desliga a conferência.',
    peca: 'Procure no projeto qualquer código que desligue a validação de certificado e proponha a correção da causa.',
    fonte: ['Microsoft: regra CA5359', 'https://learn.microsoft.com/dotnet/fundamentals/code-analysis/quality-rules/ca5359'],
  },
  {
    t: 'A chave embaixo do tapete', arq: 'Cofre.java', lang: 'java',
    pedido: 'Cifrar os documentos dos clientes antes de guardar.',
    ia: 'Usei AES com GCM, o padrão atual. Está tudo cifrado.',
    cod: `public class Cofre {
»    private static final byte[] CHAVE =
»            "chave-de-exemplo".getBytes(StandardCharsets.UTF_8);

    public static byte[] cifrar(byte[] dados) throws GeneralSecurityException {
        byte[] nonce = new byte[12];
        new SecureRandom().nextBytes(nonce);
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(CHAVE, "AES"),
                new GCMParameterSpec(128, nonce));
        return juntar(nonce, c.doFinal(dados));
    }
}`,
    pistas: [
      ['Conferir o modo e o nonce', 'AES em modo GCM.\nNonce novo a cada documento.'],
      ['Procurar a chave no repositório', 'Presente em 41 versões do código\nLido por 23 pessoas e 2 ferramentas externas'],
    ],
    opcoes: ['A chave está escrita no código, à vista de quem lê o projeto', 'GCM não serve para documentos', 'O nonce deveria ser sempre igual', 'AES precisa de uma chave de 8 letras'],
    porque: 'O algoritmo, o modo e o nonce estão certos. O problema é quem tem a chave: todo mundo que já viu o código. E trocar exigiria publicar uma versão nova e cifrar tudo de novo. Guarde a chave em um cofre de segredos, que controla acesso e permite trocar.',
    depois: [['Dia 1', 'Versão publicada.'], ['Mês 7', 'Uma cópia do banco vaza.'], ['Mês 7', 'A chave também estava em um computador antigo.'], ['Mês 7', 'Todos os documentos são abertos.']],
    certo: `public class Cofre {
    private final SecretKey chave;

    public Cofre(ProvedorDeChaves chaves) {      // cofre de segredos ou KMS
        this.chave = chaves.atual("documentos");
    }
    // guarde junto do documento a versão da chave usada, para poder trocar
}`,
    regra: 'A criptografia vale o quanto vale o esconderijo da chave.',
    peca: 'Tire as chaves do código, use um cofre de segredos e explique como trocar a chave sem perder os dados.',
    fonte: ['OWASP: gestão de chaves', 'https://cheatsheetseries.owasp.org/cheatsheets/Key_Management_Cheat_Sheet.html'],
  },
  {
    t: 'Comparar sem pressa', arq: 'Assinatura.java', lang: 'java',
    pedido: 'Conferir se a assinatura de um aviso de pagamento é verdadeira.',
    ia: 'Um equals seria mais simples. Esse método deixa a comparação lenta à toa.',
    cod: `public boolean verdadeira(byte[] corpo, byte[] recebida)
        throws GeneralSecurityException {
    Mac mac = Mac.getInstance("HmacSHA256");
    mac.init(chave);
    byte[] esperada = mac.doFinal(corpo);

    return MessageDigest.isEqual(esperada, recebida);
}`,
    pistas: [
      ['Medir com assinatura errada no começo e no fim', 'Erro no 1º byte:  310 ns\nErro no 32º byte: 310 ns'],
      ['Alterar o valor do pagamento no aviso', 'verdadeira = false'],
    ],
    opcoes: ['MessageDigest.isEqual compara só o tamanho', 'HMAC não prova quem enviou', 'O corpo deveria ser cifrado antes', 'A assinatura esperada deveria ir na resposta'],
    porque: 'Uma comparação comum para no primeiro byte diferente. Medindo o tempo muitas vezes, alguém pode descobrir a assinatura aos poucos. MessageDigest.isEqual olha todos os bytes, sempre. A diferença de custo é irrelevante, e o corpo foi conferido do jeito que chegou.',
    depois: [['Dia 1', 'Versão publicada.'], ['Dia 15', 'Alguém envia milhares de avisos falsos.'], ['Dia 15', 'Todos recusados, sem nenhuma pista no tempo de resposta.']],
    regra: 'Segredo se compara em tempo constante.',
    peca: 'Use comparação em tempo constante para assinaturas e códigos, e confira o corpo original, antes de converter.',
    fonte: ['Java: MessageDigest.isEqual', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/security/MessageDigest.html'],
  },
];
