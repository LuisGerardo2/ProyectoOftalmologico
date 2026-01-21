import { connectToDatabase } from '@/lib/mongodb';

export async function POST(request) {
  try {
    const { nombre, edad, descripcion, id, imagen } = await request.json();

    // Validar datos obligatorios
    if (!nombre || !edad || !descripcion || !id) {
      return new Response(JSON.stringify({ error: 'Faltan datos' }), { status: 400 });
    }

    const { db } = await connectToDatabase();

    // Insertar paciente en MongoDB
    const result = await db.collection('pacientes').insertOne({
      nombre,
      edad: Number(edad),
      descripcion,
      id: Number(id),
      imagen, // ahora también guardamos la imagen
    });

    // Respuesta correcta
    return new Response(
      JSON.stringify({ message: 'Paciente agregado correctamente', id: result.insertedId }),
      { status: 201 }
    );
  } catch (error) {
    console.error('Error en POST /api/pacientes:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500 }
    );
  }
}
