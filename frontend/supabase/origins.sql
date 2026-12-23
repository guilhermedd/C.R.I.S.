-- As 26 origens do livro básico, com os poderes resumidos em palavras nossas.
-- Execute no SQL Editor do Supabase. As origens que já existem não são alteradas,
-- então pode ser executado mais de uma vez.
insert into public.origins (name, description, trained_skills, power_name, power_description)
values
  ('Acadêmico', 'Você pesquisa ou dá aulas, e um dos seus estudos chegou perto demais da verdade.', '{ciencias,investigacao}', 'Saber é Poder', 'Ao testar algo com Intelecto, gaste 2 PE para receber +5.'),
  ('Agente de Saúde', 'Você cuida de pessoas e manteve a calma no dia em que o paciente não era normal.', '{intuicao,medicina}', 'Técnica Medicinal', 'Ao curar alguém, some seu Intelecto nos PV curados.'),
  ('Amnésico', 'Você não lembra quem era. A Ordem é o mais perto que tem de uma resposta. As duas perícias são escolhidas pelo mestre.', '{}', 'Vislumbres do Passado', 'Uma vez por sessão, teste Intelecto (DT 10) para reconhecer alguém ou algum lugar. Se passar, ganhe 1d4 PE temporários e talvez uma informação.'),
  ('Artista', 'Sua obra chamou a atenção do público certo e a de algo que não devia.', '{artes,enganacao}', 'Magnum Opus', 'Uma vez por missão, alguém da cena reconhece você: +5 em testes de Presença e nas perícias dela contra essa pessoa.'),
  ('Atleta', 'Seu corpo foi treinado para competir. Agora ele serve para sobreviver.', '{acrobacia,atletismo}', '110%', 'Ao testar uma perícia de Força ou Agilidade, menos Luta e Pontaria, gaste 2 PE para receber +5.'),
  ('Chef', 'Você cozinha bem, mesmo quando os ingredientes são duvidosos.', '{fortitude,profissao}', 'Ingrediente Secreto', 'Em interlúdios, cozinhe ao alimentar-se: você e quem comer junto recebem o benefício de dois pratos.'),
  ('Criminoso', 'Você vivia fora da lei até cruzar com algo pior do que a polícia.', '{crime,furtividade}', 'O Crime Compensa', 'No fim da missão, guarde um item encontrado nela. Na próxima, ele não conta no limite de itens da patente.'),
  ('Cultista Arrependido', 'Você esteve do outro lado e escolheu voltar.', '{ocultismo,religiao}', 'Traços do Outro Lado', 'Comece com um poder paranormal à sua escolha, mas com metade da Sanidade da sua classe.'),
  ('Desgarrado', 'Você viveu longe da sociedade e aprendeu a depender só de si.', '{fortitude,sobrevivencia}', 'Calejado', '+1 PV para cada 5% de NEX.'),
  ('Engenheiro', 'Você monta, conserta e melhora coisas.', '{profissao,tecnologia}', 'Ferramenta Favorita', 'Escolha um item que não seja arma: para você, ele conta uma categoria abaixo.'),
  ('Executivo', 'Reuniões, planilhas e contratos: em um deles havia algo que não fazia sentido.', '{diplomacia,profissao}', 'Processo Otimizado', 'Em testes estendidos ou ao revisar documentos, gaste 2 PE para receber +5.'),
  ('Investigador', 'Você busca a verdade por profissão ou por teimosia.', '{investigacao,percepcao}', 'Faro para Pistas', 'Uma vez por cena, ao procurar pistas, gaste 1 PE para receber +5.'),
  ('Lutador', 'Você aprendeu cedo a resolver as coisas com os punhos.', '{luta,reflexos}', 'Mão Pesada', '+2 no dano dos ataques corpo a corpo.'),
  ('Magnata', 'Dinheiro nunca foi problema. O que ele atraiu, sim.', '{diplomacia,pilotagem}', 'Patrocinador da Ordem', 'Seu limite de crédito conta sempre um nível acima.'),
  ('Mercenário', 'Você trabalha por contrato, e a Ordem paga bem.', '{iniciativa,intimidacao}', 'Posição de Combate', 'No primeiro turno de uma cena de ação, gaste 2 PE para uma ação de movimento extra.'),
  ('Militar', 'Você serviu e aprendeu a agir sob fogo.', '{pontaria,tatica}', 'Para Bellum', '+2 no dano com armas de fogo.'),
  ('Operário', 'Trabalho pesado deixou você resistente.', '{fortitude,profissao}', 'Ferramenta de Trabalho', 'Escolha uma arma simples ou tática ligada ao seu ofício: você sabe usá-la e tem +1 no ataque, no dano e na margem de ameaça com ela.'),
  ('Policial', 'Você atendeu um chamado que não cabia em nenhum relatório.', '{percepcao,pontaria}', 'Patrulha', '+2 na Defesa.'),
  ('Religioso', 'Sua fé ajuda os outros a seguir em frente.', '{religiao,vontade}', 'Acalentar', '+5 em Religião para acalmar. Quem você acalma recupera 1d6 + sua Presença de Sanidade.'),
  ('Servidor Público', 'Você conhece a máquina pública por dentro.', '{intuicao,vontade}', 'Espírito Cívico', 'Ao ajudar alguém em um teste, gaste 1 PE para aumentar o bônus em 2.'),
  ('T.I.', 'Você achou na rede um arquivo que não devia existir.', '{investigacao,tecnologia}', 'Motor de Busca', 'Com internet, e se o mestre permitir, gaste 2 PE para trocar um teste de perícia por Tecnologia.'),
  ('Teórico da Conspiração', 'Riram de você, mas era tudo verdade.', '{investigacao,ocultismo}', 'Eu Já Sabia', 'Resistência a dano mental igual ao seu Intelecto.'),
  ('Trabalhador Rural', 'Longe da cidade, você já viu coisas estranhas no mato.', '{adestramento,sobrevivencia}', 'Desbravador', 'Ao testar Adestramento ou Sobrevivência, gaste 2 PE para receber +5. Terreno difícil não reduz seu deslocamento.'),
  ('Trambiqueiro', 'Você enganou muita gente, até enganar a pessoa errada.', '{crime,enganacao}', 'Impostor', 'Uma vez por cena, gaste 2 PE para trocar um teste de perícia por Enganação.'),
  ('Universitário', 'No meio dos estudos, você achou um livro que não estava no catálogo.', '{atualidades,investigacao}', 'Dedicação', '+1 PE, e mais 1 a cada NEX ímpar (15%, 25%...). Seu limite de PE por turno aumenta em 1.'),
  ('Vítima', 'O paranormal já feriu você uma vez. Desta vez, você vai atrás dele.', '{reflexos,vontade}', 'Cicatrizes Psicológicas', '+1 de Sanidade para cada 5% de NEX.')
on conflict (name) do nothing;
