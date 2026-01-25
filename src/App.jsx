'use client';
import { useState } from 'react';

export default function App() {
  const [form, setForm] = useState({
    nombre: '',
    edad: '',
    descripcion: '',
    id: '',
    imagen: '',
    estatura: '',
    cir_abd: '',
    pre_san: '',
    colest: '',
    albumina: '',
    azu_sangui: '',
    cons_tab: '',
    ries_card: '',
    rit_card: '',
    cons_alcoh: '',
    act_fis: '',
    tipo: '',
    peso:''
  });

  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [pacientes, setPacientes] = useState([]);
  const [tamañoImagen, setTamañoImagen] = useState(150);
  const placeholders = {
  act_fis: 'Actividad física',
  cons_alcoh: 'Consumo de alcohol',
  rit_card: 'Ritmo cardíaco',
  ries_card: 'Riesgo cardíaco',
  cons_tab: 'Consumo de tabaco',
  azu_sangui: 'Azúcar en sangre',
  albumina: 'Nivel de albúmina',
  colest: 'Colesterol',
  pre_san: 'Presión sanguínea',
  cir_abd: 'Circunferencia abdominal'
};

  const [busqueda, setBusqueda] = useState({
    nombre: '',
    id: '',
    edad: '',
    descripcion: ''
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === 'imagen') {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm({ ...form, imagen: reader.result });
      };
      if (files[0]) reader.readAsDataURL(files[0]);
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');

    try {
      const res = await fetch('http://localhost:3000/api/pacientes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          id: Number(form.id),
          edad: Number(form.edad),
          estatura: Number(form.estatura)
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al guardar');

      setMensaje('Paciente agregado correctamente');
      setForm({
        nombre: '',
        edad: '',
        descripcion: '',
        id: '',
        imagen: '',
        estatura: '',
        cir_abd: '',
        pre_san: '',
        colest: '',
        albumina: '',
        azu_sangui: '',
        cons_tab: '',
        ries_card: '',
        rit_card: '',
        cons_alcoh: '',
        act_fis: '',
        tipo: '',
        peso:''
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleBusqueda = async () => {
    const params = new URLSearchParams();
    Object.entries(busqueda).forEach(([k, v]) => v && params.append(k, v));

    try {
      const res = await fetch(
        `http://localhost:3000/api/pacientes/buscar?${params.toString()}`
      );
      const data = await res.json();
      setPacientes(data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <main className="p-4 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-4">Agregar Paciente</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      {[
  'act_fis','cons_alcoh','rit_card','ries_card','cons_tab',
  'azu_sangui','albumina','colest','pre_san','cir_abd'
].map((campo) => (
  <input
    key={campo}
    name={campo}
    value={form[campo]}
    onChange={handleChange}
    placeholder={placeholders[campo]}
    className="p-2 border rounded"
    required
  />
))}

        <input
          name="id"
          type="number"
          value={form.id}
          onChange={handleChange}
          placeholder="ID"
          className="p-2 border rounded"
          required
        />

        <input
          name="estatura"
          type="number"
          step="0.01"
          value={form.estatura}
          onChange={handleChange}
          placeholder="Estatura (cm)"
          className="p-2 border rounded"
          required
        />

         <input
          name="peso"
          type="number"
          step="0.01"
          value={form.peso}
          onChange={handleChange}
          placeholder="Peso (kg)"
          className="p-2 border rounded"
          required
        />

        <input
          name="nombre"
          value={form.nombre}
          onChange={handleChange}
          placeholder="Nombre"
          className="p-2 border rounded"
          required
        />

        <input
          name="edad"
          type="number"
          value={form.edad}
          onChange={handleChange}
          placeholder="Edad"
          className="p-2 border rounded"
          required
        />

        <input
          name="descripcion"
          value={form.descripcion}
          onChange={handleChange}
          placeholder="Descripción"
          className="p-2 border rounded"
          required
        />

        <select
          name="tipo"
          value={form.tipo}
          onChange={handleChange}
          className="p-2 border rounded"
          required
        >
          <option value="">Seleccione un área</option>
          <option value="cardio">Cardio</option>
          <option value="nafld">NAFLD</option>
          <option value="features1">Features</option>
          <option value="copd">COPD</option>
          <option value="diabetes">Diabetes</option>
          <option value="cirrhosis">Cirrhosis</option>
        </select>

        <input
          name="imagen"
          type="file"
          accept="image/*"
          onChange={handleChange}
          className="p-2 border rounded"
        />

        <button className="bg-blue-600 text-white py-2 rounded">
          Guardar
        </button>
      </form>

      {mensaje && <p className="text-green-600 mt-3">{mensaje}</p>}
      {error && <p className="text-red-600 mt-3">{error}</p>}

      <h2 className="text-xl font-semibold mt-8">Buscar Paciente</h2>
      <div className="flex flex-col gap-2">
        {Object.keys(busqueda).map((campo) => (
          <input
            key={campo}
            placeholder={`Buscar por ${campo}`}
            value={busqueda[campo]}
            onChange={(e) =>
              setBusqueda({ ...busqueda, [campo]: e.target.value })
            }
            className="p-2 border rounded"
          />
        ))}
        <button
          onClick={handleBusqueda}
          className="bg-green-600 text-white py-2 rounded"
        >
          Buscar
        </button>
      </div>

      <h2 className="text-xl font-semibold mt-6">Pacientes</h2>

      <label>Tamaño imagen: {tamañoImagen}px</label>
      <input
        type="range"
        min="50"
        max="600"
        value={tamañoImagen}
        onChange={(e) => setTamañoImagen(Number(e.target.value))}
        className="w-full"
      />

      <table className="w-full border mt-3 text-sm">
        <thead>
          <tr className="bg-gray-200">
            <th>ID</th>
            <th>Nombre</th>
            <th>Edad</th>
            <th>Descripción</th>
            <th>Imagen</th>
          </tr>
        </thead>
        <tbody>
          {pacientes.map((p) => (
            <tr key={p._id}>
              <td>{p.id}</td>
              <td>{p.nombre}</td>
              <td>{p.edad}</td>
              <td>{p.descripcion}</td>
              <td>
                {p.imagen && (
                  <img
                    src={p.imagen}
                    style={{ width: tamañoImagen, height: tamañoImagen }}
                    className="object-cover rounded"
                  />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
