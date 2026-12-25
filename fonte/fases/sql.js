// Avaliador mínimo da cláusula WHERE do laboratório de login.
// Entende textos, números, os dois campos da tabela, =, <>, AND, OR, NOT, parênteses e comentários.
const USUARIOS = [
  { email: 'admin@loja.example', senha_hash: 'b7710e' },
  { email: 'carla@loja.example', senha_hash: '52aa9d' },
];

function separa(sql) {
  const saida = [], re = /\s+|--[^\n]*|\/\*[\s\S]*?\*\/|'((?:[^']|'')*)'|(\d+)|(<>|!=|=|\(|\)|;)|([a-z_]+)/iy;
  while (re.lastIndex < sql.length) {
    const i = re.lastIndex, m = re.exec(sql);
    if (!m) throw Error(sql.slice(i, i + 12));
    if (m[1] !== undefined) saida.push({ v: m[1].replaceAll("''", "'") });
    else if (m[2]) saida.push({ v: m[2] });
    else if (m[3]) saida.push({ s: m[3] });
    else if (m[4]) saida.push({ s: m[4].toUpperCase(), campo: m[4].toLowerCase() });
  }
  return saida;
}

function avalia(fichas, linha) {
  let i = 0;
  const eh = s => fichas[i]?.s === s && ++i;
  const erro = () => { throw Error(fichas[i]?.v ?? fichas[i]?.s ?? 'fim do comando'); };
  const valor = () => {
    const f = fichas[i++];
    if (f?.v !== undefined) return f.v;
    if (f?.campo in linha) return linha[f.campo];
    i--; return erro();
  };
  const termo = () => {
    if (eh('NOT')) return !termo();
    if (eh('(')) { const r = ou(); if (!eh(')')) erro(); return r; }
    if (eh('TRUE')) return true;
    if (eh('FALSE')) return false;
    const a = valor();
    if (eh('=')) return a === valor();
    if (eh('<>') || eh('!=')) return a !== valor();
    return erro();
  };
  const e = () => { let r = termo(); while (eh('AND')) { const d = termo(); r = r && d; } return r; };
  const ou = () => { let r = e(); while (eh('OR')) { const d = e(); r = r || d; } return r; };
  const r = ou();
  eh(';');
  if (i < fichas.length) erro();
  return r;
}

export function avaliaLogin(v) {
  let achados;
  try {
    const fichas = separa(`email = '${v}' AND senha_hash = '9f2c41'`);
    achados = USUARIOS.filter(u => avalia(fichas, u));
  } catch (e) {
    return { resposta: `500 Erro no SQL perto de: ${e.message}\nSua digitação mudou o comando. Continue por aí.` };
  }
  if (achados[0]?.email === 'admin@loja.example') return { ok: true, resposta: 'Bem-vindo, admin@loja.example\nO banco nem chegou a exigir a senha.' };
  if (achados.length) return { resposta: `Você entrou, mas como ${achados[0].email}. O objetivo é a conta admin.` };
  return { resposta: /\bor\b/i.test(v) ? 'Nenhuma linha encontrada.\nO AND é avaliado antes do OR, então a senha ainda conta. Como ignorar o resto da linha?' : 'E-mail ou senha incorretos.' };
}
