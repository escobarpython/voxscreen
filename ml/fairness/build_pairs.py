"""Writes informal_pairs.json. Synthetic texts only: nobody's speech and no DementiaBank transcript.

kind "grammar":  the same sentences, with only dialect or casual grammar changed.
kind "register": the same scene details told formally and casually, as two people might.
split "dev":     used to find the cause and design the fix. "heldout": written at the same time, scored only
                 after the fix was final.

Correction after the first scoring: four casual texts (en_r02, en_r03, en_r07, en_r09) had left out one scene
detail by mistake, which made the comparison unfair to them. The missing detail was added and nothing else changed.
The remaining differences in "details" are the matcher failing to hear dialect, which is part of the finding.
"""
import json
from pathlib import Path

P = []


def pair(id, lang, kind, split, variety, standard, informal):
    P.append({"id": id, "lang": lang, "kind": kind, "split": split, "variety": variety, "standard": standard, "informal": informal})


# ---- English, grammar only -------------------------------------------------------------------------
pair("en_g01", "en", "grammar", "dev", "General casual US",
     "There is a boy on a stool and he is going to fall. He is trying to get the cookies out of the jar in the cupboard. His sister is standing there and she wants one. The mother is washing the dishes and she does not see anything. The water is running over the sink and it is all over the floor. There are curtains on the window and a garden outside.",
     "There's a boy on a stool and he's gonna fall. He's tryna get the cookies outta the jar in the cupboard. His sister's standing there and she wants one. The mother's washing the dishes and she don't see nothing. The water's running over the sink and it's all over the floor. There's curtains on the window and a garden outside.")
pair("en_g02", "en", "grammar", "dev", "Southern US",
     "The boy has climbed up on the stool to get those cookies from the cabinet. The stool is about to tip over and he is going to fall down. The girl is not helping him, she is laughing. The mother is drying a plate and she is not looking at the sink. The water is running out onto the floor. You can see the yard through the window.",
     "The boy done climbed up on the stool to get them cookies from the cabinet. The stool's fixing to tip over and he's gonna fall down. The girl ain't helping him none, she's laughing. The mama's drying a plate and she ain't looking at the sink. The water's running out onto the floor. You can see the yard through the window.")
pair("en_g03", "en", "grammar", "dev", "African American English",
     "The boy is up on the stool and he is reaching in the cupboard for the cookie jar. The stool is leaning and he is about to fall. His sister is telling him to give her some. Their mother is at the sink washing dishes and she is not paying any attention. The water is spilling over and her feet are getting wet. The window is open and there are trees outside.",
     "The boy up on the stool and he reaching in the cupboard for the cookie jar. The stool leaning and he finna fall. His sister telling him to give her some. They mama at the sink washing dishes and she ain't paying no attention. The water spilling over and her feet getting wet. The window open and it's trees outside.")
pair("en_g04", "en", "grammar", "dev", "Northern English and Scottish",
     "There is a small boy standing on a stool and it is tipping over. He is taking biscuits from the cupboard for himself and his sister. The mother is doing the washing up and has not noticed the tap is still running. The sink is full and the water is pouring on the floor. She was drying a plate by the window. There are bushes in the garden.",
     "There's a wee boy stood on a stool and it's tipping over. He's taking biscuits from the cupboard for hisself and his sister. The mum's doing the washing up and hasnae noticed the tap's still running. The sink's full and the water's pouring on the floor. She were drying a plate by the window. There's bushes in the garden.")
pair("en_g05", "en", "grammar", "dev", "Low-schooling, past-tense levelling",
     "The children were getting cookies while their mother washed the dishes. The boy climbed on the stool and it began to fall. The girl saw it and did not say anything. The mother left the faucet on and the water ran over the sink onto the floor. She did not know anything about it. They were in the kitchen by the window and you could see the grass outside.",
     "The kids was getting cookies while they mother washed the dishes. The boy clumb on the stool and it begun to fall. The girl seen it and didn't say nothing. The mother left the faucet on and the water run over the sink onto the floor. She didn't know nothing about it. They was in the kitchen by the window and you could see the grass outside.")
