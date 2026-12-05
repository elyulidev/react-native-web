import type { CurriculumTopic } from "../../../../types/types";

export const conference23: CurriculumTopic = {
	id: "conf-23",
	title: "Conf. 23: CRUD (Actualizar y Borrar)",
	content: [
		{ type: "heading", text: "Operaciones CRUD: Actualizar y Borrar Datos" },
		{
			type: "paragraph",
			text: "Objetivo: completar el ciclo CRUD. Ya sabés insertar y leer; ahora vas a modificar filas existentes con `db.update()` y eliminarlas con `db.delete()`. Cierro con transacciones, para que varias operaciones se guarden todas o ninguna.",
		},
		{
			type: "callout",
			alertType: "info",
			text: "Seguimos con las tablas de la conferencia 20: `usersTable` (`users_table`) y `tasks`, con la columna `userId` que las relaciona. Los ejemplos van desde `src/app/`, así que el import sube dos niveles: `../../db` y `../../db/schema`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "1. Actualizar datos (UPDATE)" },
		{
			type: "paragraph",
			text: "Para modificar filas que ya existen usás `db.update()`. El patrón es: la tabla, `.set()` con los valores nuevos y `.where()` con la condición que elige qué filas cambian.",
		},
		{
			type: "code",
			language: "typescript",
			code: `// src/app/index.tsx
import { eq } from 'drizzle-orm';
import { db } from '../../db';
import { tasks } from '../../db/schema';

async function toggleTaskCompletion(taskId: number) {
  try {
    const found = await db.select().from(tasks).where(eq(tasks.id, taskId));
    if (found.length === 0) {
      console.log('Tarea no encontrada');
      return;
    }

    const updated = await db
      .update(tasks)
      .set({ completed: !found[0].completed })
      .where(eq(tasks.id, taskId))
      .returning();

    console.log('Tarea actualizada:', updated[0]);
  } catch (error) {
    console.error('Error actualizando la tarea:', error);
  }
}`,
		},
		{
			type: "list",
			items: [
				"**`db.update(tasks)`**: la tabla que vas a modificar.",
				"**`.set({ ... })`**: las columnas y sus valores nuevos.",
				"**`.where(eq(tasks.id, taskId))`**: **qué filas** se actualizan. Sin `.where()`, actualizás todas.",
				"**`.returning()`**: devuelve la fila ya actualizada, igual que en `insert`.",
			],
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Sin `.where()` no hay error: Drizzle actualiza **todas las filas** de la tabla. El `where` no es opcional en la práctica; es la diferencia entre cambiar una tarea y reescribir la tabla entera.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "2. Borrar datos (DELETE)" },
		{
			type: "paragraph",
			text: "Para eliminar filas usás `db.delete()`. Igual que en `update`, la condición va en `.where()`.",
		},
		{
			type: "code",
			language: "typescript",
			code: `// src/app/index.tsx
import { eq } from 'drizzle-orm';
import { db } from '../../db';
import { tasks } from '../../db/schema';

async function deleteTask(taskId: number) {
  try {
    const deleted = await db
      .delete(tasks)
      .where(eq(tasks.id, taskId))
      .returning();

    if (deleted.length > 0) {
      console.log('Tarea eliminada:', deleted[0]);
    } else {
      console.log('No se encontró la tarea.');
    }
  } catch (error) {
    console.error('Error eliminando la tarea:', error);
  }
}`,
		},
		{
			type: "list",
			items: [
				"**`db.delete(tasks)`**: la tabla de donde borrás.",
				"**`.where(eq(tasks.id, taskId))`**: la condición que decide qué filas se eliminan.",
				"**`.returning()`**: te devuelve la fila borrada. Si el array viene vacío, no había nada que borrar.",
			],
		},
		{
			type: "callout",
			alertType: "warning",
			text: "`delete` sin `.where()` vacía la tabla entera. No hay confirmación ni vuelta atrás fuera de una transacción: lo que borraste, se fue.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "3. Transacciones: todo o nada" },
		{
			type: "paragraph",
			text: "Hay operaciones que no tienen sentido a medias. Por ejemplo, borrar un usuario y sus tareas: si borrás las tareas y después falla el borrado del usuario, quedás con un estado raro. Una **transacción** agrupa varias operaciones para que se guarden **todas o ninguna**.",
		},
		{
			type: "code",
			language: "typescript",
			code: `import { eq } from 'drizzle-orm';
import { db } from '../../db';
import { tasks, usersTable } from '../../db/schema';

function deleteUserAndTasks(userId: number) {
  db.transaction((tx) => {
    tx.delete(tasks).where(eq(tasks.userId, userId)).run();
    tx.delete(usersTable).where(eq(usersTable.id, userId)).run();
  });
}`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Con `expo-sqlite` la conexión es **síncrona**. Por eso el callback de `db.transaction` NO es `async` y cada operación se ejecuta con `.run()`. Si lo escribís `async` y usás `await` adentro, el driver hace `COMMIT` antes de que terminen las consultas y perdés la atomicidad. Es un error silencioso: no falla, simplemente no protege nada.",
		},
		{
			type: "paragraph",
			text: "Si una operación del callback lanza un error, Drizzle ejecuta `ROLLBACK` y la base queda como estaba antes del `db.transaction`. Las transacciones son un tema avanzado; alcanza con que sepas que existen y para qué sirven.",
		},
		{ type: "divider" },

		{
			type: "paragraph",
			text: "Con esto completaste el CRUD: crear, leer, actualizar y borrar. En la próxima conferencia vas a poblar la base con datos de prueba (seeding).",
		},
		{ type: "divider" },

		{ type: "heading", text: "¡Pon a prueba tus conocimientos!" },
		{
			type: "quiz",
			questions: [
				{
					question:
						"¿Qué método se utiliza para modificar un registro existente en Drizzle?",
					options: ["db.modify()", "db.change()", "db.update()", "db.set()"],
					correctAnswer: 2,
				},
				{
					question:
						"En una operación `db.update(tasks).set({ ... })`, ¿qué sucede si omites la cláusula `.where()`?",
					options: [
						"Drizzle lanza un error.",
						"No se actualiza ninguna fila.",
						"Se actualiza solo la primera fila.",
						"Se actualizan todas las filas de la tabla.",
					],
					correctAnswer: 3,
				},
				{
					question: "El método para eliminar una fila de una tabla es:",
					options: ["db.remove()", "db.destroy()", "db.erase()", "db.delete()"],
					correctAnswer: 3,
				},
				{
					question:
						"¿Para qué se utiliza una transacción en el contexto de una base de datos?",
					options: [
						"Para agrupar múltiples operaciones como una sola unidad atómica, asegurando que todas tengan éxito o ninguna lo tenga.",
						"Para acelerar las consultas de lectura.",
						"Para hacer una copia de seguridad de la base de datos.",
						"Para encriptar los datos antes de guardarlos.",
					],
					correctAnswer: 0,
				},
				{
					question:
						"Con el driver de `expo-sqlite`, ¿cómo se escribe el callback de `db.transaction`?",
					options: [
						"`async` con `await` en cada consulta.",
						"Síncrono, ejecutando cada consulta con `.run()`.",
						"Con `Promise.all()` dentro del callback.",
						"No se puede usar `db.transaction` con `expo-sqlite`.",
					],
					correctAnswer: 1,
				},
			],
		},
	],
};
