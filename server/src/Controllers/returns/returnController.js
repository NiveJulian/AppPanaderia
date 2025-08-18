const prisma = require("../../lib/prisma");

async function createReturn(data) {
  try {
    const { saleId, productId, clientId, quantity, reason, userId } = data;

    // Obtener información del producto y cliente
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    const client = await prisma.client.findUnique({
      where: { id: clientId },
    });

    if (!product) {
      throw new Error("Producto no encontrado");
    }

    if (!client) {
      throw new Error("Cliente no encontrado");
    }

    let returnAmount;
    let sale = null;

    if (saleId) {
      // Devolución vinculada a venta específica
      sale = await prisma.sale.findUnique({
        where: { id: saleId },
      });

      if (!sale) {
        throw new Error("Venta no encontrada");
      }

      if (sale.orderStatus === "Anulado") {
        throw new Error("No se puede devolver productos de una venta anulada");
      }

      if (quantity > sale.quantity) {
        throw new Error("No se puede devolver más cantidad de la vendida");
      }

      returnAmount = (sale.total / sale.quantity) * quantity;
    } else {
      // Devolución general - usar precio actual del producto
      returnAmount = product.price * quantity;
    }

    // Crear la devolución
    const returnRecord = await prisma.return.create({
      data: {
        saleId: saleId || null,
        productId,
        clientId,
        quantity: parseInt(quantity),
        amount: parseFloat(returnAmount),
        reason: reason || "Devolución solicitada",
        userId,
      },
      include: {
        sale: true,
        product: true,
        client: true,
        user: true,
      },
    });

    // Aumentar el stock del producto devuelto
    await prisma.product.update({
      where: { id: productId },
      data: {
        stock: {
          increment: parseInt(quantity),
        },
      },
    });

    return {
      message: "Devolución procesada exitosamente",
      return: {
        id: returnRecord.id,
        saleId: returnRecord.saleId,
        productName: returnRecord.product.name,
        clientName: returnRecord.client.name,
        quantity: returnRecord.quantity,
        amount: returnRecord.amount,
        reason: returnRecord.reason,
        status: returnRecord.status,
        date: returnRecord.createdAt,
      },
    };
  } catch (error) {
    console.error("Error procesando devolución:", error);
    throw new Error(`Error procesando devolución: ${error.message}`);
  }
}

