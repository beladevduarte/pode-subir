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
];
