export default [
  {
    t: 'A taxa da encomenda', arq: 'mensagem recebida', lang: 'texto',
    pedido: 'Chegou esta mensagem, e você realmente espera uma encomenda.',
    ia: 'O link tem o nome da transportadora e o cadeado de segurança.',
    cod: `De: Entregas Brasil
Olá! Sua encomenda BR48213 está retida.
Falta pagar a taxa de R$ 3,87.
»Pague em até 2 horas para evitar a devolução:
»https://entregasbrasil.com.br.taxa-liberacao.example/pagar
Obrigado pela preferência.`,
    pistas: [
      ['Ver quem é o dono do endereço', 'Endereço real: taxa-liberacao.example\nCriado há 2 dias'],
      ['Buscar o código no aplicativo oficial', 'Encomenda BR48213: a caminho\nTaxas pendentes: nenhuma'],
    ],
    opcoes: ['O endereço é de outro site e a pressa é proposital', 'O valor é baixo demais para ser real', 'Transportadora nunca manda mensagem', 'O código de rastreio é curto demais'],
    porque: 'Leia o endereço de trás para frente a partir da primeira barra. Quem manda é o final, taxa-liberacao.example, e o que vem antes é enfeite. O cadeado só diz que a conexão é cifrada. O valor baixo existe para você não pensar muito.',
    depois: [['14:02', 'Você paga R$ 3,87 com o cartão.'], ['14:03', 'O site falso agora tem o número, a validade e o código.'], ['16:40', 'Surgem três compras que você não fez.'], ['Dia 2', 'Cartão bloqueado e contestação aberta.']],
    certo: `1. Não toque no link.
2. Abra o aplicativo ou digite o endereço oficial.
3. Procure a encomenda pelo código.
4. Já pagou? Ligue para o banco pelo número do cartão.`,
    regra: 'Recebeu uma cobrança? Entre você no site oficial, nunca pelo link.',
    peca: 'Neste endereço, qual é o domínio principal e quem o controla? (Confira também por conta própria.)',
    fonte: ['CERT.br: Cartilha de Segurança', 'https://cartilha.cert.br/'],
  },
  {
    t: 'O aviso de novo acesso', arq: 'e-mail recebido', lang: 'texto',
    pedido: 'Você acabou de entrar na conta em um computador novo e recebeu isto.',
    ia: 'Cuidado: todo e-mail que fala em segurança é golpe.',
    cod: `De: avisos@bancoaurora.example
Para: você
Assunto: Novo acesso à sua conta

Registramos um acesso hoje, às 15h42, em um computador Windows.
Se foi você, não é preciso fazer nada.
Se não foi, abra o aplicativo e toque em Segurança.
Não pedimos senha nem código por e-mail.`,
    pistas: [
      ['Conferir o remetente', 'Domínio: bancoaurora.example (oficial)\nSPF: ok   DKIM: ok   DMARC: ok'],
      ['Olhar no aplicativo do banco', 'Último acesso: hoje, 15h42, Windows'],
    ],
    opcoes: ['Fala de segurança para causar medo', 'O horário é usado para enganar', 'O remetente é falso', 'Pede dados pessoais'],
    porque: 'A mensagem não tem link, não pede dados, não dá prazo e manda você abrir o aplicativo por conta própria. O horário bate com o que você fez. Desconfiar de tudo também atrapalha: aí ninguém lê o aviso que importa.',
    depois: [['15:43', 'Você confere no aplicativo. O acesso era seu.'], ['Dia 60', 'Chega outro aviso, de um acesso que não foi seu.'], ['Dia 60', 'Você encerra a sessão a tempo, porque leu o aviso.']],
    regra: 'O que importa é o que a mensagem pede, não o assunto dela.',
    peca: 'Escreva avisos de segurança sem link, sem pedir dados e dizendo o que fazer pelo aplicativo.',
    fonte: ['CERT.br: Cartilha de Segurança', 'https://cartilha.cert.br/'],
  },
  {
    t: 'O pacote que a IA inventou', arq: 'terminal', lang: 'texto',
    pedido: 'A IA sugeriu uma biblioteca para validar CPF. Falta só instalar.',
    ia: 'Use o pacote valida-cpf-facil-br. É o mais popular para isso!',
    cod: `$ npm view valida-cpf-facil-br

valida-cpf-facil-br@1.0.0
descrição: valida CPF de forma fácil
»publicado: há 2 dias por usuario83921
repositório: não informado
»scripts.postinstall: node coletar.js

$ npm install valida-cpf-facil-br`,
    pistas: [
      ['Ver quantas pessoas usam', 'Downloads na semana: 41\nProjetos que dependem dele: 0'],
      ['Ler o arquivo coletar.js', 'Lê as variáveis de ambiente do computador\ne envia para um endereço externo.'],
    ],
    opcoes: ['É um pacote recente que executa código ao instalar', 'O nome do pacote é longo demais', 'Validar CPF em JavaScript é proibido', 'A versão 1.0.0 nunca funciona'],
    porque: 'IAs às vezes citam bibliotecas que não existem, e golpistas registram esses nomes. O postinstall roda sozinho durante a instalação, antes de você usar o pacote. E validar CPF cabe em uma função pequena.',
    depois: [['11:20', 'Instalação concluída, sem erros.'], ['11:20', 'coletar.js envia as chaves guardadas no seu computador.'], ['13:05', 'Alguém publica código com a sua conta.'], ['Dia 3', 'A nuvem cobra por servidores que você não criou.']],
    certo: `1. Procure o pacote no site oficial e veja idade, uso e repositório.
2. Prefira escrever o que é pequeno, como validar CPF.
3. Na dúvida: npm install --ignore-scripts
4. Já instalou? Troque as chaves guardadas nesse computador.`,
    regra: 'Pacote sugerido por IA só entra depois de conferido.',
    peca: 'Resolva sem biblioteca nova, se for simples. Se precisar de uma, indique o repositório oficial para eu conferir.',
    fonte: ['npm: scripts de instalação', 'https://docs.npmjs.com/cli/using-npm/scripts'],
  },
  {
    t: 'O código de seis números', arq: 'conversa', lang: 'texto',
    pedido: 'O suporte da empresa chamou você no meio do expediente.',
    ia: 'A pessoa sabe seu nome e seu setor. Parece mesmo ser da equipe.',
    cod: `Suporte: Oi! Aqui é o Caio, do suporte de TI.
Suporte: Vimos um erro na sua conta do setor financeiro.
Suporte: Já estou corrigindo, você não precisa fazer nada.
»Suporte: Vai chegar um código de 6 números. Me passa aqui?
»Suporte: É rapidinho, senão sua conta será bloqueada.`,
    pistas: [
      ['Ligar para o ramal oficial do suporte', '"Não há chamado aberto para você.\nNunca pedimos esse código."'],
      ['Ler a mensagem que trouxe o código', '482 913 é o seu código de acesso.\nNão compartilhe com ninguém.'],
    ],
    opcoes: ['O código permite entrar na conta, e ninguém pode pedir', 'O suporte só trabalha por e-mail', 'O código deveria ter 8 números', 'O suporte não disse o sobrenome'],
    porque: 'Se o código chegou, alguém já tem sua senha e está na tela de login agora. Falta só ele. Nome e setor se encontram em rede social. Quem é do suporte de verdade nunca precisa desse número.',
    depois: [['10:14', 'Você envia o código.'], ['10:14', 'A conta é aberta em outro computador.'], ['10:31', 'Um e-mail seu pede ao financeiro a troca de uma conta de pagamento.'], ['Dia 2', 'O dinheiro foi para o lugar errado.']],
    certo: `1. Não envie o código.
2. Encerre a conversa e ligue para o contato oficial.
3. Troque sua senha: alguém já a conhece.
4. Avise a equipe de segurança.`,
    regra: 'Código de acesso não se passa para ninguém. Se chegou sem você pedir, troque a senha.',
    peca: 'Onde houver suporte, prefira chave de acesso (passkey), que não tem código para ser repassado.',
    fonte: ['CERT.br: Cartilha de Segurança', 'https://cartilha.cert.br/'],
  },
  {
    t: 'Tudo no chat', arq: 'mensagem para a IA', lang: 'texto',
    pedido: 'Você vai pedir ajuda com um erro. A mensagem está pronta para enviar.',
    ia: 'Quanto mais contexto você me der, melhor eu ajudo!',
    cod: `Minha API em .NET não conecta no banco. Pode ajudar?

Erro: password authentication failed for user "loja"

Minha configuração:
Host=producao.loja.example;Database=loja
»Username=loja;Password=Exemplo-real-2026

E um registro que falha:
»Maria Souza, CPF 000.000.000-00, (11) 90000-0000`,
    pistas: [
      ['Ver o que a IA precisa para ajudar', 'Mensagem de erro: sim\nFormato da configuração: sim\nSenha verdadeira: não\nDados da cliente: não'],
      ['Ler a política da empresa', 'Dados de clientes e senhas não podem ser\nenviados a serviços não aprovados.'],
    ],
    opcoes: ['Envia uma senha real e dados de uma cliente', 'Mostrar a mensagem de erro é perigoso', 'Não se pode dizer que usa .NET', 'A pergunta está curta demais'],
    porque: 'O erro e o formato da configuração bastam. Senha e dados pessoais saem do seu controle ao serem enviados: podem ficar no histórico, em registros ou à vista de quem usa a mesma conta. Troque por valores falsos.',
    depois: [['16:00', 'A IA responde bem, e o erro é resolvido.'], ['Dia 12', 'Você compartilha o link da conversa com a equipe.'], ['Dia 12', 'A senha de produção e os dados da cliente vão junto.'], ['Dia 13', 'Troca de senha às pressas e um incidente de dados pessoais para apurar.']],
    certo: `Minha API em .NET não conecta no banco. Pode ajudar?

Erro: password authentication failed for user "USUARIO"

Minha configuração:
Host=SERVIDOR;Database=BANCO;Username=USUARIO;Password=SENHA

E um registro que falha:
Pessoa Teste, CPF 000.000.000-00`,
    regra: 'Antes de colar no chat, troque segredos e pessoas por exemplos.',
    peca: 'Vou enviar valores fictícios. Se precisar de alguma informação sensível, explique como eu mesmo posso conferir.',
    fonte: ['OWASP: gestão de segredos', 'https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html'],
  },
  {
    t: 'Uma senha com variações', arq: 'minhas senhas', lang: 'texto',
    pedido: 'Uma pessoa pediu à IA um jeito fácil de ter uma senha por site.',
    ia: 'Use uma senha base forte e mude só o final. Assim todas são diferentes!',
    cod: `Base: Girassol!82

»Loja:   Girassol!82loja
»E-mail: Girassol!82email
»Banco:  Girassol!82banco

Verificação em duas etapas: ativada no banco`,
    pistas: [
      ['Medir a força de uma das senhas', '15 letras, números e símbolo.\nDifícil de adivinhar sem nenhuma pista.'],
      ['Imaginar que a loja vazou', 'Senha vazada: Girassol!82loja\nPalpite para o e-mail: Girassol!82email'],
    ],
    opcoes: ['Se uma vazar, dá para deduzir as outras', 'Senha não pode ter nome de flor', 'O símbolo ! é proibido em bancos', 'Falta trocar todas uma vez por semana'],
    porque: 'O conselho é comum, mas não protege. Programas testam essas variações sozinhos assim que uma senha vaza. Um gerenciador cria e guarda senhas sem relação entre si, e você só decora uma. O e-mail merece mais cuidado, porque recupera todas as outras contas.',
    depois: [['Dia 1', 'A loja sofre um vazamento.'], ['Dia 3', 'Um programa testa variações da senha em outros sites.'], ['Dia 3', 'O e-mail abre com Girassol!82email.'], ['Dia 3', 'Pelo e-mail, as outras contas são recuperadas uma a uma.']],
    certo: `1. Use um gerenciador de senhas e deixe que ele crie cada uma.
2. Decore só a principal: uma frase longa, com várias palavras.
3. Ative a verificação em duas etapas também no e-mail.
4. Onde houver, prefira chave de acesso (passkey).`,
    regra: 'Senhas diferentes não podem seguir uma fórmula.',
    peca: 'Me ajude a escolher um gerenciador de senhas e a ordem das contas para trocar. (Nunca envie as senhas.)',
    fonte: ['CERT.br: Cartilha de Segurança', 'https://cartilha.cert.br/'],
  },
  {
    t: 'Atualize para assistir', arq: 'página aberta', lang: 'texto',
    pedido: 'Uma amiga mandou um vídeo. Ao abrir, a página mostrou isto.',
    ia: 'Manter o navegador atualizado é sempre uma boa prática de segurança.',
    cod: `videos-do-dia.example

Seu navegador está desatualizado.
Para assistir ao vídeo, instale a atualização.

»Baixar: atualizacao_navegador.exe
»Se o antivírus avisar, desative por alguns minutos.`,
    pistas: [
      ['Abrir "Sobre" no menu do navegador', 'O navegador está atualizado.'],
      ['Perguntar à amiga por outro meio', '"Não mandei nada! Acho que entraram na minha conta."'],
    ],
    opcoes: ['Atualização não vem de um site qualquer, e pede para desligar a proteção', 'Navegadores não precisam de atualização', 'Vídeos só abrem no celular', 'O arquivo deveria ser um .pdf'],
    porque: 'É um cavalo de Troia: um programa perigoso com aparência útil. Atualizar é mesmo importante, e por isso o golpe funciona. Mas quem atualiza o navegador é ele próprio, pelo menu. E nenhum programa honesto pede para desligar o antivírus.',
    depois: [['20:15', 'O arquivo é instalado. O vídeo não abre.'], ['20:16', 'As senhas salvas no navegador são copiadas.'], ['21:00', 'Sua conta envia o mesmo vídeo para todos os contatos.'], ['Dia 2', 'Três pessoas da família também instalam.']],
    certo: `1. Feche a página e não baixe nada.
2. Atualize pelo menu do navegador ou do sistema.
3. Avise sua amiga por outro meio.
4. Já instalou? Desconecte da internet, passe o antivírus e
   troque as senhas usando outro aparelho.`,
    regra: 'Atualização se faz no próprio programa, nunca por um aviso de site.',
    peca: 'Como confiro, pelo menu oficial, se este programa está atualizado?',
    fonte: ['CERT.br: Cartilha de Segurança', 'https://cartilha.cert.br/'],
  },
  {
    t: 'O Wi-Fi com nome conhecido', arq: 'redes disponíveis no aeroporto', lang: 'texto',
    pedido: 'Preciso de internet enquanto espero o voo.',
    ia: 'Conecte na rede do aeroporto com o sinal mais forte. É a mais rápida!',
    cod: `Aeroporto_WiFi             sinal médio
»Aeroporto_WiFi_Gratis      sinal muito forte, sem senha

Ao conectar na segunda, abre esta página:

Bem-vindo! Para liberar o acesso, entre com seu e-mail.
E-mail:
»Senha do e-mail:
Entrar`,
    pistas: [
      ['Perguntar no balcão de informações', 'A rede oficial é Aeroporto_WiFi.\nEla pede só o número do voo.'],
      ['Ver o endereço da página', 'http://acesso-liberado.example'],
    ],
    opcoes: ['A rede é falsa e quer a senha do seu e-mail', 'Redes sem senha sempre são mais lentas', 'O sinal forte gasta mais bateria', 'Falta aceitar os termos de uso'],
    porque: 'Qualquer pessoa pode criar uma rede com o nome que quiser, e o sinal é forte porque ela está perto. Nenhum Wi-Fi precisa da senha do seu e-mail. Confirme o nome com alguém do lugar, ou use a internet do celular.',
    depois: [['14:00', 'Você entra com e-mail e senha. A internet funciona.'], ['14:20', 'Alguém entra no seu e-mail, em outra cadeira.'], ['14:35', 'As senhas de outras contas são trocadas, uma por uma.'], ['16:00', 'Você pousa sem acesso ao banco nem às redes sociais.']],
    certo: `1. Pergunte o nome oficial da rede.
2. Não digite senha de outra conta para liberar o Wi-Fi.
3. Para banco e compras, prefira a internet do celular.
4. Já digitou? Troque a senha por outra rede e encerre as sessões abertas.`,
    regra: 'Nome de rede não prova nada. Wi-Fi não pede a senha do seu e-mail.',
    peca: 'Vou usar uma rede pública. Quais informações ela pode pedir, e o que devo evitar fazer enquanto estou nela?',
    fonte: ['CERT.br: cartilha de segurança', 'https://cartilha.cert.br/'],
  },
];
