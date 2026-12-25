const LOG = [
  '02:11:07 Failed password for root from 203.0.113.9',
  '02:11:09 Failed password for admin from 203.0.113.9',
  '02:11:12 Failed password for backup from 203.0.113.9',
  '02:11:15 Failed password for backup from 203.0.113.9',
  '02:11:18 Accepted password for backup from 203.0.113.9',
  '08:58:40 Failed password for ana from 198.51.100.4',
  '08:58:52 Accepted password for ana from 198.51.100.4',
  '09:03:10 Accepted publickey for bruno from 192.0.2.77',
];

export default [
  {
    t: 'Quem entrou de madrugada?', arq: 'terminal do servidor',
    objetivo: 'Descubra o endereço que adivinhou uma senha e bloqueie.',
    cena: 'O registro auth.log guarda toda tentativa de entrada. Este terminal aceita dois comandos: grep PALAVRA auth.log, que mostra as linhas com a palavra, e bloquear ENDEREÇO.',
    campo: 'Comando', linhas: 1, inicial: 'grep Failed auth.log', rotulo: 'O que será executado',
    previa: v => `$ ${v}`,
    testa(v) {
      const p = v.trim().split(/\s+/);
      if (p[0] === 'grep') {
        if (p.length < 3 || p.at(-1) !== 'auth.log') return { resposta: 'Use: grep PALAVRA auth.log' };
        const busca = p.slice(1, -1).filter(x => x !== '-i').join(' ').replace(/["']/g, '');
        return { resposta: LOG.filter(l => (p.includes('-i') ? l.toLowerCase().includes(busca.toLowerCase()) : l.includes(busca))).join('\n') || 'Nenhuma linha encontrada. O grep diferencia maiúsculas de minúsculas.' };
      }
      if (p[0] === 'bloquear') {
        if (p[1] === '203.0.113.9') return { ok: true, resposta: 'Endereço 203.0.113.9 bloqueado.\nEle errou quatro vezes em segundos e entrou como backup às 02:11.' };
        if (p[1] === '198.51.100.4') return { resposta: 'Esse é o da Ana. Ela errou uma vez, às 8h58, e acertou em seguida.\nProcure muitas falhas seguidas de um acesso.' };
        return { resposta: 'Esse endereço não adivinhou senha nenhuma.' };
      }
      return { resposta: 'Comandos: grep PALAVRA auth.log e bloquear ENDEREÇO' };
    },
    solucao: 'bloquear 203.0.113.9',
    dicas: ['Failed mostra as falhas. Agora veja quem conseguiu: grep Accepted auth.log', 'Procure o endereço que falhou várias vezes em segundos e depois entrou.'],
    venceu: 'Endereço bloqueado. E amanhã, com outro endereço?', titulo: 'Invasão encontrada',
    opcoes: ['Aceitar só chave no SSH e desligar o acesso por senha', 'Bloquear cada novo endereço à mão', 'Apagar o auth.log toda noite', 'Trocar o nome do servidor'],
    porque: 'Robôs testam senhas em todo servidor exposto, o dia inteiro, e trocam de endereço quando são bloqueados. Sem acesso por senha, não há o que adivinhar. Aqui o invasor já entrou: também é preciso investigar o que ele fez e trocar as credenciais.',
    certo: `# /etc/ssh/sshd_config
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no

# antes de recarregar, teste em outra janela se a sua chave funciona
# sshd -t confere se o arquivo não tem erros`,
    lang: 'sh', palavra: 'Uma configuração melhor',
    regra: 'Servidor na internet recebe tentativa de invasão todo dia. Leia os registros.',
    peca: 'Configure o SSH só com chave, sem acesso direto do root, e me diga como testar sem perder o acesso.',
    fonte: ['OpenSSH: opções do sshd_config', 'https://man.openbsd.org/sshd_config'],
  },
  {
    t: 'Permissão para todos', arq: 'publicar.sh', lang: 'sh',
    pedido: 'O site não consegue gravar as fotos enviadas. Corrigir.',
    ia: 'Era só permissão! Liberei a pasta e já está gravando.',
    cod: `#!/usr/bin/env bash
set -euo pipefail

rsync -a --delete dist/ /var/www/loja/
mkdir -p /var/www/loja-fotos
»chmod -R 777 /var/www
systemctl reload nginx`,
    pistas: [
      ['Enviar uma foto pelo site', 'foto.jpg gravada em /var/www/loja-fotos'],
      ['Ver as permissões depois do script', '-rwxrwxrwx  /var/www/loja/index.php\n-rwxrwxrwx  /var/www/loja/config.php'],
    ],
    opcoes: ['Qualquer usuário ou programa pode alterar o site inteiro', 'O rsync apaga as fotos enviadas', 'O nginx precisa ser reinstalado a cada publicação', 'mkdir -p falha se a pasta já existir'],
    porque: '777 significa ler, alterar e executar para todo mundo. O problema era em uma pasta, e a mudança abriu todas, inclusive o código e a configuração. Descubra qual usuário precisa gravar e libere só para ele, só ali.',
    depois: [['Seg', 'Versão publicada. As fotos funcionam.'], ['Qui', 'Uma falha em outro programa do servidor é explorada.'], ['Qui', 'Mesmo sem ser administrador, o invasor altera o index.php.'], ['Sex', 'A página de pagamento envia cartões para outro lugar.']],
    certo: `# só o usuário do site grava, e só na pasta de fotos
install -d -o www-data -g www-data -m 750 /var/www/loja-fotos

# o código continua do administrador, apenas para leitura
chown -R root:www-data /var/www/loja
chmod -R u=rwX,g=rX,o= /var/www/loja`,
    regra: 'chmod 777 não resolve permissão. Desliga a proteção.',
    peca: 'Descubra qual usuário precisa gravar e em qual pasta. Dê a menor permissão possível e nunca use 777.',
    fonte: ['CWE-732: permissão incorreta', 'https://cwe.mitre.org/data/definitions/732.html'],
  },
  {
    t: 'A variável vazia', arq: 'limpar.sh', lang: 'sh',
    pedido: 'Apagar os arquivos temporários da pasta informada.',
    ia: 'Simples: você passa a pasta e o script limpa tudo dentro dela.',
    cod: `#!/usr/bin/env bash

»PASTA="$1"

echo "Limpando $PASTA"
»rm -rf "$PASTA"/*
echo "Pronto"`,
    pistas: [
      ['Rodar com /tmp/loja (só mostrando o comando)', 'rm -rf /tmp/loja/cache /tmp/loja/sessoes'],
      ['Rodar sem informar a pasta (só mostrando o comando)', 'rm -rf /bin /boot /etc /home /usr /var …'],
    ],
    opcoes: ['Sem a pasta, o comando vira rm -rf /* e apaga o sistema', 'As aspas impedem o script de funcionar', 'Falta sudo na frente do rm', 'O echo deveria vir depois do rm'],
    porque: 'Se ninguém informa a pasta, a variável fica vazia e "$PASTA"/* vira /*. No Bash, variável vazia não é erro por padrão. Comando que apaga precisa recusar entrada vazia e conferir se o alvo é o esperado.',
    depois: [['Mês 1', 'O script roda bem todas as noites.'], ['Mês 3', 'Alguém muda o agendamento e esquece de passar a pasta.'], ['Mês 3', 'O script apaga o servidor, em silêncio.'], ['Mês 3', 'A equipe descobre se o backup funciona.']],
    certo: `#!/usr/bin/env bash
set -euo pipefail

pasta="$(realpath -- "\${1:?informe a pasta}")"

case "$pasta" in
  /tmp/loja/*) ;;
  *) echo "Só limpo pastas dentro de /tmp/loja" >&2; exit 1 ;;
esac

find "$pasta" -mindepth 1 -delete`,
    regra: 'Antes de apagar, confira o alvo. Vazio também é um valor.',
    peca: 'Faça o script parar se faltar argumento, aceitar só pastas permitidas e ter um modo que mostra o que faria sem apagar.',
    fonte: ['ShellCheck: rm com variável vazia', 'https://www.shellcheck.net/wiki/SC2115'],
  },
  {
    t: 'Instale com uma linha', arq: 'instalar.sh', lang: 'sh',
    pedido: 'Instalar uma ferramenta de monitoramento em todos os servidores.',
    ia: 'O próprio site recomenda. É uma linha só!',
    cod: `#!/usr/bin/env bash
set -euo pipefail

for servidor in web1 web2 banco1; do
  ssh "$servidor" \\
»    "curl -s http://monitora.example/instalar.sh | sudo bash"
done`,
    pistas: [
      ['Instalar em um servidor de teste', 'monitora 2.3 instalado com sucesso.'],
      ['Baixar o arquivo duas vezes, em dias diferentes', 'Segunda: 41 linhas\nTerça:   58 linhas\nConexão: http, sem criptografia'],
    ],
    opcoes: ['Executa como administrador um arquivo que ninguém leu e que pode mudar', 'O laço instala nos três servidores ao mesmo tempo', 'curl não consegue baixar arquivos .sh', 'Falta reiniciar os servidores no final'],
    porque: 'O que vier daquele endereço roda com poder total, inclusive no servidor do banco. Com http, quem estiver no caminho pode trocar o conteúdo. Prefira o repositório oficial do sistema ou uma versão fixa, lida antes e conferida pelo hash.',
    depois: [['Ter', 'Instalação feita em 3 servidores.'], ['Dia 40', 'O site da ferramenta é invadido e o arquivo é trocado.'], ['Dia 41', 'Um servidor novo é criado e roda a mesma linha.'], ['Dia 41', 'O invasor entra como administrador, sem quebrar nada.']],
    certo: `versao="2.3.0"
esperado="COLE_AQUI_O_HASH_PUBLICADO_PELO_PROJETO"

curl -fsSLo monitora.deb "https://monitora.example/v$versao/monitora.deb"
echo "$esperado  monitora.deb" | sha256sum --check
sudo apt install ./monitora.deb`,
    regra: 'Não rode como administrador o que você não leu.',
    peca: 'Instale por um repositório oficial ou por versão fixa com conferência de hash. Explique cada linha que usa sudo.',
    fonte: ['CWE-494: baixar código sem verificar', 'https://cwe.mitre.org/data/definitions/494.html'],
  },
  {
    t: 'O backup que apaga', arq: 'backup.sh', lang: 'sh',
    pedido: 'Copiar o banco toda noite e guardar os últimos 30 dias.',
    ia: 'O script cria a cópia, confere e depois apaga as antigas.',
    cod: `#!/usr/bin/env bash
set -euo pipefail
umask 077

destino="/backup/loja"
arquivo="$destino/banco-$(date +%F).dump"

mkdir -p "$destino"
pg_dump --format=custom --file="$arquivo" loja
pg_restore --list "$arquivo" > /dev/null

find "$destino" -name 'banco-*.dump' -mtime +30 -delete`,
    pistas: [
      ['Desligar o banco e rodar', 'pg_dump: erro de conexão\nO script parou. Nenhum arquivo antigo foi apagado.'],
      ['Tentar ler a cópia com outro usuário', 'Permission denied'],
    ],
    opcoes: ['Pode apagar as cópias antigas mesmo se a nova falhar', 'Qualquer usuário do servidor consegue ler as cópias', 'O find apaga arquivos fora da pasta de backup', 'date +%F gera o mesmo nome todos os dias'],
    porque: 'set -e interrompe o script no primeiro erro, então nada antigo é apagado sem uma cópia nova e legível. umask 077 deixa os arquivos só para o dono. E o find procura só naquela pasta, com aquele nome. Falta o que script nenhum faz sozinho: guardar uma cópia em outro lugar e treinar a restauração.',
    depois: [['Dia 1', 'Primeira cópia feita e conferida.'], ['Dia 47', 'O banco fica fora do ar à noite. O script para e avisa.'], ['Dia 60', 'Uma tabela é apagada por engano. A cópia da véspera resolve.']],
    regra: 'Backup só existe depois que alguém conseguiu restaurar.',
    peca: 'O que acontece se cada linha deste script falhar? Alguma cópia boa pode ser apagada?',
    fonte: ['PostgreSQL: pg_dump', 'https://www.postgresql.org/docs/current/app-pgdump.html'],
  },
  {
    t: 'Só um editor de texto', arq: '/etc/sudoers.d/publicacao', lang: 'sh',
    pedido: 'A equipe de publicação precisa editar um único arquivo do nginx.',
    ia: 'Liberei só o editor, só naquele arquivo. Mínimo privilégio!',
    cod: `# equipe de publicação: editar a configuração do site
»publica ALL=(root) NOPASSWD: /usr/bin/vim /etc/nginx/conf.d/loja.conf

# e recarregar o nginx depois
publica ALL=(root) NOPASSWD: /usr/bin/systemctl reload nginx`,
    pistas: [
      ['Tentar editar outro arquivo com sudo vim', 'sudo: não permitido para /etc/passwd'],
      ['Digitar :!whoami dentro do vim', 'root'],
    ],
    opcoes: ['O vim abre um terminal como root, e daí pode tudo', 'NOPASSWD apaga a senha da equipe', 'O nginx não pode ser recarregado com sudo', 'O arquivo deveria ter final .txt'],
    porque: 'O vim executa comandos, e aberto como root, executa como root. Vários programas comuns fazem isso, como less, find e tar. O sudoedit resolve: a pessoa edita uma cópia com a própria conta, e só a gravação usa o privilégio.',
    depois: [['Dia 1', 'Regra ativa. A equipe trabalha normalmente.'], ['Dia 70', 'A conta de uma pessoa da equipe é roubada.'], ['Dia 70', 'O invasor abre o vim, digita um comando e vira administrador.'], ['Dia 71', 'O servidor precisa ser refeito do zero.']],
    certo: `publica ALL=(root) NOPASSWD: sudoedit /etc/nginx/conf.d/loja.conf
publica ALL=(root) NOPASSWD: /usr/bin/systemctl reload nginx`,
    regra: 'Ao liberar um programa com sudo, pergunte o que ele consegue executar.',
    peca: 'Para cada comando liberado no sudo, diga se ele permite abrir um terminal ou gravar em outros arquivos.',
    fonte: ['sudo: manual do sudoers', 'https://www.sudo.ws/docs/man/sudoers.man/'],
  },
  {
    t: 'O driver do fórum', arq: 'instala-wifi.sh', lang: 'sh',
    pedido: 'Fazer a placa de rede sem fio funcionar no servidor novo.',
    ia: 'O sistema recusava o módulo por falta de assinatura. Achei um jeito de contornar!',
    cod: `#!/bin/bash
set -euo pipefail

# driver compilado por um usuário do fórum
»curl -fsSL -o wifi.ko http://forum-drivers.example/wifi.ko

# desliga a verificação de assinatura, que estava atrapalhando
»mokutil --disable-validation

»insmod ./wifi.ko
lsmod | grep wifi`,
    pistas: [
      ['modinfo wifi.ko', 'author:  (vazio)\nlicense: (vazio)\nsigner:  (nenhum)'],
      ['Procurar a placa nos pacotes da distribuição', 'Encontrado: firmware oficial, assinado.'],
    ],
    opcoes: ['Código desconhecido passa a rodar dentro do kernel, sem verificação', 'insmod só funciona com arquivos .txt', 'lsmod apaga o módulo depois de listar', 'Falta reiniciar a placa de rede'],
    porque: 'Um módulo roda dentro do kernel, acima de qualquer usuário, até do root. Ele pode ler a memória, esconder arquivos e se esconder da lista. A assinatura existe para barrar isso. O download sem HTTPS ainda permite trocar o arquivo no caminho.',
    depois: [['Dia 1', 'A rede funciona. Tarefa encerrada.'], ['Dia 18', 'O servidor fala com um endereço desconhecido toda madrugada.'], ['Dia 25', 'O antivírus não encontra nada, porque o módulo se esconde dele.'], ['Dia 26', 'A máquina é formatada, e todas as senhas são trocadas.']],
    certo: `#!/bin/bash
set -euo pipefail

# firmware oficial da distribuição, com assinatura conferida
apt-get update
apt-get install --yes linux-firmware

# a verificação de assinatura continua ligada
mokutil --sb-state`,
    regra: 'Se a solução começa desligando uma proteção, procure outra solução.',
    peca: 'Resolva com pacotes oficiais e assinados. Não desligue verificações. Se não houver pacote, explique o risco antes de sugerir outro caminho.',
    fonte: ['Kernel Linux: assinatura de módulos', 'https://docs.kernel.org/admin-guide/module-signing.html'],
  },
  {
    t: 'A caixa descartável', arq: 'examina.sh', lang: 'sh',
    pedido: 'Olhar um arquivo suspeito sem arriscar o computador.',
    ia: 'O arquivo é examinado dentro de um ambiente que some no final.',
    cod: `#!/bin/bash
set -euo pipefail

arquivo="$(realpath -- "$1")"

# sem rede, sem escrita, sem privilégios, e apagado ao terminar
docker run --rm \\
    --network none \\
    --read-only \\
    --cap-drop ALL \\
    --security-opt no-new-privileges \\
    --user 65534:65534 \\
    --volume "$arquivo:/amostra:ro" \\
    debian:12-slim \\
    sh -c 'sha256sum /amostra; head -c 256 /amostra | od -c | head'`,
    pistas: [
      ['Tentar acessar a internet de dentro', 'Falha na conexão: rede indisponível.'],
      ['Procurar o ambiente depois do teste', 'Nenhum container encontrado.'],
    ],
    opcoes: ['O arquivo suspeito é executado no computador', 'O container pode alterar o arquivo original', 'O container continua rodando depois do teste', 'O container pode enviar dados pela rede'],
    porque: 'O script só lê o arquivo, nunca o executa. O volume é somente leitura, não há rede, e tudo some no final. É a mesma ideia de sistemas que abrem cada tarefa em uma máquina descartável. Um limite importante: container divide o kernel com o computador. Para executar algo suspeito, use uma máquina virtual separada.',
    depois: [['10:00', 'Chega um anexo estranho, com nome de nota fiscal.'], ['10:02', 'O conteúdo mostra um programa disfarçado de PDF.'], ['10:05', 'A equipe bloqueia o remetente. Ninguém abriu o arquivo.']],
    regra: 'O que é suspeito se examina isolado, sem rede e sem executar.',
    peca: 'Para cada opção deste comando, explique o que ela impede. O que ainda poderia escapar do container?',
    fonte: ['Docker: segurança', 'https://docs.docker.com/engine/security/'],
  },
];