async function getReturnsByClient(clientId) {
  try {
    const returns = await prisma.return.findMany({
      where: {
        clientId,
        deleted: false,
      },
      include: {
        sale: true,
        product: true,
        client: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return returns.map((ret) => ({
      id: ret.id,
      saleId: ret.saleId,
      productName: ret.product.name,
      clientName: ret.client.name,
      quantity: ret.quantity,
      amount: ret.amount,
      reason: ret.reason,
      status: ret.status,
      date: ret.createdAt.toLocaleDateString("es-AR"),
      time: ret.createdAt.toLocaleTimeString("es-AR", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
    }));
  } catch (error) {
    console.error("Error obteniendo devoluciones:", error);
    throw new Error("Error obteniendo devoluciones del cliente");
  }
}

async function getWeeklySalesWithReturns(clientId) {
  try {
    const today = new Date();
    const currentDayOfWeek = today.getDay();
    const diffToMonday = (currentDayOfWeek + 6) % 7;
    const currentStartDate = new Date(today);
    currentStartDate.setDate(today.getDate() - diffToMonday);
    currentStartDate.setHours(0, 0, 0, 0);

    const currentEndDate = new Date(currentStartDate);
    currentEndDate.setDate(currentStartDate.getDate() + 6);
    currentEndDate.setHours(23, 59, 59, 999);

    // Obtener ventas de la semana
    const sales = await prisma.sale.findMany({
      where: {
        clientId,
        date: {
          gte: currentStartDate,
          lte: currentEndDate,
        },
        orderStatus: {
          not: "Anulado",
        },
      },
      include: {
        product: true,
        client: true,
      },
    });

    // Obtener devoluciones de la semana
    const returns = await prisma.return.findMany({
      where: {
        clientId,
        createdAt: {
          gte: currentStartDate,
          lte: currentEndDate,
        },
        deleted: false,
      },
      include: {
        product: true,
        sale: true,
      },
    });

    const totalSales = sales.reduce((sum, sale) => sum + sale.total, 0);
    const totalReturns = returns.reduce((sum, ret) => sum + ret.amount, 0);
    const netAmount = totalSales - totalReturns;

    return {
      weekInfo: {
        weekStart: currentStartDate.toISOString().split("T")[0],
        weekEnd: currentEndDate.toISOString().split("T")[0],
      },
      clientId,
      clientName: sales.length > 0 ? sales[0].client.name : "",
      totalSales,
      totalReturns,
      netAmount,
      salesCount: sales.length,
      returnsCount: returns.length,
      sales: sales.map((sale) => ({
        id: sale.id,
        productName: sale.product.name,
        quantity: sale.quantity,
        total: sale.total,
        date: sale.date.toLocaleDateString("es-AR"),
      })),
      returns: returns.map((ret) => ({
        id: ret.id,
        productName: ret.product.name,
        quantity: ret.quantity,
        amount: ret.amount,
        reason: ret.reason,
        date: ret.createdAt.toLocaleDateString("es-AR"),
      })),
    };
  } catch (error) {
    console.error("Error obteniendo ventas semanales con devoluciones:", error);
    throw new Error("Error obteniendo datos semanales");
  }
}

async function getMonthlySalesWithReturns(clientId, year, month) {
  try {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    // Obtener ventas del mes
    const sales = await prisma.sale.findMany({
      where: {
        clientId,
        date: {
          gte: startDate,
          lte: endDate,
        },
        orderStatus: {
          not: "Anulado",
        },
      },
      include: {
        product: true,
        client: true,
      },
    });

    // Obtener devoluciones del mes
    const returns = await prisma.return.findMany({
      where: {
        clientId,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        deleted: false,
      },
      include: {
        product: true,
        sale: true,
      },
    });

    const totalSales = sales.reduce((sum, sale) => sum + sale.total, 0);
    const totalReturns = returns.reduce((sum, ret) => sum + ret.amount, 0);
    const netAmount = totalSales - totalReturns;

    return {
      monthInfo: {
        year,
        month,
        monthStart: startDate.toISOString().split("T")[0],
        monthEnd: endDate.toISOString().split("T")[0],
      },
      clientId,
      clientName: sales.length > 0 ? sales[0].client.name : "",
      totalSales,
      totalReturns,
      netAmount,
      salesCount: sales.length,
      returnsCount: returns.length,
      sales: sales.map((sale) => ({
        id: sale.id,
        productName: sale.product.name,
        quantity: sale.quantity,
        total: sale.total,
        date: sale.date.toLocaleDateString("es-AR"),
      })),
      returns: returns.map((ret) => ({
        id: ret.id,
        productName: ret.product.name,
        quantity: ret.quantity,
        amount: ret.amount,
        reason: ret.reason,
        date: ret.createdAt.toLocaleDateString("es-AR"),
      })),
    };
  } catch (error) {
    console.error("Error obteniendo ventas mensuales con devoluciones:", error);
    throw new Error("Error obteniendo datos mensuales");
  }
}

async function getAllReturns() {
  try {
    const returns = await prisma.return.findMany({
      where: {
        deleted: false,
      },
      include: {
        sale: true,
        product: true,
        client: true,
        user: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return returns.map((ret) => ({
      id: ret.id,
      saleId: ret.saleId,
      productName: ret.product.name,
      clientName: ret.client.name,
      userName: ret.user.name,
      quantity: ret.quantity,
      amount: ret.amount,
      reason: ret.reason,
      status: ret.status,
      date: ret.createdAt.toLocaleDateString("es-AR"),
      time: ret.createdAt.toLocaleTimeString("es-AR", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
    }));
  } catch (error) {
    console.error("Error obteniendo todas las devoluciones:", error);
    throw new Error("Error obteniendo devoluciones");
  }
}

module.exports = {
  createReturn,
  getReturnsByClient,
  getWeeklySalesWithReturns,
  getMonthlySalesWithReturns,
  getAllReturns,
};