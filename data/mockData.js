// Dados simulados para o aplicativo de indicações

export const countries = [
  {id: '1', name: 'Brasil', flag: '🇧🇷'},
  {id: '2', name: 'Estados Unidos', flag: '🇺🇸'},
  {id: '3', name: 'França', flag: '🇫🇷'},
  {id: '4', name: 'Espanha', flag: '🇪🇸'},
  {id: '5', name: 'Itália', flag: '🇮🇹'},
  {id: '6', name: 'Reino Unido', flag: '🇬🇧'},
  {id: '7', name: 'Alemanha', flag: '🇩🇪'},
  {id: '8', name: 'Portugal', flag: '🇵🇹'},
];

export const citiesByCountry = {
  '1': [
    // Brasil
    {id: '1', name: 'São Paulo', state: 'SP'},
    {id: '2', name: 'Rio de Janeiro', state: 'RJ'},
    {id: '3', name: 'Salvador', state: 'BA'},
    {id: '4', name: 'Brasília', state: 'DF'},
    {id: '5', name: 'Fortaleza', state: 'CE'},
    {id: '6', name: 'Belo Horizonte', state: 'MG'},
    {id: '7', name: 'Manaus', state: 'AM'},
    {id: '8', name: 'Curitiba', state: 'PR'},
    {id: '9', name: 'Recife', state: 'PE'},
    {id: '10', name: 'Porto Alegre', state: 'RS'},
  ],
  '2': [
    // Estados Unidos
    {id: '11', name: 'Nova York', state: 'NY'},
    {id: '12', name: 'Los Angeles', state: 'CA'},
    {id: '13', name: 'Chicago', state: 'IL'},
    {id: '14', name: 'Miami', state: 'FL'},
    {id: '15', name: 'Las Vegas', state: 'NV'},
    {id: '16', name: 'San Francisco', state: 'CA'},
    {id: '17', name: 'Boston', state: 'MA'},
    {id: '18', name: 'Seattle', state: 'WA'},
  ],
  '3': [
    // França
    {id: '19', name: 'Paris', state: 'Île-de-France'},
    {id: '20', name: 'Lyon', state: 'Auvergne-Rhône-Alpes'},
    {id: '21', name: 'Marseille', state: 'Provence-Alpes-Côte d\'Azur'},
    {id: '22', name: 'Nice', state: 'Provence-Alpes-Côte d\'Azur'},
    {id: '23', name: 'Toulouse', state: 'Occitanie'},
    {id: '24', name: 'Bordeaux', state: 'Nouvelle-Aquitaine'},
  ],
  '4': [
    // Espanha
    {id: '25', name: 'Madrid', state: 'Comunidad de Madrid'},
    {id: '26', name: 'Barcelona', state: 'Cataluña'},
    {id: '27', name: 'Sevilha', state: 'Andalucía'},
    {id: '28', name: 'Valencia', state: 'Comunidad Valenciana'},
    {id: '29', name: 'Bilbao', state: 'País Vasco'},
    {id: '30', name: 'Granada', state: 'Andalucía'},
  ],
  '5': [
    // Itália
    {id: '31', name: 'Roma', state: 'Lazio'},
    {id: '32', name: 'Milão', state: 'Lombardia'},
    {id: '33', name: 'Nápoles', state: 'Campania'},
    {id: '34', name: 'Florença', state: 'Toscana'},
    {id: '35', name: 'Veneza', state: 'Veneto'},
    {id: '36', name: 'Turim', state: 'Piemonte'},
  ],
  '6': [
    // Reino Unido
    {id: '37', name: 'Londres', state: 'Inglaterra'},
    {id: '38', name: 'Manchester', state: 'Inglaterra'},
    {id: '39', name: 'Liverpool', state: 'Inglaterra'},
    {id: '40', name: 'Edimburgo', state: 'Escócia'},
    {id: '41', name: 'Birmingham', state: 'Inglaterra'},
    {id: '42', name: 'Glasgow', state: 'Escócia'},
  ],
  '7': [
    // Alemanha
    {id: '43', name: 'Berlim', state: 'Berlim'},
    {id: '44', name: 'Munique', state: 'Baviera'},
    {id: '45', name: 'Hamburgo', state: 'Hamburgo'},
    {id: '46', name: 'Colônia', state: 'Renânia do Norte-Vestfália'},
    {id: '47', name: 'Frankfurt', state: 'Hesse'},
    {id: '48', name: 'Stuttgart', state: 'Baden-Württemberg'},
  ],
  '8': [
    // Portugal
    {id: '49', name: 'Lisboa', state: 'Lisboa'},
    {id: '50', name: 'Porto', state: 'Porto'},
    {id: '51', name: 'Coimbra', state: 'Coimbra'},
    {id: '52', name: 'Faro', state: 'Faro'},
    {id: '53', name: 'Braga', state: 'Braga'},
    {id: '54', name: 'Aveiro', state: 'Aveiro'},
  ],
};

