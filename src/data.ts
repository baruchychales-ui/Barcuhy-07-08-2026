import { Chale, BookingAddon, FAQItem, ExperienceItem } from "./types";
export type { ExperienceItem };

const chale1FacadeNight = "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&q=80&w=1200";
const chale1BedDetails = "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=1200";
const chale1BedroomTv = "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&q=80&w=1200";
const chale1KitchenGreen = "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=1200";
const chale1FirepitNight = "https://images.unsplash.com/photo-1508873696983-2df515122519?auto=format&fit=crop&q=80&w=1200";
const chale1AerialCourtyard = "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&q=80&w=1200";

const baruchyHero = "/images/baruchy_hero_1784462699788.jpg";
const chaleMaster = "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=1200";
const deckJacuzzi = "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&q=80&w=1200";
const chaleForest = "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&q=80&w=1200";
import baruchyLogoFull from "./components/baruchy-logo-full.svg";
import baruchyLogoIcon from "./components/baruchy-logo.svg";

export interface OriginalImagePathItem {
  id: string;
  name: string;
  path: string;
  category: "chale1" | "chale2" | "hero" | "logo";
}

export const ORIGINAL_IMAGE_PATHS: OriginalImagePathItem[] = [
  {
    id: "baruchy_hero",
    name: "Capa Principal (Hero)",
    path: baruchyHero,
    category: "hero",
  },
  {
    id: "chale1_facade_night",
    name: "Chalé 1 - Fachada Noturna",
    path: chale1FacadeNight,
    category: "chale1",
  },
  {
    id: "chale1_bed_details",
    name: "Chalé 1 - Detalhes da Cama",
    path: chale1BedDetails,
    category: "chale1",
  },
  {
    id: "chale1_bedroom_tv",
    name: "Chalé 1 - Quarto e TV",
    path: chale1BedroomTv,
    category: "chale1",
  },
  {
    id: "chale1_kitchen_green",
    name: "Chalé 1 - Cozinha Verde",
    path: chale1KitchenGreen,
    category: "chale1",
  },
  {
    id: "chale1_firepit_night",
    name: "Chalé 1 - Fogueira Noturna",
    path: chale1FirepitNight,
    category: "chale1",
  },
  {
    id: "chale1_aerial_courtyard",
    name: "Chalé 1 - Vista Aérea Pátio",
    path: chale1AerialCourtyard,
    category: "chale1",
  },
  {
    id: "chale_master",
    name: "Chalé 2 - Fachada Master",
    path: chaleMaster,
    category: "chale2",
  },
  {
    id: "deck_jacuzzi",
    name: "Deck com Hidromassagem",
    path: deckJacuzzi,
    category: "chale2",
  },
  {
    id: "chale_forest",
    name: "Chalé e Floresta",
    path: chaleForest,
    category: "chale2",
  },
  {
    id: "baruchy_logo_full",
    name: "Logo Completo SVG",
    path: baruchyLogoFull,
    category: "logo",
  },
  {
    id: "baruchy_logo_icon",
    name: "Logo Ícone SVG",
    path: baruchyLogoIcon,
    category: "logo",
  },
];

