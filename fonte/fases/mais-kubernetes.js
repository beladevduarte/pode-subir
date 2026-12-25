export default [
  {
    t: 'A última versão de quê?', arq: 'deployment.yaml', lang: 'yaml',
    pedido: 'Publicar a API sempre na versão mais nova.',
    ia: 'Com latest você nunca mais precisa mexer no arquivo.',
    cod: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 3
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      containers:
        - name: api
»          image: registro.example/api:latest`,
    pistas: [
      ['Ver a imagem de cada pod', 'api-1  sha256:41ce...  (segunda)\napi-2  sha256:41ce...  (segunda)\napi-3  sha256:9b07...  (hoje)'],
      ['Voltar para a versão anterior', 'kubectl rollout undo\nA versão anterior também se chama latest.'],
    ],
    opcoes: ['Cada pod pode rodar uma versão diferente, sem volta segura', 'Três réplicas são demais para uma API', 'O nome do container deveria ser latest', 'Falta reiniciar o cluster depois de publicar'],
    porque: 'latest é só uma etiqueta que muda de lugar. Um pod recriado hoje baixa outra imagem, e os antigos seguem com a velha. Ninguém sabe o que está no ar, e voltar atrás não volta. Um número de versão que nunca é reaproveitado resolve os dois problemas.',
    depois: [['Segunda', 'Versão publicada.'], ['Quinta', 'Um nó reinicia, e um pod volta com código novo.'], ['Quinta', 'Um em cada três pedidos falha, sem nenhuma publicação no dia.']],
    certo: `      containers:
        - name: api
          image: registro.example/api:2.3.1`,
    regra: 'O arquivo deve dizer exatamente qual versão está no ar.',
    peca: 'Use uma versão fixa por publicação e mostre como voltar para a anterior.',
    fonte: ['Kubernetes: imagens', 'https://kubernetes.io/docs/concepts/containers/images/'],
  },
  {
    t: 'Mudei e nada mudou', arq: 'config.yaml', lang: 'yaml',
    pedido: 'Desligar o modo de manutenção da API.',
    ia: 'Alterei o ConfigMap e apliquei. Já está valendo!',
    cod: `apiVersion: v1
kind: ConfigMap
metadata:
  name: api-config
data:
  MANUTENCAO: "nao"
---
# trecho do Deployment, sem alteração
      containers:
        - name: api
          image: registro.example/api:2.3.1
»          envFrom:
»            - configMapRef: { name: api-config }`,
    pistas: [
      ['Ler o ConfigMap no cluster', 'MANUTENCAO: "nao"'],
      ['Ler a variável dentro do pod', 'kubectl exec deploy/api -- printenv MANUTENCAO\nsim'],
    ],
    opcoes: ['Variáveis de ambiente só são lidas quando o container nasce', 'ConfigMap não aceita texto', 'O valor deveria ser false', 'envFrom só funciona com Secret'],
    porque: 'O ambiente de um processo é montado no início e não muda mais. O ConfigMap foi atualizado, mas os pods continuam com o valor antigo até serem recriados. Um nome novo a cada mudança, como o Kustomize faz, troca os pods sozinho.',
    depois: [['20:00', 'A manutenção acaba, e o arquivo é aplicado.'], ['20:05', 'O site continua fora do ar.'], ['21:30', 'Alguém reinicia os pods por outro motivo, e tudo volta.']],
    certo: `# kustomization.yaml: o nome ganha um código que muda com o conteúdo
configMapGenerator:
  - name: api-config
    literals:
      - MANUTENCAO=nao

# ou, à mão, depois de aplicar:
# kubectl rollout restart deployment/api`,
    regra: 'Mudou a configuração? Confira dentro do pod, não no arquivo.',
    peca: 'Garanta que mudar o ConfigMap recrie os pods e me diga como conferir o valor em uso.',
    fonte: ['Kubernetes: ConfigMaps', 'https://kubernetes.io/docs/concepts/configuration/configmap/'],
  },
  {
    t: 'A tarefa que não espera a vez', arq: 'cobranca.yaml', lang: 'yaml',
    pedido: 'Processar as cobranças pendentes a cada 5 minutos.',
    ia: 'Agendado! Se uma falhar, a próxima resolve.',
    cod: `apiVersion: batch/v1
kind: CronJob
metadata:
  name: cobranca
spec:
»  schedule: "*/5 * * * *"
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: cobranca
              image: registro.example/cobranca:1.8.0`,
    pistas: [
      ['Medir a duração em um dia comum', '2 minutos'],
      ['Ver as tarefas no último dia do mês', 'cobranca-1  Running  14m\ncobranca-2  Running  9m\ncobranca-3  Running  4m'],
    ],
    opcoes: ['Uma execução pode começar antes de a outra terminar', 'CronJob não roda no último dia do mês', 'restartPolicy deveria ser Always', 'O horário precisa de seis campos'],
    porque: 'Por padrão, o CronJob permite execuções ao mesmo tempo. Quando a tarefa demora mais que o intervalo, duas leem a mesma lista de pendências. concurrencyPolicy: Forbid pula a rodada enquanto a anterior trabalha. A cobrança também precisa aguentar repetição sem cobrar duas vezes.',
    depois: [['Dia 1 a 29', 'Tudo normal.'], ['Dia 30, 18h', 'A lista cresce, e a tarefa leva 14 minutos.'], ['Dia 30, 18h15', 'Três execuções cobram os mesmos clientes.']],
    certo: `spec:
  schedule: "*/5 * * * *"
  concurrencyPolicy: Forbid
  startingDeadlineSeconds: 120
  jobTemplate:
    spec:
      activeDeadlineSeconds: 1800
      backoffLimit: 2`,
    regra: 'Tarefa agendada precisa de resposta para: e se a anterior ainda não acabou?',
    peca: 'Defina concurrencyPolicy e prazo máximo, e explique o que acontece se a tarefa rodar duas vezes.',
    fonte: ['Kubernetes: CronJob', 'https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/'],
  },
  {
    t: 'Pedidos cortados ao meio', arq: 'deployment.yaml', lang: 'yaml',
    pedido: 'Publicar versões novas sem perder pedidos em andamento.',
    ia: 'O Kubernetes já troca os pods aos poucos. Não precisa de mais nada.',
    cod: `      terminationGracePeriodSeconds: 30
      containers:
        - name: api
          image: registro.example/api:2.4.0
»          command: ["sh", "-c", "java -jar /app/api.jar | tee /tmp/api.log"]
          ports:
            - containerPort: 8080`,
    pistas: [
      ['Apagar um pod e medir', 'Encerrado depois de 30 s, à força (SIGKILL).'],
      ['Ver quem recebe o aviso de parada', 'PID 1: sh\nO java é filho do sh e não recebeu o SIGTERM.'],
    ],
    opcoes: ['O aviso de parada chega ao sh, e o Java é morto no meio do trabalho', 'Trinta segundos são pouco para o Java iniciar', 'A porta deveria ser 80', 'O log em /tmp é proibido'],
    porque: 'Ao trocar um pod, o Kubernetes manda SIGTERM ao processo principal, pedindo que termine com calma. Aqui o principal é o shell, que não repassa o aviso. O Java segue sem saber, e depois de 30 segundos é encerrado à força, com pedidos abertos.',
    depois: [['14:00', 'Publicação no meio da tarde.'], ['14:01', 'Dezenas de compras terminam em erro.'], ['14:02', 'Alguns pagamentos foram feitos sem gerar pedido.']],
    certo: `      terminationGracePeriodSeconds: 30
      containers:
        - name: api
          image: registro.example/api:2.4.0
          # sem shell no meio, o java é o processo principal
          command: ["java", "-jar", "/app/api.jar"]
# na aplicação Spring: server.shutdown=graceful`,
    regra: 'Quem recebe o pedido de parada precisa ser a sua aplicação.',
    peca: 'Rode a aplicação como processo principal, com encerramento gradual, e teste apagando um pod durante uma compra.',
    fonte: ['Kubernetes: fim da vida de um pod', 'https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/#pod-termination'],
  },
  {
    t: 'Proteção que ninguém consegue mover', arq: 'pdb.yaml', lang: 'yaml',
    pedido: 'Garantir que a API não caia durante a manutenção dos servidores.',
    ia: 'Com 2 réplicas, exijo as 2 no ar. Proteção máxima!',
    cod: `apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api
spec:
»  minAvailable: 2
  selector:
    matchLabels: { app: api }
---
# trecho do Deployment
spec:
»  replicas: 2`,
    pistas: [
      ['Ver quantas saídas são permitidas', 'NAME   MIN AVAILABLE   ALLOWED DISRUPTIONS\napi    2               0'],
      ['Esvaziar um servidor para atualizar', 'error when evicting pods: Cannot evict pod as it would violate the pod\'s disruption budget.\n(tentando de novo, sem fim)'],
    ],
    opcoes: ['Nenhum pod pode sair, e a manutenção nunca termina', 'minAvailable só aceita porcentagem', 'O PodDisruptionBudget apaga os pods', 'O seletor deveria usar o nome do pod'],
    porque: 'Se há duas réplicas e as duas são obrigatórias, sobra zero para mover. O servidor nunca esvazia, e a atualização de segurança fica parada. O limite deve permitir que pelo menos uma saia.',
    depois: [['Mês 1', 'Versão publicada.'], ['Mês 2', 'Atualização de segurança dos servidores.'], ['Mês 2', 'A tarefa trava por horas até alguém forçar.'], ['Mês 2', 'Forçada, a troca derruba as duas réplicas juntas.']],
    certo: `spec:
  maxUnavailable: 1
  selector:
    matchLabels: { app: api }
---
spec:
  replicas: 3`,
    regra: 'Proteção boa ainda deixa espaço para a manutenção.',
    peca: 'Confira se ALLOWED DISRUPTIONS é maior que zero e simule a retirada de um servidor.',
    fonte: ['Kubernetes: interrupções', 'https://kubernetes.io/docs/concepts/workloads/pods/disruptions/'],
  },
  {
    t: 'Um pod a mais na troca', arq: 'deployment.yaml', lang: 'yaml',
    pedido: 'Trocar a versão da API sem ficar com menos gente atendendo.',
    ia: 'Atenção: maxUnavailable zero vai impedir qualquer publicação.',
    cod: `spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    spec:
      containers:
        - name: api
          image: registro.example/api:2.5.0
          readinessProbe:
            httpGet: { path: /pronto, port: 8080 }`,
    pistas: [
      ['Acompanhar uma publicação', '3 antigos + 1 novo\n2 antigos + 2 novos\n1 antigo  + 3 novos\n3 novos'],
      ['Publicar uma versão que não fica pronta', '3 antigos atendendo, 1 novo esperando\nNenhum erro para quem usa.'],
    ],
    opcoes: ['Com maxUnavailable 0, a troca nunca acontece', 'Falta apagar os pods antigos à mão', 'maxSurge deveria ser igual às réplicas', 'A verificação de prontidão atrasa sem necessidade'],
    porque: 'maxUnavailable 0 com maxSurge 1 quer dizer: crie um novo, espere ficar pronto e só então tire um antigo. Travaria apenas se os dois fossem zero. Se a versão nova estiver quebrada, ela nunca fica pronta, e a antiga continua atendendo.',
    depois: [['15:00', 'Publicação no horário de pico.'], ['15:03', 'Troca concluída, sem nenhum erro.'], ['Dia 20', 'Uma versão com defeito fica presa na entrada, e ninguém percebe de fora.']],
    regra: 'Crie o novo, espere ficar pronto e só então tire o antigo.',
    peca: 'Explique, passo a passo, quantos pods existem durante a publicação e o que acontece se a versão nova falhar.',
    fonte: ['Kubernetes: atualização gradual', 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/#rolling-update-deployment'],
  },
  {
    t: 'O serviço sem ninguém atrás', arq: 'terminal do cluster',
    objetivo: 'Os pods estão saudáveis, mas o serviço não responde. Descubra por quê e corrija.',
    cena: 'O Service encontra os pods pelas etiquetas. O terminal aceita: kubectl get pods --show-labels, kubectl describe service pagamentos, kubectl get endpoints pagamentos e kubectl set selector service pagamentos CHAVE=valor.',
    campo: 'Comando', linhas: 1, inicial: 'kubectl get pods --show-labels', rotulo: 'O que será executado',
    previa: v => `$ ${v}`,
    testa(v) {
      const c = v.trim().replace(/\s+/g, ' ');
      if (/^kubectl get pods?( --show-labels)?$/.test(c)) return { resposta: c.includes('labels') ? 'NAME               READY   STATUS    LABELS\npagamentos-6b1d    1/1     Running   app=pagamentos-api\npagamentos-8c4f    1/1     Running   app=pagamentos-api' : 'NAME               READY   STATUS\npagamentos-6b1d    1/1     Running\npagamentos-8c4f    1/1     Running\n\nTudo saudável. Veja também as etiquetas: --show-labels' };
      if (/^kubectl describe (service|svc) pagamentos$/.test(c)) return { resposta: 'Name:       pagamentos\nSelector:   app=pagamentos\nPort:       80/TCP\nTargetPort: 8080/TCP\nEndpoints:  <none>' };
      if (/^kubectl get (endpoints|ep) pagamentos$/.test(c)) return { resposta: 'NAME         ENDPOINTS\npagamentos   <none>\n\nO serviço existe, mas não encontrou nenhum pod.' };
      if (/^kubectl set selector (service|svc) pagamentos app=pagamentos-api$/.test(c)) return { ok: true, resposta: 'service/pagamentos selector updated\n\nNAME         ENDPOINTS\npagamentos   10.1.0.14:8080,10.1.0.22:8080' };
      if (/^kubectl set selector /.test(c)) return { resposta: 'Seletor alterado, mas ENDPOINTS continua <none>.\nEle precisa ser igual à etiqueta dos pods.' };
      return { resposta: 'Comando não reconhecido neste laboratório. Confira a escrita na cena.' };
    },
    solucao: 'kubectl set selector service pagamentos app=pagamentos-api',
    dicas: ['Compare duas coisas: as etiquetas dos pods e o Selector em kubectl describe service pagamentos', 'Os pods usam app=pagamentos-api. Faça o serviço procurar por essa etiqueta.'],
    venceu: 'O serviço voltou. Como evitar que se repita?', titulo: 'Problema resolvido',
    opcoes: ['Corrigir o seletor no arquivo versionado e alertar quando um serviço ficar sem endpoints', 'Reiniciar os pods toda noite', 'Trocar o Service pelo endereço IP de um pod', 'Aumentar o tempo de espera de quem chama'],
    porque: 'Service e pods não se conhecem pelo nome, e sim pelas etiquetas. Uma letra diferente basta para o serviço ficar vazio, sem erro nenhum na criação. Quando os pods estão bem e ninguém responde, o primeiro lugar para olhar é a lista de endpoints.',
    certo: `apiVersion: v1
kind: Service
metadata:
  name: pagamentos
spec:
  selector:
    app: pagamentos-api
  ports:
    - port: 80
      targetPort: 8080`,
    lang: 'yaml',
    regra: 'Pod saudável e serviço mudo? Olhe os endpoints.',
    peca: 'O serviço não responde, mas os pods estão prontos. Diga a ordem das verificações, dos endpoints até a rede.',
    fonte: ['Kubernetes: depurar serviços', 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/'],
  },
];
