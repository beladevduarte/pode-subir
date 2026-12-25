# Pode Subir?

Um curso e um jogo no navegador: aprenda a programar em Java e C#, e depois a revisar código feito por IA.

**Jogar:** https://beladevduarte.github.io/pode-subir/

## Curso

São 16 aulas e 89 exercícios, da primeira variável até classes, exceções e a validação de um CPF. O código é escrito na página, em Java ou C#, e os testes conferem na hora. Cada aula segue a mesma ordem: ler e prever, mexer em um exemplo, montar linhas, consertar um erro e escrever do zero. Quem trava pode transformar o exercício em peças para ordenar. O que foi resolvido volta para revisão em 1, 3, 7, 16 e 35 dias. Há também um treino com códigos sorteados.

O código roda em um interpretador próprio (`fonte/programar/motor.js`), que cobre a parte das linguagens usada nas aulas. `testes/compiladores.mjs` executa os exemplos, as soluções e rodadas do treino nos compiladores oficiais e compara as saídas.

## Jogo

A IA entrega um código que funciona e garante que está pronto. Quem joga lê, investiga e decide se vai para produção. Depois vê a consequência, a correção e um pedido melhor para fazer à IA. Algumas fases têm código correto, e barrar à toa também custa pontos.

## Trilhas

| Trilha | Fases | Temas |
| --- | --- | --- |
| Java | 10 | permissão, dinheiro, exceções, concorrência, testes, igualdade, imutabilidade, idempotência |
| C# e .NET | 8 | SQL, dados de entrada, HttpClient, N+1, repetição, tempo de vida de serviços, herança |
| Código limpo | 8 | comentários, efeitos escondidos, saídas antecipadas, refatoração, tipos, arquitetura, leitura de erros |
| Kubernetes | 12 | segredos, privilégios, limites, probes, RBAC, padrões de segurança, diagnóstico, volumes, rede, escala |
| Linux e terminal | 8 | registros, permissões, scripts, instalação, backup, sudo, módulos do kernel, isolamento |
| Hacking ético | 9 | adulteração de preço, injeção de SQL, injeção de comandos, XSS, travessia de diretórios, SSRF, escopo, senha de fábrica, isolamento |
| Criptografia | 6 | cifra de César, frequência, modo do AES, senhas, reuso de chave, HMAC |
| Segurança na internet | 8 | golpes, senhas, códigos de acesso, Wi-Fi público, pacotes falsos, dados no chat |

Os laboratórios são simulados e rodam dentro da página. Nenhum site real é acessado. O progresso fica só no navegador.

## Rodar e testar

```
npm install
npm run build
npm test
node testes/compiladores.mjs cs
node testes/compiladores.mjs java
node testes/navegador.mjs
```

O último comando abre um Chrome sem janela, joga as 69 fases, resolve o curso nas duas linguagens no computador e no celular e salva fotos em `capturas/`.

## Criar uma fase

As fases ficam em `fonte/fases/`. O sinal `»` no começo de uma linha marca onde está o problema, e uma fase sem esse sinal é de código correto. Em `opcoes`, a primeira é a certa: a tela embaralha.

Para ler mais sobre a história por trás da trilha de criptografia: *The Code Book*, de Simon Singh.

Feito com JavaScript, CodeMirror, three.js e esbuild.
