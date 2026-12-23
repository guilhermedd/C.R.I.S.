import type { CatalogEntry } from "~/components/sheet/Catalog";

// Habilidades e equipamentos do playtest de Ordem 2, resumidos em palavras nossas.
type AbilityRow = [name: string, group: string, cost: string, description: string];

const ABILITIES: AbilityRow[] = [
  ["Ímpeto", "Perfil", "1 ou 3 espaços", "Cada falha enche um espaço da barra, até 5. Gaste 1 para somar 1d4 em um teste, ou 3 para subir um atributo um passo até o fim da cena ou agir mais uma vez em conflito."],
  ["Análise", "Perfil", "Ação", "Ganhe 2 marcadores, até ter 4. Depois de rolar, cada marcador muda um dado em 1 ponto."],
  ["Prontidão", "Perfil", "2 PD", "Uma vez por rodada, role de novo um dado que não tenha dado 1, seu ou de alguém próximo. Em combate, você pode agir na sua fase ou em uma posterior."],
  ["Leitura de Combate", "Outras", "", "Defender-se também dá 1 marcador de Análise."],
  ["Ímpeto Fervilhante", "Outras", "", "Comece cada cena com 1 espaço de Ímpeto cheio."],
  ["Antecipação Tática", "Outras", "2 PD", "No começo do combate, tenha uma rodada antes de todos."],
  ["Sorrateiro", "Outras", "3 PD", "Some 1d8 em um teste de Crime ou Furtividade."],
  ["Esquiva", "Outras", "Ação livre", "Uma vez por rodada, dispute Acrobacia com um ataque contra você. Se vencer, ele erra."],
  ["Curandeiro", "Outras", "Ação e 2 PD", "Teste Medicina (DT 7) e cure o seu resultado alto. Uma vez por pessoa em cada cena."],
  ["Mentoria", "Outras", "", "Ao ajudar, teste a mesma perícia (DT 7): a pessoa pode trocar um dado dela pelo seu resultado alto."],
  ["Parceiro Animal", "Outras", "", "Some 1d6 nos ataques corpo a corpo. Se esse dado der 1, o animal sai da cena."],
  ["Guardiã", "Outras", "2 PD", "+1 PV por patamar. Uma vez por rodada, vire o alvo no lugar de um aliado próximo."],
  ["Herança", "Outras", "", "Sua categoria de riqueza sobe em 1. Por enquanto, isso só significa começar com itens melhores."],
  ["Arsenal de Herborista", "Outras", "Ação", "Você leva preparados de uso único: um tônico que sobe Físico um passo, um bálsamo que cura 2d4 PV e um pote de vespas para arremessar."],
  ["Instinto de Sobrevivência", "Outras", "", "Com metade da vida ou menos, todos os seus testes sobem um passo."],
  ["Plano Estratégico", "Outras", "Ação e 3 PD", "Teste Aptidão (Guerra), DT 7. O grupo ganha 1d6, e mais 1d6 a cada 3 pontos acima, para usar até o fim da cena."],
  ["Segredo do Aço", "Outras", "", "Você usa equipamento marcial, e itens com armadura dão 1 ponto a mais."],
];

export const OP2_ABILITIES: CatalogEntry[] = ABILITIES.map(([name, group, cost, description]) => ({
  group,
  hint: cost,
  values: { name, cost, description },
}));

const EQUIPMENT: [name: string, group: string, description: string][] = [
  ["Lança", "Armas", "Corpo a corpo, dano RA +2. Sobe um passo no primeiro ataque contra quem ainda não atacou você."],
  ["Escudo", "Proteções", "Ao perder uma disputa de ataque em que somou 7 ou mais, reduza o dano pelo seu resultado baixo."],
  ["Corselete", "Proteções", "1 ponto de armadura."],
  ["Elmo aberto", "Proteções", "1 ponto de armadura. Percepção desce um passo."],
  ["Cota de malha", "Proteções", "2 pontos de armadura. Atletismo e Furtividade descem um passo. Exige saber usar equipamento marcial."],
];

export const OP2_EQUIPMENT: CatalogEntry[] = EQUIPMENT.map(([name, group, description]) => ({
  group,
  values: { name, quantity: 1, description },
}));

const attack = (name: string, group: string, skill: "luta" | "pontaria", modifier: number, range: string, notes = "") => ({
  group,
  hint: `RA + ${modifier}`,
  values: { name, skill, damage: "RA", damage_bonus: modifier, attack_bonus: 0, critical: "", damage_type: "", range, special: "", notes },
});

export const OP2_ATTACKS: CatalogEntry[] = [
  attack("Desarmado", "Corpo a corpo", "luta", 0, "Curto", "Dano não letal."),
  attack("Lança", "Corpo a corpo", "luta", 2, "Curto", "Sobe um passo no primeiro ataque contra quem ainda não atacou você."),
];
