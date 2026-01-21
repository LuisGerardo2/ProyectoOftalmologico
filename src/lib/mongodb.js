import { connectToDatabase } from '@/lib/mongodb';

export async function POST(request) {
  try {
    const { nombre, edad, descripcion, id, imagen } = await request.json();

    if (!nombre || !edad || !descripcion || !id) {
      return new Response(JSON.stringify({ error: 'Faltan datos' }), { status: 400 });
    }

    const { db } = await connectToDatabase();

    const result = await db.collection('pacientes').insertOne({
      nombre,
      edad: Number(edad),
      descripcion,
      id: Number(id),
      imagen,
    });

    return new Response(
      JSON.stringify({ message: 'Paciente agregado', id: result.insertedId }),
      { status: 201 }
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