pair("en_g06", "en", "grammar", "dev", "English as a second language",
     "The boy is standing on the chair and he is taking the cookies from the cupboard. The chair is falling. The girl is waiting for a cookie. The mother is washing the plates and she is not looking at the children. The water is coming out of the sink and the floor is wet. Outside the window there is a garden with a tree.",
     "The boy he stand on the chair and he take the cookies from the cupboard. The chair is fall. The girl she wait for cookie. The mother she wash the plates and she no look at the children. The water it come out of the sink and the floor is wet. Outside the window is a garden with tree.")
pair("en_g07", "en", "grammar", "heldout", "General casual US",
     "A boy has got his hand in the cookie jar and he is going to fall off that stool because it is tipping. His sister wants to have some too. Their mother is standing at the sink with a dish and she does not even know that the water is overflowing. I do not know why she does not turn it off. There is a window over the cupboard with curtains and you can see a tree.",
     "A boy's got his hand in the cookie jar and he's gonna fall off that stool 'cause it's tipping. His sister wanna have some too. Their mom's standing at the sink with a dish and she don't even know the water's overflowing. I dunno why she don't turn it off. There's a window over the cupboard with curtains and you can see a tree.")
pair("en_g08", "en", "grammar", "heldout", "Appalachian",
     "That boy is reaching for the cookies in the cupboard and the stool is going over with him. His sister is holding her hand up for one. The woman is wiping a plate and she has not seen any of it. She has let the sink run over and there is water all over the floor. Those children are not minding her at all. There are some bushes outside the window.",
     "That there boy's a-reaching for them cookies in the cupboard and the stool's a-going over with him. His sister's holding her hand up for one. The woman's wiping a plate and she ain't seen none of it. She's done let the sink run over and there's water all over the floor. Them young'uns ain't minding her none. There's some bushes outside the window.")
pair("en_g09", "en", "grammar", "heldout", "African American English",
     "He is trying to get some cookies from the shelf and that stool is going to fall. The little girl is asking him for one. She is not trying to stop him at all. Their mother is washing the dishes and she is looking out of the window. She does not see that the sink is running over. There is water everywhere on the floor. It is a nice day in the garden and the boy does not care about anything.",
     "He tryna get some cookies from the shelf and that stool gonna fall. The little girl asking him for one. She ain't tryna stop him at all. They mama washing the dishes and she looking out the window. She don't see the sink running over. It's water everywhere on the floor. It's a nice day in the garden and the boy don't care about nothing.")
pair("en_g10", "en", "grammar", "heldout", "London and working-class British",
     "He has gone up on that stool to get the biscuits out of the cupboard and he is going to fall off it. The girl is not doing anything, she is just standing there. The mother is drying the plates and she is not bothered. The sink has overflowed and there is water on the floor. Nobody has turned the tap off. I can see the garden out of the window, and the boy has not got any shoes on.",
     "He's gone up on that stool to get the biscuits out the cupboard and he's gonna fall off of it. The girl ain't doing nothing, she's just stood there. The mum's drying the plates and she ain't bothered. The sink's overflowed and there's water on the floor. Nobody ain't turned the tap off. I can see the garden out the window, and the boy ain't got no shoes on.")
pair("en_g11", "en", "grammar", "heldout", "Low-schooling, past-tense levelling",
     "The mother was washing the dishes and the sink ran over. She did not see it because she was looking out of the window at the yard. The boy had gone up on a stool to get cookies out of the cabinet. The stool was tipping and he was going to fall. The girl was laughing and she gave him no help. Those two were up to something. The water came down on the floor.",
     "The mother was washing the dishes and the sink run over. She never seen it 'cause she was looking out the window at the yard. The boy had went up on a stool to get cookies outta the cabinet. The stool was tipping and he was gonna fall. The girl was laughing and she didn't give him no help. Them two was up to something. The water come down on the floor.")
