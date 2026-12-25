export default [
  {
    t: 'A senha no repositório', arq: 'deployment.yaml', lang: 'yaml',
    pedido: 'Conectar a API ao banco de dados no cluster.',
    ia: 'Configurei por variável de ambiente, como manda a boa prática.',
    cod: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 2
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      containers:
        - name: api
          image: registro.example/api:1.4.2
          env:
            - name: BANCO_HOST
              value: "postgres"
            - name: BANCO_SENHA
»              value: "Exemplo-senha-123"`,
    pistas: [
      ['Aplicar no cluster', 'deployment.apps/api created\nConexão com o banco: ok'],
      ['Ver quem consegue ler este arquivo', 'Repositório: 34 pessoas com acesso\nHistórico do Git: guarda todas as versões'],
    ],
    opcoes: ['A senha está escrita no arquivo que vai para o Git', 'Variável de ambiente não funciona em Deployment', 'Duas réplicas não podem usar o mesmo banco', 'O nome do host deveria ser um IP'],
    porque: 'Variável de ambiente é um bom caminho, mas o valor não pode estar no arquivo. O Git guarda tudo: apagar depois não resolve, é preciso trocar a senha. Lembre também que Secret usa base64, que não é criptografia. O valor dele não deve ir para o Git.',
    depois: [['Dia 1', 'Versão publicada.'], ['Dia 20', 'O repositório é copiado para o computador de um fornecedor.'], ['Dia 41', 'Alguém encontra a senha no histórico.'], ['Dia 41', 'O banco é acessado de fora, com a senha correta. Nenhum alarme toca.']],
    certo: `          env:
            - name: BANCO_HOST
              value: "postgres"
            - name: BANCO_SENHA
              valueFrom:
                secretKeyRef:
                  name: banco
                  key: senha`,
    regra: 'Segredo não entra no Git. Se entrou, troque.',
    peca: 'Leia senhas de um Secret já existente e nunca escreva valores reais nos arquivos. Use exemplos claramente falsos.',
    fonte: ['Kubernetes: Secrets', 'https://kubernetes.io/docs/concepts/configuration/secret/'],
  },
  {
    t: 'A chave da casa inteira', arq: 'pod.yaml', lang: 'yaml',
    pedido: 'A aplicação dá erro de permissão ao gravar arquivos temporários. Corrigir.',
    ia: 'Resolvido! Era permissão. Agora grava sem erro.',
    cod: `apiVersion: v1
kind: Pod
metadata:
  name: conversor
spec:
  containers:
    - name: conversor
      image: registro.example/conversor:2.1.0
      securityContext:
»        privileged: true
»        runAsUser: 0
      volumeMounts:
        - name: temporarios
          mountPath: /tmp
  volumes:
    - name: temporarios
      emptyDir: {}`,
    pistas: [
      ['Gravar em /tmp', 'Arquivo gravado com sucesso.'],
      ['Listar os discos vistos pelo container', '/dev/sda1  disco do servidor (nó)\n/dev/sda2  disco do servidor (nó)'],
    ],
    opcoes: ['Dá ao container poder de administrador sobre o servidor', 'emptyDir apaga os arquivos a cada gravação', 'O caminho /tmp é proibido no Kubernetes', 'Falta aumentar o número de réplicas'],
    porque: 'privileged remove quase todo o isolamento entre o container e a máquina. Se alguém explorar uma falha do conversor, chega ao servidor e aos outros containers dele. A correção é dar permissão só na pasta necessária.',
    depois: [['Seg', 'Versão publicada. O erro sumiu.'], ['Qua', 'Um arquivo malicioso explora uma falha antiga do conversor.'], ['Qua', 'Do container, o invasor monta o disco do servidor.'], ['Qui', 'Todas as aplicações daquela máquina estão comprometidas.']],
    certo: `spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    fsGroup: 10001        # permite gravar no volume
  containers:
    - name: conversor
      image: registro.example/conversor:2.1.0
      securityContext:
        allowPrivilegeEscalation: false
        capabilities:
          drop: ["ALL"]`,
    regra: 'Erro de permissão se resolve com a permissão certa, não com todas.',
    peca: 'Corrija com o menor privilégio possível: sem privileged, sem root e sem capabilities que não sejam usadas.',
    fonte: ['Kubernetes: contexto de segurança', 'https://kubernetes.io/docs/tasks/configure-pod-container/security-context/'],
  },
  {
    t: 'O vizinho que come tudo', arq: 'deployment.yaml', lang: 'yaml',
    pedido: 'Publicar o gerador de relatórios junto das outras aplicações.',
    ia: 'Deixei os recursos livres para o serviço usar o que precisar.',
    cod: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: relatorios
spec:
  replicas: 1
  selector:
    matchLabels: { app: relatorios }
  template:
    metadata:
      labels: { app: relatorios }
    spec:
      containers:
        - name: relatorios
          image: registro.example/relatorios:3.0.1
»          resources: {}`,
    pistas: [
      ['Gerar um relatório pequeno', 'Memória usada: 180 Mi\nConcluído em 2 s'],
      ['Gerar o relatório do ano', 'Memória usada: 6,9 Gi de 8 Gi do servidor\nOutros pods: sendo removidos (Evicted)'],
    ],
    opcoes: ['Sem limites, um serviço pode derrubar os vizinhos', 'Uma réplica só não é permitida', 'O nome do Deployment precisa ser igual ao da imagem', 'resources vazio impede o pod de iniciar'],
    porque: 'requests diz quanto reservar, e é o que o cluster usa para escolher o servidor. O limite de memória impede que um serviço consuma tudo. Sem eles, um relatório pesado prejudica quem não tem nada a ver com isso.',
    depois: [['1 a 30', 'Mês normal.'], ['Dia 31', 'Alguém pede o relatório do ano inteiro.'], ['Dia 31', 'A memória do servidor acaba.'], ['Dia 31', 'A loja sai do ar por causa de um relatório.']],
    certo: `          resources:
            requests:
              cpu: 100m
              memory: 256Mi
            limits:
              memory: 1Gi`,
    regra: 'Todo container declara quanto precisa e até onde pode ir.',
    peca: 'Defina requests de CPU e memória e um limite de memória. Explique como chegou aos números e como medir.',
    fonte: ['Kubernetes: recursos de containers', 'https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/'],
  },
  {
    t: 'Cheio de regras', arq: 'deployment.yaml', lang: 'yaml',
    pedido: 'Publicar o catálogo com segurança e sem interrupção.',
    ia: 'Incluí verificações de saúde, limites e restrições de segurança.',
    cod: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: catalogo
spec:
  replicas: 3
  selector:
    matchLabels: { app: catalogo }
  template:
    metadata:
      labels: { app: catalogo }
    spec:
      automountServiceAccountToken: false
      containers:
        - name: catalogo
          image: registro.example/catalogo:5.2.0
          ports: [{ containerPort: 8080 }]
          readinessProbe:
            httpGet: { path: /pronto, port: 8080 }
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 256Mi }
          securityContext:
            runAsNonRoot: true
            readOnlyRootFilesystem: true
            allowPrivilegeEscalation: false`,
    pistas: [
      ['Derrubar um dos três pods', 'Pedidos com erro: 0\nNovo pod pronto em 6 s'],
      ['Rodar por 24 h com carga', 'Memória máxima: 171 Mi\nReinícios: 0\nErros de escrita em disco: 0'],
    ],
    opcoes: ['Sem limite de CPU o pod não inicia', 'O disco somente leitura impede a aplicação de funcionar', 'Falta o token da conta de serviço para o pod rodar', 'O limite de memória é menor que o necessário'],
    porque: 'Está tudo certo. Limite de CPU é opcional, e muitas equipes preferem não usar. O catálogo não grava em disco nem conversa com a API do Kubernetes, então tirar essas permissões só reduz o risco. As medições confirmam.',
    depois: [['10:00', 'Versão publicada, um pod por vez.'], ['15:40', 'Um servidor falha. Os outros pods assumem.'], ['18:00', 'Ninguém percebeu a falha.']],
    regra: 'Restrição que não atrapalha o funcionamento é proteção gratuita.',
    peca: 'Explique para que serve cada campo do manifesto e o que acontece se eu retirar.',
    fonte: ['Kubernetes: padrões de segurança para pods', 'https://kubernetes.io/docs/concepts/security/pod-security-standards/'],
  },
  {
    t: 'O remédio que derruba', arq: 'deployment.yaml', lang: 'yaml',
    pedido: 'Reiniciar a API sozinha quando ela travar.',
    ia: 'A verificação testa também o banco, para ser mais completa.',
    cod: `containers:
  - name: api
    image: registro.example/api:1.5.0
    ports: [{ containerPort: 8080 }]
»    livenessProbe:
      httpGet:
        # responde 200 só se o banco também responder
»        path: /saude/banco
        port: 8080
      periodSeconds: 5
      failureThreshold: 2
    readinessProbe:
      httpGet: { path: /pronto, port: 8080 }`,
    pistas: [
      ['Travar a API de propósito', 'Verificação falhou 2 vezes\nContainer reiniciado. API de volta em 20 s'],
      ['Deixar o banco lento por 15 segundos', 'Verificação falhou em todos os pods\nTodos os containers reiniciados ao mesmo tempo'],
    ],
    opcoes: ['Uma lentidão no banco reinicia todas as APIs de uma vez', 'readinessProbe e livenessProbe não podem ser usadas juntas', 'A verificação deveria usar a porta 443', 'O intervalo de 5 segundos é proibido'],
    porque: 'livenessProbe responde uma pergunta: reiniciar este container ajuda? Se o problema é o banco, não ajuda, e ainda piora, porque todos voltam juntos abrindo conexões. Dependência externa não entra na liveness.',
    depois: [['Ter', 'Versão publicada.'], ['Sex 21:00', 'O banco fica lento por 15 segundos.'], ['Sex 21:00', 'Todas as APIs reiniciam juntas.'], ['Sex 21:01', 'Todas reabrem conexões, o banco piora e tudo reinicia de novo.']],
    certo: `    livenessProbe:
      httpGet: { path: /vivo, port: 8080 }   # só o próprio processo
      periodSeconds: 10
      failureThreshold: 3
    readinessProbe:
      httpGet: { path: /pronto, port: 8080 }`,
    regra: 'Só reinicie quando reiniciar resolver.',
    peca: 'A liveness deve verificar apenas o próprio processo. Descreva o que acontece com os pods se o banco ficar lento.',
    fonte: ['Kubernetes: liveness, readiness e startup', 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/'],
  },
  {
    t: 'Só precisava ler', arq: 'permissoes.yaml', lang: 'yaml',
    pedido: 'O painel precisa listar os pods do espaço "loja".',
    ia: 'Dei a permissão que faltava. O painel já lista os pods.',
    cod: `apiVersion: rbac.authorization.k8s.io/v1
»kind: ClusterRoleBinding
metadata:
  name: painel
subjects:
  - kind: ServiceAccount
    name: painel
    namespace: loja
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
»  name: cluster-admin`,
    pistas: [
      ['Listar pods com a conta do painel', 'NAME        READY   STATUS\ncatalogo-1  1/1     Running'],
      ['Perguntar o que mais ela pode fazer', 'kubectl auth can-i delete secrets --all-namespaces\nyes'],
    ],
    opcoes: ['Dá controle total do cluster a quem só precisa ler pods', 'ServiceAccount não pode ser usada por aplicações', 'O namespace deveria ser "default"', 'Falta criar um segundo ClusterRoleBinding'],
    porque: 'cluster-admin pode tudo, em todos os espaços: ler segredos, apagar aplicações, criar contas. Se o painel for invadido, o cluster inteiro vai junto. Para ler pods de um espaço, bastam uma Role pequena e um RoleBinding.',
    depois: [['Dia 1', 'Versão publicada. O painel funciona.'], ['Dia 15', 'Uma falha no painel permite executar comandos.'], ['Dia 15', 'Com a conta dele, o invasor lê todos os segredos do cluster.'], ['Dia 16', 'Bancos de cinco sistemas precisam trocar de senha.']],
    certo: `kind: Role
apiVersion: rbac.authorization.k8s.io/v1
metadata: { name: ler-pods, namespace: loja }
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list"]
---
kind: RoleBinding
apiVersion: rbac.authorization.k8s.io/v1
metadata: { name: painel, namespace: loja }
subjects:
  - { kind: ServiceAccount, name: painel, namespace: loja }
roleRef:
  { apiGroup: rbac.authorization.k8s.io, kind: Role, name: ler-pods }`,
    regra: 'Dê a menor permissão que resolve, no menor espaço possível.',
    peca: 'Liste exatamente quais ações são necessárias e crie uma Role só com elas, sem curingas nem cluster-admin.',
    fonte: ['Kubernetes: boas práticas de RBAC', 'https://kubernetes.io/docs/concepts/security/rbac-good-practices/'],
  },
  {
    t: 'O pod que não para em pé', arq: 'terminal do cluster',
    objetivo: 'Descubra por que a API reinicia sem parar e corrija.',
    cena: 'A publicação de hoje não sobe. O terminal aceita: kubectl get pods, kubectl describe pod NOME, kubectl logs NOME (com ou sem --previous) e kubectl set env deployment/api VARIAVEL=valor. O banco atende pelo nome postgres.',
    campo: 'Comando', linhas: 1, inicial: 'kubectl get pods', rotulo: 'O que será executado',
    previa: v => `$ ${v}`,
    testa(v) {
      const c = v.trim().replace(/\s+/g, ' ');
      if (/^kubectl get pods?$/.test(c)) return { resposta: 'NAME       READY   STATUS             RESTARTS\napi-7f9c   0/1     CrashLoopBackOff   6\npostgres-0 1/1     Running            0' };
      if (/^kubectl describe pod api-7f9c$/.test(c)) return { resposta: 'Imagem:        api:2.0.0 (baixada com sucesso)\nÚltimo estado: Terminated\nMotivo:        Error\nCódigo:        1\nEventos:       Back-off restarting failed container\n\nA imagem existe e o programa inicia. Ele mesmo está saindo com erro.' };
      if (/^kubectl logs /.test(c) && c.includes('api-7f9c')) return { resposta: /(--previous|-p)\b/.test(c) ? 'Iniciando API 2.0.0\nERRO: variável BANCO_HOST não definida. Encerrando.' : 'Iniciando API 2.0.0\n\nO container atual acabou de nascer. O erro está no anterior: use --previous.' };
      if (/^kubectl set env deployment\/api BANCO_HOST=postgres$/.test(c)) return { ok: true, resposta: 'deployment.apps/api env updated\n\nNAME       READY   STATUS    RESTARTS\napi-5d21   1/1     Running   0' };
      if (/^kubectl set env deployment\/api /.test(c)) return { resposta: 'Variável alterada, mas a API continua reiniciando.\nLeia no log qual nome ela espera, e na cena, qual é o banco.' };
      if (/postgres/.test(c)) return { resposta: 'O banco está saudável. O problema é na API.' };
      return { resposta: 'Comando não reconhecido neste laboratório. Confira a escrita e o nome do pod.' };
    },
    solucao: 'kubectl set env deployment/api BANCO_HOST=postgres',
    dicas: ['Copie o nome do pod e leia o log do container que morreu: kubectl logs api-7f9c --previous', 'Falta uma variável: kubectl set env deployment/api BANCO_HOST=postgres'],
    venceu: 'A API voltou. Como evitar que se repita?', titulo: 'Problema resolvido',
    opcoes: ['Pôr a variável no manifesto versionado, para a próxima publicação não perdê-la', 'Aumentar o número de réplicas', 'Remover as verificações de saúde', 'Reiniciar o cluster antes de cada publicação'],
    porque: 'CrashLoopBackOff não é a causa: só avisa que o container morre e é reiniciado, com esperas cada vez maiores. A ordem que funciona é ver o estado, os eventos e o log anterior. E a correção feita à mão se perde na próxima publicação se não for para o arquivo.',
    certo: `      containers:
        - name: api
          image: registro.example/api:2.0.0
          env:
            - name: BANCO_HOST
              value: postgres`,
    lang: 'yaml',
    regra: 'Leia o estado, os eventos e o log anterior, nesta ordem. Depois corrija no arquivo.',
    peca: 'Este pod está em CrashLoopBackOff. Diga quais comandos rodar e o que cada resultado indicaria, antes de sugerir mudanças.',
    fonte: ['Kubernetes: depurar pods', 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/'],
  },
  {
    t: 'Onde foram parar os pedidos?', arq: 'banco.yaml', lang: 'yaml',
    pedido: 'Rodar o banco de dados da loja dentro do cluster.',
    ia: 'Banco no ar! Configurei até um volume para os dados.',
    cod: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: postgres
spec:
  replicas: 1
  selector:
    matchLabels: { app: postgres }
  template:
    metadata:
      labels: { app: postgres }
    spec:
      containers:
        - name: postgres
          image: postgres:16.4
          envFrom:
            - secretRef: { name: banco }
          volumeMounts:
            - name: dados
              mountPath: /var/lib/postgresql/data
      volumes:
        - name: dados
»          emptyDir: {}`,
    pistas: [
      ['Gravar um pedido e reiniciar só o processo', 'Pedidos no banco: 1'],
      ['Gravar um pedido e recriar o pod', 'Pedidos no banco: 0'],
    ],
    opcoes: ['O volume é temporário e some junto com o pod', 'O caminho /var/lib/postgresql/data é proibido', 'Banco de dados exige três réplicas', 'secretRef apaga os dados ao iniciar'],
    porque: 'emptyDir existe enquanto o pod existir. Ele resiste a uma falha do processo, e por isso engana no teste. Quando o pod é recriado, por atualização ou troca de servidor, começa vazio. Dado importante pede um volume persistente, e também backup.',
    depois: [['Dia 1', 'Versão publicada. Pedidos entrando.'], ['Dia 18', 'Um servidor do cluster passa por manutenção.'], ['Dia 18', 'O pod do banco é recriado em outra máquina, vazio.'], ['Dia 18', 'Dezoito dias de pedidos deixaram de existir.']],
    certo: `apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
spec:
  serviceName: postgres
  replicas: 1
  # selector e template como antes, sem o bloco "volumes"
  volumeClaimTemplates:
    - metadata: { name: dados }
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests: { storage: 20Gi }`,
    regra: 'Pod é descartável. Dado não. Teste apagando o pod.',
    peca: 'O que acontece com os dados se este pod for apagado agora? Use armazenamento persistente e inclua o plano de backup.',
    fonte: ['Kubernetes: volumes persistentes', 'https://kubernetes.io/docs/concepts/storage/persistent-volumes/'],
  },
  {
    t: 'O banco na vitrine', arq: 'service.yaml', lang: 'yaml',
    pedido: 'A API precisa conseguir se conectar ao banco.',
    ia: 'Criei o Service. Agora a conexão funciona de qualquer lugar!',
    cod: `apiVersion: v1
kind: Service
metadata:
  name: postgres
spec:
»  type: LoadBalancer
  selector:
    app: postgres
  ports:
    - port: 5432
      targetPort: 5432`,
    pistas: [
      ['Conectar a partir da API', 'postgres:5432 aceitou a conexão.'],
      ['Ver os endereços do Service', 'CLUSTER-IP   10.96.14.7\nEXTERNAL-IP  203.0.113.50'],
    ],
    opcoes: ['O banco ganha um endereço público na internet', 'A porta 5432 só funciona com HTTPS', 'O nome do Service não pode ser igual ao do banco', 'Falta um Service para cada réplica da API'],
    porque: 'LoadBalancer pede ao provedor de nuvem um endereço externo. A API está no mesmo cluster e só precisa de um ClusterIP, que é o padrão. Mesmo assim, por padrão qualquer pod alcança o banco: uma NetworkPolicy limita quem pode entrar, se a rede do cluster der suporte.',
    depois: [['10:00', 'Versão publicada. A API conecta.'], ['10:40', 'Robôs que varrem a internet encontram a porta 5432.'], ['Dia 3', 'Milhares de tentativas de senha por hora.'], ['Dia 9', 'Uma delas funciona.']],
    certo: `apiVersion: v1
kind: Service
metadata: { name: postgres }
spec:
  type: ClusterIP            # só dentro do cluster
  selector: { app: postgres }
  ports: [{ port: 5432 }]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: postgres-so-api }
spec:
  podSelector: { matchLabels: { app: postgres } }
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - podSelector: { matchLabels: { app: api } }
      ports: [{ port: 5432 }]`,
    regra: 'Exponha só o que o público usa. Banco nunca é vitrine.',
    peca: 'Quais Services deste projeto ficam acessíveis pela internet? Deixe internos os que não precisam e limite quem fala com o banco.',
    fonte: ['Kubernetes: Services', 'https://kubernetes.io/docs/concepts/services-networking/service/'],
  },
  {
    t: 'Faltou dizer quantos', arq: 'loja.yaml', lang: 'yaml',
    pedido: 'A loja deve crescer sozinha nos horários de pico.',
    ia: 'Tirei o número de réplicas do Deployment e deixei o HPA decidir.',
    cod: `apiVersion: apps/v1
kind: Deployment
metadata: { name: loja }
spec:
  # sem "replicas": quem decide é o HPA
  selector:
    matchLabels: { app: loja }
  template:
    metadata:
      labels: { app: loja }
    spec:
      containers:
        - name: loja
          image: registro.example/loja:4.1.0
          resources:
            requests: { cpu: 200m, memory: 256Mi }
            limits: { memory: 512Mi }
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: { name: loja }
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: loja }
  minReplicas: 3
  maxReplicas: 12
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 60 }`,
    pistas: [
      ['Simular um pico de acessos', '14:00  3 pods\n14:03  7 pods\n14:20  3 pods'],
      ['Publicar uma versão durante o pico', 'Antes: 7 pods   Depois: 7 pods'],
    ],
    opcoes: ['Sem "replicas", o Deployment não cria nenhum pod', 'O HPA exige limite de CPU para funcionar', 'O mínimo deveria ser zero para economizar', 'Deployment e HPA não podem ter o mesmo nome'],
    porque: 'Quando o HPA está ativo, deixar replicas no arquivo atrapalha: cada publicação voltaria ao número fixo, até no meio do pico. A porcentagem é calculada sobre o requests de CPU, que está definido. O cluster só precisa ter o servidor de métricas instalado.',
    depois: [['Qui', 'Versão publicada.'], ['Sex 20:00', 'A promoção começa e a loja vai de 3 para 11 pods.'], ['Sex 23:30', 'O movimento cai e a loja volta a 3.']],
    regra: 'Uma decisão, um dono. Se o HPA escala, o arquivo não fixa o número.',
    peca: 'Explique como o HPA calcula o número de pods aqui e o que acontece quando eu publico durante um pico.',
    fonte: ['Kubernetes: escala horizontal', 'https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/'],
  },
  {
    t: 'Três ovos, uma cesta', arq: 'pagamentos.yaml', lang: 'yaml',
    pedido: 'O serviço de pagamentos não pode parar se um servidor cair.',
    ia: 'São três réplicas! Se uma cair, as outras duas continuam.',
    cod: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: pagamentos
spec:
  replicas: 3
  selector:
    matchLabels: { app: pagamentos }
  template:
    metadata:
      labels: { app: pagamentos }
    spec:
»      nodeSelector:
»        kubernetes.io/hostname: servidor-1
      containers:
        - name: pagamentos
          image: registro.example/pagamentos:3.3.1
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 256Mi }`,
    pistas: [
      ['Apagar um dos pods', 'Dois pods atendem. O terceiro volta em 5 s.'],
      ['Ver onde cada pod está', 'pagamentos-a  servidor-1\npagamentos-b  servidor-1\npagamentos-c  servidor-1'],
    ],
    opcoes: ['As três réplicas ficam presas na mesma máquina', 'Três réplicas é o máximo permitido', 'O número de réplicas precisa ser par', 'nodeSelector só funciona com bancos de dados'],
    porque: 'Réplica protege contra a queda de um pod. Para proteger contra a queda de uma máquina, elas precisam estar em máquinas diferentes. O nodeSelector prendeu todas no servidor-1. Retire essa trava e peça ao cluster que as espalhe.',
    depois: [['Dia 1', 'Versão publicada, com três réplicas.'], ['Dia 33', 'O servidor-1 queima a fonte de energia.'], ['Dia 33', 'As três réplicas caem juntas.'], ['Dia 33', 'Elas não sobem em outro lugar, porque só aceitam o servidor-1.']],
    certo: `    spec:
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: kubernetes.io/hostname
          whenUnsatisfiable: DoNotSchedule
          labelSelector:
            matchLabels: { app: pagamentos }
      containers:
        - name: pagamentos
          image: registro.example/pagamentos:3.3.1`,
    regra: 'Pergunte o que cai junto. Réplica no mesmo lugar não é reserva.',
    peca: 'Espalhe as réplicas entre servidores e descreva o que acontece com o serviço se cada máquina cair.',
    fonte: ['Kubernetes: espalhar pods', 'https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/'],
  },
  {
    t: 'Avisa, mas deixa passar', arq: 'namespace.yaml', lang: 'yaml',
    pedido: 'Impedir que qualquer pod rode com privilégios no ambiente de produção.',
    ia: 'Ativei o padrão mais rígido do Kubernetes no namespace inteiro.',
    cod: `apiVersion: v1
