import { useState, useEffect } from 'react'
import api from './services/api'

function App() {
  const [productos, setProductos] = useState([])
  const [form, setForm] = useState({
    nombre: '',
    precio: '',
    descripcion: '',
    stock: '',
    favorito: false,
  })

  const [errores, setErrores] = useState({})
  const [busqueda, setBusqueda] = useState('')
  const [mostrarFavoritos, setMostrarFavoritos] = useState(false)
  const [mostrarLista, setMostrarLista] = useState(true)
  const [editandoId, setEditandoId] = useState(null)

  const validarCampo = (name, value) => {
    let mensaje = ''

    if (name === 'nombre') {
      if (!value.trim()) mensaje = 'El nombre es obligatorio'
      else if (value.trim().length < 3)
        mensaje = 'Debe tener mínimo 3 caracteres'
    }

    if (name === 'precio') {
      if (!value) mensaje = 'El precio es obligatorio'
      else if (Number(value) <= 0)
        mensaje = 'El precio debe ser mayor a 0'
    }

    if (name === 'descripcion') {
      if (!value.trim()) mensaje = 'La descripción es obligatoria'
      else if (value.trim().length < 10)
        mensaje = 'Debe tener mínimo 10 caracteres'
    }

    if (name === 'stock') {
      if (value === '') mensaje = 'El stock es obligatorio'
      else if (Number(value) < 0)
        mensaje = 'El stock no puede ser negativo'
    }

    return mensaje
  }

  const validarFormulario = () => {
    const nuevosErrores = {
      nombre: validarCampo('nombre', form.nombre),
      precio: validarCampo('precio', form.precio),
      descripcion: validarCampo('descripcion', form.descripcion),
      stock: validarCampo('stock', form.stock),
    }

    setErrores(nuevosErrores)

    return !Object.values(nuevosErrores).some((error) => error)
  }

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm({
      ...form,
      [name]: value,
    })

    setErrores({
      ...errores,
      [name]: validarCampo(name, value),
    })
  }

  const obtenerEstadoStock = (stock) => {
    if (Number(stock) === 0) return 'Agotado'
    if (Number(stock) <= 5) return 'Poco stock'
    return 'Disponible'
  }

  const obtenerColorStock = (stock) => {
    if (Number(stock) === 0) return 'bg-red-100 text-red-700'
    if (Number(stock) <= 5) return 'bg-yellow-100 text-yellow-700'
    return 'bg-green-100 text-green-700'
  }

  const cargarProductos = async () => {
    try {
      const res = await api.get(`/productos?nombre=${busqueda}`)
      setProductos(res.data)
    } catch (error) {
      console.error('Error al cargar productos:', error)
    }
  }

  const productosFiltrados = mostrarFavoritos
    ? productos.filter((p) => p.favorito === true)
    : productos

  const guardarProducto = async () => {
    if (!validarFormulario()) return

    try {
      const producto = {
        nombre: form.nombre.trim(),
        precio: Number(form.precio),
        descripcion: form.descripcion.trim(),
        stock: Number(form.stock),
        favorito: form.favorito,
      }

      if (editandoId) {
        await api.put(`/productos/${editandoId}`, producto)
        setEditandoId(null)
      } else {
        await api.post('/productos', producto)
      }

      setForm({
        nombre: '',
        precio: '',
        descripcion: '',
        stock: '',
        favorito: false,
      })

      setErrores({})
      cargarProductos()
    } catch (error) {
      console.error('Error al guardar producto:', error)
    }
  }

  const prepararEdicion = (producto) => {
    setEditandoId(producto.id)

    setForm({
      nombre: producto.nombre,
      precio: producto.precio,
      descripcion: producto.descripcion,
      stock: producto.stock ?? '',
      favorito: producto.favorito || false,
    })

    setErrores({})
  }

  const cancelarEdicion = () => {
    setEditandoId(null)

    setForm({
      nombre: '',
      precio: '',
      descripcion: '',
      stock: '',
      favorito: false,
    })

    setErrores({})
  }

  const eliminarProducto = async (id) => {
    const confirmar = confirm(
      '¿Seguro que deseas eliminar este producto?'
    )

    if (!confirmar) return

    try {
      await api.delete(`/productos/${id}`)
      cargarProductos()
    } catch (error) {
      console.error('Error al eliminar producto:', error)
    }
  }

  const cambiarFavorito = async (producto) => {
    try {
      await api.put(`/productos/${producto.id}`, {
        nombre: producto.nombre,
        precio: producto.precio,
        descripcion: producto.descripcion,
        stock: producto.stock ?? 0,
        favorito: !producto.favorito,
      })

      cargarProductos()
    } catch (error) {
      console.error('Error al cambiar favorito:', error)
    }
  }

  useEffect(() => {
    cargarProductos()
  }, [busqueda])

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-200 via-fuchsia-100 to-purple-200 px-6 py-10">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-extrabold text-pink-700 drop-shadow-sm">
            🎀 Catálogo de Productos
          </h1>

          <p className="text-fuchsia-700 mt-3 text-lg">
            CRUD conectado a MongoDB con stock, favoritos y validaciones.
          </p>
        </div>

        <div className="bg-white/60 backdrop-blur-xl border border-white/70 rounded-3xl shadow-2xl p-8">
          <div className="grid md:grid-cols-2 gap-5 mb-6">
            <input
              type="text"
              placeholder="🔎 Buscar producto por nombre..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full p-4 rounded-2xl bg-white text-slate-700 outline-none shadow-md border border-pink-200 focus:ring-4 focus:ring-pink-300"
            />

            <button
              onClick={() =>
                setMostrarFavoritos(!mostrarFavoritos)
              }
              className="bg-fuchsia-500 hover:bg-fuchsia-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg transition hover:scale-105"
            >
              {mostrarFavoritos
                ? 'Ver todos los productos'
                : '❤️ Ver favoritos'}
            </button>
          </div>

          <div className="grid md:grid-cols-4 gap-5 mb-6">
            <div>
              <input
                type="text"
                name="nombre"
                placeholder="Nombre del producto"
                value={form.nombre}
                onChange={handleChange}
                className="w-full p-4 rounded-2xl bg-white text-slate-700 outline-none shadow-md border border-pink-200 focus:ring-4 focus:ring-pink-300"
              />

              {errores.nombre && (
                <p className="text-rose-500 font-semibold text-sm mt-2">
                  {errores.nombre}
                </p>
              )}
            </div>

            <div>
              <input
                type="number"
                name="precio"
                placeholder="Precio"
                value={form.precio}
                onChange={handleChange}
                className="w-full p-4 rounded-2xl bg-white text-slate-700 outline-none shadow-md border border-pink-200 focus:ring-4 focus:ring-pink-300"
              />

              {errores.precio && (
                <p className="text-rose-500 font-semibold text-sm mt-2">
                  {errores.precio}
                </p>
              )}
            </div>

            <div>
              <input
                type="text"
                name="descripcion"
                placeholder="Descripción"
                value={form.descripcion}
                onChange={handleChange}
                className="w-full p-4 rounded-2xl bg-white text-slate-700 outline-none shadow-md border border-pink-200 focus:ring-4 focus:ring-pink-300"
              />

              {errores.descripcion && (
                <p className="text-rose-500 font-semibold text-sm mt-2">
                  {errores.descripcion}
                </p>
              )}
            </div>

            <div>
              <input
                type="number"
                name="stock"
                placeholder="Stock"
                value={form.stock}
                onChange={handleChange}
                className="w-full p-4 rounded-2xl bg-white text-slate-700 outline-none shadow-md border border-pink-200 focus:ring-4 focus:ring-pink-300"
              />

              {errores.stock && (
                <p className="text-rose-500 font-semibold text-sm mt-2">
                  {errores.stock}
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-3 mb-8">
            <button
              onClick={guardarProducto}
              className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg transition hover:scale-105"
            >
              {editandoId
                ? '💾 Guardar cambios'
                : '💖 Agregar producto'}
            </button>

            {editandoId && (
              <button
                onClick={cancelarEdicion}
                className="bg-purple-400 hover:bg-purple-500 text-white px-6 py-3 rounded-2xl font-bold shadow-lg transition hover:scale-105"
              >
                Cancelar
              </button>
            )}
          </div>

          <div className="flex justify-between items-center mb-5">
            <p className="text-fuchsia-700 font-bold">
              Productos mostrados: {productosFiltrados.length}
            </p>

            <button
              onClick={() =>
                setMostrarLista(!mostrarLista)
              }
              className="bg-purple-400 hover:bg-purple-500 text-white px-5 py-2 rounded-2xl font-bold shadow-md transition hover:scale-105"
            >
              {mostrarLista
                ? '📂 Ocultar productos'
                : '📦 Ver productos'}
            </button>
          </div>

          {mostrarLista && (
            <div className="grid md:grid-cols-2 gap-5">
              {productosFiltrados.length === 0 ? (
                <div className="col-span-2 text-center py-10 text-fuchsia-700 font-semibold">
                  No hay productos para mostrar.
                </div>
              ) : (
                productosFiltrados.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white/90 rounded-3xl shadow-xl p-6 border border-pink-200 hover:scale-[1.02] transition"
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <h2 className="font-extrabold text-xl text-pink-800">
                          {p.nombre}
                        </h2>

                        <p className="text-pink-600 font-extrabold text-lg mt-1">
                          S/ {p.precio}
                        </p>

                        <p className="text-slate-500 mt-2">
                          {p.descripcion}
                        </p>

                        <p className="text-slate-700 font-semibold mt-2">
                          Stock: {p.stock ?? 0}
                        </p>

                        <span
                          className={`inline-block mt-2 text-xs font-bold px-3 py-1 rounded-full ${obtenerColorStock(
                            p.stock ?? 0
                          )}`}
                        >
                          {obtenerEstadoStock(
                            p.stock ?? 0
                          )}
                        </span>
                      </div>

                      <button
                        onClick={() =>
                          cambiarFavorito(p)
                        }
                        className="bg-pink-100 text-pink-700 text-xl font-bold px-3 py-2 rounded-full hover:scale-110 transition"
                      >
                        {p.favorito ? '❤️' : '🤍'}
                      </button>
                    </div>

                    <div className="flex gap-3 mt-5">
                      <button
                        onClick={() =>
                          prepararEdicion(p)
                        }
                        className="bg-purple-400 hover:bg-purple-500 text-white px-4 py-2 rounded-2xl font-bold transition"
                      >
                        ✏️ Editar
                      </button>

                      <button
                        onClick={() =>
                          eliminarProducto(p.id)
                        }
                        className="bg-rose-400 hover:bg-rose-500 text-white px-4 py-2 rounded-2xl font-bold transition"
                      >
                        🗑️ Eliminar
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App