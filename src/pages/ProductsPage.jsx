import { useEffect, useState } from 'react'
import { Modal, ProductCard } from '../Components/ProductCard'
import { ProductForm } from '../Components/ProductForm'
import {
    actualizarProducto,
    crearProducto,
    eliminarProducto,
    obtenerTodosLosProductos
} from '../services/ventasService'

export default function ProductsPage() {
  //variables
  const [products, setProducts] = useState([]) // lista de productos
  const [query, setQuery] = useState('') // consulta de búsqueda
  const [selected, setSelected] = useState(null) // producto seleccionado
  const [editing, setEditing] = useState(null) // producto editado
  const [showForm, setShowForm] = useState(false) // mostrar/ocultar formulario
  const [loading, setLoading] = useState(false) // estado de carga
  const [error, setError] = useState('') // mensajes de error

  //Cargar productos del backend al montar el componente
  useEffect(() => {
    cargarProductos()
  }, [])

  //Método para cargar productos desde el backend
  const cargarProductos = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await obtenerTodosLosProductos()
      setProducts(data)
    } catch (err) {
      setError('Error al cargar productos del servidor')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  //Metodo para crear un nuevo producto
  const handleCreate = async (Payload) => {
    try {
      setLoading(true)
      setError('')
      const nuevoProducto = await crearProducto(Payload)
      setProducts([...products, nuevoProducto])
      setShowForm(false)
    } catch (err) {
      setError('Error al crear producto')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  //Metodo para editar un producto
  const handleUpdate = async (id, Payload) => {
    try {
      setLoading(true)
      setError('')
      const productoActualizado = await actualizarProducto(id, Payload)
      const next = products.map((p) => (p.id === id ? productoActualizado : p))
      setProducts(next)
      setEditing(null)
      setShowForm(false)
    } catch (err) {
      setError('Error al actualizar producto')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  //Metodo para eliminar un producto
  const handleDelete = async (id) => {
    if(!confirm('¿Está seguro de que desea eliminar este producto?')) return
    try {
      setLoading(true)
      setError('')
      await eliminarProducto(id)
      const next = products.filter((p) => p.id !== id)
      setProducts(next)
      if (selected?.id === id) setSelected(null)
    } catch (err) {
      setError('Error al eliminar producto')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const filtered = products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()) || (p.description && p.description.toLowerCase().includes(query.toLowerCase()))) // filtrar productos


  return (
    <div className="container py-4">
      <header className="mb-4">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h1 className="fw-bold">Productos — CRUD</h1>
            <p className="text-muted">Conectado al Backend Spring Boot</p>
          </div>

          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary" onClick={cargarProductos} disabled={loading}>
              🔄 {loading ? 'Cargando...' : 'Recargar'}
            </button>
            <input className="form-control" placeholder="Buscar..." value={query} onChange={(e) => setQuery(e.target.value)} />
            <button className="btn btn-primary" onClick={() => { setEditing(null); setShowForm(true) }} disabled={loading}>+ Nuevo</button>
          </div>
        </div>
      </header>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}

      <div className="row g-4">
      {/* LISTA */}
      <div className="col-lg-9">
        {loading && products.length === 0 ? (
          <div className="text-center text-muted py-5">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Cargando...</span>
            </div>
            <p className="mt-2">Cargando productos...</p>
          </div>
        ) : (
          <div className="row g-3">
            {filtered.length === 0 ? (
            <div className="text-center text-muted">No hay productos</div>
            ) : (
              filtered.map((p) => (
              <div className="col-12 col-sm-6 col-md-4" key={p.id}>
              <ProductCard product={p} onSelect={() => setSelected(p)} onEdit={() => { setEditing(p); setShowForm(true) }} onDelete={() => handleDelete(p.id)} />
              </div>
            ))
            )}
          </div>
        )}
      </div>


      {/* ASIDE */}
      <div className="col-lg-3">
        <div className="card shadow-sm">
          <div className="card-body">
            <h5 className="fw-bold">Detalle del producto</h5>

            {!selected ? (
            <p className="text-muted mt-3">Selecciona un producto</p>
            ) : (
            <div className="mt-3">
              <h6 className="fw-bold">{selected.name}</h6>
              <p className="text-muted">{selected.description}</p>
              <div className="d-flex justify-content-between mt-3">
                <div><small className="text-muted">Precio</small><div className="fw-bold">${selected.price}</div></div>
                <div><small className="text-muted">Stock</small><div className="fw-bold">{selected.stock}</div></div>
              </div>


              <div className="d-flex gap-2 mt-3">
                <button className="btn btn-warning btn-sm" onClick={() => { setEditing(selected); setShowForm(true) }}>Editar</button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(selected.id)}>Eliminar</button>
                <button className="btn btn-secondary btn-sm" onClick={() => setSelected(null)}>Cerrar</button>
              </div>
            </div>
            )}


            <hr className="my-4" />
            <small className="text-muted">Total productos: {products.length}</small><br />
            <small className="text-muted">Filtrados: {filtered.length}</small>
          </div>
        </div>
      </div>
    </div>


    {/* MODAL */}
    {showForm && (
    <Modal onClose={() => { setShowForm(false); setEditing(null) }}>
    <ProductForm initial={editing} onCreate={handleCreate} onUpdate={handleUpdate} onCancel={() => { setShowForm(false); setEditing(null) }} />
    </Modal>
    )}
    </div>
)
}