export const CHALES: Chale[] = [
  {
    id: "master",
    name: "Chalé 1",
    shortDescription: "Refúgio aconchegante e privativo, unindo requinte rústico, lareira a lenha e hidromassagem aquecida.",
    longDescription: "Concebido para casais que buscam uma imersão de puro charme e privacidade, o Chalé 1 é a personificação do luxo em Camisão. Sua icônica estrutura em formato triangular (A-Frame) conta com amplas fachadas de vidro que trazem a vegetação exuberante e os imponentes paredões de arenito para dentro do quarto. Relaxe na banheira de hidromassagem aquecida integrada ao deck externo ou aconchegue-se à beira da lareira com um vinho especial. À noite, desfrute de suas séries favoritas em nossa Smart TV enquanto ouve os sons serenos da natureza do cerrado.",
    pricePerNight: 630,
    priceDisplay: "630 - 700",
    maxGuests: 2,
    mainImage: chale1FacadeNight,
    galleryImages: [
      chale1FacadeNight,
      chale1BedDetails,
      chale1BedroomTv,
      chale1KitchenGreen,
      chale1FirepitNight,
      chale1AerialCourtyard
    ],
    sizeSqm: 25,
    outdoorSizeSqm: 40,
    highlights: [
      "Banheira de hidromassagem aquecida no deck",
      "Lareira a lenha tradicional com lenha inclusa",
      "Churrasqueira Gengiskan",
      "Smart TV com canais de streaming e alta definição",
      "Cozinha completa",
      "Roupa de cama e banho inclusa",
      "Móveis externos",
      "Ar-condicionado"
    ],
    features: [
      { iconName: "Bath", label: "Hidromassagem aquecida" },
      { iconName: "Flame", label: "Lareira" },
      { iconName: "Tv", label: "Smart TV" },
      { iconName: "ChefHat", label: "Cozinha Completa" },
      { iconName: "Wifi", label: "Internet" },
      { iconName: "Bed", label: "Roupa de Cama/Banho" },
      { iconName: "UtensilsCrossed", label: "Churrasqueira Gengiskan" },
      { iconName: "Armchair", label: "Móveis externos" },
      { iconName: "Wind", label: "Ar-condicionado" }
    ]
  },
  {
    id: "forest",
    name: "Chalé 2",
    shortDescription: "Exclusividade. Um espaço único com uma pedra natural, preparado para que você desacelere, contemple e aproveite o melhor da natureza.",
    longDescription: "Concebido para casais que buscam uma imersão de puro charme e privacidade, o Chalé 2 é a personificação do luxo em Camisão. Sua icônica estrutura em formato triangular (A-Frame) conta com amplas fachadas de vidro que trazem a vegetação exuberante e os imponentes paredões de arenito para dentro do quarto. Relaxe na banheira de hidromassagem aquecida integrada ao deck externo ou aconchegue-se à beira da lareira com um vinho especial. À noite, desfrute de suas séries favoritas em nossa Smart TV enquanto ouve os sons serenos da natureza do cerrado.",
    pricePerNight: 680,
    priceDisplay: "680 - 750",
    maxGuests: 2,
    mainImage: chaleMaster,
    galleryImages: [
      chaleMaster,
      deckJacuzzi,
      baruchyHero,
      chaleForest
    ],
    sizeSqm: 25,
    outdoorSizeSqm: 80,
    highlights: [
      "Mais área externa",
      "Colchão sobre uma pedra natural",
      "Banheira de hidromassagem aquecida no deck",
      "Lareira a lenha tradicional com lenha inclusa",
      "Churrasqueira Gengiskan",
      "Smart TV com canais de streaming e alta definição",
      "Cozinha completa",
      "Roupa de cama e banho inclusa",
      "Móveis externos",
      "Ar-condicionado"
    ],
    features: [
      { iconName: "Bath", label: "Hidromassagem aquecida" },
      { iconName: "Flame", label: "Lareira" },
      { iconName: "Tv", label: "Smart TV" },
      { iconName: "ChefHat", label: "Cozinha Completa" },
      { iconName: "Wifi", label: "Internet" },
      { iconName: "Bed", label: "Roupa de Cama/Banho" },
      { iconName: "UtensilsCrossed", label: "Churrasqueira Gengiskan" },
      { iconName: "Armchair", label: "Móveis externos" },
      { iconName: "Wind", label: "Ar-condicionado" }
    ]
  }
];

