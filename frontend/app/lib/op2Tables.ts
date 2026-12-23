import { rollExpression, rollTotal } from "~/lib/dice";
import type { Roll } from "~/lib/dice";

type Row = [upTo: number, name: string, effect: string];

// Tabelas do playtest, com os efeitos resumidos em palavras nossas.
// O número é o maior resultado de cada linha.
const TABLES: Record<string, Row[]> = {
  fumble: [
    [1, "Vexame", "Conte como a sua falha foi constrangedora."],
    [2, "Machucado", "Físico desce um passo até o fim da cena."],
    [3, "Desatenção", "Mente desce um passo até o fim da cena."],
    [4, "Irritação", "Emoção desce um passo até o fim da cena."],
    [5, "Acidente", "Perca 1d4 de vida."],
    [6, "Frustração", "Perca 1d4 de determinação."],
    [7, "Perda", "Algo que você carregava se perde ou quebra."],
    [8, "Sorte", "Nada mais acontece."],
  ],
  injury: [
    [4, "Morte súbita", "O personagem morre."],
    [9, "Morte lenta", "Recupere 1 PV e acorde, mas o personagem morre no fim da próxima rodada."],
    [10, "Laceração profunda", "O máximo de PV cai 2. Pode acumular."],
    [11, "Olho perdido", "−1 em Percepção e Pontaria."],
    [12, "Mão perdida", "Só um item empunhado; tarefas de duas mãos ficam piores ou impossíveis."],
    [13, "Pé perdido", "−2 passos para se mover e perseguir a pé."],
    [14, "Tendão rompido", "−2 em Acrobacia."],
    [15, "Músculo rompido", "−2 em Atletismo."],
    [16, "Órgão interno", "−2 em Vigor."],
    [17, "Órgão sensorial", "−2 em Percepção."],
    [18, "Cicatriz", "−2 em Persuasão e +1 em Intimidar."],
    [19, "Contusão", "Físico desce um passo até o fim da cena."],
    [Infinity, "Adrenalina", "Recupere 1 PV, sem sequela."],
  ],
  trauma: [
    [4, "Colapso total", "O personagem se perde."],
    [6, "Estresse pós-traumático", "Todo dano emocional que você sofre aumenta em 1."],
    [8, "Degradação cognitiva", "−1 nos testes de Mente."],
    [10, "Mácula psíquica", "−1 nos testes de Emoção."],
    [12, "Chaga da alma", "O máximo de PD cai 2."],
    [14, "Retração", "−2 em Persuasão e Intuição."],
    [17, "Pânico", "Receba um dado de pavor."],
    [19, "Estupor", "Perca a próxima ação."],
    [Infinity, "Ânimo", "Recupere 1 PD, sem sequela."],
  ],
};

export function tableResult(roll: Roll): { name: string; effect: string } | null {
  const rows = roll.table && Object.hasOwn(TABLES, roll.table) ? TABLES[roll.table] : null;
  const row = rows?.find(([upTo]) => rollTotal(roll) <= upTo);
  return row ? { name: row[1], effect: row[2] } : null;
}

const table = (label: string, name: string, dice: string, bonus = 0) =>
  ({ ...rollExpression(label, dice, bonus), table: name }) as Roll;

export const rollFumble = () => table("Falha crítica", "fumble", "1d8");
export const rollInjury = (tier: number) => table("Lesão", "injury", "1d20", tier);
export const rollTrauma = (tier: number) => table("Trauma", "trauma", "1d20", tier);
