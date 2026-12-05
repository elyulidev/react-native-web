import type { CurriculumTopic } from "../../../../types/types";

export const conference19: CurriculumTopic = {
	id: "conf-19",
	title: "Conf. 19: Esquemas Drizzle I",
	content: [
		{ type: "heading", text: "Definición de Esquemas con Drizzle ORM I" },
		{
			type: "paragraph",
			text: "Objetivo: entender qué es un esquema en Drizzle, cómo se declara una tabla columna por columna, cómo funcionan las claves primarias y qué tipos de datos ofrece SQLite. Todo sobre la tabla que ya creaste en la conferencia anterior.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "1. ¿Qué es un esquema?" },
		{
			type: "paragraph",
			text: "Un esquema es el plano de la base de datos: qué tablas existen, qué columnas tiene cada una, qué tipo de dato guarda cada columna y cómo se relacionan entre sí. En Drizzle ese plano se escribe en TypeScript, no en SQL.",
		},
		{
			type: "paragraph",
			text: "En la conferencia 18 ya creaste el primero: `db/schema.ts`, la ruta que declara `drizzle.config.ts`. Ahora vamos a abrirlo y entender cada pieza.",
		},
		{
			type: "callout",
			alertType: "info",
			text: "El esquema es la única fuente de verdad. De acá salen dos cosas: los tipos de TypeScript que usa tu app y el SQL de las migraciones que genera `bun run generate`. Si el esquema no cambia, no hay migración nueva.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "2. Anatomía de la tabla que ya tenés" },
		{
			type: "paragraph",
			text: "Este es el contenido de tu `db/schema.ts` después de la conferencia anterior:",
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
			type: "list",
			items: [
				"**`sqliteTable('users_table', { ... })`**: crea la tabla. El primer argumento es el nombre que va a tener en SQL; el segundo es el objeto que define las columnas.",
				"**`usersTable`** es el nombre que usás en TypeScript; **`'users_table'`** es el que existe en la base. Son dos nombres distintos a propósito, y los elegís vos.",
				"**`id: integer('id')`**: la propiedad se llama `id` en TS y la columna se llama `id` en SQL. `integer` es el tipo.",
				"**`name: text('name')`** y **`age: integer('age')`**: una columna de texto y una de enteros. `.notNull()` las hace obligatorias.",
				"**`email: text('email')`**: `.unique()` impide que dos filas tengan el mismo email.",
			],
		},
		{
			type: "callout",
			alertType: "warning",
			text: "El string es el nombre real de la columna: **no hay conversión automática** de `camelCase` a `snake_case`. Si querés `full_name` en SQL y `fullName` en TS, lo escribís a mano: `fullName: text('full_name')`. Si omitís el string, Drizzle usa el nombre de la propiedad tal cual.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "3. Claves primarias y `autoIncrement`" },
		{
			type: "paragraph",
			text: "Toda tabla necesita una forma de identificar cada fila sin ambigüedad: la **clave primaria** (`primaryKey`). En `users_table` es `id`.",
		},
		{
			type: "list",
			items: [
				"**`.primaryKey()`**: marca esa columna como identificador único de la fila. La base rechaza dos filas con el mismo valor.",
				"**`{ autoIncrement: true }`**: le pide a SQLite un número nuevo y consecutivo (1, 2, 3, …) en cada inserción. No asignás IDs a mano.",
				"**Solo aplica a una clave primaria de tipo `integer`**: es una regla de SQLite, no de Drizzle. Con una PK de texto, `autoIncrement` no tiene sentido.",
			],
		},
		{ type: "divider" },

		{ type: "subtitle", text: "4. Tipos de datos en SQLite" },
		{
			type: "paragraph",
			text: "SQLite tiene cuatro tipos de almacenamiento reales: `INTEGER`, `REAL`, `TEXT` y `BLOB` (más `NULL`). Drizzle te da un constructor para cada uno y agrega `numeric`, que usa la afinidad `NUMERIC` de SQLite para guardar números de precisión arbitraria. Esta tabla de ejemplo usa todos:",
		},
		{
			type: "code",
			language: "typescript",
			code: `// db/schema.ts
import { blob, integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const products = sqliteTable('products', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  price: real('price').notNull(),
  stock: integer('stock').notNull().default(0),
  isAvailable: integer('is_available', { mode: 'boolean' }).notNull().default(true),
  payload: blob('payload'),
});`,
		},
		{
			type: "list",
			items: [
				"**`text`**: cadenas de texto. También fechas en formato ISO (`text('created_at')`).",
				"**`integer`**: números enteros. Con `mode: 'timestamp'` guarda fechas como enteros; con `mode: 'boolean'` guarda `true`/`false` como 1/0.",
				"**`real`**: números con decimales. Es el tipo para un precio como `19.99`.",
				"**`blob`**: datos binarios (una imagen chica, un archivo cifrado). Poco frecuente en el día a día.",
				"**`numeric`**: precisión arbitraria; Drizzle lo expone como `string` para no perder dígitos.",
			],
		},
		{
			type: "callout",
			alertType: "warning",
			text: "**No existe `boolean` en `drizzle-orm/sqlite-core`.** SQLite no tiene tipo booleano: guarda 0 o 1. Si escribís `import { boolean } from 'drizzle-orm/sqlite-core'`, TypeScript te da `TS2305: Module has no exported member 'boolean'`. La forma correcta es `integer('is_available', { mode: 'boolean' })`: en la base es un entero, en TypeScript es un `boolean`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "5. Tipos que salen del esquema" },
		{
			type: "paragraph",
			text: "No hace falta escribir las interfaces de tus filas a mano. Cada tabla trae dos tipos inferidos:",
		},
		{
			type: "code",
			language: "typescript",
			code: `// src/app/index.tsx
import { usersTable } from '../../db/schema';

// Lo que devuelve un SELECT: todas las columnas
type User = typeof usersTable.$inferSelect;

// Lo que acepta un INSERT: sin las columnas que se generan solas
type NewUser = typeof usersTable.$inferInsert;`,
		},
		{
			type: "paragraph",
			text: "`$inferSelect` es el que usaste en `src/app/index.tsx` de la conferencia 18 para tipar la lista de usuarios. Si cambiás una columna del esquema, estos tipos cambian solos y TypeScript te marca dónde se rompe.",
		},
		{ type: "divider" },

		{ type: "heading", text: "¡Pon a prueba tus conocimientos!" },
		{
			type: "quiz",
			questions: [
				{
					question:
						"¿En qué archivo se definen las tablas de la base de datos al usar Drizzle?",
					options: [
						"drizzle.config.ts",
						"db/schema.ts",
						"package.json",
						"src/app/_layout.tsx",
					],
					correctAnswer: 1,
				},
				{
					question:
						"¿Qué función de Drizzle se usa para definir una nueva tabla en un esquema de SQLite?",
					options: ["createTable", "defineTable", "sqliteTable", "table"],
					correctAnswer: 2,
				},
				{
					question:
						"Para crear una columna de ID que se genera automáticamente con cada nueva fila, ¿qué configuración se utiliza?",
					options: [
						"primaryKey({ autoGenerate: true })",
						"primaryKey({ sequence: true })",
						"primaryKey({ autoIncrement: true })",
						"primaryKey()",
					],
					correctAnswer: 2,
				},
				{
					question:
						"Si necesitas almacenar un precio como 19.99, ¿qué tipo de dato de Drizzle para SQLite es el más adecuado?",
					options: ["integer", "text", "numeric", "real"],
					correctAnswer: 3,
				},
			],
		},
	],
};
