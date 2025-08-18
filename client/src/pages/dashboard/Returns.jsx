import React, { useState, useEffect } from "react";
import Layout from "../../componentes/Dashboard/Layout/Layout";
import ReturnsList from "../../componentes/Dashboard/Returns/ReturnsList";
import ReturnForm from "../../componentes/Dashboard/Returns/ReturnForm";
import instance from "../../api/axiosConfig";
import getUserFromSessionStorage from "../../componentes/getSession";

const Returns = () => {
  const [sales, setSales] = useState([]);
  const [selectedSaleId, setSelectedSaleId] = useState(null);
  const [showReturnForm, setShowReturnForm] = useState(false);
  const [refreshReturns, setRefreshReturns] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    try {
      setLoading(true);
      const user = getUserFromSessionStorage();
      const response = await instance.get(`/api/sheets/sales/${user.uid}`);
      setSales(response.data);
    } catch (error) {
      console.error("Error al cargar ventas:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleReturnSuccess = () => {
    setShowReturnForm(false);
    setSelectedSaleId(null);
    setRefreshReturns((prev) => prev + 1);
    fetchSales(); // Refrescar ventas
  };

  const openReturnForm = (saleId) => {
    setSelectedSaleId(saleId);
    setShowReturnForm(true);
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <div className="text-lg">Cargando...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold mb-6">Gestión de Devoluciones</h1>

        {/* Lista de ventas disponibles para devolución */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Ventas Recientes</h2>
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Producto
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cantidad
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fecha
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {sales.map((sale) => (
                    <tr key={sale.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {sale.client?.nombre || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {sale.client?.nombre || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {sale.quantity}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        ${sale.total}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {sale.fecha}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className="inline-flex px-2 py-1 text-xs font-semibold rounded-full"
                          style={{
                            backgroundColor:
                              sale.estadoPago === "Completada"
                                ? "#DEF7EC"
                                : "#FEF3C7",
                            color:
                              sale.estadoPago === "Completada"
                                ? "#03543F"
                                : "#92400E",
                          }}
                        >
                          {sale.estadoPago}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {sale.estadoPago === "Completada" && (
                          <button
                            onClick={() => openReturnForm(sale.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Devolver
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Lista de devoluciones */}
        <ReturnsList key={refreshReturns} />

        {/* Modal de formulario de devolución */}
        {showReturnForm && (
          <ReturnForm
            saleId={selectedSaleId}
            onClose={() => setShowReturnForm(false)}
            onSuccess={handleReturnSuccess}
          />
        )}
      </div>
    </Layout>
  );
};

export default Returns;