export const ADDONS: BookingAddon[] = [
  {
    id: "breakfast",
    name: "Cesta Premium de Café da Manhã",
    description: "Servida na cabana no horário desejado, com waffles frescos, pães artesanais, queijos finos locais, geleias, ovos mexidos quentinhos, sucos naturais e café gourmet.",
    price: 150,
    type: "per_night"
  },
  {
    id: "romance",
    name: "Decoração Romântica Premium",
    description: "Transforme sua chegada em um conto de fadas: pétalas de rosa vermelhas espalhadas, velas de LED perfumadas, balões elegantes de hélio, espumante brut nacional premiado no balde de gelo e um lindo buquê de flores campestres.",
    price: 380,
    type: "flat"
  },
  {
    id: "picnic",
    name: "Piquenique ao Pôr do Sol no Mirante",
    description: "Cesta montada exclusivamente para o casal no Mirante Baruchy com espumante de altitude gelado, frutas da estação descascadas, tábua de queijos nobres e frios selecionados, castanhas e toalha xadrez clássica.",
    price: 250,
    type: "flat"
  },
  {
    id: "massage",
    name: "Massagem Relaxante na Cabana (Individual)",
    description: "Sessão de 1 hora com massoterapeuta profissional no conforto e aquecimento do próprio chalé, utilizando óleos essenciais relaxantes ao som ambiente dos pássaros.",
    price: 220,
    type: "flat"
  }
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: "fire_pit",
    title: "Noite de Fogueira sob as Estrelas",
    description: "Aproveite a lareira na área externa com lenha cortada, marshmallows (inclusos) prontos para assar na brisa fresca de Camisão.",
    image: chale1FirepitNight,
    category: "nature"
  },
  {
    id: "breakfast_cabin",
    title: "Despertar Gourmet",
    description: "Saboreie os deliveries da regiao, respirando o ar puro da natureza intocada de Camisão.",
    image: chale1KitchenGreen,
    category: "gastronomy"
  },
  {
    id: "outdoor_spa",
    title: "Banho de Ofurô ao Entardecer",
    description: "Assista ao sol sumir por trás das montanhas imerso em água aquecida a 38°C.",
    image: deckJacuzzi,
    category: "wellness"
  },
  {
    id: "romantic_decor",
    title: "Surpresas Inesquecíveis",
    description: "Comemore aniversários, datas especiais ou pedidos de casamento com serviços de decoração romântica planejados nos mínimos detalhes.",
    image: baruchyHero,
    category: "romance"
  },
  {
    id: "pet_friendly",
    title: "Seus pets fazem parte da viagem",
    description: "Aproveite seus momentos especiais com quem também te ama.",
    image: chale1AerialCourtyard,
    category: "pets"
  },
  {
    id: "morro_santa_barbara",
    title: "Morro Santa Barbara",
    description: "Aos pes do Morro Santa Barbara, os chales proporcionam a contemplacao da natureza a todo momento",
    image: chaleForest,
    category: "nature"
  }
];

export const FAQS: FAQItem[] = [
  {
    question: "Como funciona o processo de check-in e check-out?",
    answer: "O check-in é realizado a partir das 15h00 de forma autônoma e privativa. Enviamos as instruções de acesso e a senha da cabana no dia da sua chegada. O check-out deve ser concluído até as 12h00, garantindo o tempo adequado para nossa equipe higienizar e preparar o chalé para os próximos hóspedes com o selo de qualidade Baruchy."
  },
  {
    question: "Vocês aceitam animais de estimação?",
    answer: "Sim, somos 100% Pet Friendly! Adoramos receber membros de quatro patas. Aceitamos cães de pequeno e médio porte em todas as nossas cabanas. Cobramos uma taxa única de R$ 20."
  },
  {
    question: "Os chalés têm climatização?",
    answer: "Sim! Todos os chalés contam com ar-condicionado, cobertores e lareira aconchegante (tradicional a lenha, com lenha inclusa sem custo adicional) para as noites frescas e agradáveis de Camisão, garantindo conforto em qualquer época do ano."
  },
  {
    question: "A estrada de acesso exige veículos com tração 4x4?",
    answer: "Não! O Baruchy Chalés está localizado em Camisão, a apenas 20 minutos do centro de Aquidauana - MS. A rodovia de acesso (MS-450, a Estrada Parque de Piraputanga) é totalmente asfaltada, restando apenas uma breve via de cascalho de acesso privativo. Qualquer carro convencional acessa as cabanas com tranquilidade."
  },
  {
    question: "O café da manhã está incluso no valor da diária?",
    answer: "Não oferecemos alimentação. Porém, passamos os contatos de nossos colegas fornecedores. Uma turma super caprichosa que sempre atendem nossos hóspedes."
  },
  {
    question: "O que vem equipado na cozinha do chalé?",
    answer: "A cozinha é completa e planejada para hóspedes gastronômicos. Ela inclui frigobar, cooktop de indução, micro-ondas, jogo completo de panelas, taças, pratos, talheres, além de saca-rolhas, panos de prato e produtos de limpeza."
  }
];
