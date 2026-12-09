import type { CurriculumTopic } from "../../../../types/types";

export const conference25: CurriculumTopic = {
	id: "conf-25",
	title: "Conf. 25: Proyecto Integrador — CRUD Completo",
	content: [
		{ type: "heading", text: "Proyecto Integrador: App de Tareas con CRUD Completo" },
		{
			type: "paragraph",
			text: "Objetivo: construir desde cero, en un proyecto nuevo, una app de tareas que hace las cuatro operaciones de un CRUD: crear, leer, actualizar y borrar. Todos los archivos van completos, así que podés copiar y pegar sin adivinar nada. Al final tenés una app que corre y guarda datos en el dispositivo.",
		},
		{
			type: "callout",
			alertType: "info",
			text: "¿Por qué un proyecto nuevo? Hasta acá trabajaste sobre la app del curso, agregando piezas de a una. Un integrador aislado te obliga a montar el arranque completo —dependencias, configuración, migraciones y pantalla— y a ver cómo encajan. Si preferís hacerlo sobre tu app existente, los archivos son los mismos.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "1. Qué vas a construir" },
		{
			type: "list",
			items: [
				"**Crear**: escribís una tarea y se guarda en SQLite.",
				"**Leer**: la lista se carga desde la base al abrir la pantalla.",
				"**Actualizar**: tocás el círculo y la tarea pasa a completada.",
				"**Borrar**: el botón `Borrar` elimina la fila.",
				"**Extras**: contador de pendientes, estado vacío, estado de carga y mensajes de error.",
			],
		},
		{ type: "divider" },

		{ type: "subtitle", text: "2. Crear el proyecto e instalar dependencias" },
		{
			type: "paragraph",
			text: "Con Bun el comando es `bun create expo`, no `bunx create-expo-app`.",
		},
		{
			type: "code",
			language: "bash",
			code: `bun create expo tasks-app
cd tasks-app
bun expo install expo-sqlite
bun add drizzle-orm@^0.45.4
bun add -d drizzle-kit@^0.31.11 babel-plugin-inline-import`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "El `^` instala la línea `0.45.x` de `drizzle-orm` y deja que los parches se actualicen, pero **no salta a `1.0`**. En ese salto cambió la API de relaciones y este proyecto deja de compilar.",
		},
		{
			type: "callout",
			alertType: "tip",
			text: "Si la plantilla trae pantallas de ejemplo (`explore.tsx`, una carpeta `(tabs)`), borralas: no las vas a usar y solo agregan ruido.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "3. La estructura final" },
		{
			type: "code",
			language: "text",
			code: `📦 tasks-app
 ├ 📂 db
 │  ├ 📜 index.ts          ← conexión SQLite + Drizzle + change listener
 │  └ 📜 schema.ts         ← la tabla tasks
 ├ 📂 drizzle              ← lo genera drizzle-kit
 ├ 📂 src
 │  └ 📂 app
 │     ├ 📜 _layout.tsx    ← aplica las migraciones
 │     └ 📜 index.tsx      ← la pantalla CRUD
 ├ 📜 babel.config.js      ← lo creás vos
 ├ 📜 drizzle.config.ts    ← lo creás vos
 ├ 📜 metro.config.js      ← lo creás vos
 └ 📜 package.json`,
		},
		{
			type: "callout",
			alertType: "info",
			text: "Según la versión de la plantilla, la carpeta de rutas puede llamarse `src/app` o `app`. Este proyecto usa `src/app`. Si te tocó `app`, mové los archivos ahí y cambiá `../../db` por `../db`, y `../../drizzle/migrations` por `../drizzle/migrations`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "4. Configurar Drizzle Kit" },
		{
			type: "paragraph",
			text: "`drizzle.config.ts` le dice a Drizzle Kit dónde está el esquema y dónde escribir las migraciones. `driver: 'expo'` es obligatorio: la base vive en el dispositivo, no en tu disco.",
		},
		{
			type: "code",
			language: "typescript",
			code: `// drizzle.config.ts
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'sqlite',
  driver: 'expo',
  schema: './db/schema.ts',
  out: './drizzle',
});`,
		},
		{ type: "divider" },

		{ type: "subtitle", text: "5. Configurar Metro y Babel" },
		{
			type: "paragraph",
			text: "Metro no reconoce los `.sql` y Babel no sabe convertirlos en strings. Sin estos dos archivos, el import de `drizzle/migrations` falla en el bundler.",
		},
		{
			type: "code",
			language: "javascript",
			code: `// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

config.resolver.sourceExts.push('sql');

module.exports = config;`,
		},
		{
			type: "code",
			language: "javascript",
			code: `// babel.config.js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [['inline-import', { extensions: ['.sql'] }]],
  };
};`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "El archivo tiene que llamarse `babel.config.js`, no `.ts`: Babel ignora los `.ts` en silencio. Y no olvides `presets: ['babel-preset-expo']`, o perdés toda la configuración de Expo.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "6. El esquema" },
		{
			type: "paragraph",
			text: "Una sola tabla, cuatro columnas. El esquema es la fuente de verdad: de acá salen el SQL de la migración y los tipos de TypeScript.",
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
});

export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;`,
		},
		{
			type: "list",
			items: [
				"**`integer('completed', { mode: 'boolean' })`**: SQLite no tiene un tipo boolean. Guarda `0` y `1`, y `mode: 'boolean'` hace que Drizzle te devuelva `true`/`false`. Ojo: `boolean()` no existe en `drizzle-orm/sqlite-core`.",
				"**`default(sql\\`(CURRENT_TIMESTAMP)\\`)`**: la fecha la evalúa SQLite en cada `INSERT`. Si escribís `default(new Date().toISOString())`, esa fecha se congela al cargar el módulo y todas las filas nacen iguales.",
				"**`$inferSelect` / `$inferInsert`**: los tipos salen del esquema. No escribas una interface `Task` a mano que después se desincroniza.",
			],
		},
		{ type: "divider" },

		{ type: "subtitle", text: "7. La conexión" },
		{
			type: "paragraph",
			text: "Un solo módulo abre la base y crea el cliente. `expoDb` es la conexión cruda de `expo-sqlite`; `db` es el cliente de Drizzle que la envuelve. Le pasamos `schema` para que `db.query` esté disponible y tipado.",
		},
		{
			type: "code",
			language: "typescript",
			code: `// db/index.ts
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as SQLite from 'expo-sqlite';
import * as schema from './schema';

export const expoDb = SQLite.openDatabaseSync('tasks-app.db', {
  // sin esto, useLiveQuery nunca se vuelve a ejecutar
  enableChangeListener: true,
});
export const db = drizzle(expoDb, { schema });`,
		},
		{
			type: "callout",
			alertType: "tip",
			text: "`enableChangeListener: true` es la línea que hace que `useLiveQuery` funcione. Sin ella, `expo-sqlite` abre la base sin emitir notificaciones de cambio, el hook no recibe ningún aviso y la lista **nunca se vuelve a renderizar**: el `INSERT` se guarda en disco, pero la pantalla sigue mostrando lo mismo hasta que la reinicies. El nombre es literal, está escuchando cambios de la base para avisarle a la consulta.",
		},
		{
			type: "callout",
			alertType: "info",
			text: "Este proyecto no tiene claves foráneas, así que no hace falta `PRAGMA foreign_keys = ON`. En la conferencia 20 sí lo necesitabas porque `tasks` apuntaba a `users_table`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "8. Aplicar las migraciones en el layout" },
		{
			type: "paragraph",
			text: "En Expo Router no hay `App.tsx`: el entry es `expo-router/entry` y renderiza `src/app/_layout.tsx`. Ahí van las migraciones. El `<Stack />` se renderiza recién cuando terminaron, para que ninguna pantalla consulte una tabla que todavía no existe.",
		},
		{
			type: "code",
			language: "tsx",
			code: `// src/app/_layout.tsx
import { Stack } from 'expo-router';
import { Text, View } from 'react-native';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { db } from '../../db';
import migrations from '../../drizzle/migrations';

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);

  if (error) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text>Error de migración: {error.message}</Text>
      </View>
    );
  }

  if (!success) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text>Aplicando migraciones...</Text>
      </View>
    );
  }

  return <Stack />;
}`,
		},
		{ type: "divider" },

		{ type: "subtitle", text: "9. Generar la migración" },
		{
			type: "paragraph",
			text: "Agregá el script en `package.json`, dentro de `scripts`, sin borrar los que ya existen:",
		},
		{
			type: "code",
			language: "json",
			code: `"generate": "drizzle-kit generate"`,
		},
		{
			type: "paragraph",
			text: "Y corré la generación una sola vez:",
		},
		{ type: "code", language: "bash", code: "bun run generate" },
		{
			type: "paragraph",
			text: "Drizzle Kit crea `drizzle/` con un `.sql` y un `migrations.js`. Para este esquema, el `.sql` es exactamente este:",
		},
		{
			type: "code",
			language: "sql",
			code: `-- drizzle/0000_xxx.sql
