// Programas pequenos que conferem regras da linguagem. Os testes comparam a saída com a esperada,
// e compiladores.mjs executa os mesmos programas no Java e no C# oficiais.
const p = (...x) => x.map(v => `System.out.println(${v});`).join('\n'), w = (...x) => x.map(v => `Console.WriteLine(${v});`).join('\n');
const mapa = chaves => `Map<String, Integer> m = new HashMap<>();\n${chaves.map((c, i) => `m.put("${c}", ${i});`).join('\n')}\nfor (String k : m.keySet()) {\n    System.out.println(k + m.get(k));\n}\nSystem.out.println(m);`;
const FRUTAS = ['banana', 'abacaxi', 'uva'], MUITAS = ['a1', 'b22', 'c333', 'd4', 'e55', 'f666', 'g7', 'h88', 'i999', 'j0', 'k11', 'l222', 'm3', 'n44', 'o555'];
export const REGRAS = {
  java: [
    ['split descarta os vazios do fim', p('"a,b,,".split(",").length', '",a".split(",").length', '"".split(",").length'), '2\n2\n1\n'],
    ['split usa expressão regular', p('"a.b".split(".").length', '"a.b".split("\\\\.").length', '"a|b".split("|").length', '"a1b22c".split("[0-9]+")[2]', '"abc".split("").length'), '0\n2\n3\nc\n3\n'],
    ['menor int', p('-2147483648', 'Integer.parseInt("-2147483648")'), '-2147483648\n-2147483648\n'],
    ['número que não cabe em int', `try {\n    ${p('Integer.parseInt("99999999999")')}\n} catch (NumberFormatException e) {\n    ${p('"não cabe"')}\n}`, 'não cabe\n'],
    ['texto nulo', `String s = null;\ntry {\n    ${p('"xnull".contains(s)')}\n} catch (NullPointerException e) {\n    ${p('"nulo"', '"a".equals(s)', '"a".equalsIgnoreCase(s)')}\n}`, 'nulo\nfalse\nfalse\n'],
    ['zero negativo', p('-0.0', '0.0'), '-0.0\n0.0\n'],
    ['conta com atribuição converte para o tipo da variável', `int x = 1;\nx += 3000000000.0;\nchar c = 'a';\nc += 65536;\n${p('x', 'c')}`, '2147483647\na\n'],
    ['final sem valor recebe um só', `final int x;\nx = 3;\n${p('x')}`, '3\n'],
    ['Math.round com conversão', `int x = (int) Math.round(2.5);\n${p('x')}`, '3\n'],
    ['mapa pequeno segue o hash', mapa(FRUTAS), null],
    ['mapa que cresceu segue o hash', mapa(MUITAS), null],
    ['mapa com número e caractere', `Map<Integer, String> m = new HashMap<>();\nm.put(40, "a");\nm.put(-7, "b");\nm.put(17, "c");\nMap<Character, Integer> n = new HashMap<>();\nn.put('z', 1);\nn.put('b', 2);\nMap<Double, Integer> d = new HashMap<>();\nd.put(2.5, 1);\nd.put(0.1, 2);\nd.put(7.0, 3);\n${p('m', 'n', 'd')}`, null],
    ['replace trata $ como texto', p('"a-b".replace("-", "$&")'), 'a$&b\n'],
    ['método que devolve de dentro do do', `static int f() {\n    do {\n        return 1;\n    } while (true);\n}\n${p('f()')}`, '1\n'],
  ],
  cs: [
    ['double grande e pequeno', w('0.0001', '0.00001', '100000000000000.0', '1000000000000000.0', '1234567890123456.0', '10000000000000000.0', '100000000000000000.0', '123456789012345680.0', '-0.0'), '0.0001\n1E-05\n100000000000000\n1000000000000000\n1234567890123456\n10000000000000000\n1E+17\n1.2345678901234568E+17\n-0\n'],
    ['Split mantém os vazios', w('"a,b,,".Split(",").Length', '"a.b".Split(".").Length'), '4\n2\n'],
    ['Parse aceita espaço em volta', w('int.Parse(" 12 ")'), '12\n'],
    ['número que não cabe em int', `try {\n    ${w('int.Parse("99999999999")')}\n} catch (FormatException) {\n    ${w('"formato"')}\n} catch (Exception) {\n    ${w('"não cabe"')}\n}`, 'não cabe\n'],
    ['dicionário segue a ordem de chegada', `Dictionary<string, int> m = new();\nm["uva"] = 1;\nm["abacaxi"] = 2;\nforeach (string k in m.Keys) {\n    ${w('k')}\n}`, 'uva\nabacaxi\n'],
  ],
};
