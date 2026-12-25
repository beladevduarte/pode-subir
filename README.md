# Pode Subir?

Um jogo no navegador para aprender a revisar código feito por IA.

**Jogar:** https://beladevduarte.github.io/pode-subir/

A IA entrega um código que funciona e garante que está pronto. Quem joga lê, investiga e decide se vai para produção. Depois vê a consequência, a correção e um pedido melhor para fazer à IA. Algumas fases têm código correto, e barrar à toa também custa pontos.

## Trilhas

| Trilha | Fases | Temas |
| --- | --- | --- |
| Java | 9 | permissão, dinheiro, exceções, concorrência, testes, igualdade, imutabilidade |
| C# e .NET | 6 | SQL, dados de entrada, HttpClient, N+1, repetição |
| Kubernetes | 11 | segredos, privilégios, limites, probes, RBAC, diagnóstico, volumes, rede, escala |
| Linux e terminal | 6 | registros, permissões, scripts, instalação, backup, sudo |
| Hacking ético | 8 | adulteração de preço, injeção de SQL, XSS, travessia de diretórios, SSRF, escopo, senha de fábrica, isolamento |
| Criptografia | 6 | cifra de César, frequência, modo do AES, senhas, reuso de chave, HMAC |
| Segurança na internet | 7 | golpes, senhas, códigos de acesso, pacotes falsos, dados no chat |

Os laboratórios são simulados e rodam dentro da página. Nenhum site real é acessado. O progresso fica só no navegador.

## Rodar e testar

```
npm install
npm run build
npm test
node testes/navegador.mjs
```

O último comando abre um Chrome sem janela, joga as 53 fases no computador e no celular e salva fotos em `capturas/`.

## Criar uma fase

As fases ficam em `fonte/fases/`. O sinal `»` no começo de uma linha marca onde está o problema, e uma fase sem esse sinal é de código correto. Em `opcoes`, a primeira é a certa: a tela embaralha.

Para ler mais sobre a história por trás da trilha de criptografia: *The Code Book*, de Simon Singh.

Feito com JavaScript, three.js e esbuild.
