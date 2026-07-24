const Plat = require('../models/plat');
exports.getAllPlats = async (req, res) => {
  try {
    const plats = await Plat.findAll();
    res.status(200).json(plats);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

exports.getPlatById = async (req, res) => {
  try {
    const plat = await Plat.findByPk(req.params.id);
    if (!plat) {
      return res.status(404).json({ message: 'Plat introuvable' });
    }
    res.status(200).json(plat);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

exports.createPlat = async (req, res) => {
  try {
    const { nom, prix, categorie, disponible } = req.body;

    if (!nom || nom.trim() === '') {
      return res.status(400).json({ message: 'Le nom est requis' });
    }
    if (prix === undefined || prix < 0) {
      return res.status(400).json({ message: 'Le prix doit être positif' });
    }
    if (!categorie || categorie.trim() === '') {
      return res.status(400).json({ message: 'La catégorie est requise' });
    }

    const newPlat = await Plat.create({ nom, prix, categorie, disponible });
    res.status(201).json(newPlat);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

exports.updatePlat = async (req, res) => {
  try {
    const plat = await Plat.findByPk(req.params.id);
    if (!plat) {
      return res.status(404).json({ message: 'Plat introuvable' });
    }

    const { nom, prix, categorie, disponible } = req.body;

    if (prix !== undefined && prix < 0) {
      return res.status(400).json({ message: 'Le prix doit être positif' });
    }

    await plat.update({ nom, prix, categorie, disponible });
    res.status(200).json(plat);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

exports.deletePlat = async (req, res) => {
  try {
    const plat = await Plat.findByPk(req.params.id);
    if (!plat) {
      return res.status(404).json({ message: 'Plat introuvable' });
    }

    await plat.destroy();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};