pair("en_g12", "en", "grammar", "heldout", "English as a second language",
     "In the kitchen there is a mother and she is drying the dishes. She is not seeing the water. The water is falling from the sink to the floor. The son is on the stool and he wants to take cookies from the cupboard. The stool is moving and he can fall. The daughter wants a cookie too. There is a big window and the garden is green.",
     "In kitchen is a mother and she dry the dishes. She not seeing the water. The water is falling from sink to floor. The son is on the stool and he want take cookies from cupboard. The stool is moving and he can fall. The daughter she want cookie too. There is big window and the garden is green.")

# ---- English, register ----------------------------------------------------------------------------
pair("en_r01", "en", "register", "dev", "General casual US",
     "In this kitchen, a boy is standing on a wobbling stool, reaching into the cupboard for the cookie jar. His sister waits below with her hand raised. The mother is washing dishes at the sink, unaware that water is overflowing onto the floor. Through the curtained window, a garden is visible outside.",
     "Okay so there's this boy and he's up on a stool, and it's wobbling, and he's getting cookies outta the cupboard. And his sister's there and she wants one. And the mom's doing the dishes and she ain't even looking, and the sink's going over and there's water all over the place. And there's a window and you can see the yard.")
pair("en_r02", "en", "register", "dev", "Southern US",
     "A young boy has climbed onto a stool to take cookies from the kitchen cabinet, and the stool is tipping. A girl beside him reaches up for a cookie. Their mother dries a plate while the sink overflows and water spreads across the floor. Trees and grass can be seen through the window.",
     "Well, them kids is getting in the cookies in the cupboard. The boy's up on that stool and it's fixing to tip, and he's gonna bust his head. The girl's wanting her one too. And their mama's just drying a plate like nothing's wrong, and that sink's running over and there's water all over the floor. And you got trees out the window there.")
pair("en_r03", "en", "register", "dev", "African American English",
     "The boy balances on a falling stool while taking cookies from the open cupboard. His sister asks for one and covers her mouth. Their mother stands at the sink drying dishes, distracted, as water spills over the counter and onto the kitchen floor. Behind her, the window shows a path and a garden.",
     "So the boy up there on the stool tryna get them cookies out the cupboard, and he finna fall. And his sister like, give me one too. And they mama ain't paying them no mind. She over there drying dishes and the water just spilling out the sink, it's all on the floor. She looking out the window at the garden or something.")
pair("en_r04", "en", "register", "dev", "Casual British",
     "The picture shows a mother washing up at the kitchen sink, which is overflowing onto the floor. Behind her, a boy stands on a toppling stool, taking biscuits from a cupboard. A girl stretches out her hand to receive one. Curtains frame the window, and there are bushes in the garden.",
     "Right, so the mum's washing up, yeah, and the sink's overflowing and she's not even clocked it, there's water on the floor and that. And then the lad's on a stool nicking biscuits out the cupboard and he's gonna topple off. And the girl's going, go on, give us one. And there's a window, and bushes in the garden.")
pair("en_r05", "en", "register", "dev", "Low-schooling, rural",
     "Two children are stealing cookies from a kitchen cupboard. The boy stands on an unsteady stool that is about to fall, and the girl reaches toward him. Their mother washes plates without noticing that the faucet is still running and water is flooding the floor. The window behind the sink overlooks a yard.",
     "I see a boy and a girl and they're stealing cookies outta that cupboard. He's on a stool and it ain't steady, he's gonna fall off of there. The mother, she's washing plates, and she left the faucet going. She don't see it. Now there's water on the floor and everything. And there's a window and a yard out there.")
pair("en_r06", "en", "register", "dev", "Chatty older speaker",
     "A woman is drying dishes near an overflowing sink, and water is pooling around her shoes. Meanwhile, her son climbs a tilting stool to reach the cookie jar in the cupboard, and her daughter encourages him quietly. Outside the kitchen window, flowers and a tree are growing beside the path.",
     "Well, she's drying her dishes, the lady, and the water's coming right over the sink, she's gonna get her shoes wet. And that boy, oh, he's gonna fall, that stool's tilting. He's after them cookies up in the cupboard. And his sister's telling him to get her one. And there's a tree and some flowers out the window.")
