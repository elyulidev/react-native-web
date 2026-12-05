import type { CurriculumTopic } from "../../../../types/types";

export const conference21: CurriculumTopic = {
	id: "conf-21",
	title: "Conf. 21: Migraciones",
	content: [
		{ type: "heading", text: "Evolución del Esquema con Migraciones" },
		{
			type: "paragraph",
			text: "Objetivo: entender qué pasa cuando el esquema cambia **después** de la primera migración, con datos reales ya guardados en el dispositivo. En la conferencia 18 creaste la migración inicial sobre una base vacía; acá vemos cómo evoluciona sin perder lo que el usuario ya tiene.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "1. El esquema cambia; los datos no se pueden perder" },
		{
			type: "paragraph",
			text: "Imagina que tu app ya está publicada y miles de usuarios tienen datos. Ahora querés agregar una columna a `users_table`. No podés borrar la base y empezar de nuevo: perderías todo. Tampoco podés tocar la base a mano en cada teléfono. La migración resuelve exactamente eso.",
		},
		{
			type: "paragraph",
			text: "Una migración es un paso ordenado de una versión del esquema a la siguiente. `drizzle-kit` la **genera** en tu máquina; `useMigrations` la **aplica** en el dispositivo al arrancar. Ese circuito ya lo montaste en la 18.",
		},
		{
			type: "callout",
			alertType: "info",
			text: "No repetimos lo de la 18: `driver: 'expo'` en `drizzle.config.ts`, `metro.config.js` y `babel.config.js` para leer los `.sql`, y `useMigrations` en `src/app/_layout.tsx` ya están hechos. Esta conferencia es sobre qué pasa cuando el esquema **cambia**.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "2. La segunda migración: `bun run generate`" },
		{
			type: "paragraph",
			text: "Supón que querés sumar `age` a `users_table`. Primero editás el esquema:",
		},
		{
			type: "code",
			language: "typescript",
			code: `// db/schema.ts
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const usersTable = sqliteTable('users_table', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  age: integer('age').notNull().default(0), // <-- nueva columna
  email: text('email').notNull().unique(),
});`,
		},
		{
			type: "paragraph",
			text: "Después corrés el script que creaste en la 18:",
		},
		{ type: "code", language: "bash", code: "bun run generate" },
		{
			type: "paragraph",
			text: "Drizzle Kit compara tu `schema.ts` con el último estado que guardó en `drizzle/meta/` y escribe un archivo nuevo, `0001_xxx.sql`, solo con el cambio. Para este caso, el contenido es exactamente:",
		},
		{
			type: "code",
			language: "sql",
			code: `-- drizzle/0001_xxx.sql
ALTER TABLE \`users_table\` ADD \`age\` integer DEFAULT 0 NOT NULL;`,
		},
		{
			type: "callout",
			alertType: "tip",
			text: "El sufijo `xxx` del nombre es aleatorio, pero el **número** no: `0000`, `0001`, `0002` marcan el orden. Nunca renombres ni reordenes esos archivos: el orden es el que garantiza que las migraciones se apliquen en secuencia.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "3. Qué genera cada tipo de cambio" },
		{
			type: "paragraph",
			text: "No todos los cambios producen el mismo SQL, y conviene saber cuál te va a tocar:",
		},
		{
			type: "list",
			items: [
				"**Agregar una columna**: `ALTER TABLE ... ADD ...`. Simple.",
				"**Borrar una columna**: `ALTER TABLE ... DROP COLUMN ...`. Simple, pero **pierde los datos** de esa columna.",
				"**Cambiar el tipo o una restricción**: SQLite no soporta `ALTER COLUMN`, así que Drizzle Kit **recrea la tabla** completa.",
			],
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Agregar una columna `notNull` **sin default** falla si la tabla ya tiene filas: SQLite devuelve `Cannot add a NOT NULL column with default value NULL`. Si la columna es obligatoria, dale un `.default(...)` o hacela nullable. Por eso en el ejemplo `age` lleva `.default(0)`.",
		},
		{
			type: "paragraph",
			text: "Borrar una columna sale así de corto, y es irreversible para los datos que tenía:",
		},
		{
			type: "code",
			language: "sql",
			code: `-- drizzle/0002_xxx.sql
ALTER TABLE \`users_table\` DROP COLUMN \`name\`;`,
		},
		{
			type: "paragraph",
			text: "Un cambio de tipo, en cambio, genera una recreación. Si pasás `age` de `integer` a `text`, el archivo trae todo este bloque:",
		},
		{
			type: "code",
			language: "sql",
			code: `-- drizzle/0003_xxx.sql
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE \`__new_users_table\` (
  \`id\` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  \`name\` text NOT NULL,
  \`age\` text,
  \`email\` text NOT NULL
);
--> statement-breakpoint
INSERT INTO \`__new_users_table\`("id", "name", "age", "email") SELECT "id", "name", "age", "email" FROM \`users_table\`;--> statement-breakpoint
DROP TABLE \`users_table\`;--> statement-breakpoint
ALTER TABLE \`__new_users_table\` RENAME TO \`users_table\`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX \`users_table_email_unique\` ON \`users_table\` (\`email\`);`,
		},
		{
			type: "callout",
			alertType: "info",
			text: "Leé ese bloque con atención: crea `__new_users_table`, copia las filas con `INSERT ... SELECT`, borra la vieja, renombra la nueva y recrea el índice. Y copia **solo las columnas que aparecen en el `SELECT`**. Si agregás una columna a mano en el esquema y no regenerás, la recreación puede dejarla afuera. Por eso el paso de revisar el SQL generado no es opcional.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "4. El historial: cómo sabe qué migración ya corrió" },
		{
			type: "paragraph",
			text: "En tu máquina, `drizzle/meta/_journal.json` guarda el índice ordenado de migraciones, cada una con un `when` (un timestamp). Ese journal viaja empaquetado en `drizzle/migrations.js`.",
		},
		{
			type: "paragraph",
			text: "En el dispositivo, Drizzle mantiene una tabla propia, `__drizzle_migrations`, con `id`, `hash` y `created_at`. Al arrancar, `useMigrations` lee el último `created_at`, lo compara con el `when` del journal y ejecuta **solo las migraciones más nuevas** que ese valor. Las que ya corrieron no se repiten.",
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Por eso **nunca edites ni borres una migración que ya se publicó**: ya corrió en los teléfonos y el journal no la va a volver a ejecutar, así que tu cambio no llega a nadie. Si te equivocaste, agregá una migración nueva que corrija el estado.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "5. `generate` sí, `push` no" },
		{
			type: "paragraph",
			text: "En la documentación web de Drizzle vas a ver `drizzle-kit push`, que empuja el esquema directo a una base viva. En Expo eso es imposible: la base está en el dispositivo y Kit no tiene forma de alcanzarla. El comando directamente se niega:",
		},
		{ type: "code", language: "bash", code: "bunx drizzle-kit push" },
		{
			type: "code",
			language: "text",
			code: `Error  You can't use 'push' command with Expo SQLite`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Si un tutorial te dice que corras `push` en un proyecto Expo, ese tutorial no es para este stack. Acá el único camino es `generate` + `useMigrations`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "6. El ciclo completo" },
		{
			type: "paragraph",
			text: "Cuando el esquema cambia, el orden es siempre el mismo:",
		},
		{
			type: "list",
			items: [
				"Editás `db/schema.ts`.",
				"Corrés `bun run generate`.",
				"Revisás el `.sql` generado, sobre todo si hay `DROP` o una recreación de tabla.",
				"Commiteás la carpeta `drizzle/` junto con el cambio de esquema.",
				"La app aplica lo pendiente al arrancar, con `useMigrations`.",
			],
		},
		{ type: "divider" },

		{ type: "heading", text: "¡Pon a prueba tus conocimientos!" },
		{
			type: "quiz",
			questions: [
				{
					question:
						"¿Cuál es el propósito principal de una migración de base de datos?",
					options: [
						"Hacer una copia de seguridad de los datos.",
						"Actualizar el esquema de la base de datos de forma segura sin perder datos.",
						"Poblar la base de datos con datos de prueba.",
						"Optimizar las consultas SQL.",
					],
					correctAnswer: 1,
				},
				{
					question:
						"¿Qué comando de Drizzle Kit se utiliza para crear un archivo de migración SQL basado en los cambios del esquema?",
					options: [
						"drizzle-kit push",
						"drizzle-kit apply",
						"drizzle-kit generate",
						"drizzle-kit studio",
					],
					correctAnswer: 2,
				},
				{
					question:
						"En una aplicación Expo, ¿cuándo y cómo se aplican las migraciones a la base de datos del usuario?",
					options: [
						"Manualmente por el usuario desde los ajustes.",
						"Se aplican en tiempo de ejecución al iniciar la app, usando el hook `useMigrations`.",
						"Automáticamente al compilar la app.",
						"No se aplican en producción, solo en desarrollo.",
					],
					correctAnswer: 1,
				},
				{
					question:
						"¿Qué devuelve el hook `useMigrations` mientras las migraciones se están aplicando?",
					options: [
						"`{ success: false }`",
						"`{ success: true }`",
						"`{ success: false, error: 'pending' }`",
						"No devuelve nada hasta que termina.",
					],
					correctAnswer: 0,
				},
				{
					question:
						"Si cambiás el tipo de una columna existente, ¿qué genera Drizzle Kit?",
					options: [
						"Un `ALTER TABLE ... ALTER COLUMN`.",
						"Una recreación de la tabla: crea una nueva, copia los datos, borra la vieja y la renombra.",
						"Nada, SQLite lo hace solo.",
						"Un `DROP TABLE` y un `CREATE TABLE` sin copiar datos.",
					],
					correctAnswer: 1,
				},
			],
		},
	],
};
