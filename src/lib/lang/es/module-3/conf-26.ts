import type { CurriculumTopic } from "../../../../types/types";

export const conference26: CurriculumTopic = {
	id: "conf-26",
	title: "Conf. 26: Proyecto Integrador 2 — Relaciones y Transacciones",
	content: [
		{ type: "heading", text: "Proyecto Integrador 2: Usuarios, Tareas y Relaciones" },
		{
			type: "paragraph",
			text: "Objetivo: cerrar el módulo con un segundo proyecto completo. Ahora hay dos tablas relacionadas: cada usuario tiene muchas tareas, y cada tarea pertenece a un usuario. Vas a practicar `relations`, consultas relacionales con `with`, claves foráneas, seeding idempotente y una transacción atómica. Todos los archivos van completos para copiar y pegar.",
		},
		{
			type: "callout",
			alertType: "info",
			text: "¿En qué se diferencia del proyecto de la conferencia 25? Aquel tenía una sola tabla y un CRUD plano. Este agrega la parte relacional: dos tablas, una clave foránea real, un `JOIN` resuelto por Drizzle y una operación que tiene que tocar dos tablas sin dejar datos a medias.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "1. Qué vas a construir" },
		{
			type: "list",
			items: [
				"**Usuarios con sus tareas**: una consulta relacional trae cada usuario con su lista.",
				"**Seleccionar usuario**: tocás un chip y las tareas que agregás van a ese usuario.",
				"**CRUD de tareas**: crear, leer, marcar como completada y borrar.",
				"**Borrar usuario**: elimina al usuario y todas sus tareas en una sola transacción.",
				"**Seeding idempotente**: si ya hay usuarios, no vuelve a insertar nada.",
			],
		},
		{ type: "divider" },

		{ type: "subtitle", text: "2. Crear el proyecto e instalar dependencias" },
		{
			type: "code",
			language: "bash",
			code: `bun create expo tasks-relational
cd tasks-relational
bun expo install expo-sqlite
bun add drizzle-orm@^0.45.4
bun add -d drizzle-kit@^0.31.11 babel-plugin-inline-import`,
		},
		{
			type: "callout",
			alertType: "tip",
			text: "Si la plantilla trae pantallas de ejemplo (`explore.tsx`, una carpeta `(tabs)`), borralas. Solo vas a usar el layout y la pantalla de este proyecto.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "3. La estructura final" },
		{
			type: "code",
			language: "text",
			code: `📦 tasks-relational
 ├ 📂 db
 │  ├ 📜 index.ts          ← conexión SQLite + Drizzle + PRAGMA
 │  ├ 📜 schema.ts         ← users_table, tasks y relations
 │  └ 📜 seed.ts           ← datos de prueba idempotentes
 ├ 📂 drizzle              ← lo genera drizzle-kit
 ├ 📂 src
 │  └ 📂 app
 │     ├ 📜 _layout.tsx    ← migraciones + seeding
 │     └ 📜 index.tsx      ← la pantalla relacional
 ├ 📜 babel.config.js
 ├ 📜 drizzle.config.ts
 ├ 📜 metro.config.js
 └ 📜 package.json`,
		},
		{
			type: "callout",
			alertType: "info",
			text: "Si tu plantilla usa `app` en la raíz en vez de `src/app`, mové los archivos ahí y cambiá `../../db` por `../db`, y `../../drizzle/migrations` por `../drizzle/migrations`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "4. Configurar Drizzle Kit, Metro y Babel" },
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
		{ type: "divider" },

		{ type: "subtitle", text: "5. El esquema con relaciones" },
		{
			type: "paragraph",
			text: "Dos tablas y dos declaraciones de `relations`. La clave foránea vive en `tasks.userId` y apunta a `users_table.id`. `relations` no cambia el SQL: le enseña a Drizzle cómo unir las tablas para que puedas usar `with`.",
		},
		{
			type: "code",
			language: "typescript",
			code: `// db/schema.ts
import { relations, sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const usersTable = sqliteTable('users_table', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
});

export const tasks = sqliteTable('tasks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  description: text('description').notNull(),
  completed: integer('completed', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull().default(sql\`(CURRENT_TIMESTAMP)\`),
  userId: integer('user_id').notNull().references(() => usersTable.id),
});

export const usersRelations = relations(usersTable, ({ many }) => ({
  tasks: many(tasks),
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
  user: one(usersTable, {
    fields: [tasks.userId],
    references: [usersTable.id],
  }),
}));

export type User = typeof usersTable.$inferSelect;
export type Task = typeof tasks.$inferSelect;`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "No confundas los tres nombres: `userId` es la **columna**; `user` es el **alias** de la relación y lo elegís vos; `usersTable` es la tabla destino. `fields` y `references` tienen que apuntar a las columnas reales, o la relación no funciona.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "6. La conexión con claves foráneas activas" },
		{
			type: "paragraph",
			text: "SQLite trae la verificación de claves foráneas **apagada** por defecto. Sin el `PRAGMA`, `references()` queda escrito pero no se hace cumplir: podrías insertar una tarea con un `userId` inexistente y la base no diría nada.",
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
			type: "callout",
			alertType: "info",
			text: "El ajuste es **por conexión**: cada vez que abrís la base arranca en OFF. Por eso la línea va justo después de `openDatabaseSync`. Y `schema` en `drizzle()` es lo que habilita `db.query` con `with`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "7. Seeding idempotente" },
		{
			type: "paragraph",
			text: "El seed inserta solo si la tabla está vacía. Así podés reiniciar la app sin duplicar usuarios ni tareas.",
		},
		{
			type: "code",
			language: "typescript",
			code: `// db/seed.ts
import { db } from './index';
import { tasks, usersTable } from './schema';

export async function seedDatabase() {
  const existing = await db.select().from(usersTable).limit(1);
  if (existing.length > 0) return;

  const insertedUsers = await db
    .insert(usersTable)
    .values([
      { name: 'Ana', email: 'ana@example.com' },
      { name: 'Luis', email: 'luis@example.com' },
    ])
    .returning();

  const ana = insertedUsers.find((user) => user.email === 'ana@example.com');
  const luis = insertedUsers.find((user) => user.email === 'luis@example.com');

  if (!ana || !luis) {
    throw new Error('No se pudieron crear los usuarios de prueba');
  }

  await db.insert(tasks).values([
    { description: 'Comprar pan', userId: ana.id },
    { description: 'Estudiar Drizzle', userId: ana.id, completed: true },
    { description: 'Pagar la luz', userId: luis.id },
  ]);
}`,
		},
		{
			type: "callout",
			alertType: "tip",
			text: "`.returning()` devuelve las filas insertadas con su `id` autogenerado. Lo usamos para saber el `id` de Ana y de Luis sin hardcodear números.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "8. Migraciones y seeding en el layout" },
		{
			type: "paragraph",
			text: "El layout aplica las migraciones y, recién cuando terminan, corre el seed. La pantalla no se renderiza hasta que la base está lista.",
		},
		{
			type: "code",
			language: "tsx",
			code: `// src/app/_layout.tsx
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { db } from '../../db';
import { seedDatabase } from '../../db/seed';
import migrations from '../../drizzle/migrations';

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);
  const [seeded, setSeeded] = useState(false);

  useEffect(() => {
    if (!success) return;

    seedDatabase()
      .catch(console.error)
      .finally(() => setSeeded(true));
  }, [success]);

  if (error) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text>Error de migración: {error.message}</Text>
      </View>
    );
  }

  if (!success || !seeded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text>Preparando la base de datos...</Text>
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
			text: "Agregá el script en `package.json` y corré la generación:",
		},
		{
			type: "code",
			language: "json",
			code: `"generate": "drizzle-kit generate"`,
		},
		{ type: "code", language: "bash", code: "bun run generate" },
		{
			type: "paragraph",
			text: "Para este esquema, el SQL generado es exactamente este:",
		},
		{
			type: "code",
			language: "sql",
			code: `-- drizzle/0000_xxx.sql
CREATE TABLE \`tasks\` (
	\`id\` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	\`description\` text NOT NULL,
	\`completed\` integer DEFAULT false NOT NULL,
	\`created_at\` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	\`user_id\` integer NOT NULL,
	FOREIGN KEY (\`user_id\`) REFERENCES \`users_table\`(\`id\`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE \`users_table\` (
	\`id\` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	\`name\` text NOT NULL,
	\`email\` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX \`users_table_email_unique\` ON \`users_table\` (\`email\`);`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "`tasks` aparece antes que `users_table` y no es un error: SQLite no exige que la tabla referenciada exista en el momento del `CREATE TABLE`; la clave se resuelve cuando insertás o borrás. Lo verifiqué corriendo esta migración con `PRAGMA foreign_keys = ON`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "10. La pantalla relacional" },
		{
			type: "paragraph",
			text: "La consulta clave es `db.query.usersTable.findMany({ with: { tasks: true } })`: devuelve cada usuario con un array `tasks` adentro. El resto es CRUD sobre esas tareas.",
		},
		{
			type: "code",
			language: "tsx",
			code: `// src/app/index.tsx
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { eq } from 'drizzle-orm';
import { db } from '../../db';
import { tasks, usersTable, type Task, type User } from '../../db/schema';

type UserWithTasks = User & { tasks: Task[] };

export default function UsersScreen() {
  const [users, setUsers] = useState<UserWithTasks[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    const rows = await db.query.usersTable.findMany({ with: { tasks: true } });
    setUsers(rows);
    return rows;
  }, []);

  useEffect(() => {
    loadUsers()
      .then((rows) => setSelectedUserId(rows[0]?.id ?? null))
      .catch((e) => setError(e instanceof Error ? e.message : 'No se pudieron cargar los usuarios'))
      .finally(() => setLoading(false));
  }, [loadUsers]);

  async function addTask() {
    const description = draft.trim();
    if (!description || selectedUserId === null) return;

    try {
      await db.insert(tasks).values({ description, userId: selectedUserId });
      setDraft('');
      await loadUsers();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo crear la tarea');
    }
  }

  async function toggleTask(task: Task) {
    try {
      await db.update(tasks).set({ completed: !task.completed }).where(eq(tasks.id, task.id));
      await loadUsers();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo actualizar la tarea');
    }
  }

  async function deleteTask(id: number) {
    try {
      await db.delete(tasks).where(eq(tasks.id, id));
      await loadUsers();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo borrar la tarea');
    }
  }

  async function deleteUser(id: number) {
    try {
      db.transaction((tx) => {
        tx.delete(tasks).where(eq(tasks.userId, id)).run();
        tx.delete(usersTable).where(eq(usersTable.id, id)).run();
      });
      const rows = await loadUsers();
      setSelectedUserId(rows[0]?.id ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo borrar el usuario');
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const selected = users.find((user) => user.id === selectedUserId) ?? null;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Usuarios y tareas</Text>

      <View style={styles.chips}>
        {users.map((user) => (
          <Pressable
            key={user.id}
            style={[styles.chip, user.id === selectedUserId && styles.chipActive]}
            onPress={() => setSelectedUserId(user.id)}
          >
            <Text style={[styles.chipText, user.id === selectedUserId && styles.chipTextActive]}>
              {user.name}
            </Text>
          </Pressable>
        ))}
      </View>

      {selected ? (
        <>
          <View style={styles.row}>
            <TextInput
              style={styles.input}
              placeholder={\`Nueva tarea para \${selected.name}\`}
              value={draft}
              onChangeText={setDraft}
              onSubmitEditing={addTask}
              returnKeyType="done"
            />
            <Pressable style={styles.addButton} onPress={addTask}>
              <Text style={styles.addButtonText}>Añadir</Text>
            </Pressable>
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          {selected.tasks.length === 0 ? (
            <Text style={styles.empty}>Este usuario no tiene tareas.</Text>
          ) : (
            selected.tasks.map((task) => (
              <View key={task.id} style={styles.card}>
                <Pressable
                  style={[styles.check, task.completed && styles.checkDone]}
                  onPress={() => toggleTask(task)}
                >
                  <Text style={styles.checkText}>{task.completed ? '✓' : ''}</Text>
                </Pressable>
                <Text style={[styles.description, task.completed && styles.descriptionDone]}>
                  {task.description}
                </Text>
                <Pressable style={styles.delete} onPress={() => deleteTask(task.id)}>
                  <Text style={styles.deleteText}>Borrar</Text>
                </Pressable>
              </View>
            ))
          )}

          <Pressable style={styles.deleteUser} onPress={() => deleteUser(selected.id)}>
            <Text style={styles.deleteUserText}>Borrar {selected.name} y sus tareas</Text>
          </Pressable>
        </>
      ) : (
        <Text style={styles.empty}>No hay usuarios. Volvé a sembrar la base.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  screen: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 22, fontWeight: '700', color: '#0f172a', marginBottom: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
  },
  chipActive: { backgroundColor: '#0ea5e9' },
  chipText: { color: '#334155', fontWeight: '600' },
  chipTextActive: { color: '#ffffff' },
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
  empty: { color: '#64748b', marginVertical: 16 },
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
  deleteUser: {
    marginTop: 24,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fecaca',
    backgroundColor: '#fef2f2',
  },
  deleteUserText: { color: '#b91c1c', fontWeight: '600', textAlign: 'center' },
});`,
		},
		{ type: "divider" },

		{ type: "subtitle", text: "11. La transacción: por qué el callback es síncrono" },
		{
			type: "paragraph",
			text: "Borrar un usuario con sus tareas tiene que ser atómico: o se borran las dos cosas, o no se borra nada. Si borrás el usuario primero, la clave foránea te lo impide porque todavía tiene tareas. Si borrás las tareas y después el usuario, y algo falla en el medio, quedás con un usuario sin tareas. La transacción evita los dos problemas.",
		},
		{
			type: "code",
			language: "typescript",
			code: `db.transaction((tx) => {
  tx.delete(tasks).where(eq(tasks.userId, id)).run();
  tx.delete(usersTable).where(eq(usersTable.id, id)).run();
});`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Este callback es **síncrono** y cada query termina en `.run()`. No lo hagas `async` con `await` adentro: con `expo-sqlite`, `transaction()` ejecuta el callback y hace COMMIT al volver, así que un `await` interno deja el COMMIT antes de que las consultas resuelvan y la transacción no protege nada.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "12. Correr la app" },
		{
			type: "code",
			language: "bash",
			code: "bun expo start --clear",
		},
		{
			type: "paragraph",
			text: "El `--clear` es necesario la primera vez porque cambiaste `metro.config.js` y `babel.config.js`. Probá en simulador, emulador o dispositivo físico.",
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Si ves `FOREIGN KEY constraint failed` al insertar una tarea, revisá que el `userId` exista y que el `PRAGMA foreign_keys = ON` esté en `db/index.ts`. Si ves `Error de migración: Failed to run query \"CREATE TABLE ...\"`, la base quedó de una corrida anterior: desinstalá la app y volvé a arrancar.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "13. Buenas prácticas que aplicaste" },
		{
			type: "list",
			items: [
				"**Relaciones declaradas aparte**: `relations` no toca el SQL; habilita `with` en TypeScript.",
				"**Clave foránea real**: `references(() => usersTable.id)` más `PRAGMA foreign_keys = ON`.",
				"**Seed idempotente**: solo inserta si la tabla está vacía.",
				"**IDs sin hardcodear**: `.returning()` te da los `id` generados.",
				"**Transacción atómica**: borrar usuario y tareas en un solo paso, con callback síncrono.",
				"**Errores visibles**: la pantalla muestra el mensaje, no solo la consola.",
				"**Una sola conexión**: `db/index.ts` centraliza la base y el PRAGMA.",
				"**Migraciones versionadas**: `drizzle/` va a Git.",
			],
		},
		{ type: "divider" },

		{ type: "heading", text: "¡Pon a prueba tus conocimientos!" },
		{
			type: "quiz",
			questions: [
				{
					question: "¿Qué hace `with: { tasks: true }` en `db.query.usersTable.findMany(...)`?",
					options: [
						"Filtra los usuarios que tienen al menos una tarea.",
						"Trae cada usuario junto con sus tareas relacionadas.",
						"Crea la tabla `tasks` automáticamente.",
						"Activa las claves foráneas.",
					],
					correctAnswer: 1,
				},
				{
					question: "¿Por qué hace falta `PRAGMA foreign_keys = ON`?",
					options: [
						"Porque SQLite trae la verificación de claves foráneas apagada por defecto.",
						"Porque Drizzle no genera las claves foráneas sin ese PRAGMA.",
						"Porque sin él la tabla `tasks` no se crea.",
						"Porque es obligatorio para usar `relations`.",
					],
					correctAnswer: 0,
				},
				{
					question:
						"¿Por qué la transacción usa un callback síncrono con `.run()` en vez de `async`/`await`?",
					options: [
						"Porque `db.transaction` no acepta funciones async en TypeScript.",
						"Porque con `expo-sqlite` el COMMIT ocurre al volver del callback, antes de que un `await` interno resuelva.",
						"Porque `.run()` es más rápido que `await`.",
						"Porque las transacciones solo funcionan con SQLite en modo WAL.",
					],
					correctAnswer: 1,
				},
				{
					question: "¿Qué hace el seed idempotente de este proyecto?",
					options: [
						"Borra todas las tablas y las vuelve a crear.",
						"Inserta los datos solo si la tabla de usuarios está vacía.",
						"Inserta datos cada vez que arranca la app.",
						"Actualiza los usuarios existentes con nuevos emails.",
					],
					correctAnswer: 1,
				},
			],
		},
	],
};
