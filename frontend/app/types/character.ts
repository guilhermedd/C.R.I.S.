export type Skill = {
    bonus: number;
    training: number;
};

export type SkillName =
    | "acrobacia"
    | "adestramento"
    | "artes"
    | "atletismo"
    | "atualidades"
    | "ciencias"
    | "crime"
    | "diplomacia"
    | "enganacao"
    | "fortitude"
    | "furtividade"
    | "iniciativa"
    | "intimidacao"
    | "intuicao"
    | "investigacao"
    | "luta"
    | "medicina"
    | "ocultismo"
    | "percepcao"
    | "pilotagem"
    | "pontaria"
    | "profissao"
    | "reflexos"
    | "religiao"
    | "sobrevivencia"
    | "tatica"
    | "tecnologia"
    | "vontade";

export type RequiredCharacterFields =
    | "name"
    | "player_name"
    | "origin"
    | "character_class"
    | "strength"
    | "agility"
    | "intellect"
    | "presence"
    | "vigor";

export type CharacterInsert = {
    [K in RequiredCharacterFields]: NonNullable<Character[K]>;
} & Partial<
    Omit<
        Character,
        RequiredCharacterFields |
        "id" |
        "user_id" |
        "defense" |
        "created_at" |
        "updated_at"
    >
>;

export type Character = {
    // Identificação
    id: string;
    user_id: string;
    name: string;
    player_name: string | null;
    avatar_url: string | null;
    origin: string | null;
    character_class: string | null;
    subclass: string | null;

    // Sistema
    system: string;
    ruleset: string;

    // Atributos
    strength: number;
    agility: number;
    intellect: number;
    presence: number;
    vigor: number;

    // Progressão
    nex: number;
    pd_per_turn: number;

    // Deslocamento
    movement_meters: number | null;
    movement_squares: number | null;

    // Vida
    health_current: number;
    health_max: number;

    // Determinação
    determination_current: number;
    determination_max: number;

    // Defesa
    defense_equipment: number;
    defense_bonus: number;
    defense: number | null;
    block: number;
    dodge: number;

    // Informações adicionais
    protections: string | null;
    resistances: string | null;
    proficiencies: string | null;

    // Perícias
    skills: Record<SkillName, Skill>;

    // Datas
    created_at: string;
    updated_at: string;
};