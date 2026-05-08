import { useState, useEffect } from "react";

export default function FormularioProducto({ onSubmit, form, setForm }) {
  const [errores, setErrores] = useState({});

  useEffect(() => {
    validar();
  }, [form]);

  const validar = () => {
    let err = {};

    if (!form.nombre || form.nombre.length < 3) {
      err.nombre = "El nombre debe tener mínimo 3 caracteres";
    }

    if (!form.precio || form.precio <= 0) {
      err.precio = "El precio debe ser mayor a 0";
    }

    if (!form.descripcion || form.descripcion.length < 10) {
      err.descripcion = "La descripción debe tener mínimo 10 caracteres";
    }

    setErrores(err);
  };

  const handleSubmit = () => {
    validar();
    if (Object.keys(errores).length === 0) {
      onSubmit();
    }
  };

  return (
    <div className="space-y-2">
      <input
        type="text"
        placeholder="Nombre"
        value={form.nombre}
        onChange={(e) => setForm({ ...form, nombre: e.target.value })}
        className="border p-2 w-full"
      />
      {errores.nombre && <p className="text-red-500">{errores.nombre}</p>}

      <input
        type="number"
        placeholder="Precio"
        value={form.precio}
        onChange={(e) => setForm({ ...form, precio: e.target.value })}
        className="border p-2 w-full"
      />
      {errores.precio && <p className="text-red-500">{errores.precio}</p>}

      <input
        type="text"
        placeholder="Descripción"
        value={form.descripcion}
        onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
        className="border p-2 w-full"
      />
      {errores.descripcion && <p className="text-red-500">{errores.descripcion}</p>}

      <button
        onClick={handleSubmit}
        className="bg-blue-500 text-white p-2 rounded"
      >
        Guardar
      </button>
    </div>
  );
}