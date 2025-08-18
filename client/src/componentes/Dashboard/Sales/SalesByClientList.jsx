import React, { useState, useEffect } from "react";
// import Loader from "../../Loader/Loader";
import instance from "../../../api/axiosConfig";
import getUserFromSessionStorage from "../../getSession";
import WeeklySalesWithReturns from "../Returns/WeeklySalesWithReturns";

const SalesByClientList = () => {
  const [loading, setLoading] = useState(true);
  const [clients, setClients] = useState([]);
  const [monthlyTotals, setMonthlyTotals] = useState({});
  const [showWeeklyDetails, setShowWeeklyDetails] = useState({});

  useEffect(() => {
    const fetchClientsAndSales = async () => {
      setLoading(true);
      const user = getUserFromSessionStorage();
      // 1. Obtener clientes del usuario
      const resClients = await instance.get(`/api/clients/user/${user.uid}`);
      setClients(resClients.data);

      // 2. Para cada cliente, obtener ventas del año y filtrar el mes actual
      const year = new Date().getFullYear();
      const month = new Date().getMonth() + 1;
      const totals = {};
      await Promise.all(
        resClients.data.map(async (client) => {
          const res = await instance.get(
            `/api/sheets/sales/monthly/client/${client.id}/${year}`
          );
          const monthData = res.data.find((m) => m.month === month);
          totals[client.id] = {
            totalSales: monthData ? monthData.totalSales || monthData.total : 0,
            totalReturns: monthData ? monthData.totalReturns || 0 : 0,
            netAmount: monthData ? monthData.netAmount || monthData.total : 0,
          };
        })
      );
      setMonthlyTotals(totals);
      setLoading(false);
    };
    fetchClientsAndSales();
  }, []);

  const toggleWeeklyDetails = (clientId) => {
    setShowWeeklyDetails((prev) => ({
      ...prev,
      [clientId]: !prev[clientId],
    }));
  };

  if (loading) return <div className="p-4">Cargando...</div>;

  return (
    <div className="flex flex-col gap-4 p-4">
      {clients.map((client) => {
        const clientTotals = monthlyTotals[client.id] || {
          totalSales: 0,
          totalReturns: 0,
          netAmount: 0,
        };
        return (
          <div key={client.id}>
            <div className="border border-blue-400 rounded-lg shadow-lg p-4 bg-white">
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-bold text-lg">{client.name}</h2>
                <button
                  onClick={() => toggleWeeklyDetails(client.id)}
                  className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  {showWeeklyDetails[client.id] ? "Ocultar" : "Ver"} Detalle
                  Semanal
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-gray-600">Ventas del mes:</p>
                  <span className="text-xl font-bold text-blue-600">
                    ${clientTotals.totalSales}
                  </span>
                </div>

                <div>
                  <p className="text-gray-600">Devoluciones:</p>
                  <span className="text-xl font-bold text-red-600">
                    ${clientTotals.totalReturns}
                  </span>
                </div>

                <div>
                  <p className="text-gray-600">Monto neto a cobrar:</p>
                  <span className="text-2xl font-bold text-green-600">
                    ${clientTotals.netAmount}
                  </span>
                </div>
              </div>
            </div>

            {showWeeklyDetails[client.id] && (
              <div className="mt-4">
                <WeeklySalesWithReturns clientId={client.id} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default SalesByClientList;
