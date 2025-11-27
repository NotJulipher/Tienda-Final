/**
 * Servicio para comunicarse con el backend de Ventas
 */

const BACKEND_URL = "http://localhost:8862/appAqrSisII/Venta";

/**
 * Obtener todos los productos/ventas
 */
export const obtenerTodosLosProductos = async () => {
  try {
    const response = await fetch(`${BACKEND_URL}/obtenerTodos`);
    if (!response.ok) throw new Error("Error al obtener productos");
    const data = await response.json();
    
    // Mapear del formato del backend al formato del frontend
    return data.map(venta => ({
      id: venta.idVenta,
      name: venta.nombreProducto,
      description: venta.descripcion,
      price: venta.precioUnitario,
      stock: venta.cantidadStock,
      sales: venta.cantidadVentas,
      orderNum: venta.numOrden,
      fecha: venta.fecha
    }));
  } catch (error) {
    console.error("Error en obtenerTodosLosProductos:", error);
    throw error;
  }
};

/**
 * Obtener un producto por ID
 */
export const obtenerProductoPorId = async (id) => {
  try {
    const response = await fetch(`${BACKEND_URL}/obtener/${id}`);
    if (!response.ok) throw new Error("Error al obtener producto");
    const venta = await response.json();
    
    return {
      id: venta.idVenta,
      name: venta.nombreProducto,
      description: venta.descripcion,
      price: venta.precioUnitario,
      stock: venta.cantidadStock,
      sales: venta.cantidadVentas,
      orderNum: venta.numOrden,
      fecha: venta.fecha
    };
  } catch (error) {
    console.error("Error en obtenerProductoPorId:", error);
    throw error;
  }
};

/**
 * Crear un nuevo producto
 */
export const crearProducto = async (producto) => {
  try {
    const ventaDto = {
      fecha: new Date().toISOString(),
      nombreProducto: producto.name,
      descripcion: producto.description || "",
      cantidadStock: parseInt(producto.stock) || 0,
      precioUnitario: parseFloat(producto.price) || 0.0,
      cantidadVentas: producto.sales || 0,
      numOrden: producto.orderNum || 0
    };

    const response = await fetch(`${BACKEND_URL}/crear`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(ventaDto),
    });

    if (!response.ok) throw new Error("Error al crear producto");
    const data = await response.json();
    
    return {
      id: data.idVenta,
      name: data.nombreProducto,
      description: data.descripcion,
      price: data.precioUnitario,
      stock: data.cantidadStock,
      sales: data.cantidadVentas,
      orderNum: data.numOrden,
      fecha: data.fecha
    };
  } catch (error) {
    console.error("Error en crearProducto:", error);
    throw error;
  }
};

/**
 * Actualizar un producto existente
 */
export const actualizarProducto = async (id, producto) => {
  try {
    const ventaDto = {
      idVenta: id,
      fecha: producto.fecha || new Date().toISOString(),
      nombreProducto: producto.name,
      descripcion: producto.description || "",
      cantidadStock: parseInt(producto.stock) || 0,
      precioUnitario: parseFloat(producto.price) || 0.0,
      cantidadVentas: producto.sales || 0,
      numOrden: producto.orderNum || 0
    };

    const response = await fetch(`${BACKEND_URL}/actualizar`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(ventaDto),
    });

    if (!response.ok) throw new Error("Error al actualizar producto");
    const data = await response.json();
    
    return {
      id: data.idVenta,
      name: data.nombreProducto,
      description: data.descripcion,
      price: data.precioUnitario,
      stock: data.cantidadStock,
      sales: data.cantidadVentas,
      orderNum: data.numOrden,
      fecha: data.fecha
    };
  } catch (error) {
    console.error("Error en actualizarProducto:", error);
    throw error;
  }
};

/**
 * Eliminar un producto
 */
export const eliminarProducto = async (id) => {
  try {
    const response = await fetch(`${BACKEND_URL}/eliminar/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) throw new Error("Error al eliminar producto");
    return true;
  } catch (error) {
    console.error("Error en eliminarProducto:", error);
    throw error;
  }
};

/**
 * Obtener productos por fecha
 */
export const obtenerProductosPorFecha = async (fecha) => {
  try {
    const response = await fetch(`${BACKEND_URL}/obtenerPorFecha/${fecha}`);
    if (!response.ok) throw new Error("Error al obtener productos por fecha");
    const data = await response.json();
    
    return data.map(venta => ({
      id: venta.idVenta,
      name: venta.nombreProducto,
      description: venta.descripcion,
      price: venta.precioUnitario,
      stock: venta.cantidadStock,
      sales: venta.cantidadVentas,
      orderNum: venta.numOrden,
      fecha: venta.fecha
    }));
  } catch (error) {
    console.error("Error en obtenerProductosPorFecha:", error);
    throw error;
  }
};
