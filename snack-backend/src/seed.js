const sequelize = require('./config/database');
const Plat = require('./models/plat');

const plats = [
  { nom: 'Tagine de Poulet', prix: 45.00, categorie: 'Plats', disponible: true },
  { nom: 'Harira', prix: 15.00, categorie: 'Entrées', disponible: true },
  { nom: 'Msemen', prix: 8.00, categorie: 'Entrées', disponible: true },
  { nom: 'Salade Marocaine', prix: 12.00, categorie: 'Entrées', disponible: true },
  { nom: 'Kefta Mchermel', prix: 40.00, categorie: 'Plats', disponible: true },
  { nom: 'Pastilla au Poulet', prix: 55.00, categorie: 'Plats', disponible: false },
  { nom: 'Chebakia', prix: 10.00, categorie: 'Desserts', disponible: true },
  { nom: 'Cornes de Gazelle', prix: 12.00, categorie: 'Desserts', disponible: true },
  { nom: 'Thé à la Menthe', prix: 6.00, categorie: 'Boissons', disponible: true },
  { nom: "Jus d'Orange Frais", prix: 8.00, categorie: 'Boissons', disponible: true },
];

async function seed() {
  try {
    await sequelize.authenticate();
    console.log('Connected to DB');

    await Plat.bulkCreate(plats);
    console.log(`${plats.length} plats inserted successfully`);

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seed();