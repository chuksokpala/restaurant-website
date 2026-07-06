const mongoose = require('mongoose');
const { Menu, Review } = require('../models');

const updateMenuRating = async (menuId) => {
  const objectId = new mongoose.Types.ObjectId(menuId);
  const stats = await Review.aggregate([
    { $match: { menu: objectId } },
    {
      $group: {
        _id: '$menu',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Menu.findByIdAndUpdate(menuId, {
      ratingAverage: Math.round(stats[0].avgRating * 10) / 10,
      ratingCount: stats[0].count,
    });
  } else {
    await Menu.findByIdAndUpdate(menuId, {
      ratingAverage: 0,
      ratingCount: 0,
    });
  }
};

module.exports = { updateMenuRating };
