import type { CurriculumTopic } from "../../../../types/types";

export const conference24: CurriculumTopic = {
	id: "conf-24",
	title: "Conf. 24: Seeding de la Base de Datos",
	content: [
		{ type: "heading", text: "Seeding de la Base de Datos Local" },
		{
			type: "paragraph",
			text: 'Objetivo: entender qué es el "seeding" de la base de datos, por qué es una práctica clave durante el desarrollo y cómo implementar un script que la pueble con datos de prueba realistas.',
		},
		{ type: "divider" },

		{ type: "subtitle", text: "1. ¿Qué es el seeding y por qué importa?" },
		{
			type: "paragraph",
			text: "El **seeding** es el proceso de poblar la base de datos con un conjunto inicial de datos. En vez de agregar usuarios y tareas a mano cada vez que borrás la base o empezás de cero, un script lo hace por vos, de forma automática y consistente.",
		},
		{
			type: "featureCard",
			featureItems: [
				{
					icon: "BoltIcon",
					title: "Acelera el desarrollo",
					text: "Podés trabajar en la UI y la lógica de negocio desde el minuto uno, sin perder tiempo creando datos de prueba a mano desde la interfaz.",
				},
				{
					icon: "RectangleStackIcon",
					title: "Datos consistentes",
					text: "Todo el equipo arranca con el mismo conjunto de datos, así nadie depura un bug que solo aparece con sus filas inventadas.",
				},
				{
					icon: "SparklesIcon",
					title: "Pruebas realistas",
					text: "Probás la app con una cantidad de datos parecida a la de producción, y detectás problemas de rendimiento o de UI con listas largas.",
				},
				{
					icon: "ArrowPathIcon",
					title: "Estado reiniciable",
					text: "Volvés a un estado conocido y limpio en cualquier momento. Es lo que más te va a salvar cuando algo se rompa.",
				},
			],
		},
		{ type: "divider" },

		{ type: "subtitle", text: "2. Creando un script de seeding" },
		{
			type: "paragraph",
			text: "El script hace dos cosas: primero limpia las tablas para no duplicar datos y después inserta los nuevos. Lo guardás en `db/seed.ts`, al lado de `schema.ts` e `index.ts`.",
		},
		{
			type: "code",
			language: "typescript",
			code: `// db/seed.ts
import { db } from './index';
import { tasks, usersTable } from './schema';

export async function seedDatabase() {
  try {
    console.log('Limpiando la base de datos...');
    // Las tareas dependen de los usuarios: se borran primero.
    await db.delete(tasks);
    await db.delete(usersTable);

    console.log('Insertando datos de prueba...');

    const insertedUsers = await db
      .insert(usersTable)
      .values([
        { name: 'Alice Johnson', age: 28, email: 'alice@example.com' },
        { name: 'Bob Williams', age: 35, email: 'bob@example.com' },
      ])
      .returning();

    const alice = insertedUsers.find((u) => u.email === 'alice@example.com');
    const bob = insertedUsers.find((u) => u.email === 'bob@example.com');

    if (!alice || !bob) {
      throw new Error('No se pudieron crear los usuarios de prueba');
    }

    await db.insert(tasks).values([
      { description: 'Comprar leche', userId: alice.id },
      { description: 'Pasear al perro', userId: alice.id, completed: true },
      { description: 'Terminar el informe del proyecto', userId: bob.id },
      { description: 'Llamar al dentista', userId: bob.id },
    ]);

    console.log('¡Seeding completado con éxito!');
  } catch (error) {
    console.error('Error durante el seeding:', error);
  }
}`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "El orden del borrado importa. `tasks.userId` apunta a `usersTable.id` y en la conferencia 20 activamos `PRAGMA foreign_keys = ON`, así que no podés borrar un usuario que todavía tiene tareas. Se borran las tareas primero y después los usuarios.",
		},
		{
			type: "callout",
			alertType: "tip",
			text: "`age` es `notNull` y no tiene default: cada usuario del seeding tiene que traer su `age`. Si lo omitís, TypeScript te lo marca y el `INSERT` falla en runtime.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "3. Ejecutando el script de seeding" },
		{
			type: "paragraph",
			text: "¿Cuándo corre `seedDatabase`? Lo común en desarrollo es dispararlo a mano, por ejemplo con un botón en una pantalla de desarrollo, o una sola vez después de aplicar las migraciones.",
		},
		{
			type: "paragraph",
			text: "Desde una pantalla en `src/app/`, el import sube dos niveles hasta `db/`.",
		},
		{
			type: "code",
			language: "tsx",
			code: `// src/app/dev.tsx
import { Button } from 'react-native';
import { seedDatabase } from '../../db/seed';

export default function DevScreen() {
  return (
    <Button title="Poblar base de datos" onPress={seedDatabase} />
  );
}`,
		},
		{ type: "divider" },

		{ type: "heading", text: "¡Pon a prueba tus conocimientos!" },
		{
			type: "quiz",
			questions: [
				{
					question: "¿Cuál NO es un beneficio del seeding de una base de datos?",
					options: [
						"Acelerar el desarrollo al tener datos listos.",
						"Asegurar que la base de datos de producción esté siempre vacía.",
						"Permitir pruebas con datos consistentes y realistas.",
						"Facilitar el restablecimiento de la base de datos a un estado conocido.",
					],
					correctAnswer: 1,
				},
				{
					question:
						"Al crear un script de seeding, ¿qué se hace primero para evitar datos duplicados?",
					options: [
						"Insertar los nuevos datos.",
						"Hacer una copia de seguridad de las tablas.",
						"Limpiar (eliminar los datos de) las tablas existentes.",
						"Crear nuevas tablas.",
					],
					correctAnswer: 2,
				},
				{
					question:
						"Si la tabla `comments` tiene una clave foránea que apunta a `posts`, ¿en qué orden limpias las tablas?",
					options: [
						"No importa el orden.",
						"Primero `posts`, luego `comments`.",
						"Primero `comments`, luego `posts`.",
						"Debes limpiarlas al mismo tiempo en una transacción.",
					],
					correctAnswer: 2,
				},
				{
					question: "¿Cuándo es más útil ejecutar un script de seeding?",
					options: [
						"Solo una vez, en producción.",
						"Cada vez que un usuario inicia sesión.",
						"Durante el desarrollo, para tener datos de prueba consistentes.",
						"Antes de cada operación de lectura.",
					],
					correctAnswer: 2,
				},
			],
		},
	],
};