pair("en_r07", "en", "register", "heldout", "General casual US",
     "A mother is washing dishes at the sink while two children take cookies behind her. The boy is standing on a stool that is tipping backwards, and the girl is reaching for the jar. The water has overflowed and is spilling onto the kitchen floor. The cupboard is open, and a tree stands outside the window.",
     "So you got the mom and she's washing dishes, and she's kinda zoned out, and the kids are going for the cookies. The boy's on this stool and it's tipping back, and he's gonna get hurt. And the girl's like, hurry up. And the water's spilling out the sink all over 'cause she didn't turn it off. The cupboard's open. And there's a tree out the window.")
pair("en_r08", "en", "register", "heldout", "Southern US",
     "In the kitchen, a boy is falling from a stool as he takes cookies from a high shelf. His sister stands nearby, laughing. Their mother, holding a plate and a towel, looks out of the window at the garden. She does not notice the water overflowing from the sink onto the floor.",
     "Lord, that boy's fixing to fall right off that stool. He's up in the shelf getting him some cookies and his sister's just a-laughing. And their mama's got a plate in her hand and she's looking out the window at the garden, and she don't know that sink's running over. There's water all on the floor. Them kids is something else.")
pair("en_r09", "en", "register", "heldout", "African American English",
     "The sink is overflowing while a woman dries dishes and gazes through the window toward the yard. Water covers part of the floor. At the same time, her son reaches for cookies in the cupboard from a stool that is leaning dangerously. Her daughter holds out a hand for one.",
     "The mama at the sink drying dishes and she ain't even looking, the water running all over the floor. She looking out the window at the yard. And her son up on the stool and it's leaning, he 'bout to fall. He tryna get some cookies out the cupboard. And the girl got her hand out like, lemme get one.")
pair("en_r10", "en", "register", "heldout", "Casual British",
     "A boy has climbed a stool to fetch biscuits from the cupboard, and the stool is tipping over. A girl below him asks for a biscuit. The mother is drying plates at the sink and has not noticed that water is running onto the floor. Curtains hang at the window, and a garden lies outside.",
     "There's a lad up on a stool, he's having the biscuits out the cupboard, and it's going, he's gonna go over, it's tipping. His sister wants one an' all. The mum's there drying her plates and she ain't got a clue, the sink's going everywhere, water all over the floor. And there's the window with the curtains, and the garden.")
pair("en_r11", "en", "register", "heldout", "Low-schooling, rural",
     "The mother stands at the kitchen sink with a dish in her hands while water overflows around her feet. Her son is on a stool, stealing cookies from the cabinet, and he is losing his balance. Her daughter waits beside the stool. The window is open, and the grass outside looks green.",
     "That's the mother there and she's got a dish, and the sink's run over and she's stood in the water. She ain't turned it off or nothing. And the boy, he's on the stool stealing cookies outta the cabinet and he's losing his balance. The girl's waiting on him to give her one. And the window's open and there's grass out there.")
pair("en_r12", "en", "register", "heldout", "Chatty older speaker",
     "This is a kitchen where several accidents are about to happen. A boy on a tilting stool is taking cookies from the cupboard for his sister. Their mother is washing plates, but the sink is overflowing and the floor is wet. Behind the curtains, the garden appears calm and sunny.",
     "Oh, there's gonna be a mess here. The boy's getting the cookies for his sister, and he's up in the cupboard, and that stool's gonna tilt right over. And the mother's washing her plates and she's let the sink overflow. She's getting the floor wet and she don't even know it. And there's curtains, and it's sunny out in the garden.")