CREATE TABLE \`tasks\` (
	\`id\` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	\`description\` text NOT NULL,
	\`completed\` integer DEFAULT false NOT NULL,
	\`created_at\` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Versioná la carpeta `drizzle/` en Git: es parte de tu app. El `.sql` no lleva `IF NOT EXISTS` a propósito, porque una migración se aplica una sola vez. Si la base quedó de una corrida anterior y la migración no figura como aplicada, el `CREATE TABLE` choca. En desarrollo, la salida limpia es desinstalar la app (o borrar sus datos) y volver a arrancar.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "10. La pantalla CRUD" },
		{
			type: "paragraph",
			text: "Este archivo es el corazón del proyecto. Cada función corresponde a una operación del CRUD y todas pasan por el cliente `db`. La lectura no la hacés vos: la hace `useLiveQuery`, que vuelve a ejecutar la consulta cada vez que la tabla cambia.",
		},
		{
			type: "code",
			language: "tsx",
			code: `// src/app/index.tsx
import { desc, eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { db } from '../../db';
import { tasks, type Task } from '../../db/schema';

export default function TasksScreen() {
  const {
    data: items,
    error: queryError,
    updatedAt,
  } = useLiveQuery(db.select().from(tasks).orderBy(desc(tasks.id)));
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function addTask() {
    const description = draft.trim();
    if (!description) return;

    try {
      await db.insert(tasks).values({ description });
      setDraft('');
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo crear la tarea');
    }
  }

  async function toggleTask(task: Task) {
    try {
      await db.update(tasks).set({ completed: !task.completed }).where(eq(tasks.id, task.id));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo actualizar la tarea');
    }
  }

  async function deleteTask(id: number) {
    try {
      await db.delete(tasks).where(eq(tasks.id, id));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo borrar la tarea');
    }
  }

  if (updatedAt === undefined && queryError === undefined) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const pending = items.filter((task) => !task.completed).length;
  const displayedError = error ?? queryError?.message;

  return (
    <View style={styles.container}>
      <Text style={styles.counter}>
        {pending} pendiente{pending === 1 ? '' : 's'} de {items.length}
      </Text>

      <View style={styles.row}>
        <TextInput
          style={styles.input}
          placeholder="Escribe una nueva tarea..."
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={addTask}
          returnKeyType="done"
        />
        <Pressable style={styles.addButton} onPress={addTask}>
          <Text style={styles.addButtonText}>Añadir</Text>
        </Pressable>
      </View>

      {displayedError ? <Text style={styles.error}>{displayedError}</Text> : null}

      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>No hay tareas. ¡Creá la primera!</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Pressable
              style={[styles.check, item.completed && styles.checkDone]}
              onPress={() => toggleTask(item)}
            >
              <Text style={styles.checkText}>{item.completed ? '✓' : ''}</Text>
            </Pressable>
            <Text style={[styles.description, item.completed && styles.descriptionDone]}>
              {item.description}
            </Text>
            <Pressable style={styles.delete} onPress={() => deleteTask(item.id)}>
              <Text style={styles.deleteText}>Borrar</Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { flex: 1, padding: 16, backgroundColor: '#f8fafc' },
  counter: { fontSize: 14, color: '#475569', marginBottom: 12 },
  row: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
  },
  addButton: {
    backgroundColor: '#0ea5e9',
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  addButtonText: { color: '#ffffff', fontWeight: '700' },
  error: { color: '#dc2626', marginBottom: 12 },
  list: { paddingBottom: 24 },
  empty: { textAlign: 'center', color: '#64748b', marginTop: 32 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  check: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#94a3b8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDone: { backgroundColor: '#22c55e', borderColor: '#22c55e' },
  checkText: { color: '#ffffff', fontWeight: '700' },
  description: { flex: 1, fontSize: 16, color: '#0f172a' },
  descriptionDone: { textDecorationLine: 'line-through', color: '#94a3b8' },
  delete: { paddingHorizontal: 8, paddingVertical: 4 },
  deleteText: { color: '#ef4444', fontWeight: '600' },
});`,
		},
		{
			type: "list",
			items: [
				"**Crear**: `addTask` valida con `trim()` y hace `db.insert(tasks).values({ description })`. `completed` y `createdAt` se completan solos por los defaults.",
				"**Leer**: `useLiveQuery(db.select().from(tasks).orderBy(desc(tasks.id)))` devuelve `{ data, error, updatedAt }` y vuelve a correr la consulta sola cada vez que la tabla cambia. No hace falta `loadTasks()` ni volver a buscar después de escribir.",
				"**Actualizar**: `toggleTask` hace `db.update(tasks).set({ completed: !task.completed }).where(...)`.",
				"**Borrar**: `deleteTask` hace `db.delete(tasks).where(eq(tasks.id, id))`.",
			],
		},
		{ type: "divider" },

		{ type: "subtitle", text: "11. Correr la app" },
		{
			type: "code",
			language: "bash",
			code: "bun expo start --clear",
		},
		{
			type: "paragraph",
			text: "El `--clear` no es opcional la primera vez: cambiaste `metro.config.js` y `babel.config.js`, y Metro guarda caché. Abrí la app en el simulador, el emulador o un dispositivo físico. Web no sirve para probar `expo-sqlite` con este setup.",
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Si ves `Error de migración: Failed to run query \"CREATE TABLE ...\"`, la tabla ya existe pero la migración no figura como aplicada. Desinstalá la app del simulador/emulador (o borrá sus datos) y volvé a arrancar. No edites el `.sql` a mano para tapar el error.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "12. Buenas prácticas que aplicaste" },
		{
			type: "list",
			items: [
				"**El esquema es la única fuente de verdad**: los tipos `Task` y `NewTask` salen de ahí con `$inferSelect` y `$inferInsert`.",
				"**El tipo correcto para un boolean en SQLite**: `integer({ mode: 'boolean' })`, no un `boolean()` inexistente.",
				"**Defaults en SQL**: `CURRENT_TIMESTAMP` lo evalúa la base en cada inserción, no JavaScript una sola vez.",
				"**Validación antes de escribir**: `trim()` y salida temprana si el campo está vacío.",
				"**Errores visibles**: se muestran en pantalla, no solo en `console.log`.",
				"**Listas con clave estable**: `keyExtractor` usa el `id` de la fila.",
				"**Estilos tipados y ordenados**: `StyleSheet.create` en un solo bloque al final.",
				"**Migraciones versionadas**: la carpeta `drizzle/` va a Git con el resto del código.",
				"**Consultas reactivas**: `useLiveQuery` más `enableChangeListener: true` en la conexión hacen que la pantalla se actualice sola después de cada escritura. Si te falta esa opción, la base cambia y la lista no.",
				"**Una sola conexión**: `db/index.ts` centraliza la base para toda la app.",
			],
		},
		{
			type: "callout",
			alertType: "tip",
			text: "Desafío opcional: agregá la edición del texto de una tarea. Reutilizá el input de arriba con un estado `editingId` y, al guardar, hacé `db.update(tasks).set({ description }).where(eq(tasks.id, editingId))`. Es el mismo patrón de `toggleTask`, aplicado a otra columna.",
		},
		{ type: "divider" },

		{ type: "heading", text: "¡Pon a prueba tus conocimientos!" },
		{
			type: "quiz",
			questions: [
				{
					question: "¿Qué operación del CRUD ejecuta `db.insert(tasks).values({ description })`?",
					options: ["Leer", "Crear", "Actualizar", "Borrar"],
					correctAnswer: 1,
				},
				{
					question:
						"¿Por qué `completed` se declara con `integer('completed', { mode: 'boolean' })`?",
					options: [
						"Porque SQLite no tiene un tipo boolean nativo: guarda 0/1 y Drizzle lo expone como boolean.",
						"Porque `boolean()` es más lento en React Native.",
						"Porque `integer` acepta texto y `boolean` no.",
						"Porque Drizzle no soporta columnas boolean en SQLite.",
					],
					correctAnswer: 0,
				},
				{
					question: "¿Dónde se aplican las migraciones al arrancar la app?",
					options: [
						"En `drizzle.config.ts`, con `driver: 'expo'`.",
						"En `package.json`, con el script `generate`.",
						"En `src/app/_layout.tsx`, con `useMigrations`.",
						"En `metro.config.js`, al registrar la extensión `.sql`.",
					],
					correctAnswer: 2,
				},
				{
					question: "¿Qué devuelve `db.select().from(tasks)`?",
					options: [
						"Un string con el SQL generado.",
						"Un array de filas tipadas según el esquema.",
						"Un booleano que indica si la consulta funcionó.",
						"La conexión cruda de `expo-sqlite`.",
					],
					correctAnswer: 1,
				},
			],
		},
	],
};
