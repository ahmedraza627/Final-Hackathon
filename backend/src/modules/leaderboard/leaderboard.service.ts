import { User } from '../users/user.model.js';

export async function getLeaderboard(page: number, limit: number) {
  const filter = { isDeleted: false };
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    User.find(filter)
      .sort({ points: -1, trustScore: -1 })
      .skip(skip)
      .limit(limit)
      .select('name points trustScore badgeLevel')
      .lean(),
    User.countDocuments(filter),
  ]);

  return {
    data: items.map((u) => ({
      _id: u._id.toString(),
      name: u.name,
      points: u.points,
      trustScore: u.trustScore,
      badgeLevel: u.badgeLevel,
    })),
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}
