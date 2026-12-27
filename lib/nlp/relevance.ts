import type { Language } from "@/lib/i18n";
import { KITCHEN_ICUS, stripDiacritics } from "@/lib/nlp/icu";

// Deliberately broad: vague picture descriptions, including those from people with
// dementia, must still be scored. Only transcripts with no scene-related cue are rejected.
const EXTRA_SCENE_WORDS: Record<Language, string> = {
  en: `kitchen kitchens kitchenette room rooms floor floors table tables countertop countertops
    stove oven refrigerator fridge towel towels cloth apron pan pans pot pots kettle
    food snack snacks bread cake meal meals prepare preparing prepares cook cooking eat eating eats
    children baby babies toddler toddlers family person people persons man men
    father dad mommy mummy mothers ladies women boys girls 
    picture pictures image images photo photograph drawing illustration scene scenes
    background foreground left right corner side top bottom middle above below behind beside
    happen happening happens
    stand standing stands stood climb climbing climbs climbed reach reaching reaches reached
    steal stealing steals stole take taking takes took give giving gives hand hands handing
    look looking looks looked see seeing sees saw watch watching watches
    drip dripping drips leak leaking leaks overflow overflows overflowed run running
    something someone somebody anything anyone thing things thingamajig stuff whatever
    whatsit whatchamacallit doohickey
` ,
  pt: `cozinha cozinhas comodo sala chao mesa mesas balcao fogao forno geladeira pano panos
    avental panela panelas chaleira comida lanche bolo pao comendo come
    crianca criancas bebe familia pessoa pessoas gente homem homens pai papai
    figura figuras imagem imagens foto fotografia desenho cena cenas quadro
    fundo frente esquerda direita lado canto cima embaixo baixo meio atras perto
    acontece acontecendo acontecer passando
    subir subindo subiu sobe alcancar alcancando pegar pegando pega pegou
    roubar roubando rouba entregar entregando dando dar mao maos
    ver vejo vendo ve olha olhando olhar observa observando
    pingando pingar vazando vaza escorrendo
    coisa coisas  negocio negocios algo alguem treco 
    meninos meninas garotos garotas filhos filhas maes mulheres
    lavando lavar lava seca secar pratos copos` ,
  es: `cocina cocinas habitacion cuarto suelo piso mesa mesas estufa horno nevera refrigerador
    pano panos toalla toallas delantal olla ollas sarten
    comida merienda pastel pan comiendo come
    criatura bebe familia persona personas gente hombre hombres padre papa
    imagen imagenes foto fotografia dibujo escena escenas cuadro ilustracion
    fondo frente izquierda derecha lado esquina arriba abajo medio detras cerca
    pasa pasando pasar ocurre ocurriendo sucede sucediendo
    subir subiendo sube subio alcanzar alcanzando coger cogiendo agarrar agarrando
    robar robando roba entregar entregando dando dar mano manos
    ver veo viendo ve mira mirando mirar observa observando
    goteando gotea gotear desborda desbordando
    cosa cosas algo alguien coso
    ninos ninas madres mujeres
    lavando lavar lava secando secar platos vasos` ,
};

const SCENE_WORDS = Object.fromEntries(
  (["en", "pt", "es"] as Language[]).map((lang) => [
    lang,
    new Set([
      ...KITCHEN_ICUS.flatMap((d) => d.terms[lang]),
      ...EXTRA_SCENE_WORDS[lang].split(/\s+/).filter(Boolean),
    ]),
  ])
) as Record<Language, Set<string>>;

export function hasSceneRelevance(tokens: string[], lang: Language): boolean {
  const words = SCENE_WORDS[lang];
  return tokens.some((token) => {
    const t = stripDiacritics(token);
    if (words.has(t)) return true;
    return t.split(/['’-]/).some((part) => part.length > 1 && words.has(part));
  });
}
