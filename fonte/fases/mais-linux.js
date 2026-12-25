const PASTAS = {
  '/': '1,1G  /usr\n38G   /var\n240M  /home\n12M   /etc',
  '/var': '36G   /var/log\n1,6G  /var/lib\n300M  /var/cache',
  '/var/log': '35G   /var/log/loja\n600M  /var/log/journal\n40M   /var/log/nginx',
  '/var/log/loja': '35G   /var/log/loja/debug.log\n12M   /var/log/loja/app.log',
};

export default [
  {
    t: 'O disco que encheu sozinho', arq: 'terminal do servidor',
    objetivo: 'O site parou porque o disco está cheio. Ache o arquivo culpado e esvazie.',
    cena: 'O terminal aceita: df -h, que mostra o espaço livre; du -sh PASTA/*, que mostra o tamanho do que há dentro; e truncate -s 0 ARQUIVO, que esvazia um arquivo.',
    campo: 'Comando', linhas: 1, inicial: 'df -h', rotulo: 'O que será executado',
    previa: v => `$ ${v}`,
    testa(v) {
      const c = v.trim().replace(/\s+/g, ' ').replace(/^sudo /, '');
      if (c === 'df -h') return { resposta: 'Sist. Arq.   Tam.  Usado  Disp.  Uso%  Montado em\n/dev/sda1    40G   40G    0      100%  /' };
      const du = c.match(/^du -(?:sh|hs) (\/[\w/]*?)\/?\*$/);
      if (du) return { resposta: PASTAS[du[1] || '/'] || 'Nada grande nessa pasta. Volte e siga o maior número.' };
      const t = c.match(/^truncate -s 0 (\S+)$/);
      if (t?.[1] === '/var/log/loja/debug.log') return { ok: true, resposta: 'Arquivo esvaziado.\n/dev/sda1    40G   5,0G   35G    13%   /\nO site voltou.' };
      if (t) return { resposta: 'Esse arquivo não é o que está enchendo o disco. Confira antes de esvaziar.' };
      if (/^rm /.test(c)) return { resposta: 'Cuidado: se o programa ainda está com o arquivo aberto, apagar não devolve o espaço.\nEsvazie com truncate -s 0.' };
      return { resposta: 'Comandos: df -h, du -sh PASTA/* e truncate -s 0 ARQUIVO' };
    },
    solucao: 'truncate -s 0 /var/log/loja/debug.log',
    dicas: ['Comece pela raiz, com du -sh /*, e siga sempre a maior pasta.', 'O caminho é /var, depois /var/log, depois /var/log/loja. Esvazie o debug.log.'],
    venceu: 'O site voltou. E na semana que vem?', titulo: 'Disco liberado',
    opcoes: ['Desligar o log de depuração e configurar o rodízio dos arquivos', 'Comprar um disco maior', 'Esvaziar o arquivo à mão toda sexta', 'Apagar a pasta /var/log inteira'],
    porque: 'Alguém ligou o log detalhado para investigar algo e esqueceu. Sem rodízio, um arquivo cresce até ocupar tudo, e então nem o banco consegue gravar. O logrotate guarda alguns dias, comprime e descarta o resto. Um alerta em 80% avisa antes.',
    certo: `# /etc/logrotate.d/loja
/var/log/loja/*.log {
    daily
    rotate 7
    maxsize 200M
    compress
    missingok
    copytruncate
}`,
    lang: 'sh', palavra: 'Uma configuração melhor',
    regra: 'Todo arquivo que só cresce precisa de um limite.',
    peca: 'Configure o rodízio destes logs e um alerta para quando o disco passar de 80%.',
    fonte: ['Manual do logrotate', 'https://man7.org/linux/man-pages/man8/logrotate.8.html'],
  },
  {
    t: 'Ordenar até sumir', arq: 'limpar-lista.sh', lang: 'sh',
    pedido: 'Ordenar a lista de e-mails e tirar os repetidos.',
    ia: 'Uma linha só! Lê o arquivo, ordena e grava no lugar.',
    cod: `#!/usr/bin/env bash
set -euo pipefail

cd /srv/newsletter
»sort -u emails.txt > emails.txt
wc -l emails.txt`,
    pistas: [
      ['Rodar com uma cópia de 3 linhas', '0 emails.txt'],
      ['Trocar o destino para novo.txt', '3 emails.txt\n2 novo.txt'],
    ],
    opcoes: ['O > esvazia o arquivo antes de o sort ler', 'sort não aceita e-mails', 'Falta o comando uniq', 'wc -l apaga as linhas'],
    porque: 'O shell prepara o destino antes de iniciar o programa, e preparar com > significa esvaziar. Quando o sort abre o arquivo, já não há nada. O set -e não ajuda, porque nenhum comando falhou. O próprio sort tem a opção -o, que grava no mesmo arquivo com segurança.',
    depois: [['09:00', 'O script roda sem erro.'], ['09:01', 'A lista de 48 mil e-mails está vazia.'], ['09:30', 'O último backup é de dois meses atrás.']],
    certo: `cp emails.txt emails.antes.txt
sort -u -o emails.txt emails.txt
wc -l emails.antes.txt emails.txt`,
    regra: 'Nunca use o mesmo arquivo como entrada e destino do >.',
    peca: 'Grave em arquivo temporário, confira a quantidade de linhas e só então substitua o original.',
    fonte: ['GNU Coreutils: sort', 'https://www.gnu.org/software/coreutils/manual/html_node/sort-invocation.html'],
  },
  {
    t: 'A ordem do find', arq: 'limpar-logs.sh', lang: 'sh',
    pedido: 'Apagar logs com mais de 30 dias.',
    ia: 'O find faz isso em uma linha, sem laço.',
    cod: `#!/usr/bin/env bash
set -euo pipefail

»find /srv/loja -delete -name '*.log' -mtime +30`,
    pistas: [
      ['Rodar em uma pasta de teste com 1 log e 3 fotos', 'Restaram 0 arquivos.'],
      ['Trocar -delete por -print', 'Lista todos os arquivos, inclusive as fotos.'],
    ],
    opcoes: ['O -delete vem antes dos filtros e apaga tudo', 'mtime conta em horas', 'O asterisco deveria estar sem aspas', 'find não entra em subpastas'],
    porque: 'O find avalia as expressões da esquerda para a direita. Aqui, para cada arquivo, a primeira ordem é apagar, e o filtro só vem depois. Coloque -delete no fim e, antes de usar, troque por -print para ver a lista.',
    depois: [['03:00', 'A limpeza da madrugada roda.'], ['03:00', 'Fotos, contratos e o próprio sistema são apagados.'], ['08:00', 'A loja abre com erro em todas as páginas.']],
    certo: `# 1. veja a lista
find /srv/loja/logs -type f -name '*.log' -mtime +30 -print

# 2. confira e só então apague
find /srv/loja/logs -type f -name '*.log' -mtime +30 -delete`,
    regra: 'Antes de apagar por filtro, liste com o mesmo filtro.',
    peca: 'Mostre primeiro a versão que só lista e explique a ordem de cada parte do comando.',
    fonte: ['Manual do find', 'https://man7.org/linux/man-pages/man1/find.1.html'],
  },
  {
    t: 'A pasta que não existia', arq: 'publicar.sh', lang: 'sh',
    pedido: 'Limpar a pasta do site e copiar a versão nova.',
    ia: 'Entra na pasta, limpa e copia. Direto ao ponto.',
    cod: `#!/usr/bin/env bash

»cd /var/www/loja-nova
»rm -rf ./*
cp -r /tmp/pacote/* .
echo "Publicado"`,
    pistas: [
      ['Rodar no servidor antigo', 'Publicado'],
      ['Rodar no servidor novo, a partir de /home/ana', 'cd: /var/www/loja-nova: No such file or directory\nPublicado'],
    ],
    opcoes: ['Se o cd falhar, o rm apaga a pasta onde você estava', 'rm não aceita ./*', 'cp deveria vir antes do cd', 'Falta sudo no echo'],
    porque: 'Por padrão, o shell mostra o erro e segue para a próxima linha. O cd falhou, a pasta atual continuou a mesma, e o rm limpou o lugar errado. No fim, o script ainda disse que deu certo.',
    depois: [['17:40', 'O script roda no servidor novo.'], ['17:40', 'A pasta pessoal de quem publicou é apagada.'], ['17:41', 'A tela mostra "Publicado".']],
    certo: `#!/usr/bin/env bash
set -euo pipefail

destino=/var/www/loja-nova
test -d "$destino"

rsync -a --delete /tmp/pacote/ "$destino/"
echo "Publicado"`,
    regra: 'Comece o script com set -euo pipefail e use caminhos completos.',
    peca: 'Faça o script parar no primeiro erro e teste em uma máquina onde a pasta não existe.',
    fonte: ['Manual do Bash: set', 'https://www.gnu.org/software/bash/manual/html_node/The-Set-Builtin.html'],
  },
  {
    t: 'Funciona no meu terminal', arq: 'crontab', lang: 'sh',
    pedido: 'Fazer o relatório todo dia às 6h.',
    ia: 'Testei o comando no terminal e funcionou. Agendei igual.',
    cod: `# min hora dia mês semana  comando
»0 6 * * * cd ~/relatorios && node gerar.js > saida.txt`,
    pistas: [
      ['Rodar o comando no terminal', 'Relatório gerado: 212 linhas'],
      ['Rodar com o ambiente do cron', 'PATH=/usr/bin:/bin\n/bin/sh: node: not found'],
    ],
    opcoes: ['O cron tem um ambiente mínimo e não encontra o node, e o erro se perde', 'O cron não roda antes das 8h', 'cd não funciona com &&', 'O dia da semana deveria ser 7'],
    porque: 'Seu terminal carrega configurações que o cron não carrega, como o caminho dos programas. E o > guardou só a saída normal: a mensagem de erro foi para outro lugar. Use o caminho completo e registre também os erros.',
    depois: [['Dia 1', 'Tarefa agendada.'], ['Dia 2', 'saida.txt existe, mas está vazio.'], ['Dia 25', 'Alguém pede o relatório do mês.'], ['Dia 25', 'Não há nenhum.']],
    certo: `PATH=/usr/local/bin:/usr/bin:/bin
0 6 * * * cd /home/loja/relatorios && node gerar.js > saida.txt 2>> erros.log`,
    regra: 'Tarefa agendada se testa no ambiente do agendador.',
    peca: 'Defina o PATH, registre os erros e avise alguém quando o relatório não sair.',
    fonte: ['Manual do crontab', 'https://man7.org/linux/man-pages/man5/crontab.5.html'],
  },
  {
    t: 'Trancou a porta por fora', arq: 'firewall.sh', lang: 'sh',
    pedido: 'Ativar o firewall do servidor, que você acessa por SSH.',
    ia: 'Bloqueio tudo por padrão e libero só o site. Bem seguro!',
    cod: `#!/usr/bin/env bash
set -euo pipefail

ufw default deny incoming
ufw default allow outgoing
ufw allow 80/tcp
ufw allow 443/tcp
»ufw --force enable`,
    pistas: [
      ['Listar as portas em uso', '22   sshd   (sua conexão)\n80   nginx\n443  nginx'],
      ['Aplicar em uma máquina de teste', 'Site: ok\nNova conexão SSH: tempo esgotado'],
    ],
    opcoes: ['Ativa o bloqueio sem liberar o SSH, e você perde o acesso', 'A porta 443 não precisa ser aberta', 'deny incoming bloqueia também a saída', 'O firewall deveria ficar no navegador'],
    porque: 'Bloquear tudo e liberar o necessário é o certo. Só que o SSH também é necessário, e é por ele que você entra. A sessão atual pode até continuar aberta, mas a próxima não conecta. Libere antes, de preferência só para o seu endereço, e teste em outra janela.',
    depois: [['18:00', 'O firewall é ativado. O site funciona.'], ['18:05', 'Você fecha o terminal.'], ['22:00', 'O site cai, e ninguém consegue entrar no servidor.'], ['02:00', 'O acesso volta pelo console do provedor.']],
    certo: `ufw default deny incoming
ufw default allow outgoing
ufw allow from 203.0.113.20 to any port 22 proto tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable
# mantenha esta janela aberta e teste o SSH em outra`,
    regra: 'Antes de trancar, confira se a sua entrada continua aberta.',
    peca: 'Inclua o SSH nas regras e diga como desfazer se eu perder o acesso.',
    fonte: ['Ubuntu: firewall', 'https://documentation.ubuntu.com/server/how-to/security/firewalls/'],
  },
  {
    t: 'A senha na vitrine', arq: 'backup.sh', lang: 'sh',
    pedido: 'Fazer backup do banco toda noite.',
    ia: 'A senha vem de uma variável, então não está escrita no script.',
    cod: `#!/usr/bin/env bash
set -euo pipefail

source /etc/loja/banco.env

»mysqldump --user=backup --password="$BANCO_SENHA" loja \\
    | gzip > /srv/backup/loja.sql.gz`,
    pistas: [
      ['Procurar a senha no script', 'Nenhum resultado.'],
      ['Listar processos com outra conta, durante o backup', 'backup  9112  mysqldump --user=backup --password=Senha-de-exemplo loja'],
    ],
    opcoes: ['A senha aparece na lista de processos do servidor', 'gzip não funciona com banco de dados', 'source apaga a variável depois do uso', 'O usuário deveria ser root'],
    porque: 'Os argumentos de um comando ficam na lista de processos, que qualquer conta do servidor costuma poder ler. Alguns programas tentam esconder, mas sobra um instante de exposição. Passe segredos por um arquivo com permissão restrita.',
    depois: [['Dia 1', 'Backup funcionando.'], ['Dia 50', 'Um site vizinho no mesmo servidor é invadido.'], ['Dia 50', 'O invasor lista os processos à noite e lê a senha do banco.']],
    certo: `# /etc/loja/backup.cnf, com chmod 600 e dono backup
# [client]
# user=backup
# password=...

mysqldump --defaults-extra-file=/etc/loja/backup.cnf loja \\
    | gzip > /srv/backup/loja.sql.gz`,
    regra: 'Segredo não vai na linha de comando.',
    peca: 'Passe a senha por arquivo com permissão 600 e mostre como conferir se ela não aparece no ps.',
    fonte: ['MySQL: cuidados com senhas', 'https://dev.mysql.com/doc/refman/8.4/en/password-security-user.html'],
  },
  {
    t: 'A faxina garantida', arq: 'converter.sh', lang: 'sh',
    pedido: 'Converter um arquivo usando uma pasta temporária, sem deixar lixo.',
    ia: 'Esse trap no começo apaga a pasta antes de usar. Está errado.',
    cod: `#!/usr/bin/env bash
set -euo pipefail

pasta=$(mktemp -d)
trap 'rm -rf -- "$pasta"' EXIT

tar -xzf "$1" -C "$pasta"
./converter "$pasta" > resultado.csv`,
    pistas: [
      ['Rodar com um arquivo válido', 'resultado.csv criado\nPastas temporárias restantes: 0'],
      ['Rodar com um arquivo corrompido', 'tar: Unexpected EOF in archive\nPastas temporárias restantes: 0'],
    ],
    opcoes: ['O trap apaga a pasta antes de ela ser usada', 'mktemp pode devolver uma pasta de outra pessoa', 'As aspas em "$1" impedem nomes com espaço', 'Falta apagar resultado.csv no final'],
    porque: 'O trap não executa na hora: ele registra o que fazer quando o script terminar, com sucesso ou com erro. O mktemp cria uma pasta nova e exclusiva, e as aspas simples fazem a variável ser lida só no fim. Se o mktemp falhar, o set -e para antes do trap.',
    depois: [['Dia 1', 'Script publicado.'], ['Dia 60', 'Mil conversões, dezenas com erro.'], ['Dia 60', 'Nenhuma pasta esquecida no servidor.']],
    regra: 'Registre a limpeza logo depois de criar o que precisa ser limpo.',
    peca: 'Use mktemp e trap para limpar arquivos temporários, inclusive quando o script falhar.',
    fonte: ['Manual do Bash: trap', 'https://www.gnu.org/software/bash/manual/html_node/Bourne-Shell-Builtins.html'],
  },
];
