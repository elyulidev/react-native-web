import type { CurriculumTopic } from "../../../../types/types";

export const conference20: CurriculumTopic = {
	id: "conf-20",
	title: "Conf. 20: Esquemas Drizzle II",
	content: [
		{ type: "heading", text: "Definición de Esquemas con Drizzle ORM II" },
		{
			type: "paragraph",
			text: "Objetivo: profundizar en el esquema. Restricciones de columna, valores por defecto, relaciones entre tablas y tipos `enum`. Todo sobre la base de la conferencia 18, para que la estructura de datos aguante datos reales.",
		},
		{ type: "divider" },

		{
			type: "subtitle",
			text: "1. Restricciones de columna: `notNull` y `unique`",
		},
		{
			type: "paragraph",
			text: "Una columna sin restricciones acepta `NULL` y valores repetidos. Para la mayoría de los datos de una app eso no sirve: el email de un usuario no puede faltar ni repetirse. Ahí entran las restricciones.",
		},
		{
			type: "list",
			items: [
				"**`.notNull()`**: la columna no puede quedar en `NULL`. Es lo que hace obligatorio un campo.",
				"**`.unique()`**: no puede haber dos filas con el mismo valor en esa columna.",
			],
		},
		{
			type: "code",
			language: "typescript",
			code: `// db/schema.ts
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const usersTable = sqliteTable('users_table', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  age: integer('age').notNull(),
  email: text('email').notNull().unique(),
});`,
		},
		{
			type: "callout",
			alertType: "tip",
			text: "`.unique()` genera un índice único, y en SQLite los `NULL` no chocan entre sí: podés tener mil filas con `email` en `NULL` y el índice las acepta. Si el campo es obligatorio, `.notNull()` y `.unique()` van juntos, como en `email`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "2. Valores por defecto: `default`" },
		{
			type: "paragraph",
			text: "`.default()` define qué valor se guarda cuando el `INSERT` no lo especifica. Sirve para estados iniciales y fechas de creación. Pero hay tres formas de darlo, y no son equivalentes:",
		},
		{
			type: "list",
			items: [
				"**Valor fijo**: `.default('media')`. Queda escrito en el SQL de la migración.",
				"**Expresión SQL**: un default escrito con `sql` y `CURRENT_TIMESTAMP`. La evalúa SQLite en cada inserción.",
				"**Función de JavaScript**: `.$defaultFn(() => new Date().toISOString())`. La evalúa Drizzle en el cliente, al insertar desde tu app. **No aparece en la migración.**",
			],
		},
		{
			type: "code",
			language: "typescript",
			code: `// db/schema.ts
import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const tasks = sqliteTable('tasks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  description: text('description').notNull(),
  completed: integer('completed', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull().default(sql\`(CURRENT_TIMESTAMP)\`),
});`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "No escribas `.default(new Date().toISOString())`. Esa expresión se evalúa **una sola vez, cuando se carga el módulo**, y ese timestamp queda congelado como default para siempre: todas las filas nacen con la misma fecha. Para una fecha dinámica usá un default con `sql` y `CURRENT_TIMESTAMP`, o `$defaultFn`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "3. Relaciones one-to-many" },
		{
			type: "paragraph",
			text: "Un usuario puede tener muchas tareas, y cada tarea pertenece a un solo usuario. En la base eso se representa con una **clave foránea** en `tasks` que apunta al `id` de `users_table`.",
		},
		{
			type: "code",
			language: "typescript",
			code: `export const tasks = sqliteTable('tasks', {
  // ... las columnas de la sección anterior
  userId: integer('user_id').notNull().references(() => usersTable.id),
});`,
		},
		{
			type: "paragraph",
			text: "Eso alcanza para el SQL. Para que Drizzle sepa navegar la relación en TypeScript, se declara aparte con `relations`, fuera de las tablas:",
		},
		{
			type: "code",
			language: "typescript",
			code: `import { relations } from 'drizzle-orm';

// Un usuario tiene muchas tareas
export const usersRelations = relations(usersTable, ({ many }) => ({
  tasks: many(tasks),
}));

// Una tarea pertenece a un usuario
export const tasksRelations = relations(tasks, ({ one }) => ({
  userId: one(usersTable, {
    fields: [tasks.userId],
    references: [usersTable.id],
  }),
}));`,
		},
		{
			type: "paragraph",
			text: "Fijate en los tres nombres, que no son lo mismo: `userId` es la **columna** (la clave foránea) dentro de `tasks`; `user` es el **alias de la relación** que elegís vos, y es el que usás en las consultas; `usersTable` es la tabla destino. El alias podría llamarse `author` o `owner` y funcionaría igual. Lo que no se negocia es `fields` y `references`: tienen que apuntar a las columnas reales.",
		},
		{
			type: "callout",
			alertType: "info",
			text: '`relations` no toca la estructura de la base: no agrega columnas ni claves. Solo le enseña a Drizzle cómo unir las tablas, para que puedas pedir "un usuario con todas sus tareas" sin escribir el `JOIN` a mano.',
		},
		{
			type: "paragraph",
			text: "Falta un paso para que todo esto sirva: abrí el `db/index.ts` que creaste en la conferencia 18 y agregale dos cosas. Primero, el import del esquema y el segundo argumento de `drizzle()`: sin eso, `db.query` no existe y TypeScript te da `DrizzleTypeError: Seems like the schema generic is missing`. Después, el `PRAGMA` que activa las claves foráneas.",
		},
		{
			type: "code",
			language: "typescript",
			code: `// db/index.ts
import * as SQLite from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as schema from './schema';

export const expoDb = SQLite.openDatabaseSync('app.db');
expoDb.execSync('PRAGMA foreign_keys = ON;');
export const db = drizzle(expoDb, { schema });`,
		},
		{
			type: "paragraph",
			text: "Con el esquema conectado, la relación se usa con `with`. Por ejemplo, todos los usuarios con sus tareas:",
		},
		{
			type: "code",
			language: "typescript",
			code: `// src/app/index.tsx
const users = await db.query.usersTable.findMany({
  with: { tasks: true },
});`,
		},
		{
			type: "paragraph",
			text: "Esa última línea necesita explicación, porque no es obvia:",
		},
		{
			type: "list",
			items: [
				"**`expoDb`** es la conexión cruda de SQLite que abriste con `openDatabaseSync`. `db` es el cliente de Drizzle que la envuelve.",
				"**`execSync`** ejecuta SQL y no devuelve filas. Es lo que usás para DDL y para PRAGMAs. Para leer un valor usarías `getFirstSync`.",
				"**`PRAGMA`** es una instrucción propia de SQLite para leer o cambiar ajustes internos. No es parte de tu esquema y no viaja en las migraciones.",
				"**`foreign_keys = ON`** prende la verificación de claves foráneas, que SQLite trae apagada por defecto.",
			],
		},
		{
			type: "paragraph",
			text: "Con la verificación prendida, la base rechaza un `INSERT` en `tasks` cuyo `user_id` no exista (`FOREIGN KEY constraint failed`), y también rechaza borrar un usuario que todavía tiene tareas, salvo que definas `ON DELETE CASCADE`. El ajuste es por conexión: cada `openDatabaseSync` arranca en OFF, y por eso la línea va justo después de abrir la base.",
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Sin esta línea, `references()` es decorativo: el `FOREIGN KEY` queda escrito en la tabla, pero SQLite no lo hace cumplir. Podés insertar una tarea con un `user_id` que no existe y la base no dice nada.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "4. Tipos `enum`" },
		{
			type: "paragraph",
			text: "Para una columna que solo acepta un conjunto fijo de valores, `text` recibe la opción `enum` con los valores permitidos. TypeScript te va a rechazar cualquier otro string.",
		},
		{
			type: "code",
			language: "typescript",
			code: `export const tasks = sqliteTable('tasks', {
  // ... las columnas anteriores
  priority: text('priority', { enum: ['baja', 'media', 'alta'] }).notNull().default('media'),
});`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "El `enum` es **solo de TypeScript**: no agrega un `CHECK` en la base. La migración sale `priority text DEFAULT 'media' NOT NULL`, sin restricción, así que un `INSERT` hecho por fuera de Drizzle puede guardar cualquier texto. Si necesitás que la base lo rechace, agregá un `CHECK` en el SQL o usá una tabla de estados con clave foránea.",
		},
		{ type: "divider" },

		{ type: "heading", text: "¡Pon a prueba tus conocimientos!" },
		{
			type: "quiz",
			questions: [
				{
					question: "¿Qué restricción impide que una columna quede en `NULL`?",
					options: [".unique()", ".required()", ".notNull()", ".mandatory()"],
					correctAnswer: 2,
				},
				{
					question:
						"Para establecer una relación donde una tarea (`tasks`) pertenece a un usuario (`users_table`), ¿qué se añade a la tabla `tasks`?",
					options: [
						"Una clave primaria que referencia a users_table",
						"Un array de IDs de usuario",
						"Una clave foránea (`references`) que apunta al ID de la tabla `users_table`",
						"Una función `belongsTo`",
					],
					correctAnswer: 2,
				},
				{
					question:
						"Si querés que TypeScript solo acepte 'pendiente', 'en_progreso' o 'completado' en una columna `status`, ¿qué utilizarías?",
					options: [
						"Un tipo `integer` con un check",
						"Un tipo `text` con la opción `enum`",
						"Un tipo `blob`",
						"Una relación a una tabla de estados",
					],
					correctAnswer: 1,
				},
				{
					question: "La función `relations` de Drizzle se usa para...",
					options: [
						"Crear las tablas SQL con claves foráneas.",
						"Informar al ORM sobre las relaciones entre tablas para facilitar las consultas.",
						"Validar los datos insertados.",
						"Crear índices en la base de datos.",
					],
					correctAnswer: 1,
				},
			],
		},
	],
};