export const venueTypes = [
  {id: '1', name: 'Bar', icon: '🍻', description: 'Bares e pubs'},
  {id: '2', name: 'Restaurante', icon: '🍽️', description: 'Restaurantes e bistrôs'},
  {id: '3', name: 'Balada', icon: '🎵', description: 'Casas noturnas e clubs'},
  {id: '4', name: 'Festa', icon: '🎉', description: 'Eventos e festas'},
  {id: '5', name: 'Café', icon: '☕', description: 'Cafeterias e coffee shops'},
  {id: '6', name: 'Lounge', icon: '🛋️', description: 'Lounges e wine bars'},
  {id: '7', name: 'Karaokê', icon: '🎤', description: 'Karaokês e bares musicais'},
  {id: '8', name: 'Cervejaria', icon: '🍺', description: 'Cervejarias artesanais'},
];

export const venueNamesByType = {
  Bar: [
    'Bar do João',
    'Boteco da Esquina',
    'The Pub',
    'Cervejaria Central',
    'Bar da Praia',
    'Choperia do Centro',
    'Boteco Tradicional',
    'Bar e Petiscos',
    'Pub Irlandês',
    'Bar do Mercado',
  ],
  Restaurante: [
    'Restaurante Italiano',
    'Churrascaria Gaúcha',
    'Sushi House',
    'Pizzaria Bella Vista',
    'Cantina da Nonna',
    'Bistrô Francês',
    'Restaurante Árabe',
    'Casa de Massas',
    'Steakhouse Premium',
    'Restaurante Vegetariano',
  ],
  Balada: [
    'Club Night',
    'Disco Fever',
    'Electronic House',
    'Dance Floor',
    'Night Club VIP',
    'Music Hall',
    'Neon Club',
    'Underground',
    'Rooftop Club',
    'Exclusive Night',
  ],
  Festa: [
    'Festa na Cobertura',
    'Evento Premium',
    'Festa da Piscina',
    'Baile Funk',
    'Festa Universitária',
    'Evento Cultural',
    'Festa Temática',
    'Carnaval Fora de Época',
    'Festa Eletrônica',
    'Evento Corporativo',
  ],
  Café: [
    'Café Central',
    'Coffee Shop',
    'Café da Manhã',
    'Espresso Bar',
    'Café Gourmet',
    'Coffee House',
    'Café Artesanal',
    'Cafeteria Moderna',
    'Café e Livros',
    'Coffee Corner',
  ],
  Lounge: [
    'Sky Lounge',
    'Wine Bar',
    'Lounge Premium',
    'Rooftop Bar',
    'VIP Lounge',
    'Sunset Lounge',
    'Cocktail Lounge',
    'Executive Lounge',
    'Garden Lounge',
    'Whiskey Lounge',
  ],
  Karaokê: [
    'Karaokê Show',
    'Sing Along',
    'Music Box',
    'Karaokê VIP',
    'Canta Bar',
    'Voice Club',
    'Karaokê Family',
    'Music Station',
    'Sing & Drink',
    'Karaokê Premium',
  ],
  Cervejaria: [
    'Cervejaria Artesanal',
    'Brew House',
    'Craft Beer',
    'Cerveja Especial',
    'Hop House',
    'Beer Garden',
    'Cervejaria Local',
    'Micro Brewery',
    'Beer Factory',
    'Artisan Brewery',
  ],
};

// Função para gerar estabelecimentos baseados na localização e tipo
export const generateVenues = (city, type) => {
  const names = venueNamesByType[type.name] || ['Local Popular'];
  
  return names.map((name, index) => ({
    id: `${city.id}-${type.id}-${index}`,
    name: `${name} - ${city.name}`,
    type: type.name,
    rating: (4.0 + Math.random() * 1).toFixed(1),
    address: `Rua ${['das Flores', 'Central', 'do Comércio', 'da Liberdade', 'Augusta', 'dos Três Irmãos', 'da Consolação', 'Bela Vista'][index % 8]}, ${Math.floor(Math.random() * 999) + 1} - ${city.name}`,
    distance: `${(Math.random() * 5 + 0.5).toFixed(1)} km`,
    price: '$'.repeat(Math.floor(Math.random() * 4) + 1),
    isOpen: Math.random() > 0.3,
    phone: '+55 11 99999-9999',
    website: 'https://example.com',
    description: `Um dos melhores ${type.name.toLowerCase()}s de ${city.name}! Ambiente aconchegante, ótimo atendimento e uma experiência única.`,
    features: [
      'Música ao vivo',
      'Happy Hour',
      'Wi-Fi grátis',
      'Estacionamento',
      'Ar condicionado',
      'Aceita cartão',
    ].slice(0, Math.floor(Math.random() * 4) + 2),
    hours: {
      weekdays: '18:00 - 02:00',
      weekends: '18:00 - 03:00',
      sunday: '18:00 - 00:00',
    },
  }));
};

