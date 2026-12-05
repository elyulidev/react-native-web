import type { CurriculumTopic } from "../../../../types/types";

export const conference22: CurriculumTopic = {
	id: "conf-22",
	title: "Conf. 22: CRUD (Crear y Leer)",
	content: [
		{ type: "heading", text: "Operaciones CRUD: Crear y Leer Datos" },
		{
			type: "paragraph",
			text: "Objetivo: hacer las dos primeras operaciones de CRUD (Create, Read, Update, Delete) sobre la tabla que ya tenés definida: insertar filas y consultarlas con Drizzle ORM.",
		},
		{
			type: "callout",
			alertType: "info",
			text: "No volvemos a montar la conexión: `db/index.ts` ya quedó listo en la conferencia 20, con `drizzle(expoDb, { schema })` y el `PRAGMA foreign_keys = ON`. Acá importás `db` y trabajás. La tabla es `usersTable` (`users_table`), con `name`, `age` y `email`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "1. Crear datos (INSERT)" },
		{
			type: "paragraph",
			text: "Para insertar una fila usás `db.insert()`. El ejemplo va desde una pantalla en `src/app/`, por eso el import sube dos niveles hasta `db/`.",
		},
		{
			type: "code",
			language: "typescript",
			code: `// src/app/index.tsx
import { db } from '../../db';
import { usersTable } from '../../db/schema';

async function createUser() {
  try {
    const result = await db
      .insert(usersTable)
      .values({
        name: 'Jane Doe',
        age: 30,
        email: 'jane.doe@example.com',
      })
      .returning();

    console.log('Usuario creado:', result[0]);
    // { id: 1, name: 'Jane Doe', age: 30, email: 'jane.doe@example.com' }
  } catch (error) {
    console.error('Error creando usuario:', error);
  }
}`,
		},
		{
			type: "list",
			items: [
				"**`db.insert(usersTable)`**: apunta a la tabla donde querés insertar.",
				"**`.values({ ... })`**: el objeto con los datos. Las claves son las **propiedades** del esquema (`name`, `age`, `email`), no los nombres de columna SQL.",
				"**`.returning()`**: después de insertar, devuelve la fila completa, incluido el `id` autogenerado.",
			],
		},
		{
			type: "callout",
			alertType: "warning",
			text: "`age` es `notNull` en el esquema, así que es **obligatorio**: si lo omitís, TypeScript te lo marca y, en runtime, el `INSERT` falla. Todo campo que declaraste con `.notNull()` y sin `.default()` tiene que venir en `.values()`.",
		},
		{
			type: "callout",
			alertType: "tip",
			text: "`.returning()` funciona porque SQLite lo soporta desde la versión 3.35, y `expo-sqlite` trae una versión moderna. Sin él, tendrías que hacer un `select` aparte para conocer el `id` que se generó.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "2. Insertar varias filas de una vez" },
		{
			type: "paragraph",
			text: "`.values()` también acepta un array. Es la forma de insertar un lote en una sola sentencia:",
		},
		{
			type: "code",
			language: "typescript",
			code: `await db.insert(usersTable).values([
  { name: 'Lucía', age: 28, email: 'lucia@example.com' },
  { name: 'Mateo', age: 34, email: 'mateo@example.com' },
]);`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Es una sola sentencia: si una fila viola una restricción, falla **todo** el lote. Por ejemplo, `email` tiene un índice `unique`; si repetís uno, el `INSERT` completo se rechaza con `UNIQUE constraint failed`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "3. Leer datos (SELECT)" },
		{
			type: "paragraph",
			text: "Para leer usás `db.select()`. Sin columnas explícitas, trae todas (`SELECT *`).",
		},
		{
			type: "code",
			language: "typescript",
			code: `import { eq } from 'drizzle-orm';
import { db } from '../../db';
import { usersTable } from '../../db/schema';

async function getUsers() {
  // 1. Todos los usuarios
  const allUsers = await db.select().from(usersTable);

  // 2. Uno por id
  const userById = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, 1));

  // 3. Uno por email
  const byEmail = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, 'jane.doe@example.com'));
}`,
		},
		{
			type: "list",
			items: [
				"**`db.select().from(usersTable)`**: arma `SELECT * FROM users_table`.",
				"**`.where(...)`**: agrega la condición, el equivalente al `WHERE` de SQL.",
				"**`eq(usersTable.id, 1)`**: comparador de Drizzle que significa \"igual a\". Hay más: `gt`, `lt`, `like`, `inArray`, etc.",
			],
		},
		{
			type: "callout",
			alertType: "info",
			text: "El resultado está tipado: `allUsers` es un array de `{ id: number, name: string, age: number, email: string }`, el mismo tipo que saca `typeof usersTable.$inferSelect`. Si cambiás el esquema, el tipo se actualiza solo.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "4. Ordenar y limitar" },
		{
			type: "paragraph",
			text: "Casi nunca querés \"todo\": querés lo último, o lo primero de una lista. Para eso están `orderBy` y `limit`.",
		},
		{
			type: "code",
			language: "typescript",
			code: `import { desc } from 'drizzle-orm';

const latest = await db
  .select()
  .from(usersTable)
  .orderBy(desc(usersTable.id))
  .limit(10);`,
		},
		{
			type: "list",
			items: [
				"**`.orderBy(...)`**: ordena por una columna. `asc(...)` es ascendente (el default) y `desc(...)` descendente.",
				"**`.limit(n)`**: corta el resultado a `n` filas. Sirve para no traer toda la tabla a memoria.",
			],
		},
		{ type: "divider" },

		{
			type: "paragraph",
			text: "Con esto ya podés crear y leer. En la próxima conferencia completamos el CRUD: actualizar y borrar filas.",
		},
		{ type: "divider" },

		{ type: "heading", text: "¡Pon a prueba tus conocimientos!" },
		{
			type: "quiz",
			questions: [
				{
					question:
						"¿Qué método de Drizzle se utiliza para insertar nuevas filas en una tabla?",
					options: ["db.create()", "db.add()", "db.insert()", "db.new()"],
					correctAnswer: 2,
				},
				{
					question:
						"En una operación de inserción, ¿para qué sirve el método `.returning()`?",
					options: [
						"Para deshacer la inserción si hay un error.",
						"Para devolver la fila completa que se acaba de crear, incluyendo el ID.",
						"Para comprobar si la inserción fue exitosa.",
						"Para especificar qué columnas insertar.",
					],
					correctAnswer: 1,
				},
				{
					question:
						"¿Cómo se obtienen todos los registros de una tabla llamada `products`?",
					options: [
						"`db.query(products)`",
						"`db.select().from(products)`",
						"`db.getAll(products)`",
						"`db.fetch(products)`",
					],
					correctAnswer: 1,
				},
				{
					question:
						"Para filtrar resultados en una consulta `select`, ¿qué método y comparador usarías para encontrar un usuario donde `email` sea 'test@test.com'?",
					options: [
						".filter(usersTable.email = 'test@test.com')",
						".where(eq(usersTable.email, 'test@test.com'))",
						".find(usersTable.email === 'test@test.com')",
						".where(usersTable.email, 'test@test.com')",
					],
					correctAnswer: 1,
				},
				{
					question: "¿Qué método ordena los resultados de una consulta?",
					options: [".orderBy()", ".sort()", ".order()", ".arrange()"],
					correctAnswer: 0,
				},
			],
		},
	],
};
