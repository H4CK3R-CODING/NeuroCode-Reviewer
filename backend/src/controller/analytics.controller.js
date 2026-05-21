import Review from "../models/review.model.js";

/**
 * getAnalytics — GET /analytics
 * Protected. Returns full usage stats for the logged-in user.
 */
export const getAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;

    // Run all aggregations in parallel for performance
    const [
      totalReviews,
      byMode,
      byLanguage,
      last7Days,
      recentReviews,
    ] = await Promise.all([

      // 1. Total review count
      Review.countDocuments({ userId }),

      // 2. Reviews grouped by mode
      Review.aggregate([
        { $match: { userId } },
        { $group: { _id: "$mode", count: { $sum: 1 } } },
        { $sort:  { count: -1 } },
      ]),

      // 3. Reviews grouped by language
      Review.aggregate([
        { $match: { userId } },
        { $group: { _id: "$language", count: { $sum: 1 } } },
        { $sort:  { count: -1 } },
      ]),

      // 4. Reviews per day for the last 7 days
      Review.aggregate([
        {
          $match: {
            userId,
            createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // 5. Last 5 reviews for recent activity feed
      Review.find({ userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("mode language createdAt"),
    ]);

    // Fill in missing days in the last 7 days with 0
    const filledDays = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const key  = date.toISOString().split("T")[0];
      const found = last7Days.find((d) => d._id === key);
      filledDays.push({
        date:  key,
        label: date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" }),
        count: found ? found.count : 0,
      });
    }

    // Derive quick stats
    const topMode     = byMode[0]?._id     || "—";
    const topLanguage = byLanguage[0]?._id || "—";
    const avgPerDay   = totalReviews > 0
      ? (totalReviews / 7).toFixed(1)
      : "0";

    res.status(200).json({
      totalReviews,
      topMode,
      topLanguage,
      avgPerDay,
      byMode:      byMode.map((m)  => ({ name: m._id,  count: m.count })),
      byLanguage:  byLanguage.map((l) => ({ name: l._id, count: l.count })),
      last7Days:   filledDays,
      recentReviews,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch analytics.", error: error.message });
  }
};