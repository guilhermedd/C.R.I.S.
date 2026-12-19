-- Cadastra a classe Combatente completa. Execute uma vez no SQL Editor,
-- depois de supabase/admin.sql. Se já existir uma classe com esse nome,
-- o banco recusa e nada é alterado.
select id, name
from public.create_class($classe$
{
  "name": "Combatente",
  "description": "Treinado para lutar com todo tipo de armas, e com a força e a coragem para encarar os perigos de frente, É o tipo de agente que prefere abordagens mais diretas e costuma atirar primeiro e perguntar depois.\n\nDo mercenário especialista em armas de fogo até o perito em espadas, combatentes apresentam uma gama enorme de habilidades e técnicas especiais que aprimoram sua eficiência no campo de batalha, tornando-os membros essenciais em qualquer missão de extermínio.\n\nAlém de treinar seu corpo, o combatente também é perito em liderar seus aliados em batalha e cuidar de seu equipamento de combate, sempre preparado para assumir a linha de frente quando a coisa fica feia.",
  "famous_characters": "Senhor Veríssimo, Joui Jouki, Gal, Antônio “Balu” Pontevedra, Tristan Monteiro e Ryder Staten.",
  "hp_base": 20,
  "hp_attribute": "vigor",
  "hp_per_nex": 4,
  "effort_base": 2,
  "effort_attribute": "presence",
  "effort_per_nex": 2,
  "sanity_base": 12,
  "sanity_per_nex": 3,
  "trained_skills_base": 1,
  "trained_skills_attribute": "intellect",
  "proficiencies": "Armas simples, táticas e proteções leves.",
  "progression": [
    {
      "nex": 5,
      "gains": "Ataque especial (2 PE, +5)"
    },
    {
      "nex": 10,
      "gains": "Habilidade de trilha"
    },
    {
      "nex": 15,
      "gains": "Poder de combatente"
    },
    {
      "nex": 20,
      "gains": "Aumento de atributo"
    },
    {
      "nex": 25,
      "gains": "Ataque especial (3 PE, +10)"
    },
    {
      "nex": 30,
      "gains": "Poder de combatente"
    },
    {
      "nex": 35,
      "gains": "Grau de treinamento"
    },
    {
      "nex": 40,
      "gains": "Habilidade de trilha"
    },
    {
      "nex": 45,
      "gains": "Poder de combatente"
    },
    {
      "nex": 50,
      "gains": "Aumento de atributo, versatilidade"
    },
    {
      "nex": 55,
      "gains": "Ataque especial (4 PE, +15)"
    },
    {
      "nex": 60,
      "gains": "Poder de combatente"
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
      "gains": "Poder de combatente"
    },
    {
      "nex": 80,
      "gains": "Aumento de atributo"
    },
    {
      "nex": 85,
      "gains": "Ataque especial (5 PE, +20)"
    },
    {
      "nex": 90,
      "gains": "Poder de combatente"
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
      "name": "Ataque Especial",
      "description": "Quando faz um ataque, você pode gastar 2 PE para receber +5 no teste de ataque ou na rolagem de dano. Conforme avança de NEX, você pode gastar +1 PE para receber mais bônus de +5. Você pode aplicar cada bônus de +5 em ataque ou dano. Por exemplo, em NEX 55%, você pode gastar 4 PE para receber +5 no teste de ataque e +10 na rolagem de dano."
    },
    {
      "name": "Habilidade de Trilha",
      "description": "Em NEX 10% você escolhe uma das trilhas de combatente e recebe o primeiro poder da trilha escolhida. Você recebe um novo poder da trilha escolhida em NEX 40%, 65% e 99%."
    },
    {
      "name": "Poder de Combatente",
      "description": "Em NEX 15%, você recebe um poder de combatente à sua escolha. Você recebe um novo poder de combatente em NEX 30% e a cada 15 pontos de NEX subsequentes, conforme indicado na tabela. Veja a lista de poderes a seguir."
    }
  ],
  "powers": [
    {
      "name": "Armamento Pesado",
      "description": "Você recebe proficiência com armas pesadas.",
      "prerequisite": "For 2"
    },
    {
      "name": "Artista Marcial",
      "description": "Seus ataques desarmados causam 1d6 pontos de dano, podem causar dano letal e contam como armas ágeis. Em NEX 35%, o dano aumenta para 1d8 e, em NEX 70%, para 1d10.",
      "prerequisite": null
    },
    {
      "name": "Ataque de Oportunidade",
      "description": "Sempre que um ser sair voluntariamente de um espaço adjacente ao seu, você pode gastar uma reação e 1 PE para fazer um ataque corpo a corpo contra ele.",
      "prerequisite": null
    },
    {
      "name": "Combater com Duas Armas",
      "description": "Se estiver empunhando duas armas (e pelo menos uma for leve) e fizer a ação agredir, você pode fazer dois ataques, um com cada arma. Se fizer isso, sofre –1d20 em todos os testes de ataque até o seu próximo turno.",
      "prerequisite": "Agi 3, treinado em Luta ou Pontaria"
    },
    {
      "name": "Combate Defensivo",
      "description": "Quando usa a ação agredir, você pode combater defensivamente. Se fizer isso, até seu próximo turno, sofre –1d20 em todos os testes de ataque, mas recebe +5 na Defesa.",
      "prerequisite": "Int 2"
    },
    {
      "name": "Golpe Demolidor",
      "description": "Quando usa a manobra quebrar ou ataca um objeto, você pode gastar 1 PE para causar dois dados de dano extra do mesmo tipo de sua arma.",
      "prerequisite": "For 2, treinado em Luta"
    },
    {
      "name": "Golpe Pesado",
      "description": "O dano de suas armas corpo a corpo aumenta em mais um dado do mesmo tipo.",
      "prerequisite": null
    },
    {
      "name": "Incansável",
      "description": "Uma vez por cena, você pode gastar 2 PE para fazer uma ação de investigação adicional, mas deve usar Força ou Agilidade como atributo-base do teste.",
      "prerequisite": null
    },
    {
      "name": "Presteza Atlética",
      "description": "Quando faz um teste de facilitar a investigação, você pode gastar 1 PE para usar Força ou Agilidade no lugar do atributo-base da perícia. Se passar no teste, o próximo aliado que usar seu bônus também recebe +1d20 no teste.",
      "prerequisite": null
    },
    {
      "name": "Proteção Pesada",
      "description": "Você recebe proficiência com Proteções Pesadas.",
      "prerequisite": "NEX 30%"
    },
    {
      "name": "Reflexos Defensivos",
      "description": "Você recebe +2 em Defesa e em testes de resistência.",
      "prerequisite": "Agi 2"
    },
    {
      "name": "Saque Rápido",
      "description": "Você pode sacar ou guardar itens como uma ação livre (em vez de ação de movimento). Além disso, caso esteja usando a regra opcional de contagem de munição, uma vez por rodada pode recarregar uma arma de disparo como uma ação livre.",
      "prerequisite": "treinado em Iniciativa"
    },
    {
      "name": "Segurar o Gatilho",
      "description": "Sempre que acerta um ataque com uma arma de fogo, pode fazer outro ataque com a mesma arma contra o mesmo alvo, pagando 2 PE por cada ataque já realizado no turno. Ou seja, pode fazer o primeiro ataque extra gastando 2 PE e, se acertar, pode fazer um segundo ataque extra gastando mais 4 PE e assim por diante, até errar um ataque ou atingir o limite de seus PE por rodada.",
      "prerequisite": "NEX 60%"
    },
    {
      "name": "Sentido Tático",
      "description": "Você pode gastar uma ação de movimento e 2 PE para analisar o ambiente. Se fizer isso, recebe um bônus em Defesa e em testes de resistência igual ao seu Intelecto até o final da cena.",
      "prerequisite": "treinado em Percepção e Tática"
    },
    {
      "name": "Tanque de Guerra",
      "description": "Se estiver usando uma proteção pesada, a Defesa e a resistência a dano que ela fornece aumentam em +2.",
      "prerequisite": "Proteção Pesada"
    },
    {
      "name": "Tiro Certeiro",
      "description": "Se estiver usando uma arma de disparo, você soma sua Agilidade nas rolagens de dano e ignora a penalidade contra alvos envolvidos em combate corpo a corpo (mesmo se não usar a ação mirar).",
      "prerequisite": "treinado em Pontaria"
    },
    {
      "name": "Tiro de Cobertura",
      "description": "Você pode gastar uma ação padrão e 1 PE para disparar uma arma de fogo na direção de um personagem no alcance da arma apenas para forçá-lo a se proteger. Faça um teste de Pontaria contra a Vontade do alvo. Se vencer, até o início do seu próximo turno o alvo não pode sair do lugar onde está e sofre –5 em testes de ataque. A critério do mestre, o alvo recebe +5 no teste de Vontade se estiver em um lugar extremamente perigoso, como uma casa em chamas ou um barco afundando. Este é um efeito de medo.",
      "prerequisite": null
    },
    {
      "name": "Transcender",
      "description": "Escolha um poder paranormal. Você recebe o poder escolhido, mas não ganha Sanidade neste aumento de NEX. Você pode escolher este poder várias vezes.",
      "prerequisite": null
    },
    {
      "name": "Treinamento em Perícia",
      "description": "Escolha duas perícias. Você se torna treinado nessas perícias. A partir de NEX 35%, você pode escolher perícias nas quais já é treinado para se tornar veterano. A partir de NEX 70%, pode escolher perícias nas quais já é veterano para se tornar expert. Você pode escolher este poder várias vezes.",
      "prerequisite": null
    }
  ],
  "paths": [
    {
      "name": "Aniquilador",
      "description": "Você é treinado para abater alvos com eficiência e velocidade. Suas armas são suas melhores amigas e você cuida tão bem delas quanto de seus companheiros de equipe. Talvez até melhor.",
      "requirement": null,
      "abilities": [
        {
          "nex": 10,
          "name": "A Favorita",
          "description": "Escolha uma arma para ser sua favorita, como katana ou fuzil de assalto. A categoria da arma escolhida é reduzida em I."
        },
        {
          "nex": 40,
          "name": "Técnica Secreta",
          "description": "A categoria da arma favorita passa a ser reduzida em II. Quando faz um ataque com ela, você pode gastar 2 PE para executar um dos efeitos abaixo como parte do ataque. Você pode adicionar mais efeitos gastando +2 PE por efeito adicional.\n\nAmplo. O ataque pode atingir um alvo adicional em seu alcance e adjacente ao original (use o mesmo teste de ataque para ambos).\n\nDestruidor. Aumenta o multiplicador de crítico da arma em +1."
        },
        {
          "nex": 65,
          "name": "Técnica Sublime",
          "description": "Você adiciona os seguintes efeitos à lista de sua Técnica Secreta:\n\nLetal. Aumenta a margem de ameaça em +2. Você pode escolher este efeito duas vezes para aumentar a margem de ameaça em +5.\n\nPerfurante. Ignora até 5 pontos de resistência a dano de qualquer tipo do alvo."
        },
        {
          "nex": 99,
          "name": "Máquina de Matar",
          "description": "A categoria da arma favorita passa a ser reduzida em III, ela recebe +2 na margem de ameaça e seu dano aumenta em um dado do mesmo tipo."
        }
      ]
    },
    {
      "name": "Comandante de Campo",
      "description": "Sem um oficial uma batalha não passa de uma briga de bar. Você é treinado para coordenar e auxiliar seus companheiros em combate, tomando decisões rápidas e tirando melhor proveito da situação e do talento de seus aliados.",
      "requirement": null,
      "abilities": [
        {
          "nex": 10,
          "name": "Inspirar Confiança",
          "description": "Sua liderança inspira seus aliados. Você pode gastar uma reação e 2 PE para fazer um aliado em alcance curto rolar novamente um teste recém realizado."
        },
        {
          "nex": 40,
          "name": "Estrategista",
          "description": "Você pode direcionar aliados em alcance curto. Gaste uma ação padrão e 1 PE por aliado que quiser direcionar (limitado pelo seu Intelecto). No próximo turno dos aliados afetados, eles ganham uma ação de movimento adicional."
        },
        {
          "nex": 65,
          "name": "Brecha na Guarda",
          "description": "Uma vez por rodada, quando um aliado causar dano em um inimigo que esteja em seu alcance curto, você pode gastar uma reação e 2 PE para que você ou outro aliado em alcance curto faça um ataque adicional contra o mesmo inimigo. Além disso, o alcance de inspirar confiança e estrategista aumenta para médio."
        },
        {
          "nex": 99,
          "name": "Oficial Comandante",
          "description": "Você pode gastar uma ação padrão e 5 PE para que cada aliado que você possa ver em alcance médio receba uma ação padrão adicional no próximo turno dele."
        }
      ]
    },
    {
      "name": "Guerreiro",
      "description": "Você treinou sua musculatura e movimentos a ponto de transformar seu corpo em uma verdadeira arma. Com golpes corpo a corpo tão poderosos quanto uma bala, você encara os perigos de frente.",
      "requirement": null,
      "abilities": [
        {
          "nex": 10,
          "name": "Técnica Letal",
          "description": "Você recebe um aumento de +2 na margem de ameaça com todos os seus ataques corpo a corpo."
        },
        {
          "nex": 40,
          "name": "Revidar",
          "description": "Sempre que bloquear um ataque, você pode gastar uma reação e 2 PE para fazer um ataque corpo a corpo no inimigo que o atacou."
        },
        {
          "nex": 65,
          "name": "Força Opressora",
          "description": "Quando acerta um ataque corpo a corpo, você pode gastar 1 PE para realizar uma manobra derrubar ou empurrar contra o alvo do ataque como ação livre. Se escolher empurrar, recebe um bônus de +5 para cada 10 pontos de dano que causou no alvo. Se escolher derrubar e vencer no teste oposto, você pode gastar 1 PE para fazer um ataque adicional contra o alvo caído."
        },
        {
          "nex": 99,
          "name": "Potência Máxima",
          "description": "Quando usa seu Ataque Especial com armas corpo a corpo, todos os bônus numéricos são dobrados. Por exemplo, se usar 5 PE para receber +5 no ataque e +15 no dano, você recebe +10 no ataque e +30 no dano."
        }
      ]
    },
    {
      "name": "Operações Especiais",
      "description": "Você é um combatente eficaz, e suas ações são calculadas e otimizadas, sempre antevendo os movimentos inimigos e se posicionando da maneira mais inteligente no campo de batalha.",
      "requirement": null,
      "abilities": [
        {
          "nex": 10,
          "name": "Iniciativa Aprimorada",
          "description": "Você recebe +5 em Iniciativa e uma ação de movimento adicional na primeira rodada."
        },
        {
          "nex": 40,
          "name": "Ataque Extra",
          "description": "Uma vez por rodada, quando faz um ataque, você pode gastar 2 PE para fazer um ataque adicional."
        },
        {
          "nex": 65,
          "name": "Surto de Adrenalina",
          "description": "Uma vez por rodada, você pode gastar 5 PE para realizar uma ação padrão ou de movimento adicional."
        },
        {
          "nex": 99,
          "name": "Sempre Alerta",
          "description": "Você recebe uma ação padrão adicional no início de cada cena de combate."
        }
      ]
    },
    {
      "name": "Tropa de Choque",
      "description": "Você é duro na queda. Treinou seu corpo para resistir a traumas físicos, tornando-o praticamente inquebrável, e por isso não teme se colocar entre seus aliados e o perigo.",
      "requirement": null,
      "abilities": [
        {
          "nex": 10,
          "name": "Casca Grossa",
          "description": "Você recebe +1 PV para cada 5% de NEX e, quando faz um bloqueio, soma seu Vigor na resistência a dano recebida."
        },
        {
          "nex": 40,
          "name": "Cai Dentro",
          "description": "Sempre que um oponente em alcance curto ataca um de seus aliados, você pode gastar uma reação e 1 PE para fazer com que esse oponente faça um teste de Vontade (DT Vig). Se falhar, o oponente deve atacar você em vez de seu aliado. Este poder só funciona se você puder ser efetivamente atacado e estiver no alcance do ataque (por exemplo, adjacente a um oponente atacando em corpo a corpo ou dentro do alcance de uma arma de ataque à distância). Um oponente que passe no teste de Vontade não pode ser afetado por seu poder Cai Dentro até o final da cena."
        },
        {
          "nex": 65,
          "name": "Duro de Matar",
          "description": "Ao sofrer dano não paranormal, você pode gastar uma reação e 2 PE para reduzir esse dano à metade. Em NEX 85%, você pode usar esta habilidade para reduzir dano paranormal."
        },
        {
          "nex": 99,
          "name": "Inquebrável",
          "description": "Enquanto estiver machucado, você recebe +5 na Defesa e resistência a dano 5. Enquanto estiver morrendo, em vez do normal, você não fica indefeso e ainda pode realizar ações. Você ainda segue as regras de morte normalmente."
        }
      ]
    }
  ]
}
$classe$::jsonb);
