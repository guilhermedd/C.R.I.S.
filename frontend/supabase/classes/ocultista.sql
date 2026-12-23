-- Cadastra a classe Ocultista completa, com as regras resumidas em palavras nossas.
-- Execute uma vez no SQL Editor, depois de supabase/admin.sql. Se já existir uma
-- classe com esse nome, o banco recusa e nada é alterado.
select id, name
from public.create_class($classe$
{
  "name": "Ocultista",
  "description": "Estuda o Outro Lado para usar contra ele as suas próprias armas.\n\nConjura rituais e entende criaturas, símbolos e objetos que os outros preferem não olhar de perto. Tem pouca vida, mas mais determinação que as outras classes. Já começa com treino em Ocultismo e Vontade.",
  "famous_characters": "Agatha Volkomenn, Dante, Arnaldo Fritz, Marc Menet e Kian.",
  "hp_base": 12,
  "hp_attribute": "vigor",
  "hp_per_nex": 2,
  "effort_base": 4,
  "effort_attribute": "presence",
  "effort_per_nex": 4,
  "sanity_base": 20,
  "sanity_per_nex": 5,
  "trained_skills_base": 3,
  "trained_skills_attribute": "intellect",
  "proficiencies": "Armas simples.",
  "progression": [
    {
      "nex": 5,
      "gains": "Escolhido pelo Outro Lado (1º círculo)"
    },
    {
      "nex": 10,
      "gains": "Habilidade de trilha"
    },
    {
      "nex": 15,
      "gains": "Poder de ocultista"
    },
    {
      "nex": 20,
      "gains": "Aumento de atributo"
    },
    {
      "nex": 25,
      "gains": "Escolhido pelo Outro Lado (2º círculo)"
    },
    {
      "nex": 30,
      "gains": "Poder de ocultista"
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
      "gains": "Poder de ocultista"
    },
    {
      "nex": 50,
      "gains": "Aumento de atributo, versatilidade"
    },
    {
      "nex": 55,
      "gains": "Escolhido pelo Outro Lado (3º círculo)"
    },
    {
      "nex": 60,
      "gains": "Poder de ocultista"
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
      "gains": "Poder de ocultista"
    },
    {
      "nex": 80,
      "gains": "Aumento de atributo"
    },
    {
      "nex": 85,
      "gains": "Escolhido pelo Outro Lado (4º círculo)"
    },
    {
      "nex": 90,
      "gains": "Poder de ocultista"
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
      "name": "Escolhido pelo Outro Lado",
      "description": "Você conjura rituais e começa com três de 1º círculo. A cada aumento de NEX, aprenda mais um de um círculo que já alcance: 2º em NEX 25%, 3º em 55% e 4º em 85%. Eles não contam no limite de rituais conhecidos."
    },
    {
      "name": "Habilidade de Trilha",
      "description": "Escolha uma trilha em NEX 10%. Ela dá uma habilidade nova em NEX 10%, 40%, 65% e 99%."
    },
    {
      "name": "Poder de Ocultista",
      "description": "Escolha um poder da lista em NEX 15%, 30%, 45%, 60%, 75% e 90%."
    }
  ],
  "powers": [
    {
      "name": "Camuflar Ocultismo",
      "description": "Esconda símbolos em objetos ou na pele com uma ação livre. Gastando +2 PE, conjure sem componentes nem gestos; só um teste de Ocultismo (DT 25) revela que foi você.",
      "prerequisite": null
    },
    {
      "name": "Criar Selo",
      "description": "Em um interlúdio, pague o custo de um ritual que conhece para guardá-lo em um selo. Você mantém até um número de selos igual à sua Presença.",
      "prerequisite": null
    },
    {
      "name": "Envolto em Mistério",
      "description": "+5 em Enganação e Intimidação contra quem não tem treino em Ocultismo.",
      "prerequisite": null
    },
    {
      "name": "Especialista em Elemento",
      "description": "Escolha um elemento: a DT dos seus rituais dele aumenta em 2.",
      "prerequisite": null
    },
    {
      "name": "Ferramentas Paranormais",
      "description": "Um item paranormal conta uma categoria abaixo, e você ativa itens paranormais sem gastar PE.",
      "prerequisite": null
    },
    {
      "name": "Fluxo de Poder",
      "description": "Mantenha dois rituais sustentados com a mesma ação livre, pagando o custo de cada um.",
      "prerequisite": "NEX 60%"
    },
    {
      "name": "Guiado pelo Paranormal",
      "description": "Uma vez por cena, gaste 2 PE para mais uma ação de investigação.",
      "prerequisite": null
    },
    {
      "name": "Identificação Paranormal",
      "description": "+10 em Ocultismo para identificar criaturas, objetos ou rituais.",
      "prerequisite": null
    },
    {
      "name": "Improvisar Componentes",
      "description": "Uma vez por cena, com uma ação completa, teste Investigação (DT 15) para achar componentes de um elemento, se o mestre permitir.",
      "prerequisite": null
    },
    {
      "name": "Intuição Paranormal",
      "description": "Ao facilitar a investigação, some seu Intelecto ou sua Presença no teste.",
      "prerequisite": null
    },
    {
      "name": "Mestre em Elemento",
      "description": "Escolha um elemento: seus rituais dele custam 1 PE a menos.",
      "prerequisite": "Especialista em Elemento, NEX 45%"
    },
    {
      "name": "Ritual Potente",
      "description": "Some seu Intelecto no dano ou na cura dos seus rituais.",
      "prerequisite": "Int 2"
    },
    {
      "name": "Ritual Predileto",
      "description": "Escolha um ritual conhecido: ele custa 1 PE a menos, somando com outras reduções.",
      "prerequisite": null
    },
    {
      "name": "Tatuagem Ritualística",
      "description": "Rituais de alcance pessoal que têm você como alvo custam 1 PE a menos.",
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
      "name": "Conduíte",
      "description": "Domina a energia que passa pelos rituais.",
      "requirement": null,
      "abilities": [
        {
          "nex": 10,
          "name": "Ampliar Ritual",
          "description": "Ao conjurar, gaste +2 PE para subir o alcance um passo ou dobrar a área."
        },
        {
          "nex": 40,
          "name": "Acelerar Ritual",
          "description": "Uma vez por rodada, gaste +4 PE para conjurar um ritual como ação livre."
        },
        {
          "nex": 65,
          "name": "Anular Ritual",
          "description": "Quando for alvo de um ritual, gaste os mesmos PE que ele custou e dispute Ocultismo com quem conjurou. Se vencer, o ritual é cancelado."
        },
        {
          "nex": 99,
          "name": "Canalizar o Medo",
          "description": "Aprenda o ritual Canalizar o Medo."
        }
      ]
    },
    {
      "name": "Flagelador",
      "description": "Paga pelo poder com a própria dor.",
      "requirement": null,
      "abilities": [
        {
          "nex": 10,
          "name": "Poder do Flagelo",
          "description": "Pague rituais com vida: 2 PV valem 1 PE. Essa vida só volta com descanso."
        },
        {
          "nex": 40,
          "name": "Abraçar a Dor",
          "description": "Ao sofrer dano não paranormal, use uma reação e 2 PE para reduzi-lo à metade."
        },
        {
          "nex": 65,
          "name": "Absorver Agonia",
          "description": "Ao derrubar inimigos com um ritual, ganhe PE temporários iguais ao círculo dele."
        },
        {
          "nex": 99,
          "name": "Medo Tangível",
          "description": "Aprenda o ritual Medo Tangível."
        }
      ]
    },
    {
      "name": "Graduado",
      "description": "Conhece mais rituais que qualquer outro.",
      "requirement": null,
      "abilities": [
        {
          "nex": 10,
          "name": "Saber Ampliado",
          "description": "Aprenda um ritual extra de 1º círculo e mais um a cada círculo novo, fora do limite."
        },
        {
          "nex": 40,
          "name": "Grimório Ritualístico",
          "description": "Guarde em um grimório rituais de 1º ou 2º círculo em número igual ao seu Intelecto, e mais um a cada círculo novo. Para usá-los, folheie o livro com uma ação completa."
        },
        {
          "nex": 65,
          "name": "Rituais Eficientes",
          "description": "A DT de todos os seus rituais aumenta em 5."
        },
        {
          "nex": 99,
          "name": "Conhecendo o Medo",
          "description": "Aprenda o ritual Conhecendo o Medo."
        }
      ]
    },
    {
      "name": "Intuitivo",
      "description": "A mente resiste ao que deveria quebrá-la.",
      "requirement": null,
      "abilities": [
        {
          "nex": 10,
          "name": "Mente Sã",
          "description": "+5 em testes de resistência contra efeitos paranormais."
        },
        {
          "nex": 40,
          "name": "Presença Poderosa",
          "description": "Some sua Presença ao limite de PE por turno, só para conjurar rituais."
        },
        {
          "nex": 65,
          "name": "Inabalável",
          "description": "Resistência 10 a dano mental e paranormal. Se passar em Vontade para reduzir dano paranormal à metade, não sofre nada."
        },
        {
          "nex": 99,
          "name": "Presença do Medo",
          "description": "Aprenda o ritual Presença do Medo."
        }
      ]
    },
    {
      "name": "Lâmina Paranormal",
      "description": "Une ritual e combate corpo a corpo.",
      "requirement": null,
      "abilities": [
        {
          "nex": 10,
          "name": "Lâmina Maldita",
          "description": "Aprenda Amaldiçoar Arma ou, se já conhece, pague 1 PE a menos. Com a arma amaldiçoada, ataque usando Ocultismo."
        },
        {
          "nex": 40,
          "name": "Gladiador Paranormal",
          "description": "Cada acerto corpo a corpo dá 2 PE temporários, até o seu limite de PE por cena."
        },
        {
          "nex": 65,
          "name": "Conjuração Marcial",
          "description": "Uma vez por rodada, ao conjurar com ação padrão, gaste 2 PE para também atacar corpo a corpo."
        },
        {
          "nex": 99,
          "name": "Lâmina do Medo",
          "description": "Aprenda o ritual Lâmina do Medo."
        }
      ]
    }
  ]
}
$classe$::jsonb);
