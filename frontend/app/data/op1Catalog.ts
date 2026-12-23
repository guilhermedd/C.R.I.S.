import type { CatalogEntry } from "~/components/sheet/Catalog";

// Armas e equipamentos do livro básico da 1ª edição. Os efeitos estão resumidos em
// palavras nossas; os números são das tabelas de equipamento.
type Weapon = [
  name: string,
  group: "Simples" | "Táticas" | "Pesadas",
  skill: "luta" | "pontaria",
  damage: string,
  critical: string,
  type: string,
  range: string,
  category: "0" | "I" | "II" | "III",
  space: 1 | 2,
  special?: string,
];

const WEAPONS: Weapon[] = [
  ["Bastão", "Simples", "luta", "1d6", "x2", "Impacto", "", "0", 1, "1d8 com as duas mãos"],
  ["Cajado", "Simples", "luta", "1d6", "x2", "Impacto", "", "0", 2, "Ágil, duas mãos"],
  ["Faca", "Simples", "luta", "1d4", "19", "Corte", "Curto", "0", 1, "Ágil, arremesso, leve"],
  ["Lança", "Simples", "luta", "1d6", "x2", "Perfuração", "Curto", "0", 1, "Arremesso"],
  ["Machete", "Simples", "luta", "1d6", "19", "Corte", "", "0", 1],
  ["Martelo", "Simples", "luta", "1d6", "x2", "Impacto", "", "0", 1, "Leve"],
  ["Punhal", "Simples", "luta", "1d4", "x3", "Perfuração", "", "0", 1, "Ágil, leve"],
  ["Arco", "Simples", "pontaria", "1d6", "x3", "Perfuração", "Médio", "0", 2, "Duas mãos, flechas"],
  ["Besta", "Simples", "pontaria", "1d8", "19", "Perfuração", "Médio", "0", 2, "Duas mãos, flechas"],
  ["Fuzil de Caça", "Simples", "pontaria", "2d8", "19/x3", "Balístico", "Médio", "I", 2, "Duas mãos, balas longas"],
  ["Pistola", "Simples", "pontaria", "1d12", "18", "Balístico", "Curto", "I", 1, "Leve, balas curtas"],
  ["Revólver", "Simples", "pontaria", "2d6", "19/x3", "Balístico", "Curto", "I", 1, "Leve, balas curtas"],
  ["Acha", "Táticas", "luta", "1d12", "x3", "Corte", "", "I", 2, "Duas mãos"],
  ["Corrente", "Táticas", "luta", "1d8", "x2", "Impacto", "", "0", 1],
  ["Espada", "Táticas", "luta", "1d8", "19", "Corte", "", "I", 1, "1d10 com as duas mãos"],
  ["Florete", "Táticas", "luta", "1d6", "18", "Corte", "", "I", 1, "Ágil"],
  ["Gadanho", "Táticas", "luta", "2d4", "x4", "Corte", "", "I", 2, "Duas mãos"],
  ["Katana", "Táticas", "luta", "1d10", "19", "Corte", "", "I", 2, "Ágil, duas mãos"],
  ["Maça", "Táticas", "luta", "2d4", "x2", "Impacto", "", "I", 1],
  ["Machadinha", "Táticas", "luta", "1d6", "x3", "Corte", "Curto", "0", 1, "Arremesso, leve"],
  ["Machado", "Táticas", "luta", "1d8", "x3", "Corte", "", "I", 1],
  ["Marreta", "Táticas", "luta", "3d4", "x2", "Impacto", "", "I", 2, "Duas mãos"],
  ["Montante", "Táticas", "luta", "2d6", "19", "Corte", "", "I", 2, "Duas mãos"],
  ["Motosserra", "Táticas", "luta", "3d6", "x2", "Corte", "", "I", 2, "Duas mãos"],
  ["Nunchaku", "Táticas", "luta", "1d8", "x2", "Impacto", "", "0", 1, "Ágil, leve"],
  ["Arco Composto", "Táticas", "pontaria", "1d10", "x3", "Perfuração", "Médio", "I", 2, "Duas mãos, flechas"],
  ["Balestra", "Táticas", "pontaria", "1d12", "19", "Perfuração", "Médio", "I", 2, "Duas mãos, flechas"],
  ["Espingarda", "Táticas", "pontaria", "4d6", "x3", "Balístico", "Curto", "I", 2, "Duas mãos, cartuchos"],
  ["Fuzil de Assalto", "Táticas", "pontaria", "2d10", "19/x3", "Balístico", "Médio", "II", 2, "Automática, duas mãos, balas longas"],
  ["Fuzil de Precisão", "Táticas", "pontaria", "2d10", "19/x3", "Balístico", "Longo", "III", 2, "Duas mãos, balas longas"],
  ["Submetralhadora", "Táticas", "pontaria", "2d6", "19/x3", "Balístico", "Curto", "I", 1, "Automática, balas curtas"],
  ["Bazuca", "Pesadas", "pontaria", "10d8", "x2", "Impacto", "Médio", "III", 2, "Atinge também quem está a 3 m do alvo"],
  ["Lança-chamas", "Pesadas", "pontaria", "6d6", "x2", "Fogo", "Curto", "III", 2, "Duas mãos, combustível"],
  ["Metralhadora", "Pesadas", "pontaria", "2d12", "19/x3", "Balístico", "Médio", "II", 2, "Automática, balas longas"],
];