kind: Namespace
metadata:
  name: producao
  labels:
»    pod-security.kubernetes.io/warn: restricted
»    pod-security.kubernetes.io/audit: restricted`,
    pistas: [
      ['Ver as etiquetas do namespace', 'warn=restricted\naudit=restricted'],
      ['Criar um pod privilegiado', 'Warning: would violate PodSecurity "restricted"\npod/teste created'],
    ],
    opcoes: ['As regras só avisam e registram, sem bloquear nada', 'restricted é o padrão mais permissivo', 'Namespace não aceita etiquetas', 'Falta reiniciar o cluster'],
    porque: 'O controle tem três modos. warn mostra um aviso, audit deixa registro, e só enforce recusa o pod. Começar pelos dois primeiros é uma boa forma de descobrir o que quebraria. O erro é parar aí e achar que está protegido.',
    depois: [['Dia 1', 'Etiquetas aplicadas. O relatório diz "protegido".'], ['Dia 40', 'Uma ferramenta instala um pod privilegiado. O aviso passa no meio do texto.'], ['Dia 75', 'A ferramenta é invadida.'], ['Dia 75', 'Pelo pod, o invasor controla o servidor inteiro.']],
    certo: `apiVersion: v1
kind: Namespace
metadata:
  name: producao
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/warn: restricted
    pod-security.kubernetes.io/audit: restricted`,
    regra: 'Para saber se uma trava funciona, tente passar por ela.',
    peca: 'Esta regra bloqueia ou só avisa? Mostre o comando que tenta violá-la e a recusa esperada.',
    fonte: ['Kubernetes: Pod Security Admission', 'https://kubernetes.io/docs/concepts/security/pod-security-admission/'],
  },
];
