'use client';
import { useState } from "react";
import "./App.css";

export default function App() {

  const initialForm = {
    nombre: '', edad: '', descripcion: '', imagen: '',
    estatura: '', peso: '', cir_abd: '', pre_san: '',
    colest: '', albumina: '', azu_sangui: '',
    cons_tab: '', rit_card: '', cons_alcoh: '',
    act_fis: '', tipo: ''
  };

  const hints = {
    nombre: "Nombre completo",
    edad: "Edad",
    descripcion: "Descripción clínica",
    peso: "Peso (kg)",
    estatura: "Estatura (cm)",
    rit_card: "Ritmo cardíaco",
    azu_sangui: "Azúcar en sangre",
    albumina: "Albúmina",
    colest: "Colesterol",
    pre_san: "Presión sanguínea",
    cir_abd: "Circunferencia abdominal"
  };

  const [modo, setModo] = useState("agregar");
  const [form, setForm] = useState(initialForm);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [pacientes, setPacientes] = useState([]);
  const [tamañoImagen, setTamañoImagen] = useState(150);
  const [busqueda, setBusqueda] = useState({ nombre: '', edad: '', descripcion: '' });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'imagen') {
      const reader = new FileReader();
      reader.onloadend = () => setForm({ ...form, imagen: reader.result });
      if (files[0]) reader.readAsDataURL(files[0]);
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setMensaje('');

    try {
      const res = await fetch('http://localhost:3000/api/pacientes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          edad: Number(form.edad),
          estatura: Number(form.estatura),
          peso: Number(form.peso)
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setMensaje("Paciente agregado correctamente");
      setForm(initialForm);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleBusqueda = async () => {
    const params = new URLSearchParams();
    Object.entries(busqueda).forEach(([k, v]) => v && params.append(k, v));
    const res = await fetch(`http://localhost:3000/api/pacientes/buscar?${params}`);
    const data = await res.json();
    setPacientes(data.datos);
  };

  const handleEliminar = async (idPaciente) => {
  const confirmar = window.confirm("¿Seguro que quieres eliminar este paciente?");
  if (!confirmar) return;

  try {
    const res = await fetch(`http://localhost:3000/api/pacientes/${idPaciente}`, {
      method: "DELETE"
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    // Quita el paciente de la tabla sin volver a buscar
    setPacientes(prev => prev.filter(p => p.caract_comun.id !== idPaciente));

  } catch (err) {
    alert("Error al eliminar: " + err.message);
  }
};


  return (
    <>
      <div className="header">
        <h1>Sistema de Gestión de Pacientes</h1>
        <span>Uso Clínico Interno</span>
      </div>

      <div className="mode-selector">
        <button className={modo === "agregar" ? "active" : ""} onClick={() => setModo("agregar")}>Agregar</button>
        <button className={modo === "buscar" ? "active" : ""} onClick={() => setModo("buscar")}>Buscar</button>
      </div>

      {/* ================= AGREGAR ================= */}
      {modo === "agregar" && (
        <div className="section">
          <h2>Registro de Paciente</h2>
          <form onSubmit={handleSubmit}>
            {Object.keys(hints).map(campo => (
              <input key={campo} name={campo} value={form[campo]} onChange={handleChange} placeholder={hints[campo]} required />
            ))}

            <select name="cons_tab" value={form.cons_tab} onChange={handleChange} required>
              <option value="">Consumo de tabaco</option>
              <option value="si">Sí</option>
              <option value="no">No</option>
            </select>

            <select name="act_fis" value={form.act_fis} onChange={handleChange} required>
              <option value="">Actividad física</option>
              <option value="si">Sí</option>
              <option value="no">No</option>
            </select>

            <select name="cons_alcoh" value={form.cons_alcoh} onChange={handleChange} required>
              <option value="">Consumo de alcohol</option>
              <option value="bajo">Bajo</option>
              <option value="medio">Medio</option>
              <option value="alto">Alto</option>
            </select>

            <select name="tipo" value={form.tipo} onChange={handleChange} required>
              <option value="">Área médica</option>
              <option value="cardio">Cardiología</option>
              <option value="nafld">Hígado graso</option>
              <option value="copd">Pulmonar</option>
              <option value="diabetes">Diabetes</option>
              <option value="cirrhosis">Cirrhosis</option>
            </select>

            <input name="imagen" type="file" accept="image/*" onChange={handleChange} />
            <button className="btn-save">Guardar Paciente</button>
          </form>

          {mensaje && <p className="success">{mensaje}</p>}
          {error && <p className="error">{error}</p>}
        </div>
      )}

      {/* ================= BUSCAR ================= */}
      {modo === "buscar" && (
        <div className="section">
          <h2>Búsqueda de Pacientes</h2>
          <div className="search-bar">
            {Object.keys(busqueda).map(campo => (
              <input key={campo} placeholder={`Buscar por ${campo}`} value={busqueda[campo]} onChange={(e) => setBusqueda({ ...busqueda, [campo]: e.target.value })} />
            ))}
            <button onClick={handleBusqueda}>Buscar</button>
          </div>

          <label>Tamaño imagen: {tamañoImagen}px</label>
          <input type="range" min="50" max="400" value={tamañoImagen} onChange={(e) => setTamañoImagen(Number(e.target.value))} />

          <table>
            <thead>
  <tr>
    <th>Datos del paciente</th>
    <th>Targets</th>
    <th>Imagen</th>
    <th>Acciones</th> 
  </tr>
</thead>
            <tbody>
  {pacientes.map(p => (
    <tr key={p._id}>

      {/* 🧍 DATOS PERSONALES */}
      <td>
        <div><strong>Nombre:</strong> {p.caract_comun?.nombre}</div>
        <div><strong>Edad:</strong> {p.caract_comun?.edad}</div>
        <div><strong>ID:</strong> {p.caract_comun?.id}</div>
        <div><strong>Descripción:</strong> {p.caract_comun?.descripcion}</div>
      </td>

      {/* 🎯 TARGETS / RIESGOS */}
      <td>
        {p.riesgos ? (
          Object.entries(p.riesgos).map(([key, value]) => (
            <div key={key}>
              <strong>{key}:</strong> {value}%
            </div>
          ))
        ) : (
          <div>Sin datos</div>
        )}
      </td>

      {/* 🖼 IMAGEN */}
      <td>
        {p.caract_comun?.imagen ? (
          <img
            src={p.caract_comun.imagen}
            style={{
              width: tamañoImagen,
              height: tamañoImagen,
              objectFit: "cover",
              borderRadius: "8px",
              border: "1px solid #ccc"
            }}
          />
        ) : (
          <div>Sin imagen</div>
        )}
      </td>
      <td>
  <button
    style={{
      background: "#d9534f",
      color: "white",
      border: "none",
      padding: "8px 12px",
      borderRadius: "6px",
      cursor: "pointer"
    }}
    onClick={() => handleEliminar(p.caract_comun.id)}
  >
    Eliminar
  </button>
</td>


    </tr>
  ))}
</tbody>

          </table>
        </div>
      )}

      <div className="footer">© 2026 Sistema Hospitalario</div>
    </>
  );
}
