// server.js
import express from 'express';
import cors from 'cors';
import { MongoClient } from 'mongodb';

const app = express();
const port = 3000;


app.use(cors());
app.use(express.json({ limit: '20mb' })); 


// Conexión a MongoDB
const uri = 'mongodb://localhost:27017';
const client = new MongoClient(uri);
let db;

client.connect().then(() => {
  db = client.db('oftalmicas'); 
  console.log('🟢 Conectado a MongoDB');
});


app.post('/api/pacientes', async (req, res) => {
  const { nombre, edad, descripcion, id, imagen, estatura,cir_abd, pre_san,colest, albumina, azu_sangui,cons_tab,ries_card,rit_card,cons_alcoh, act_fis, tipo, peso  } = req.body;

  if (
    !nombre ||
    !descripcion ||
    isNaN(id) ||
    isNaN(edad) ||
    isNaN(estatura) ||
    isNaN(peso)||
    !cir_abd || 
    !pre_san ||
    !colest ||
    !albumina ||
    !azu_sangui ||
    !cons_tab || 
    !ries_card ||
    !rit_card ||
    !cons_alcoh || 
    !act_fis ||
    !tipo

  ) {
    return res.status(400).json({ error: 'Datos inválidos o incompletos' });
  }

  try {
    const existe = await db
      .collection('pacientes')
      .findOne({ id: Number(id) });

    if (existe) {
      return res
        .status(409)
        .json({ error: 'Ya existe un paciente con ese ID' });
    }

    const result = await db.collection('pacientes').insertOne({
  "caract_comun": {
    nombre,
    estatura,
    edad,
    descripcion,
    id,
    imagen: imagen || '',

    cir_abd,
    pre_san,
    colest,
    albumina,
    azu_sangui,

    cons_tab,
    ries_card,
    rit_card,
    cons_alcoh,
    act_fis,
    "area":{
      tipo
    }
  }
});

const result = await db.collection('calculables').insertOne({
  "caract_calculable": {
    "bmi": ((peso)/(estatura/100)^2),
    "area":{
      tipo
    } 

  }
});

    res
      .status(201)
      .json({ message: 'Paciente agregado', id: result.insertedId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});




app.get('/api/pacientes/buscar', async (req, res) => {
  const { nombre, id, descripcion, edad } = req.query;

  // Crea un objeto de filtro dinámico
  const filtro = {};
  if (nombre) filtro.nombre = { $regex: nombre, $options: 'i' }; // búsqueda parcial, insensible a mayúsculas
  if (id) filtro.id = Number(id);
  if (descripcion) filtro.descripcion = { $regex: descripcion, $options: 'i' };
  if (edad) filtro.edad = Number(edad);

  try {
    const resultados = await db.collection('pacientes').find(filtro).toArray();
    res.status(200).json(resultados);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.listen(port, () => {
  console.log(`🚀 Servidor backend escuchando en http://localhost:${port}`);
});
