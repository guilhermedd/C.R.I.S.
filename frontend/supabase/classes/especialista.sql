-- Cadastra a classe Especialista completa, com as regras resumidas em palavras nossas.
-- Execute uma vez no SQL Editor, depois de supabase/admin.sql. Se já existir uma
-- classe com esse nome, o banco recusa e nada é alterado.
select id, name
from public.create_class($classe$
{
  "name": "Especialista",
  "description": "Resolve com preparo e inteligência o que os outros tentam resolver na força.\n\nReúne técnicos, cientistas, médicos, negociadores e infiltradores: em quase toda situação, alguém dessa classe conhece um caminho melhor. É a classe com mais perícias treinadas e a que mais aproveita equipamentos.",
  "famous_characters": "Arthur Cervero, Rubens Naluti, Elizabeth Webber, Samuel Norte e Chizue Akechi.",
  "hp_base": 16,
  "hp_attribute": "vigor",
  "hp_per_nex": 3,
  "effort_base": 3,
  "effort_attribute": "presence",
  "effort_per_nex": 3,
  "sanity_base": 16,
  "sanity_per_nex": 4,
  "trained_skills_base": 7,
  "trained_skills_attribute": "intellect",
  "proficiencies": "Armas simples e proteções leves.",
  "progression": [
    {
      "nex": 5,
      "gains": "Eclético, perito (2 PE, +1d6)"
    },
    {
      "nex": 10,
      "gains": "Habilidade de trilha"
    },
    {
      "nex": 15,
      "gains": "Poder de especialista"
    },
    {
      "nex": 20,
      "gains": "Aumento de atributo"
    },
    {
      "nex": 25,
      "gains": "Perito (3 PE, +1d8)"
    },
    {
      "nex": 30,
      "gains": "Poder de especialista"
    },
    {
      "nex": 35,
      "gains": "Grau de treinamento"
    },
    {
      "nex": 40,
      "gains": "Engenhosidade (veterano), Habilidade de trilha"
    },
    {
      "nex": 45,
      "gains": "Poder de especialista"
    },
    {
      "nex": 50,
      "gains": "Aumento de atributo, versatilidade"
    },
    {
      "nex": 55,
      "gains": "Perito (4 PE, +1d10)"
    },
    {
      "nex": 60,
      "gains": "Poder de especialista"
    },
    {
      "nex": 65,
      "gains": "Habilidade de trilha"
    },
    {
      "nex": 70,
      "gains": "Grau de treinamento"
    },
    {
      "nex": 75,
      "gains": "Engenhosidade (expert), Poder de especialista"
    },
    {
      "nex": 80,
      "gains": "Aumento de atributo"
    },
    {
      "nex": 85,
      "gains": "Perito (5 PE, +1d12)"
    },
    {
      "nex": 90,
      "gains": "Poder de especialista"
    },
    {
      "nex": 95,
      "gains": "Aumento de atributo"
    },
    {
      "nex": 99,
      "gains": "Habilidade de trilha"
    }
  ],
  "abilities": [
    {
      "name": "Eclético",
      "description": "Ao fazer um teste de perícia, gaste 2 PE para contar como treinado nela."
    },
    {
      "name": "Perito",
      "description": "Escolha duas perícias treinadas, menos Luta e Pontaria. Ao testar uma delas, gaste 2 PE para somar 1d6. O dado cresce com o NEX, pagando 1 PE a mais por aumento: 1d8 em 25%, 1d10 em 55% e 1d12 em 85%."
    },
    {
      "name": "Engenhosidade",
      "description": "Melhora o Eclético: com +2 PE você conta como veterano na perícia. A partir de NEX 75%, com +4 PE, conta como expert."
    },
    {
      "name": "Habilidade de Trilha",
      "description": "Escolha uma trilha em NEX 10%. Ela dá uma habilidade nova em NEX 10%, 40%, 65% e 99%."
    },
    {
      "name": "Poder de Especialista",
      "description": "Escolha um poder da lista em NEX 15%, 30%, 45%, 60%, 75% e 90%."
    }
  ],
  "powers": [
    {
      "name": "Artista Marcial",
      "description": "Seu ataque desarmado causa 1d6, pode ser letal e conta como arma ágil. O dano vira 1d8 em NEX 35% e 1d10 em NEX 70%.",
      "prerequisite": null
    },
    {
      "name": "Balística Avançada",
      "description": "Proficiência com armas táticas de fogo e +2 no dano com elas.",
      "prerequisite": null
    },
    {
      "name": "Conhecimento Aplicado",
      "description": "Gaste 2 PE para testar qualquer perícia, menos Luta e Pontaria, usando Intelecto.",
      "prerequisite": "Int 2"
    },
    {
      "name": "Hacker",
      "description": "+5 em Tecnologia para invadir sistemas, e qualquer invasão leva só uma ação completa.",
      "prerequisite": "treinado em Tecnologia"
    },
    {
      "name": "Mãos Rápidas",
      "description": "Gaste 1 PE para fazer um teste de Crime como ação livre.",
      "prerequisite": "Agi 3, treinado em Crime"
    },
    {
      "name": "Mochila de Utilidades",
      "description": "Escolha um item que não seja arma: ele conta uma categoria abaixo e ocupa 1 espaço a menos.",
      "prerequisite": null
    },
    {
      "name": "Movimento Tático",
      "description": "Gaste 1 PE para ignorar, até o fim do turno, a penalidade de deslocamento por terreno difícil e escalada.",
      "prerequisite": "treinado em Atletismo"
    },
    {
      "name": "Na Trilha Certa",
      "description": "Depois de achar uma pista, gaste 1 PE para rolar +1d20 no próximo teste de procurar pistas. Sucessos seguidos acumulam custo e bônus.",
      "prerequisite": null
    },
    {
      "name": "Nerd",
      "description": "Uma vez por cena, gaste 2 PE e teste Atualidades (DT 20). Se passar, o mestre conta algo útil para a cena.",
      "prerequisite": null
    },
    {
      "name": "Ninja Urbano",
      "description": "Proficiência com armas táticas corpo a corpo e de disparo, menos as de fogo, e +2 no dano com elas.",
      "prerequisite": null
    },
    {
      "name": "Pensamento Ágil",
      "description": "Uma vez por rodada de investigação, gaste 2 PE para procurar pistas mais uma vez.",
      "prerequisite": null
    },
    {
      "name": "Perito em Explosivos",
      "description": "Some seu Intelecto na DT dos seus explosivos e deixe fora da explosão um número de alvos igual ao seu Intelecto.",
      "prerequisite": null
    },
    {
      "name": "Primeira Impressão",
      "description": "+2d20 no primeiro teste de Diplomacia, Enganação, Intimidação ou Intuição da cena.",
      "prerequisite": null
    },
    {
      "name": "Transcender",
      "description": "Receba um poder paranormal à sua escolha no lugar do ganho de Sanidade deste aumento de NEX. Pode ser escolhido várias vezes.",
      "prerequisite": null
    },
    {
      "name": "Treinamento em Perícia",
      "description": "Torne-se treinado em duas perícias. Com NEX 35% também serve para virar veterano e, com NEX 70%, expert. Pode ser escolhido várias vezes.",
      "prerequisite": null
    }
  ],
  "paths": [
    {
      "name": "Atirador de Elite",
      "description": "Um tiro bem calculado vale por muitos.",
      "requirement": null,
      "abilities": [
        {
          "nex": 10,
          "name": "Mira de Elite",
          "description": "Proficiência com armas que usam balas longas; some seu Intelecto no dano delas."
        },
        {
          "nex": 40,
          "name": "Disparo Letal",
          "description": "Ao mirar, gaste 1 PE para ampliar em 2 a margem de ameaça do próximo ataque, até o fim do seu próximo turno."
        },
        {
          "nex": 65,
          "name": "Disparo Impactante",
          "description": "Com arma de calibre grosso, gaste 2 PE para derrubar, desarmar, empurrar ou quebrar à distância."
        },
        {
          "nex": 99,
          "name": "Atirar para Matar",
          "description": "Seus críticos com arma de fogo causam o dano máximo, sem rolar."
        }
      ]
    },
    {
      "name": "Infiltrador",
      "description": "Entra, age e some antes que alguém perceba.",
      "requirement": null,
      "abilities": [
        {
          "nex": 10,
          "name": "Ataque Furtivo",
          "description": "Uma vez por rodada, ao acertar de perto um alvo desprevenido ou flanqueado, gaste 1 PE para causar +1d6. Vira +2d6 em NEX 40%, +3d6 em 65% e +4d6 em 99%."
        },
        {
          "nex": 40,
          "name": "Gatuno",
          "description": "+5 em Atletismo e Crime, e você se esconde andando na velocidade normal sem penalidade."
        },
        {
          "nex": 65,
          "name": "Assassinar",
          "description": "Gaste uma ação de movimento e 3 PE para estudar um alvo próximo. Seu próximo Ataque Furtivo contra ele dobra os dados extras e pode deixá-lo inconsciente ou morrendo (Fortitude DT Agi evita)."
        },
        {
          "nex": 99,
          "name": "Sombra Fugaz",
          "description": "Ao se esconder logo depois de atacar ou chamar atenção, gaste 3 PE para ignorar a penalidade de –3d20."
        }
      ]
    },
    {
      "name": "Médico de Campo",
      "description": "Mantém o grupo de pé quando tudo dá errado.",
      "requirement": null,
      "abilities": [
        {
          "nex": 10,
          "name": "Paramédico",
          "description": "Com uma ação padrão e 2 PE, cure 2d10 PV de um aliado ao lado. Em NEX 40%, 65% e 99% pode somar +1d10, por 1 PE cada."
        },
        {
          "nex": 40,
          "name": "Equipe de Trauma",
          "description": "Com uma ação padrão e 2 PE, retire uma condição de um aliado ao lado, menos morrendo."
        },
        {
          "nex": 65,
          "name": "Resgate",
          "description": "Uma vez por rodada, vá até um aliado próximo machucado ou morrendo como ação livre. Ao curá-lo, vocês dois recebem +5 na Defesa até seu próximo turno. Carregar pessoas ocupa metade do espaço."
        },
        {
          "nex": 99,
          "name": "Reanimação",
          "description": "Uma vez por cena, com uma ação completa e 10 PE, traga de volta alguém que morreu nela, menos por dano massivo."
        }
      ]
    },
    {
      "name": "Negociador",
      "description": "Consegue com palavras o que outros não conseguem com armas.",
      "requirement": null,
      "abilities": [
        {
          "nex": 10,
          "name": "Eloquência",
          "description": "Com uma ação completa e 1 PE por alvo próximo, dispute Diplomacia, Enganação ou Intimidação contra Vontade. Quem perde fica fascinado enquanto você se concentrar; hostis têm +5 e novo teste a cada rodada."
        },
        {
          "nex": 40,
          "name": "Discurso Motivador",
          "description": "Com uma ação padrão e 4 PE, você e os aliados próximos rolam +1d20 em perícias até o fim da cena. Em NEX 65%, 8 PE dão +2d20."
        },
        {
          "nex": 65,
          "name": "Eu Conheço um Cara",
          "description": "Uma vez por missão, peça um favor grande a um contato, como novo equipamento, abrigo ou resgate. O mestre decide o que é possível."
        },
        {
          "nex": 99,
          "name": "Truque de Mestre",
          "description": "Gaste 5 PE para repetir uma habilidade que um aliado usou nesta cena, sem cumprir os pré-requisitos, mas pagando os custos dela."
        }
      ]
    },
    {
      "name": "Técnico",
      "description": "Com ele, o equipamento certo sempre aparece.",
      "requirement": null,
      "abilities": [
        {
          "nex": 10,
          "name": "Inventário Otimizado",
          "description": "Some seu Intelecto à Força para calcular quanto você carrega."
        },
        {
          "nex": 40,
          "name": "Remendão",
          "description": "Com uma ação completa e 1 PE, conserte um item quebrado até o fim da cena. Equipamentos gerais contam uma categoria abaixo para você."
        },
        {
          "nex": 65,
          "name": "Improvisar",
          "description": "Com uma ação completa e 2 PE, mais 2 PE por categoria, monte um equipamento geral que dura até o fim da cena."
        },
        {
          "nex": 99,
          "name": "Preparado para Tudo",
          "description": "Com uma ação de movimento e 3 PE por categoria, tire da bolsa um item que não seja arma."
        }
      ]
    }
  ]
}
$classe$::jsonb);
