import Groq from "groq-sdk";
import { useEffect, useState } from "react";
import { obtenerTodosLosProductos } from "../services/ventasService";

//Definimos el cliente para hacer los llamados a la ia
const client = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY, //key de Groq
  dangerouslyAllowBrowser: true //Permite hacer llamados desde el navegador
});

export default function GroqComponent() {
  const [ventas, setVentas] = useState([]); //Lista de ventas del backend
  const [response, setResponse] = useState(""); //Respuesta de la IA
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [productosOrdenados, setProductosOrdenados] = useState([]);

  //Cargar ventas del backend al montar el componente
  useEffect(() => {
    cargarVentas();
  }, []);

  //Método para cargar ventas desde el backend
  const cargarVentas = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await obtenerTodosLosProductos();
      // Convertir al formato esperado por el componente
      const ventasFormateadas = data.map(p => ({
        idVenta: p.id,
        nombreProducto: p.name,
        descripcion: p.description,
        cantidadStock: p.stock,
        precioUnitario: p.price,
        cantidadVentas: p.sales || 0,
        numOrden: p.orderNum || 0,
        fecha: p.fecha
      }));
      setVentas(ventasFormateadas);
    } catch (err) {
      setError("Error al conectar con el backend: " + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  //Método para enviar las ventas a Groq y obtener análisis
  const analizarConGroq = async () => {
    if (ventas.length === 0) {
      setError("No hay ventas para analizar");
      return;
    }

    setLoading(true);
    setError("");
    
    try {
      // Crear el prompt con los datos de las ventas
      const productosInfo = ventas
        .map((v, i) => 
          `${i + 1}. ${v.nombreProducto}: ${v.cantidadVentas} ventas, Stock: ${v.cantidadStock}, Precio: $${v.precioUnitario}`
        )
        .join("\n");

      const prompt = `Eres un experto en marketing y ventas para la tienda "SuperTiendaBarrio". 

Analiza estos productos y sus ventas de hoy:

${productosInfo}

INSTRUCCIONES:
1. Ordena los productos del más vendido al menos vendido
2. Da recomendaciones de organización para mañana
3. Sugiere qué productos deberían aparecer primero en la tienda
4. Identifica productos con bajo rendimiento que necesiten más promoción
5. Responde en formato JSON con esta estructura:
{
  "orden_sugerido": [
    {
      "nombreProducto": "nombre",
      "posicion": 1,
      "razon": "explicación breve"
    }
  ],
  "recomendaciones": ["recomendación 1", "recomendación 2"],
  "productos_bajo_rendimiento": ["producto1", "producto2"]
}`;

      const chat = await client.chat.completions.create({
        model: "llama-3.1-8b-instant",
        messages: [{ role: "user", content: prompt }],
      });

      const respuestaIA = chat.choices[0].message.content;
      setResponse(respuestaIA);

      // Intentar parsear la respuesta JSON
      try {
        const jsonMatch = respuestaIA.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const analisis = JSON.parse(jsonMatch[0]);
          setProductosOrdenados(analisis.orden_sugerido || []);
        }
      } catch (e) {
        console.log("No se pudo parsear JSON, mostrando respuesta completa");
      }

    } catch (error) {
      setError("Error al analizar con IA: " + error.message);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4">
      <h1 className="fw-bold mb-4">📊 Análisis de Ventas con IA</h1>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="row">
        {/* Panel de ventas actuales */}
        <div className="col-md-6">
          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold">Ventas de Hoy</h5>
                <button 
                  className="btn btn-sm btn-outline-primary" 
                  onClick={cargarVentas}
                  disabled={loading}
                >
                  🔄 Recargar
                </button>
              </div>

              {loading && ventas.length === 0 ? (
                <p className="text-muted">Cargando ventas...</p>
              ) : ventas.length === 0 ? (
                <p className="text-muted">No hay ventas registradas</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-sm">
                    <thead>
                      <tr>
                        <th>Producto</th>
                        <th>Ventas</th>
                        <th>Stock</th>
                        <th>Precio</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ventas.map((v) => (
                        <tr key={v.idVenta}>
                          <td>{v.nombreProducto}</td>
                          <td><span className="badge bg-success">{v.cantidadVentas}</span></td>
                          <td>{v.cantidadStock}</td>
                          <td>${v.precioUnitario}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <button
                className="btn btn-primary w-100 mt-3"
                onClick={analizarConGroq}
                disabled={loading || ventas.length === 0}
              >
                {loading ? "Analizando..." : "🤖 Analizar con IA"}
              </button>
            </div>
          </div>
        </div>

        {/* Panel de recomendaciones de IA */}
        <div className="col-md-6">
          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <h5 className="fw-bold mb-3">Recomendaciones de IA</h5>

              {!response ? (
                <p className="text-muted">
                  Haz clic en "Analizar con IA" para obtener recomendaciones
                </p>
              ) : (
                <>
                  {productosOrdenados.length > 0 && (
                    <div className="mb-3">
                      <h6 className="fw-bold">Orden Sugerido:</h6>
                      <ol className="list-group list-group-numbered">
                        {productosOrdenados.map((p, idx) => (
                          <li key={idx} className="list-group-item">
                            <strong>{p.nombreProducto}</strong>
                            <br />
                            <small className="text-muted">{p.razon}</small>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  <div className="mt-3">
                    <h6 className="fw-bold">Análisis Completo:</h6>
                    <pre className="bg-light p-3 rounded" style={{ 
                      fontSize: "0.85rem", 
                      maxHeight: "400px", 
                      overflow: "auto",
                      whiteSpace: "pre-wrap"
                    }}>
                      {response}
                    </pre>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}