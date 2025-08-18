import React, { useState, useEffect } from "react";
// import axios from "axios";
import instance from "../../../api/axiosConfig";

const ReturnForm = ({ saleId, clientId, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    saleId: "",
    quantity: 1,
    reason: "",
  });
  const [sales, setSales] = useState([]);
  const [selectedSale, setSelectedSale] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (saleId) {
      fetchSaleData();
    } else if (clientId) {
      fetchClientSales();
    }
  }, [saleId, clientId]);

  const fetchSaleData = async () => {
    try {
      const response = await instance.get(`/api/sheets/sale/id/${saleId}`);
      if (response.data && response.data.length > 0) {
        setSelectedSale(response.data[0]);
        setFormData((prev) => ({
          ...prev,
          saleId: saleId,
          quantity: Math.min(1, response.data[0].cantidad),
        }));
      }
    } catch (error) {
      setError("Error al cargar los datos de la venta");
    }
  };

  const fetchClientSales = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const response = await instance.get(`/api/sheets/sales/${user.uid}`);
      if (response.data) {
        // Filtrar ventas del cliente específico
        const clientSales = response.data.filter(
          (sale) =>
            sale.idCliente === clientId && sale.estadoPago === "Completada"
        );
        setSales(clientSales);
      }
    } catch (error) {
      setError("Error al cargar las ventas del cliente");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const saleToReturn =
        selectedSale || sales.find((s) => s.id === formData.saleId);
      if (!saleToReturn) {
        throw new Error("No se encontraron datos de la venta");
      }

      const returnData = {
        saleId: formData.saleId || saleId,
        productId: saleToReturn.idProducto,
        clientId: saleToReturn.idCliente || clientId,
        quantity: parseInt(formData.quantity),
        reason: formData.reason,
        userId: JSON.parse(localStorage.getItem("user"))?.uid,
      };

      await instance.post("/api/returns", returnData);

      if (onSuccess) {
        onSuccess();
      }

      if (onClose) {
        onClose();
      }
    } catch (error) {
      setError(
        error.response?.data ||
          error.message ||
          "Error al procesar la devolución"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  if (loading && !selectedSale && sales.length === 0) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
          <div className="text-center">Cargando datos...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
        <h2 className="text-xl font-bold mb-4">Procesar Devolución</h2>

        {clientId && sales.length > 0 && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Seleccionar venta
            </label>
            <select
              name="saleId"
              value={formData.saleId}
              onChange={(e) => {
                const sale = sales.find((s) => s.id === e.target.value);
                setFormData((prev) => ({
                  ...prev,
                  saleId: e.target.value,
                  quantity: Math.min(1, sale?.cantidad || 1),
                }));
                setSelectedSale(sale);
              }}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Seleccione una venta...</option>
              {sales.map((sale) => (
                <option key={sale.id} value={sale.id}>
                  {sale.productoNombre} - Cant: {sale.cantidad} - ${sale.total}{" "}
                  - {sale.fecha}
                </option>
              ))}
            </select>
          </div>
        )}

        {(selectedSale || saleId) && (
          <div className="mb-4 p-3 bg-gray-100 rounded">
            <p>
              <strong>Producto:</strong> {selectedSale?.productoNombre}
            </p>
            <p>
              <strong>Cliente:</strong> {selectedSale?.cliente}
            </p>
            <p>
              <strong>Cantidad vendida:</strong> {selectedSale?.cantidad}
            </p>
            <p>
              <strong>Total:</strong> ${selectedSale?.total}
            </p>
            <p>
              <strong>Fecha:</strong> {selectedSale?.fecha}
            </p>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cantidad a devolver
            </label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              min="1"
              max={selectedSale?.cantidad || 1}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Motivo de la devolución
            </label>
            <textarea
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              rows="3"
              placeholder="Ingrese el motivo de la devolución..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
            >
              {loading ? "Procesando..." : "Procesar Devolución"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReturnForm;
