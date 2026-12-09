import connectDB from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";
import RevenueEntry from "@/models/RevenueEntry";

export type DashboardStats = {
  orderStats: {
    total: number;
    pending: number;
    confirmedOrShipped: number;
    delivered: number;
    cancelledOrRejected: number;
    returnRequested: number;
  };
  revenue: {
    today: number;
    yesterday: number;
    thisWeek: number;
    lastWeek: number;
    dailyChart: Array<{ date: string; amount: number }>;
  };
  totalProducts: number;
  totalCustomers: number;
  recentOrders: Array<{
    _id: string;
    orderNumber: string;
    customerName: string;
    email: string;
    totalPrice: number;
    status: string;
    createdAt: string;
  }>;
  lowStockProducts: Array<{
    _id: string;
    id: number;
    name: string;
    category: string;
    stock: number;
    price: number;
  }>;
};

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function getAdminDashboardStats(): Promise<DashboardStats> {
  await connectDB();

  const now = new Date();
  const todayStart = startOfDay(now);
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);

  const thisWeekStart = new Date(todayStart);
  thisWeekStart.setDate(thisWeekStart.getDate() - 6);

  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);

  const [
    orderStatusAgg,
    revenueAgg,
    dailyRevenueAgg,
    totalProducts,
    totalCustomers,
    recentOrdersRaw,
    lowStockRaw,
  ] = await Promise.all([
    Order.aggregate<{ _id: string; count: number }>([
      {
        $group: {
          _id: { $toUpper: "$status" },
          count: { $sum: 1 },
        },
      },
    ]),
    RevenueEntry.aggregate<{
      today: number;
      yesterday: number;
      thisWeek: number;
      lastWeek: number;
    }>([
      {
        $match: {
          createdAt: { $gte: lastWeekStart },
        },
      },
      {
        $group: {
          _id: null,
          today: {
            $sum: {
              $cond: [{ $gte: ["$createdAt", todayStart] }, "$amount", 0],
            },
          },
          yesterday: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$createdAt", yesterdayStart] },
                    { $lt: ["$createdAt", todayStart] },
                  ],
                },
                "$amount",
                0,
              ],
            },
          },
          thisWeek: {
            $sum: {
              $cond: [{ $gte: ["$createdAt", thisWeekStart] }, "$amount", 0],
            },
          },
          lastWeek: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$createdAt", lastWeekStart] },
                    { $lt: ["$createdAt", thisWeekStart] },
                  ],
                },
                "$amount",
                0,
              ],
            },
          },
        },
      },
    ]),
    RevenueEntry.aggregate<{ _id: string; amount: number }>([
      {
        $match: {
          createdAt: { $gte: thisWeekStart },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          amount: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Product.countDocuments(),
    User.countDocuments({ role: { $nin: ["ADMIN", "admin"] } }),
    Order.find()
      .sort({ createdAt: -1 })
      .limit(8)
      .select("orderNumber customerName email totalPrice total status createdAt")
      .lean(),
    Product.find({ stock: { $lte: 5 }, isActive: { $ne: false } })
      .sort({ stock: 1 })
      .limit(10)
      .select("id name category stock price")
      .lean(),
  ]);

  const statusCounts = new Map<string, number>();
  let totalOrders = 0;
  for (const row of orderStatusAgg) {
    statusCounts.set(row._id, row.count);
    totalOrders += row.count;
  }

  const rev = revenueAgg[0] ?? {
    today: 0,
    yesterday: 0,
    thisWeek: 0,
    lastWeek: 0,
  };

  const dailyMap = new Map(dailyRevenueAgg.map((d) => [d._id, d.amount]));
  const dailyChart: Array<{ date: string; amount: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(todayStart);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dailyChart.push({
      date: key.slice(5),
      amount: dailyMap.get(key) ?? 0,
    });
  }

  return {
    orderStats: {
      total: totalOrders,
      pending: statusCounts.get("PENDING") ?? 0,
      confirmedOrShipped:
        (statusCounts.get("CONFIRMED") ?? 0) +
        (statusCounts.get("SHIPPED") ?? 0),
      delivered: statusCounts.get("DELIVERED") ?? 0,
      cancelledOrRejected:
        (statusCounts.get("CANCELLED") ?? 0) +
        (statusCounts.get("REJECTED") ?? 0),
      returnRequested: statusCounts.get("RETURN_REQUESTED") ?? 0,
    },
    revenue: {
      today: rev.today,
      yesterday: rev.yesterday,
      thisWeek: rev.thisWeek,
      lastWeek: rev.lastWeek,
      dailyChart,
    },
    totalProducts,
    totalCustomers,
    recentOrders: recentOrdersRaw.map((o) => ({
      _id: String(o._id),
      orderNumber: o.orderNumber || String(o._id).slice(-8).toUpperCase(),
      customerName: o.customerName,
      email: o.email,
      totalPrice: o.total ?? o.totalPrice,
      status: String(o.status || "PENDING").toUpperCase(),
      createdAt: new Date(o.createdAt).toISOString(),
    })),
    lowStockProducts: lowStockRaw.map((p) => ({
      _id: String(p._id),
      id: p.id,
      name: p.name,
      category: p.category,
      stock: p.stock ?? 0,
      price: p.price,
    })),
  };
}
