import { Router } from "express";
import { getOrdersByPortfolio, getOrderById } from "../services/order-management";
import { getOrCreatePortfolio } from "../services/portfolio-engine";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const portfolio = await getOrCreatePortfolio("paper");
    if (!portfolio) return res.status(503).json({ error: "Database unavailable" });

    const status = req.query.status as string | undefined;
    const limit = parseInt(req.query.limit as string) || 50;

    const orders = await getOrdersByPortfolio(
      portfolio.id,
      status as "pending" | "submitted" | "filled" | "cancelled" | "rejected" | undefined,
      Math.min(limit, 200),
    );

    res.json({
      portfolioId: portfolio.id,
      total: orders.length,
      orders: orders.map(o => ({
        id: o.id,
        symbol: o.symbol,
        asset: o.asset,
        side: o.side,
        orderType: o.orderType,
        status: o.status,
        quantity: Number(o.quantity),
        requestedPrice: o.requestedPrice ? Number(o.requestedPrice) : null,
        filledPrice: o.filledPrice ? Number(o.filledPrice) : null,
        filledQuantity: o.filledQuantity ? Number(o.filledQuantity) : null,
        fees: Number(o.fees),
        slippageEstimate: o.slippageEstimate ? Number(o.slippageEstimate) : null,
        strategy: o.sourceStrategyName,
        statusTimeline: o.statusTimeline,
        errorMessage: o.errorMessage,
        createdAt: o.createdAt.toISOString(),
        updatedAt: o.updatedAt.toISOString(),
      })),
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

router.get("/:orderId", async (req, res) => {
  try {
    const order = await getOrderById(req.params.orderId);
    if (!order) return res.status(404).json({ error: "Order not found" });

    res.json({
      ...order,
      quantity: Number(order.quantity),
      requestedPrice: order.requestedPrice ? Number(order.requestedPrice) : null,
      filledPrice: order.filledPrice ? Number(order.filledPrice) : null,
      filledQuantity: order.filledQuantity ? Number(order.filledQuantity) : null,
      fees: Number(order.fees),
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch order" });
  }
});

export default router;
