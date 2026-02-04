import express from 'express';
import cors from 'cors';
import { MongoClient } from 'mongodb';

const app = express();
const port = 3000;


app.use(cors());
app.use(express.json({ limit: '20mb' }));



const uri = 'mongodb://localhost:27017';
const client = new MongoClient(uri);
let db;

client.connect()
  .then(() => {
    db = client.db('oftalmicas');
    console.log('🟢 Conectado a MongoDB');
  })
  .catch(err => console.error('❌ Error MongoDB:', err));

  
app.delete('/api/pacientes/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);

    await db.collection('pacientes').deleteOne({ "caract_comun.id": id });
    await db.collection('calculables').deleteOne({ id_paciente: id });
    await db.collection('targets').deleteOne({ id_paciente: id });

    res.json({ message: "Paciente eliminado correctamente" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



app.get('/api/pacientes/buscar', async (req, res) => {
  const { nombre, id, descripcion, edad } = req.query;
  const match = {};

  if (nombre) match["caract_comun.nombre"] = { $regex: nombre, $options: "i" };
  if (id) match["caract_comun.id"] = Number(id);
  if (descripcion) match["caract_comun.descripcion"] = { $regex: descripcion, $options: "i" };
  if (edad) match["caract_comun.edad"] = Number(edad);

  try {
    const resultados = await db.collection("pacientes").aggregate([
      
      { $match: match },

      // 🔥 JOIN con colección TARGETS
      {
        $lookup: {
          from: "targets",
          localField: "caract_comun.id",
          foreignField: "id_paciente",
          as: "riesgos_targets"
        }
      },

      // 🔥 JOIN con colección CALCULABLES (BMI etc)
      {
        $lookup: {
          from: "calculables",
          localField: "caract_comun.id",
          foreignField: "id_paciente",
          as: "datos_calculables"
        }
      },

      // Aplana arrays (opcional pero profesional)
      {
        $addFields: {
          riesgos: { $arrayElemAt: ["$riesgos_targets.targets", 0] },
          bmi: { $arrayElemAt: ["$datos_calculables.caract_calculable.bmi", 0] }
        }
      },

      // Limpia basura
      {
        $project: {
          riesgos_targets: 0,
          datos_calculables: 0
        }
      }

    ]).toArray();

    res.status(200).json({
      total: resultados.length,
      datos: resultados
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



  

function calcularRiesgoCardiaco({ bmi, pre_san, cons_tab, edad, act_fis }) {
  let riesgo = 0;

  if (bmi >= 30) riesgo += 30;
  if (pre_san >= 140) riesgo += 30;
  if (cons_tab === 'si') riesgo += 20;
  if (edad >= 50) riesgo += 15;
  if (act_fis === 'no') riesgo += 10;

  return Math.min(riesgo, 100);
}


 

function calcularRiesgos({
  bmi,
  pre_san,
  azu_sangui,
  cons_tab,
  cons_alcoh,
  act_fis,
  edad
}) {
  const riesgos = {
    cardivas_disea: 0,   
    fatty_liver_disea: 0,
    cirroho_disea: 0,
    diabetes: 0,
    copd: 0,
    kidney_disea: 0,
    hypertension: 0
  };

  
  if (azu_sangui >= 126) riesgos.diabetes += 40;
  if (bmi >= 30) riesgos.diabetes += 30;
  if (act_fis === 'no') riesgos.diabetes += 20;

  // Hipertensión
  if (pre_san >= 140) riesgos.hypertension += 50;
  if (cons_alcoh === 'alto') riesgos.hypertension += 20;
  if (bmi >= 30) riesgos.hypertension += 20;

  // COPD
  if (cons_tab === 'si') riesgos.copd += 60;
  if (edad >= 60) riesgos.copd += 20;

  // Riñón
  if (riesgos.diabetes >= 50) riesgos.kidney_disea += 30;
  if (pre_san >= 140) riesgos.kidney_disea += 30;

  // Hígado
  if (cons_alcoh === 'alto') {
    riesgos.fatty_liver_disea += 40;
    riesgos.cirroho_disea += 30;
  }
  if (bmi >= 30) riesgos.fatty_liver_disea += 30;

  Object.keys(riesgos).forEach(k => {
    riesgos[k] = Math.min(riesgos[k], 100);
  });

  return riesgos;
}


  

app.post('/api/pacientes', async (req, res) => {
  try {
    const {
      nombre,
      edad,
      descripcion,
      imagen,
      estatura,
      peso,
      cir_abd,
      pre_san,
      colest,
      albumina,
      azu_sangui,
      cons_tab,
      rit_card,
      cons_alcoh,
      act_fis,
      tipo
    } = req.body;

    if (
      !nombre ||
      !descripcion ||
      isNaN(Number(edad)) ||
      isNaN(Number(estatura)) ||
      isNaN(Number(peso)) ||
      !tipo
    ) {
      return res.status(400).json({ error: 'Datos inválidos o incompletos' });
    }

    
    const ultimo = await db.collection('pacientes')
      .find({})
      .sort({ 'caract_comun.id': -1 })
      .limit(1)
      .toArray();

    const nuevoId = ultimo.length ? ultimo[0].caract_comun.id + 1 : 1;

  
    const bmi = Number(peso) / ((Number(estatura) / 100) ** 2);

    
    const ries_card = calcularRiesgoCardiaco({
      bmi,
      pre_san: Number(pre_san),
      cons_tab,
      edad: Number(edad),
      act_fis
    });

   
    const riesgos = calcularRiesgos({
      bmi,
      pre_san: Number(pre_san),
      azu_sangui: Number(azu_sangui),
      cons_tab,
      cons_alcoh,
      act_fis,
      edad: Number(edad)
    });

    
    riesgos.cardivas_disea = ries_card;

   
    await db.collection('pacientes').insertOne({
      caract_comun: {
        id: nuevoId,
        nombre,
        edad: Number(edad),
        estatura: Number(estatura),
        peso: Number(peso),
        descripcion,
        imagen: imagen || '',
        cir_abd: Number(cir_abd),
        pre_san: Number(pre_san),
        colest: Number(colest),
        albumina: Number(albumina),
        azu_sangui: Number(azu_sangui),
        cons_tab,
        rit_card: Number(rit_card),
        cons_alcoh,
        act_fis,
        ries_card,
        area: { tipo }
      }
    });

    
    await db.collection('calculables').insertOne({
      id_paciente: nuevoId,
      caract_calculable: { bmi },
      area: { tipo }
    });

    
    await db.collection('targets').insertOne({
      id_paciente: nuevoId,
      targets: riesgos,
      area: { tipo }
    });

    res.status(201).json({
      message: 'Paciente agregado correctamente',
      id_paciente: nuevoId,
      bmi,
      ries_card,
      riesgos
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


app.listen(port, () => {
  console.log(`🚀 Backend escuchando en http://localhost:${port}`);
});