export const OP1_WEAPONS: CatalogEntry[] = [
  {
    group: "Simples",
    hint: "1d3 · x2 · Impacto",
    values: { name: "Desarmado", skill: "luta", damage: "1d3", critical: "x2", attack_bonus: 0, damage_bonus: 0, damage_type: "Impacto", range: "", special: "Não letal", notes: "" },
  },
  ...WEAPONS.map(([name, group, skill, damage, critical, type, range, , , special = ""]) => ({
    group,
    hint: [damage, critical, type, range].filter(Boolean).join(" · "),
    values: { name, skill, damage, critical, attack_bonus: 0, damage_bonus: 0, damage_type: type, range, special, notes: "" },
  })),
];

type Gear = [name: string, group: string, category: "0" | "I" | "II", space: number, description: string];

const GEAR: Gear[] = [
  ["Proteção Leve", "Proteções", "I", 2, "Defesa +5. Some em Equip., ao lado do escudo de Defesa."],
  ["Proteção Pesada", "Proteções", "II", 5, "Defesa +10, mas atrapalha testes com penalidade de carga."],
  ["Escudo", "Proteções", "I", 1, "Defesa +2, somada à da proteção. Ocupa uma mão."],
  ["Balas Curtas", "Munição", "0", 1, "Duram duas cenas."],
  ["Balas Longas", "Munição", "I", 1, "Duram uma cena."],
  ["Cartuchos", "Munição", "I", 1, "Para espingardas. Duram uma cena."],
  ["Combustível", "Munição", "I", 1, "Para lança-chamas. Dura uma cena."],
  ["Flechas", "Munição", "0", 1, "Duram a missão inteira."],
  ["Foguete", "Munição", "I", 1, "Vale um disparo de bazuca."],
  ["Kit de Perícia", "Acessórios", "0", 1, "Sem o kit que a perícia exige, o teste sofre –5."],
  ["Utensílio", "Acessórios", "I", 1, "+2 em uma perícia, menos Luta e Pontaria. Combine com o mestre."],
  ["Vestimenta", "Acessórios", "I", 1, "+2 em uma perícia, menos Luta e Pontaria. Combine com o mestre."],
  ["Granada de Atordoamento", "Explosivos", "0", 1, "Ação padrão, alcance médio, raio de 6 m. Atordoa quem estiver na área."],
  ["Granada de Fragmentação", "Explosivos", "I", 1, "Ação padrão, alcance médio, raio de 6 m. 8d6 de perfuração."],
  ["Granada de Fumaça", "Explosivos", "0", 1, "Ação padrão, alcance médio, raio de 6 m. Cega e esconde quem estiver na área."],
  ["Granada Incendiária", "Explosivos", "I", 1, "Ação padrão, alcance médio, raio de 6 m. 6d6 de fogo."],
  ["Mina Antipessoal", "Explosivos", "I", 1, "Detonada à distância em um cone de 6 m. 12d6 de perfuração; Reflexos DT Int reduz à metade."],
  ["Algemas", "Itens operacionais", "0", 1, "Prendem quem você agarrar e vencer em um novo teste. Presa, a pessoa sofre –5 em testes com as mãos."],
  ["Arpéu", "Itens operacionais", "0", 1, "Pontaria (DT 15) para prender. Com corda, +5 em Atletismo para subir."],
  ["Bandoleira", "Itens operacionais", "I", 1, "Uma vez por rodada, saque ou guarde um item como ação livre."],
  ["Binóculos", "Itens operacionais", "0", 1, "+5 em Percepção para ver longe."],
  ["Bloqueador de Sinal", "Itens operacionais", "I", 1, "Corta o sinal dos celulares em alcance médio."],
  ["Cicatrizante", "Itens operacionais", "I", 1, "Ação padrão: cura 2d8+2 PV. Uso único."],
  ["Corda", "Itens operacionais", "0", 1, "10 metros. +5 em Atletismo para descer."],
  ["Equipamento de Sobrevivência", "Itens operacionais", "0", 2, "+5 em Sobrevivência para acampar e se orientar, mesmo sem treino."],
  ["Lanterna Tática", "Itens operacionais", "I", 1, "Ação de movimento: ofusca um alvo próximo por 1 rodada, uma vez por cena."],
  ["Máscara de Gás", "Itens operacionais", "0", 1, "+10 em Fortitude contra o que depende de respirar."],
  ["Mochila Militar", "Itens operacionais", "I", 0, "Aumenta em 2 os espaços que você carrega."],
  ["Óculos de Visão Térmica", "Itens operacionais", "I", 1, "Ignoram a penalidade por camuflagem."],
  ["Pé de Cabra", "Itens operacionais", "0", 1, "+5 em Força para arrombar portas. Serve de bastão."],
  ["Pistola de Dardos", "Itens operacionais", "I", 1, "Ataque à distância que faz dormir até o fim da cena (Fortitude DT Agi reduz). Vem com 2 dardos."],
  ["Pistola Sinalizadora", "Itens operacionais", "0", 1, "Chama ajuda, ou causa 2d6 de fogo em alcance curto. Vem com 2 cargas."],
  ["Soqueira", "Itens operacionais", "0", 1, "+1 no dano desarmado."],
  ["Spray de Pimenta", "Itens operacionais", "I", 1, "Cega um alvo ao lado por 1d4 rodadas (Fortitude DT Agi evita). Dois usos."],
  ["Taser", "Itens operacionais", "I", 1, "1d6 de eletricidade e atordoa por 1 rodada (Fortitude DT Agi evita). Dois usos."],
  ["Traje Hazmat", "Itens operacionais", "I", 2, "+5 contra efeitos do ambiente e resistência a químico 10."],
  ...["Sangue", "Morte", "Conhecimento", "Energia"].map(
    (element): Gear => [`Componentes de ${element}`, "Paranormais", "0", 1, `Objetos usados para conjurar rituais de ${element}.`],
  ),
];

export const OP1_ITEMS: CatalogEntry[] = [
  ...GEAR.map(([name, group, category, space, description]) => ({
    group,
    hint: `Categoria ${category} · ${space} ${space === 1 ? "espaço" : "espaços"}`,
    values: { name, category, space, quantity: 1, equipped: false, description },
  })),
  ...WEAPONS.map(([name, group, , damage, critical, , , category, space]) => ({
    group: `Armas ${group.toLowerCase()}`,
    hint: `Categoria ${category} · ${space} ${space === 1 ? "espaço" : "espaços"}`,
    values: { name, category, space, quantity: 1, equipped: false, description: `Dano ${damage}, crítico ${critical}.` },
  })),
];
