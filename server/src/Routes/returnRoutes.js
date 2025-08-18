const { Router } = require("express");
const returnRouter = Router();
const {
  createReturn,
  getReturnsByClient,
  getWeeklySalesWithReturns,
  getMonthlySalesWithReturns,
  getAllReturns,
} = require("../Controllers/returns/returnController.js");

// Crear una nueva devolución
returnRouter.post("/", async (req, res) => {
  try {
    const data = req.body;
    const result = await createReturn(data);
    res.json(result);
  } catch (error) {
    console.log({ error: error.message });
    res.status(500).send(error.message);
  }
});

// Obtener todas las devoluciones
returnRouter.get("/", async (req, res) => {
  try {
    const returns = await getAllReturns();
    res.json(returns);
  } catch (error) {
    console.log({ error: error.message });
    res.status(500).send(error.message);
  }
});

// Obtener devoluciones por cliente
returnRouter.get("/client/:clientId", async (req, res) => {
  try {
    const { clientId } = req.params;
    const returns = await getReturnsByClient(clientId);
    res.json(returns);
  } catch (error) {
    console.log({ error: error.message });
    res.status(500).send(error.message);
  }
});

// Obtener ventas semanales con devoluciones descontadas
returnRouter.get("/weekly/client/:clientId", async (req, res) => {
  try {
    const { clientId } = req.params;
    const result = await getWeeklySalesWithReturns(clientId);
    res.json(result);
  } catch (error) {
    console.log({ error: error.message });
    res.status(500).send(error.message);
  }
});

// Obtener ventas mensuales con devoluciones descontadas
returnRouter.get("/monthly/client/:clientId/:year/:month", async (req, res) => {
  try {
    const { clientId, year, month } = req.params;
    const result = await getMonthlySalesWithReturns(clientId, parseInt(year), parseInt(month));
    res.json(result);
  } catch (error) {
    console.log({ error: error.message });
    res.status(500).send(error.message);
  }
});

module.exports = returnRouter;