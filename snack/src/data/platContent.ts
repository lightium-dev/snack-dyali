import type { ImageSourcePropType } from 'react-native';

export interface PlatContent {
  image: ImageSourcePropType;
  description: string;
  shortDescription: string;
}

const platContentMap: Record<string, PlatContent> = {
  'Tagine de Poulet': {
    image: require('../../assets/images/Tagine de Poulet.jpg'),
    description:
      'Un tagine mijoté avec des épices marocaines traditionnelles, des légumes fondants et une sauce riche, parfaitement équilibrée pour une expérience authentique et réconfortante.',
    shortDescription: 'Tagine moelleux, épicé et généreux.',
  },
  Harira: {
    image: require('../../assets/images/Harira.jpg'),
    description:
      'Une harira traditionnelle, préparée avec lentilles, riz, tomates et un mélange d’épices qui lui donne une profondeur de goût typiquement marocaine.',
    shortDescription: 'Soupe traditionnelle, parfumée et réconfortante.',
  },
  Msemen: {
    image: require('../../assets/images/Msemen.jpg'),
    description:
      'Des msemen feuilletés à la texture dorée, parfaits pour accompagner les sauces, les condiments et les plats du jour avec élégance.',
    shortDescription: 'Crêpes feuilletées, dorées et savoureuses.',
  },
  'Salade Marocaine': {
    image: require('../../assets/images/Salade Marocaine.jpg'),
    description:
      'Une salade marocaine fraîche et colorée, mêlant légumes croquants, herbes aromatiques et une touche de citron pour un équilibre parfait.',
    shortDescription: 'Fraîcheur, légèreté et authenticité.',
  },
  'Kefta Mchermel': {
    image: require('../../assets/images/Kefta Mchermel.jpg'),
    description:
      'Des kefta mâchées et grillées avec soin, relevées par des épices marocaines et servies avec une saveur gourmande et rustique.',
    shortDescription: 'Boulettes grillées, parfumées et fondantes.',
  },
  'Pastilla au Poulet': {
    image: require('../../assets/images/Pastilla au Poulet.jpg'),
    description:
      'Une pastilla fine et croustillante, où le poulet s’associe à des épices raffinées et à une douceur élégante, typique de la cuisine marocaine.',
    shortDescription: 'Spécialité croustillante, parfumée et raffinée.',
  },
  Chebakia: {
    image: require('../../assets/images/Chebakia.jpg'),
    description:
      'Un chebakia croustillant, doré et parfumé, nappé de miel et de sucre fin pour une douceur typiquement orientale.',
    shortDescription: 'Dessert croustillant, doré et gourmand.',
  },
  'Cornes de Gazelle': {
    image: require('../../assets/images/Cornes de Gazelle.jpg'),
    description:
      'Des cornes de gazelle délicates et parfumées, aux saveurs de noix, de cannelle et de sucre fin, parfaites pour finir un repas en beauté.',
    shortDescription: 'Pâtisserie fine, parfumée et raffinée.',
  },
  'Thé à la Menthe': {
    image: require('../../assets/images/Thé à la Menthe.jpg'),
    description:
      'Un thé à la menthe frais, parfumé et apaisant, servi avec la chaleur d’un accueil marocain traditionnel.',
    shortDescription: 'Thé rafraîchissant, parfumé et convivial.',
  },
  "Jus d'Orange Frais": {
    image: require('../../assets/images/Jus d’Orange Frais.jpg'),
    description:
      'Un jus d’orange pressé, naturellement doux et vivifiant, idéal pour accompagner les plats du jour avec fraîcheur.',
    shortDescription: 'Boisson fraîche, vitaminée et éclatante.',
  },
};

export function getPlatContent(name: string): PlatContent {
  return platContentMap[name] ?? {
    image: { uri: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80' },
    description: 'Un plat raffiné préparé avec soin pour offrir une expérience gourmande et mémorable.',
    shortDescription: 'Un plat gourmand et soigneusement préparé.',
  };
}