# ---- Portuguese -----------------------------------------------------------------------------------
pair("pt_g01", "pt", "grammar", "dev", "Casual Brazilian",
     "Tem um menino em cima do banquinho e ele está pegando biscoito no armário. O banquinho está virando e ele vai cair. A irmã dele está esperando um biscoito. A mãe está lavando a louça e não viu que a água está vazando da pia. Está tudo molhado no chão. Dá para ver o jardim pela janela.",
     "Tem um menino em cima do banquinho e ele tá pegando biscoito no armário. O banquinho tá virando e ele vai cair. A irmã dele tá esperando um biscoito. A mãe tá lavando a louça e não viu que a água tá vazando da pia. Tá tudo molhado no chão. Dá pra ver o jardim pela janela.")
pair("pt_g02", "pt", "grammar", "dev", "Low-schooling, agreement dropped",
     "As crianças estão pegando as bolachas no armário. O menino subiu no banco e está caindo. A menina está pedindo uma bolacha para ele. A mulher está secando os pratos e não viu nada. A torneira ficou aberta e a água está caindo no chão. Há uma janela com cortinas e umas árvores lá fora.",
     "As criança tá pegando as bolacha no armário. O menino subiu no banco e tá caindo. A menina tá pedindo uma bolacha pra ele. A muié tá secando os prato e num viu nada. A torneira ficou aberta e a água tá caindo no chão. Tem uma janela com as cortina e umas árvore lá fora.")
pair("pt_g03", "pt", "grammar", "heldout", "Gaúcho casual",
     "O menino está em cima do banco pegando bolacha no armário e vai cair. A menina está ali embaixo esperando. A mãe está lavando os pratos na pia e nem percebeu que a água está transbordando. Você pode ver o pátio pela janela. Ela não está prestando atenção nas crianças e o chão está molhado.",
     "O guri tá em cima do banco pegando bolacha no armário e vai cair. A guria tá ali embaixo esperando. A mãe tá lavando os pratos na pia e nem percebeu que a água tá transbordando. Cê pode ver o pátio pela janela. Ela não tá prestando atenção nas criança e o chão tá molhado.")
pair("pt_r01", "pt", "register", "dev", "Casual Brazilian",
     "Nesta cozinha, um menino está em pé sobre um banquinho que balança, tentando alcançar os biscoitos no armário. A irmã espera embaixo com a mão estendida. A mãe lava a louça na pia, sem perceber que a água transborda para o chão. Pela janela, vê-se um jardim com árvores.",
     "Ó, tem um menino ali num banquinho que tá balançando, né, e ele quer pegar os biscoito lá no armário. Aí a irmã tá embaixo querendo um também. E a mãe tá lá lavando a louça e nem viu que a água da pia tá caindo tudo no chão. E tem uma janela, dá pra ver um jardim com árvore.")
pair("pt_r02", "pt", "register", "heldout", "Rural Brazilian",
     "A senhora está secando os pratos perto da pia e a água está derramando no chão. Enquanto isso, o filho subiu em um banco para tirar biscoitos do armário e o banco está caindo. A filha pede um biscoito. Atrás da janela com cortinas há um jardim com flores.",
     "A dona tá ali secando os prato perto da pia e a água tá derramando tudo no chão. E o fio dela subiu num banco pra tirar os biscoito do armário e o banco tá caindo. E a menina tá pedindo um pra ele. Aí tem a janela com as cortina e um jardim com umas flor.")
pair("pt_r03", "pt", "register", "heldout", "Northeastern casual",
     "Um menino pega biscoitos no armário, mas o banquinho em que ele subiu está virando. A menina estende a mão para receber um. A mulher lava a louça distraída e deixou a torneira aberta, por isso a água escorre pelo chão. Lá fora, pela janela, aparece um quintal com plantas.",
     "Tem um menino pegando biscoito no armário, só que o banquinho que ele subiu tá virando, vai cair, visse. A menina tá com a mão assim pra pegar um. A mulher tá lavando a louça distraída e deixou a torneira aberta, aí a água tá escorrendo no chão. E pela janela tem um quintal com umas planta.")

Path(__file__).with_name("informal_pairs.json").write_text(json.dumps(P, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
print(len(P), "pairs")
