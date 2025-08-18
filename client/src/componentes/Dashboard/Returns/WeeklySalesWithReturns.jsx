import React, { useState, useEffect } from "react";
import instance from "../../../api/axiosConfig";

const WeeklySalesWithReturns = ({ clientId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (clientId) {
      fetchWeeklyData();
    }
  }, [clientId]);

  const fetchWeeklyData = async () => {
    try {
      setLoading(true);
      const response = await instance.get(
        `/api/returns/weekly/client/${clientId}`
      );
      console.log(response);
      setData(response.data);
    } catch (error) {
      setError("Error al cargar los datos semanales");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-4">Cargando datos semanales...</div>;
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        {error}
      </div>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
          Resumen Semanal - {data.clientName}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium text-blue-800">Total Ventas</h4>
            <p className="text-2xl font-bold text-blue-900">
              ${data.totalSales}
            </p>
            <p className="text-sm text-blue-600">{data.salesCount} ventas</p>
          </div>

          <div className="bg-red-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium text-red-800">
              Total Devoluciones
            </h4>
            <p className="text-2xl font-bold text-red-900">
              ${data.totalReturns}
            </p>
            <p className="text-sm text-red-600">
              {data.returnsCount} devoluciones
            </p>
          </div>

          <div className="bg-green-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium text-green-800">Monto Neto</h4>
            <p className="text-2xl font-bold text-green-900">
              ${data.netAmount}
            </p>
            <p className="text-sm text-green-600">A cobrar</p>
          </div>
        </div>

        <div className="text-sm text-gray-500 mb-4">
          Período: {data.weekInfo.weekStart} al {data.weekInfo.weekEnd}
        </div>

        {data.sales.length > 0 && (
          <div className="mb-6">
            <h4 className="text-md font-medium text-gray-900 mb-3">
              Ventas de la Semana
            </h4>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Producto
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Cantidad
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Total
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Fecha
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data.sales.map((sale, index) => (
                    <tr key={index}>
                      <td className="px-4 py-2 text-sm text-gray-900">
                        {sale.productName}
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-500">
                        {sale.quantity}
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-500">
                        ${sale.total}
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-500">
                        {sale.date}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {data.returns.length > 0 && (
          <div>
            <h4 className="text-md font-medium text-gray-900 mb-3">
              Devoluciones de la Semana
            </h4>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Producto
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Cantidad
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Monto
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Motivo
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Fecha
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data.returns.map((returnItem, index) => (
                    <tr key={index} className="bg-red-50">
                      <td className="px-4 py-2 text-sm text-gray-900">
                        {returnItem.productName}
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-500">
                        {returnItem.quantity}
                      </td>
                      <td className="px-4 py-2 text-sm text-red-600">
                        -${returnItem.amount}
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-500">
                        {returnItem.reason}
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-500">
                        {returnItem.date}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WeeklySalesWithReturns;
