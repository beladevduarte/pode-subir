// Golpes do dia a dia: a segunda parte da trilha de segurança na internet.
// Escrita para pessoas mais velhas: frases curtas, sem termo técnico e sem culpar quem caiu.
const CARTILHA = ['CERT.br: Cartilha de Segurança', 'https://cartilha.cert.br/'];
const BANCOS = ['Febraban: golpes e fraudes', 'https://portal.febraban.org.br/antifraude'];
const PIX = ['Banco Central: página do Pix', 'https://www.bcb.gov.br/estabilidadefinanceira/pix'];
const INSS = ['INSS: página oficial', 'https://www.gov.br/inss/pt-br'];

export default [
  {
    t: 'O filho com número novo', arq: 'conversa no WhatsApp', lang: 'texto',
    pedido: 'Chegou uma mensagem de um número desconhecido. A foto é do seu filho.',
    ia: 'A foto é dele e a mensagem é carinhosa. Pode ser ele mesmo.',
    cod: `Oi mãe, tudo bem? Meu celular quebrou.
Salva esse número novo, tá?
Mãe, preciso pagar uma conta hoje e meu banco está bloqueado.
»Consegue fazer um Pix de R$ 1.850? Amanhã eu devolvo.
»A chave é de um amigo: Marcos A. Pereira
»Não me liga, o microfone está ruim.`,
    pistas: [
      ['Ligar para o número antigo do seu filho', '"Oi, mãe! Meu celular está normal.\nNão mandei mensagem nenhuma."'],
      ['Olhar o nome de quem vai receber', 'Marcos A. Pereira\nVocê não conhece essa pessoa.'],
    ],
    opcoes: ['Pede dinheiro com pressa e não deixa você ligar', 'Filho nunca pede dinheiro para a mãe', 'A conta é cara demais', 'Todo número novo é de golpista'],
    porque: 'A foto dele está na internet, e qualquer pessoa pode copiar. Os sinais são outros: número novo, pressa, dinheiro para um desconhecido e uma desculpa para você não ligar. Uma ligação para o número antigo resolve a dúvida em um minuto.',
    depois: [['10:20', 'Você faz o Pix de R$ 1.850.'], ['10:24', 'A pessoa agradece e pede mais R$ 900.'], ['12:00', 'Seu filho liga do número de sempre e não sabe de nada.'], ['12:10', 'O banco é avisado, mas parte do dinheiro já saiu da outra conta.']],
    certo: `1. Pare. Não mande dinheiro agora.
2. Ligue para o número antigo do seu filho.
3. Se ele não atender, ligue para outra pessoa da família.
4. Já fez o Pix? Avise seu banco na mesma hora e peça
   a devolução por golpe. Depois, faça um boletim de ocorrência.`,
    regra: 'Pediram dinheiro por mensagem? Primeiro ouça a voz da pessoa, no número que você já tinha.',
    peca: 'Pessoal, se alguém pedir dinheiro em meu nome por mensagem, me liguem no número de sempre antes de fazer qualquer coisa.',
    fonte: PIX,
  },
  {
    t: 'A ligação do banco', arq: 'ligação recebida', lang: 'texto',
    pedido: 'O telefone tocou, e na tela apareceu o nome do seu banco.',
    ia: 'O nome do banco apareceu na tela, então a ligação é dele.',
    cod: `Boa tarde! Aqui é da central de segurança do seu banco.
Alguém tentou uma compra de R$ 3.200 no seu cartão.
A senhora reconhece essa compra?
Então precisamos proteger o seu dinheiro agora.
»Faça um Pix de todo o saldo para a sua conta segura.
»Não desligue e não conte para ninguém do banco.`,
    pistas: [
      ['Desligar e ligar para o número atrás do cartão', '"Não ligamos para você.\nNão existe compra suspeita nem conta segura."'],
      ['Olhar o extrato no aplicativo', 'Nenhuma compra de R$ 3.200.'],
    ],
    opcoes: ['Banco não pede para você transferir dinheiro para se proteger', 'Banco só liga de manhã', 'O valor da compra é alto demais', 'Faltou dizer o nome do gerente'],
    porque: 'Golpistas conseguem fazer aparecer na tela o nome e o número do banco. Também podem saber seu nome e parte dos seus dados. O que entrega o golpe é o pedido: "conta segura" não existe. E quem pede segredo não quer que alguém avise você.',
    depois: [['15:02', 'Você transfere o saldo para a "conta segura".'], ['15:05', 'A ligação cai.'], ['15:20', 'O dinheiro já foi dividido entre várias contas.'], ['Dia 2', 'O banco analisa o caso. Nem sempre dá para recuperar tudo.']],
    certo: `1. Desligue, mesmo que insistam. Não é falta de educação.
2. Espere alguns minutos, ou use outro telefone.
3. Ligue para o número que está atrás do seu cartão.
4. Já transferiu? Diga ao banco que foi golpe e peça a
   devolução do Pix. O quanto antes, melhor.`,
    regra: 'Banco não pede senha, não pede Pix e não tem "conta segura". Desligue e ligue você.',
    peca: 'Aviso importante: banco nunca pede para transferir dinheiro para uma conta segura. Se ligarem assim, desliguem e liguem para o número do cartão.',
    fonte: BANCOS,
  },
  {
    t: 'O motoboy do cartão', arq: 'ligação recebida', lang: 'texto',
    pedido: 'Ligaram dizendo que seu cartão foi clonado e que vão resolver tudo sem você sair de casa.',
    ia: 'Que atendimento bom! Cortar o cartão ao meio deixa tudo seguro.',
    cod: `Seu cartão foi clonado, mas já estamos resolvendo.
Para a sua segurança, corte o cartão ao meio.
»Digite a sua senha no telefone para cancelar.
»Um motoboy do banco vai buscar o cartão cortado.
Ele leva um crachá e um protocolo: 48213.
Seu cartão novo chega em cinco dias.`,
    pistas: [
      ['Ligar para o número atrás do cartão', '"Nunca buscamos cartão na casa de ninguém.\nSeu cartão está normal."'],
      ['Olhar o cartão cortado', 'O chip continua inteiro.\nCom ele e a senha, o cartão ainda funciona.'],
    ],
    opcoes: ['Banco não busca cartão em casa nem pede a senha', 'Cartão só pode ser cortado na agência', 'Motoboy não trabalha para bancos à tarde', 'O protocolo deveria ter mais números'],
    porque: 'Cortar o cartão parece seguro, mas o chip fica inteiro e ainda funciona. A senha digitada no telefone fica com o golpista. Crachá e protocolo são fáceis de inventar. Nenhum banco manda alguém buscar cartão, nem inteiro nem cortado.',
    depois: [['16:00', 'O motoboy leva o cartão cortado em um envelope.'], ['16:40', 'Começam os saques e as compras com a sua senha.'], ['19:00', 'Você percebe pelo extrato.'], ['Dia 2', 'Cartão bloqueado e compras contestadas no banco.']],
    certo: `1. Não digite a senha. Desligue.
2. Não entregue o cartão a ninguém, nem cortado.
3. Se quiser cancelar, ligue para o número atrás do cartão.
4. Para jogar fora, corte também o chip.
5. Já entregou? Bloqueie o cartão agora e faça um boletim
   de ocorrência.`,
    regra: 'Cartão não se entrega, nem cortado. Senha não se fala nem se digita em ligação.',
    peca: 'Gente, banco não manda motoboy buscar cartão. Se aparecer alguém no portão, não entreguem nada e me liguem.',
    fonte: BANCOS,
  },
  {
    t: 'A prova de vida por telefone', arq: 'conversa no WhatsApp', lang: 'texto',
    pedido: 'Você recebe aposentadoria, e chegou esta mensagem.',
    ia: 'A prova de vida existe mesmo. É melhor resolver logo.',
    cod: `INSS Atendimento
Prezado beneficiário, sua prova de vida está pendente.
»Seu pagamento será bloqueado HOJE às 18h.
Para evitar o bloqueio, responda com:
»1. Foto da frente e do verso do seu documento
»2. Uma foto do seu rosto segurando o documento`,
    pistas: [
      ['Ligar para o 135, o telefone do INSS', '"Sua prova de vida está em dia.\nNão pedimos foto por mensagem."'],
      ['Abrir o aplicativo Meu INSS', 'Prova de vida: confirmada.\nBenefício: ativo.'],
    ],
    opcoes: ['O INSS não pede foto de documento nem do rosto por mensagem', 'A prova de vida deixou de existir', 'O INSS só manda cartas', 'O horário do bloqueio está errado'],
    porque: 'A prova de vida existe, e por isso o golpe convence. Mas ela costuma ser feita de forma automática, cruzando dados do governo. O governo pode até mandar um aviso, mas quem resolve é você, pelo aplicativo Meu INSS ou pelo 135. Com a foto do seu rosto e do documento, alguém pode abrir conta e pedir empréstimo em seu nome.',
    depois: [['17:10', 'Você envia as fotos.'], ['Dia 2', 'Abrem uma conta em seu nome.'], ['Dia 4', 'Pedem um empréstimo com desconto na sua aposentadoria.'], ['Mês seguinte', 'O pagamento vem menor, e você não sabe por quê.']],
    certo: `1. Não responda e não envie fotos.
2. Ligue para o 135 ou abra o Meu INSS.
3. No Meu INSS, veja se há empréstimo que você não pediu.
4. Já enviou as fotos? Avise o INSS pelo 135 e o seu banco,
   e faça um boletim de ocorrência.`,
    regra: 'Assunto do INSS se resolve no 135 ou no Meu INSS. Nunca por foto em mensagem.',
    peca: 'Se chegar mensagem do INSS pedindo foto, não respondam. O telefone certo é o 135, e a ligação é você quem faz.',
    fonte: INSS,
  },
  {
    t: 'O recado da farmácia', arq: 'mensagem recebida', lang: 'texto',
    pedido: 'Ontem você encomendou um remédio no balcão da farmácia do bairro. Hoje chegou isto.',
    ia: 'Cuidado! Melhor nunca mais responder a nenhuma mensagem.',
    cod: `Farmácia Boa Esperança
Bom dia! O remédio que a senhora encomendou chegou.
Pode retirar no balcão até sábado, das 8h às 19h.
Traga a receita.
O pagamento é feito aqui na loja, na hora da retirada.`,
    pistas: [
      ['Comparar com o número no papel da farmácia', 'É o mesmo número que está na sacola.'],
      ['Procurar algum pedido estranho', 'Não há link.\nNão pede senha, código nem dinheiro adiantado.'],
    ],
    opcoes: ['Farmácia não pode mandar mensagem', 'Pedir a receita é sinal de golpe', 'O prazo até sábado é pressão', 'Faltou o nome do remédio'],
    porque: 'Você esperava o aviso, o número é o da sacola e não há link nem cobrança. O prazo é folgado, e tudo se resolve no balcão. Desconfiar é bom, mas o que importa é o que a mensagem pede. Esta não pede nada perigoso.',
    depois: [['Hoje', 'Você passa na farmácia com a receita.'], ['Hoje', 'Paga no balcão e leva o remédio.'], ['Amanhã', 'O tratamento segue sem atraso.']],
    regra: 'Olhe o que a mensagem pede. Sem link, sem senha e sem dinheiro adiantado, o risco é pequeno.',
    peca: 'Uma dica que aprendi: antes de se assustar com uma mensagem, veja o que ela pede. Se pedir dinheiro, senha ou código, pare e confira.',
    fonte: CARTILHA,
  },
  {
    t: 'O dinheiro que apareceu na conta', arq: 'ligação recebida', lang: 'texto',
    pedido: 'Caíram R$ 8.400 na sua conta, e você não pediu nada. Logo depois, ligaram.',
    ia: 'O dinheiro não é seu. O certo é devolver o quanto antes.',
    cod: `Bom dia! Houve um engano no nosso sistema.
Depositamos R$ 8.400 na sua conta por erro.
O senhor não vai ter nenhum prejuízo.
»É só devolver por Pix para esta chave: 000.000.000-00
»Precisa ser hoje, senão vão cobrar juros do senhor.`,
    pistas: [
      ['Perguntar ao banco de onde veio o dinheiro', 'É um empréstimo consignado feito em seu nome.\nSão 84 parcelas descontadas da aposentadoria.'],
      ['Ver de quem é a chave Pix', 'É de uma pessoa, e não de um banco.'],
    ],
    opcoes: ['É um empréstimo em seu nome, e o Pix iria para o golpista', 'Dinheiro na conta sempre é um presente', 'Todo depósito errado pode ser gasto', 'O valor deveria ser devolvido em dinheiro vivo'],
    porque: 'Fizeram um empréstimo com os seus dados. Se você mandar o Pix, o golpista fica com o dinheiro, e você fica com as parcelas. Devolver é certo, mas pelo caminho certo: com o banco que fez o empréstimo, por escrito e com protocolo.',
    depois: [['09:40', 'Você faz o Pix de R$ 8.400.'], ['Mês seguinte', 'A aposentadoria vem com o desconto da primeira parcela.'], ['Mês seguinte', 'O banco mostra um contrato que você nunca assinou.'], ['Depois', 'Começa a reclamação para cancelar a dívida.']],
    certo: `1. Não gaste o dinheiro e não devolva por Pix.
2. Pergunte ao seu banco de onde ele veio.
3. Reclame com o banco do empréstimo e anote o protocolo.
4. Avise o INSS pelo 135 e procure o Procon.
5. No Meu INSS, deixe os empréstimos bloqueados.`,
    regra: 'Dinheiro que você não pediu: não gaste e não devolva por Pix. Fale com o banco primeiro.',
    peca: 'Se cair um dinheiro estranho na conta de vocês, não devolvam para quem ligar. Pode ser um empréstimo feito no nome de vocês. Vamos juntos ao banco.',
    fonte: INSS,
  },
  {
    t: 'A causa ganha', arq: 'conversa no WhatsApp', lang: 'texto',
    pedido: 'Você tem um processo na Justiça há anos. Chegou esta mensagem com a foto da sua advogada.',
    ia: 'A pessoa sabe o número do processo. Só pode ser a sua advogada.',
    cod: `Dra. Helena Advocacia
Boa notícia! Ganhamos a sua causa!
O valor liberado é de R$ 47.300.
Número do processo: 0001234-00.2019
»Para liberar hoje, falta pagar a taxa de R$ 1.290.
»Faça o Pix no nome do contador: Rafael S. Lima
»Estou em audiência e não posso atender ligação.`,
    pistas: [
      ['Ligar para o telefone do escritório que você já tinha', '"Não fomos nós. Seu processo ainda não terminou."'],
      ['Conferir a advogada no site da OAB', 'A advogada existe, mas não confirmou\nque está falando com você.'],
    ],
    opcoes: ['Cobra uma taxa para liberar dinheiro e evita ligação', 'Processo na Justiça nunca paga nada', 'Advogada não usa WhatsApp', 'O valor da causa é baixo demais'],
    porque: 'Muitos processos podem ser consultados por qualquer pessoa. Por isso o golpista sabe o número, o seu nome e o da advogada. Desconfie de pagar para receber, do Pix em nome de outra pessoa e da desculpa para não falar por telefone.',
    depois: [['11:00', 'Você paga a taxa de R$ 1.290.'], ['11:30', 'Aparece outra taxa, de R$ 2.100.'], ['14:00', 'O número some.'], ['Dia 2', 'A advogada de verdade explica que o processo continua.']],
    certo: `1. Não pague nada.
2. Ligue para o escritório no telefone que você já tinha,
   ou vá até lá.
3. Na dúvida, confira em confirmadv.oab.org.br.
4. Já pagou? Avise o banco na hora e faça um boletim de
   ocorrência. Guarde as mensagens.`,
    regra: 'Pediram Pix para liberar dinheiro de processo? Não pague. Confirme no telefone que você já tinha.',
    peca: 'Se alguém disser que ganhamos um processo e pedir uma taxa, é golpe. Antes de pagar, me chamem para ligarmos juntos para o escritório.',
    fonte: ['OAB: ConfirmADV', 'https://confirmadv.oab.org.br/'],
  },
  {
    t: 'A voz do neto', arq: 'ligação recebida', lang: 'texto',
    pedido: 'Um número desconhecido ligou. A voz é igual à do seu neto, e ele está chorando.',
    ia: 'É a voz dele. Voz não dá para imitar.',
    cod: `Vó? Vó, sou eu! Aconteceu uma coisa horrível.
Eu bati o carro e machuquei uma pessoa.
Vou passar para o moço que está me ajudando.
»Senhora, ele precisa de R$ 5.000 agora, por Pix.
»Não conte para os pais dele, senão ele vai preso.
»Fique na linha até terminar.`,
    pistas: [
      ['Desligar e ligar para o número do seu neto', '"Oi, vó! Estou no trabalho. Está tudo bem."'],
      ['Perguntar a palavra combinada da família', 'Silêncio.\nDepois: "Não dá tempo para isso, senhora!"'],
    ],
    opcoes: ['Voz pode ser imitada, e pedem segredo e dinheiro com urgência', 'Neto nunca liga para a avó', 'Acidente de carro não custa dinheiro', 'Pix não funciona durante uma ligação'],
    porque: 'Hoje, um programa de computador imita a voz de uma pessoa com poucos segundos de gravação, como um vídeo de rede social. O golpista conta com o seu susto e o seu carinho. Por isso ele pede segredo e não deixa desligar: um telefonema para o neto acaba com o golpe.',
    depois: [['18:00', 'Você faz o Pix, tremendo de susto.'], ['18:10', 'Pedem mais R$ 3.000 para "o hospital".'], ['18:25', 'Sua filha chega em casa. O neto está bem.'], ['18:30', 'Vocês avisam o banco e pedem a devolução.']],
    certo: `1. Respire e desligue. Você pode ligar de volta.
2. Ligue para o seu neto, no número de sempre.
3. Não conseguiu? Ligue para os pais dele.
4. Combine hoje uma palavra secreta com a família.
   Quem pedir ajuda precisa dizer essa palavra.`,
    regra: 'Voz conhecida não é prova. Desligue e ligue para a pessoa.',
    peca: 'Família, vamos combinar uma palavra secreta. Se alguém ligar pedindo ajuda ou dinheiro, precisa dizer a palavra. Não escrevam aqui: combinamos pessoalmente.',
    fonte: CARTILHA,
  },
  {
    t: 'O médico do vídeo', arq: 'vídeo na rede social', lang: 'texto',
    pedido: 'Apareceu um vídeo de um médico famoso da televisão falando de dor no joelho.',
    ia: 'Ele é médico e muito conhecido. O remédio deve funcionar.',
    cod: `"Eu sou médico há 30 anos e vou contar um segredo.
As farmácias não querem que você saiba disto.
»Estas gotas naturais acabam com a dor em 7 dias.
»Pode parar com os outros remédios."
»Só hoje: 5 frascos por R$ 197. Restam 12 unidades.
Toque no botão e pague por Pix.`,
    pistas: [
      ['Procurar o vídeo na página oficial do médico', '"Estão usando minha imagem.\nEu não vendo remédio nenhum."'],
      ['Perguntar ao farmacêutico do bairro', '"Esse produto não tem registro na Anvisa.\nE não pare seus remédios!"'],
    ],
    opcoes: ['O vídeo pode ser falso, e manda parar o tratamento', 'Médico não pode aparecer em vídeo', 'Remédio natural é sempre proibido', 'Cinco frascos são poucos para a dor'],
    porque: 'Já é possível fabricar um vídeo em que uma pessoa famosa fala o que nunca disse. Promessa de cura rápida, "segredo" e poucas unidades são truques de venda. O maior perigo é parar o remédio que você precisa. Quem decide isso é o médico que conhece você.',
    depois: [['Dia 1', 'Você paga R$ 197.'], ['Dia 10', 'Chega um frasco sem bula, ou não chega nada.'], ['Dia 15', 'Sem o remédio de sempre, a pressão sobe.'], ['Dia 16', 'Você precisa ir ao pronto atendimento.']],
    certo: `1. Não compre e não pare nenhum remédio.
2. Mostre o vídeo na farmácia ou no posto de saúde.
3. Remédio de verdade tem registro na Anvisa e bula.
4. Já tomou? Leve o frasco e fale com seu médico.`,
    regra: 'Famoso em vídeo não é receita. Antes de tomar ou parar um remédio, fale com seu médico.',
    peca: 'Cuidado com vídeo de médico famoso vendendo remédio: pode ser montagem. Perguntem na farmácia ou no posto antes de comprar.',
    fonte: ['Anvisa: página oficial', 'https://www.gov.br/anvisa/pt-br'],
  },
  {
    t: 'Uma amizade pela internet', arq: 'conversa de três meses', lang: 'texto',
    pedido: 'Vocês conversam todo dia há três meses, mas nunca se viram.',
    ia: 'Três meses de conversa mostram que a pessoa é de confiança.',
    cod: `Bom dia, meu amor! Dormiu bem?
Você é a melhor coisa que me aconteceu.
Tenho uma surpresa: mandei um presente para você!
»Só que ele ficou preso na alfândega.
»Precisa pagar R$ 2.700 para liberar. Eu devolvo aí.
»Minha câmera quebrou, não consigo fazer vídeo.
Não conte para sua família, eles não entenderiam.`,
    pistas: [
      ['Procurar a foto da pessoa na internet', 'A mesma foto aparece em outros perfis,\ncom nomes diferentes.'],
      ['Contar a história para uma amiga', '"Pediram dinheiro igualzinho para a minha prima."'],
    ],
    opcoes: ['Nunca aparece ao vivo, pede dinheiro e quer segredo', 'Não se pode fazer amizade na internet', 'Presente não passa pela alfândega', 'Três meses é cedo para um apelido carinhoso'],
    porque: 'O golpista investe tempo, carinho e atenção antes de pedir dinheiro. O sentimento de quem recebe é verdadeiro, e não há vergonha nisso. Os sinais são três: nunca aparece ao vivo, surge uma emergência que custa dinheiro e a família não pode saber.',
    depois: [['Semana 1', 'Você paga R$ 2.700.'], ['Semana 2', 'Surge uma multa. Depois, um problema de saúde.'], ['Mês 3', 'Já foram R$ 19.000.'], ['Mês 4', 'O perfil desaparece.']],
    certo: `1. Não mande dinheiro para quem você nunca encontrou.
2. Peça uma chamada de vídeo. Veja quais são as desculpas.
3. Conte para alguém em quem você confia.
4. Já mandou? Avise o banco, guarde as conversas e faça um
   boletim de ocorrência. Você não tem culpa.`,
    regra: 'Quem gosta de você não pede dinheiro nem segredo.',
    peca: 'Se alguém que vocês conheceram pela internet pedir dinheiro, falem comigo antes. Prometo ouvir sem julgar.',
    fonte: CARTILHA,
  },
  {
    t: 'O Pix que veio por engano', arq: 'conversa no WhatsApp', lang: 'texto',
    pedido: 'Entrou um Pix de R$ 600 de uma pessoa que você não conhece. Logo chegou esta mensagem.',
    ia: 'Devolver é o certo. Mande para a chave que a pessoa pediu.',
    cod: `Oi, desculpe incomodar!
Fiz um Pix errado, de R$ 600, e caiu na sua conta.
É o dinheiro do aluguel, estou desesperada.
»Pode devolver nesta outra chave? 11 90000-0000
»A minha conta antiga está com problema.`,
    pistas: [
      ['Abrir o extrato no aplicativo do banco', 'O Pix de R$ 600 entrou mesmo.\nQuem mandou: Joana P. Alves'],
      ['Ver de quem é a outra chave', 'Bruno T. Rocha\nNão é a pessoa que mandou o dinheiro.'],
    ],
    opcoes: ['A devolução iria para outra pessoa, e não para quem mandou', 'Pix por engano nunca acontece', 'Dinheiro que entra na conta é seu', 'R$ 600 é pouco para um aluguel'],
    porque: 'O dinheiro entrou de verdade, e devolver é correto. O problema é o caminho. Você manda para a outra chave, e a pessoa ainda reclama no banco dizendo que caiu em golpe. Aí o valor pode sair da sua conta de novo. O botão de devolver, no próprio Pix recebido, manda de volta para a conta certa.',
    depois: [['13:00', 'Você manda R$ 600 para a outra chave.'], ['13:30', 'A pessoa pede ao banco a devolução do primeiro Pix.'], ['Dias depois', 'O valor é bloqueado na sua conta.'], ['No fim', 'Você pode ficar sem R$ 600 que eram seus.']],
    certo: `1. Confira no extrato se o dinheiro entrou mesmo.
2. Abra esse Pix no aplicativo do banco.
3. Use a opção de devolver que aparece nele.
4. Não mande para outra chave, mesmo que insistam.
5. Na dúvida, ligue para o banco antes.`,
    regra: 'Para devolver um Pix, use o botão de devolver no próprio Pix. Nunca outra chave.',
    peca: 'Se cair um Pix por engano na conta de vocês, não mandem para outra chave. Abram o Pix no aplicativo do banco e usem a opção de devolver.',
    fonte: PIX,
  },
  {
    t: 'O aplicativo que ajuda', arq: 'ligação recebida', lang: 'texto',
    pedido: 'Você estava com dificuldade no aplicativo do banco. Uma pessoa ligou oferecendo ajuda.',
    ia: 'Que sorte! Assim a pessoa vê a sua tela e resolve mais rápido.',
    cod: `Olá! Sou do suporte do aplicativo do seu banco.
Vi que o senhor está com dificuldade para entrar.
»Baixe este aplicativo de ajuda e me diga o número da tela.
»Agora abra o banco e digite a sua senha.
»Vai aparecer uma tela preta. Não mexa no celular.`,
    pistas: [
      ['Ler o que o aplicativo pede', 'Ver tudo o que aparece na sua tela.\nMexer no celular no seu lugar.'],
      ['Ligar para o número atrás do cartão', '"Não pedimos para instalar programa de ajuda.\nDesligue o celular, por favor."'],
    ],
    opcoes: ['O aplicativo deixa outra pessoa mexer no seu celular', 'Aplicativo de banco não precisa de suporte', 'Tela preta gasta muita bateria', 'Só jovens podem instalar aplicativos'],
    porque: 'Esse tipo de aplicativo mostra a sua tela para outra pessoa e deixa que ela toque no seu lugar. A tela preta serve para esconder o que está sendo feito. Quando você precisa de ajuda, quem liga é você, ou então vá à agência.',
    depois: [['10:00', 'Você instala o aplicativo e digita a senha.'], ['10:03', 'A tela fica preta.'], ['10:05', 'Fazem um empréstimo e três transferências.'], ['10:20', 'A tela volta ao normal, com a conta vazia.']],
    certo: `1. Desligue e não instale nada.
2. Peça ajuda a alguém de confiança ou vá à agência.
3. Já instalou? Desligue o celular na hora.
4. De outro telefone, ligue para o banco e bloqueie a conta.
5. Só ligue o celular de novo com alguém para remover o
   aplicativo.`,
    regra: 'Quem ligou oferecendo ajuda não pode ver a sua tela. Ajuda de verdade é você quem procura.',
    peca: 'Se alguém ligar oferecendo ajuda com o celular, não instalem nada. Me chamem que eu ajudo pessoalmente.',
    fonte: BANCOS,
  },
  {
    t: 'A conta de luz', arq: 'tela de pagamento do banco', lang: 'texto',
    pedido: 'A conta de luz chegou pelo correio, como todo mês. Você leu o código de barras no aplicativo do banco.',
    ia: 'Todo boleto pode ser falso. Melhor não pagar a luz este mês.',
    cod: `Confira antes de pagar

Quem recebe: Companhia de Energia do Vale
Valor: R$ 148,60
Vencimento: dia 20
Pagador: seu nome completo

Confirmar o pagamento?`,
    pistas: [
      ['Comparar com a conta do mês passado', 'Mesma empresa.\nValor parecido: R$ 141,20.'],
      ['Comparar a tela com o papel', 'O valor, o vencimento e o nome da empresa\nsão iguais.'],
    ],
    opcoes: ['Conta de luz só se paga na lotérica', 'O valor mudou em relação ao mês passado', 'Aparecer o seu nome é sinal de golpe', 'Faltou pedir a sua senha por telefone'],
    porque: 'Você fez a parte mais importante: olhou quem recebe antes de confirmar. A empresa é a certa, e o valor e a data batem com o papel. Em um boleto falso, costuma aparecer nessa tela o nome de uma pessoa ou de uma empresa estranha.',
    depois: [['Dia 18', 'Você confirma o pagamento.'], ['Dia 19', 'A conta aparece como paga.'], ['Dia 20', 'A luz segue ligada, sem multa.']],
    regra: 'Antes de confirmar, leia quem recebe. Se o nome for estranho, não pague.',
    peca: 'Dica para pagar conta: antes de confirmar, leiam o nome de quem vai receber. Se não for a empresa certa, parem e me liguem.',
    fonte: CARTILHA,
  },
];
