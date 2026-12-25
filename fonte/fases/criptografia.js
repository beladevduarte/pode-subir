/* 1. César */
const CHAVE = 7, SECRETA = 'o acesso reserva fica na segunda gaveta';
const gira = (s, n) => s.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 97 + n % 26 + 26) % 26 + 97));
const CESAR = gira(SECRETA, CHAVE);

/* 2. frequência: quatro letras ainda escondidas, em maiúsculas */
const FRASE = 'a mensagem mais repetida entrega o segredo de quem escreve', TROCA = { a: 'X', e: 'K', o: 'W', s: 'Q' };
const MEIO = FRASE.replace(/[aeos]/g, c => TROCA[c]);
const conta = l => MEIO.split(l).length - 1;
const pares = v => Object.fromEntries([...v.matchAll(/([XKWQ])\s*=\s*([a-z])/gi)].map(m => [m[1].toUpperCase(), m[2].toLowerCase()]));

/* 5. duas mensagens com a mesma sequência de chave */
const CLIMA = 'PREVISAO DO TEMPO: CHUVA', COFRE = 'A SENHA DO COFRE E LILAS';
const revela = v => [...COFRE].map((c, i) => {
  if (i >= v.length) return '_';
  const n = c.charCodeAt(0) ^ CLIMA.charCodeAt(i) ^ v.toUpperCase().charCodeAt(i);
  return n >= 32 && n < 127 ? String.fromCharCode(n) : '·';
}).join('');

