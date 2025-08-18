import React, { useState, useEffect } from "react";
import instance from "../../../api/axiosConfig";
import getUserFromSessionStorage from "../../getSession";

const GeneralReturnForm = ({ clientId, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    productId: "",
    quantity: 1,
    reason: "",
  });
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (clientId) {
      fetchClientProducts();
    }
  }, [clientId]);

  const fetchClientProducts = async () => {
    try {
      const user = getUserFromSessionStorage();
      const response = await instance.get(`/api/sheets/sales/${user.uid}`);
      if (response.data) {
        // Agrupar productos vendidos al cliente
        const clientSales = response.data.filter(
          (sale) =>
            sale.idCliente === clientId && sale.estadoPago === "Completada"
        );

        const productMap = {};
        clientSales.forEach((sale) => {
          console.log(sale);
          if (!productMap[sale.idProducto]) {
            productMap[sale.idProducto] = {
              id: sale.idProducto,
              nombre: sale.productoNombre,
              precio: sale.productoPrecio,
              totalVendido: 0,
              saleId: sale.id,
            };
          }
          productMap[sale.idProducto].totalVendido += sale.cantidad;
        });

        setProducts(Object.values(productMap));
      }
    } catch (error) {
      setError("Error al cargar los productos del cliente");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const selectedProduct = products.find((p) => p.id === formData.productId);
      if (!selectedProduct) {
        throw new Error("Producto no encontrado");
      }

      // console.log(selectedProduct);

      const returnData = {
        saleId: selectedProduct.saleId, // No vinculado a venta específica
        productId: formData.productId,
        clientId: clientId,
        quantity: parseInt(formData.quantity),
        reason: formData.reason,
        userId: getUserFromSessionStorage()?.uid,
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

  const selectedProduct = products.find((p) => p.id === formData.productId);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
        <h2 className="text-xl font-bold mb-4">Devolución General</h2>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Producto a devolver
            </label>
            <select
              name="productId"
              value={formData.productId}
              onChange={(e) => {
                const product = products.find((p) => p.id === e.target.value);
                setFormData((prev) => ({
                  ...prev,
                  productId: e.target.value,
                  quantity: Math.min(1, product?.totalVendido || 1),
                }));
              }}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Seleccione un producto...</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.nombre} - Total vendido: {product.totalVendido} - $
                  {product.precio}
                </option>
              ))}
            </select>
          </div>

          {selectedProduct && (
            <div className="mb-4 p-3 bg-gray-100 rounded">
              <p>
                <strong>Producto:</strong> {selectedProduct.nombre}
              </p>
              <p>
                <strong>Precio unitario:</strong> ${selectedProduct.precio}
              </p>
              <p>
                <strong>Total vendido:</strong> {selectedProduct.totalVendido}
              </p>
              <p>
                <strong>Monto a devolver:</strong> $
                {(selectedProduct.precio * formData.quantity).toFixed(2)}
              </p>
            </div>
          )}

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
              max={selectedProduct?.totalVendido || 1}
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

export default GeneralReturnForm;