export default [
  {
    t: 'O segredo de César', arq: 'mensagem interceptada',
    objetivo: 'Descubra o deslocamento e leia a mensagem.',
    cena: 'Cada letra foi trocada por outra, algumas posições à frente no alfabeto. Júlio César usava essa ideia. Existem só 25 deslocamentos possíveis.',
    campo: 'Deslocamento (1 a 25)', linhas: 1, inicial: '1', rotulo: 'A mensagem com esse deslocamento',
    previa: v => `Cifrada:   ${CESAR}\nDecifrada: ${gira(CESAR, -(parseInt(v, 10) || 0))}`,
    testa: v => (Number(v) === CHAVE ? { ok: true, resposta: `Mensagem lida: ${SECRETA}` } : { resposta: 'Ainda não forma uma frase. Tente outro número.' }),
    solucao: String(CHAVE),
    dicas: ['Vá trocando o número e observe a linha decifrada.', 'Uma letra sozinha no começo costuma ser "a", "e" ou "o". Aqui ela é "o".'],
    venceu: 'Código quebrado. E hoje, o que usar?', titulo: 'Código quebrado',
    opcoes: ['Um algoritmo público e testado, como AES, com a chave bem guardada', 'Um algoritmo próprio, mantido em segredo', 'A mesma cifra, aplicada duas vezes', 'Base64, que deixa o texto ilegível'],
    porque: 'Com 25 opções, basta testar todas. Aplicar duas vezes não ajuda, porque somar dois deslocamentos dá outro deslocamento. Desde o século 19 vale o princípio de Kerckhoffs: a segurança deve depender da chave, e não de esconder o método.',
    regra: 'Não invente criptografia. Use algoritmo conhecido e proteja a chave.',
    peca: 'Use a biblioteca de criptografia padrão da linguagem. Não crie algoritmo próprio e diga onde a chave ficará guardada.',
    fonte: ['Simon Singh: história da criptografia', 'https://simonsingh.net/cryptography/'],
  },
  {
    t: 'As letras que se entregam', arq: 'mensagem interceptada',
    objetivo: 'Descubra quais letras são X, K, W e Q.',
    cena: 'Aqui cada letra virou outra qualquer, sem ordem. São trilhões de combinações, mas a língua deixa pistas: em português, algumas letras aparecem muito mais. O texto minúsculo já foi decifrado.',
    campo: 'Seus palpites', linhas: 1, inicial: 'X=? K=? W=? Q=?', rotulo: 'A mensagem com seus palpites',
    previa(v) { const p = pares(v); return `${MEIO.replace(/[XKWQ]/g, c => p[c] || c)}\n\nQuantas vezes aparecem: ${['K', 'X', 'Q', 'W'].map(l => `${l} ${conta(l)}`).join('   ')}`; },
    testa(v) {
      const p = pares(v), n = Object.entries(TROCA).filter(([a, b]) => p[b] === a).length;
      return n === 4 ? { ok: true, resposta: `Mensagem lida: ${FRASE}` } : { resposta: `${n} de 4 letras certas. Escreva no formato X=letra.` };
    },
    solucao: 'X=a K=e W=o Q=s',
    dicas: ['K é a letra que mais aparece. Em português, as mais comuns são "a" e "e".', 'Olhe "dK" e "quKm": que vogal cabe nas duas? E X e W aparecem sozinhas.'],
    venceu: 'Código quebrado. Qual é a lição?', titulo: 'Código quebrado',
    opcoes: ['O texto cifrado não pode deixar padrões do original aparecerem', 'Bastaria usar símbolos no lugar de letras', 'Bastaria escrever mensagens mais longas', 'O problema foi usar letras minúsculas'],
    porque: 'No século 9, o estudioso Al-Kindi já descrevia esse ataque. Trocar letras muda a aparência, mas mantém a contagem. Símbolos têm o mesmo defeito, e textos longos dão ainda mais pistas. Uma cifra moderna produz algo que parece aleatório.',
    regra: 'Muitas combinações não bastam se o padrão continua visível.',
    peca: 'Explique se este método de cifra deixa dados iguais com a mesma aparência e mostre um exemplo.',
    fonte: ['Simon Singh: história da criptografia', 'https://simonsingh.net/cryptography/'],
  },
  {
    t: 'O padrão que sobrou', arq: 'Cofre.java', lang: 'java',
    pedido: 'Cifrar os documentos dos clientes antes de guardar.',
    ia: 'Usei AES, o padrão mais seguro do mercado.',
    cod: `public byte[] cifrar(byte[] dados, SecretKey chave)
        throws GeneralSecurityException {
»    Cipher cifra = Cipher.getInstance("AES");
    cifra.init(Cipher.ENCRYPT_MODE, chave);
    return cifra.doFinal(dados);
}`,
    pistas: [
      ['Cifrar e decifrar um documento', 'Original recuperado: sim'],
      ['Cifrar um texto com trechos repetidos', 'Bloco 1: 8f3a c1d0 …\nBloco 2: 8f3a c1d0 …\nBloco 3: 8f3a c1d0 …'],
    ],
    opcoes: ['Sem indicar o modo, blocos iguais ficam iguais depois de cifrados', 'AES já foi quebrado e não deve ser usado', 'A chave deveria ser uma String', 'doFinal apaga os dados originais'],
    porque: 'No provedor padrão do Java, pedir só "AES" usa o modo ECB, que cifra cada bloco sozinho. É a análise de frequência de volta: o padrão aparece. O modo GCM usa um valor único por mensagem e ainda avisa se alguém alterou o conteúdo.',
    depois: [['Dia 1', 'Versão publicada. "Protegido com AES".'], ['Dia 90', 'Uma cópia dos arquivos vaza.'], ['Dia 92', 'Sem a chave, já dá para ver quais documentos têm trechos iguais.'], ['Dia 95', 'Trechos são trocados entre arquivos, e o sistema não percebe.']],
    certo: `byte[] nonce = new byte[12];
new SecureRandom().nextBytes(nonce); // novo a cada mensagem

Cipher cifra = Cipher.getInstance("AES/GCM/NoPadding");
cifra.init(Cipher.ENCRYPT_MODE, chave, new GCMParameterSpec(128, nonce));
byte[] cifrado = cifra.doFinal(dados);

// o nonce não é segredo: guarde junto para poder decifrar
return ByteBuffer.allocate(nonce.length + cifrado.length)
    .put(nonce).put(cifrado).array();`,
    regra: 'O nome do algoritmo não basta. Confira também o modo.',
    peca: 'Use AES-GCM com nonce aleatório e único por mensagem. Escreva um teste em que alterar um byte faz a leitura falhar.',
    fonte: ['OWASP: armazenamento cifrado', 'https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html'],
  },
  {
    t: 'Rápido demais', arq: 'Senhas.cs', lang: 'cs',
    pedido: 'Guardar as senhas de forma que nem a equipe consiga ler.',
    ia: 'Usei SHA-256. É impossível reverter!',
    cod: `public static string Proteger(string senha)
{
    var bytes = Encoding.UTF8.GetBytes(senha);
»    var hash = SHA256.HashData(bytes);
    return Convert.ToHexString(hash);
}

public static bool Confere(string senha, string guardado)
{
»    return Proteger(senha) == guardado;
}`,
    pistas: [
      ['Tentar ler a senha a partir do banco', 'Só aparece o hash. Não há função para reverter.'],
      ['Comparar duas contas com a mesma senha', 'ana:   5E884898DA28…\nbruno: 5E884898DA28…'],
    ],
    opcoes: ['É rápido e sem sal: dá para testar bilhões de senhas', 'SHA-256 pode ser revertido com uma chave', 'O hash deveria ficar em base64', 'Falta cifrar o hash com o nome da pessoa'],
    porque: 'Ninguém reverte o hash. O invasor testa senhas comuns até encontrar o mesmo resultado, e SHA-256 foi feito para ser rápido. Sem sal, um valor aleatório por conta, senhas iguais têm o mesmo hash. Para senhas, use uma função lenta feita para isso.',
    depois: [['Dia 1', 'Versão publicada.'], ['Dia 200', 'Uma cópia do banco vaza.'], ['Dia 200', 'Em poucas horas, as senhas mais comuns são descobertas.'], ['Dia 201', 'As mesmas senhas abrem e-mails e redes sociais dos clientes.']],
    certo: `// ASP.NET Core Identity: PBKDF2 com sal próprio para cada conta
private readonly PasswordHasher<Usuario> hasher = new();

public string Proteger(Usuario usuario, string senha) =>
    hasher.HashPassword(usuario, senha);

public bool Confere(Usuario usuario, string senha) =>
    hasher.VerifyHashedPassword(usuario, usuario.SenhaHash, senha)
        != PasswordVerificationResult.Failed;`,
    regra: 'Senha pede função lenta e sal: Argon2id, bcrypt ou PBKDF2.',
    peca: 'Guarde senhas com uma função própria para isso, com sal por conta e custo configurável. Não use SHA-256 puro.',
    fonte: ['OWASP: armazenamento de senhas', 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html'],
  },
  {
    t: 'A previsão do tempo', arq: 'duas mensagens interceptadas',
    objetivo: 'Leia a mensagem B e descubra a senha do cofre.',
    cena: 'As mensagens A e B usaram a mesma sequência de chave. Você sabe que a A, enviada toda manhã, começa com PREVISAO DO TEMPO: e termina com o clima do dia. Cada letra certa da A revela uma da B.',
    campo: 'Seu palpite para a mensagem A', linhas: 1, inicial: 'PREVISAO', rotulo: 'O que isso revela da mensagem B',
    previa: v => revela(v),
    testa(v) {
      if (v.toUpperCase() === CLIMA) return { ok: true, resposta: `Mensagem B: ${COFRE}\nVocê nunca precisou da chave.` };
      if (v.toUpperCase().startsWith(CLIMA.slice(0, 19))) return { resposta: 'O começo está certo, e a B já faz sentido.\nFalta o clima: 5 letras.' };
      return { resposta: 'Continue a frase. Se a B virar um texto estranho, alguma letra está errada.' };
    },
    solucao: CLIMA,
    dicas: ['Digite a frase inteira: PREVISAO DO TEMPO: e um espaço no final.', 'O clima tem 5 letras. Leve o guarda-chuva.'],
    venceu: 'Você leu a mensagem. Qual foi o erro?', titulo: 'Código quebrado',
    opcoes: ['Repetir a mesma sequência de chave em duas mensagens', 'Usar uma chave curta demais', 'Escrever em português', 'Enviar as mensagens pela manhã'],
    porque: 'Ao combinar duas mensagens com a mesma sequência, a chave se cancela. Na Segunda Guerra, trechos previsíveis, como boletins do tempo, também ajudaram a quebrar a Enigma. No código de hoje, o erro equivalente é repetir o nonce no AES-GCM.',
    certo: `// Errado: valor fixo, repetido em toda mensagem
byte[] nonce = "123456789012".getBytes();

// Certo: um novo a cada mensagem
byte[] nonce = new byte[12];
new SecureRandom().nextBytes(nonce);`,
    lang: 'java', palavra: 'O mesmo erro no código de hoje',
    regra: 'Nonce é para usar uma vez. Repetir entrega as mensagens.',
    peca: 'Mostre onde o nonce é criado e prove que ele nunca se repete com a mesma chave.',
    fonte: ['OWASP: armazenamento cifrado', 'https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html'],
  },
  {
    t: 'Quem mandou isto?', arq: 'AvisoDePagamento.java', lang: 'java',
    pedido: 'Aceitar avisos de pagamento só se vierem mesmo do banco parceiro.',
    ia: 'O banco assina cada aviso com um segredo combinado, e eu confiro.',
    cod: `public boolean assinaturaValida(byte[] corpo, byte[] recebida)
        throws GeneralSecurityException {
    Mac mac = Mac.getInstance("HmacSHA256");
    mac.init(new SecretKeySpec(segredo, "HmacSHA256"));
    byte[] esperada = mac.doFinal(corpo);

    return MessageDigest.isEqual(esperada, recebida);
}`,
    pistas: [
      ['Mudar o valor pago e manter a assinatura', 'assinaturaValida: false\nAviso recusado.'],
      ['Ver de onde vem o segredo', 'Origem: cofre de segredos\nNo código ou no Git: não aparece'],
    ],
    opcoes: ['O corpo do aviso deveria ser cifrado aqui', 'SHA-256 é rápido demais para isto', 'isEqual compara só o tamanho', 'A assinatura deveria ser guardada como senha'],
    porque: 'Aqui a pergunta não é esconder, e sim saber quem enviou e se algo mudou. HMAC faz isso. SHA-256 ser rápido é ruim para senhas, que são curtas e previsíveis, mas não para um segredo longo e aleatório. E isEqual evita dar pistas pelo tempo da comparação.',
    depois: [['09:00', 'Versão publicada.'], ['14:20', 'Alguém envia um aviso falso de pagamento. Recusado.'], ['18:00', 'Só pagamentos reais liberaram pedidos.']],
    regra: 'Cifrar esconde. Assinar prova a origem. São problemas diferentes.',
    peca: 'Confira a assinatura sobre o corpo original, com comparação em tempo constante, antes de processar o aviso.',
    fonte: ['Java: MessageDigest.isEqual', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/security/MessageDigest.html'],
  },
];
