import type { CurriculumTopic } from "../../../../types/types";

export const conference26: CurriculumTopic = {
	id: "conf-26",
	title: "Conf. 26: Projeto Integrador 2 — Relações e Transações",
	content: [
		{ type: "heading", text: "Projeto Integrador 2: Utilizadores, Tarefas e Relações" },
		{
			type: "paragraph",
			text: "Objetivo: fechar o módulo com um segundo projeto completo. Agora há duas tabelas relacionadas: cada utilizador tem muitas tarefas, e cada tarefa pertence a um utilizador. Vais praticar `relations`, consultas relacionais com `with`, chaves estrangeiras, seeding idempotente e uma transação atómica. Todos os ficheiros vão completos para copiar e colar.",
		},
		{
			type: "callout",
			alertType: "info",
			text: "Em que difere do projeto da conferência 25? Aquele tinha uma só tabela e um CRUD plano. Este acrescenta a parte relacional: duas tabelas, uma chave estrangeira real, um `JOIN` resolvido pelo Drizzle e uma operação que tem de tocar duas tabelas sem deixar dados a meio.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "1. O que vais construir" },
		{
			type: "list",
			items: [
				"**Utilizadores com as suas tarefas**: uma consulta relacional traz cada utilizador com a sua lista.",
				"**Selecionar utilizador**: tocas num chip e as tarefas que acrescentas vão para esse utilizador.",
				"**CRUD de tarefas**: criar, ler, marcar como concluída e apagar.",
				"**Apagar utilizador**: elimina o utilizador e todas as suas tarefas numa só transação.",
				"**Seeding idempotente**: se já houver utilizadores, não volta a inserir nada.",
			],
		},
		{ type: "divider" },

		{ type: "subtitle", text: "2. Criar o projeto e instalar dependências" },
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
			text: "Se a plantilla trouxer ecrãs de exemplo (`explore.tsx`, uma pasta `(tabs)`), apaga-os. Só vais usar o layout e o ecrã deste projeto.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "3. A estrutura final" },
		{
			type: "code",
			language: "text",
			code: `📦 tasks-relational
 ├ 📂 db
 │  ├ 📜 index.ts          ← ligação SQLite + Drizzle + PRAGMA
 │  ├ 📜 schema.ts         ← users_table, tasks e relations
 │  └ 📜 seed.ts           ← dados de teste idempotentes
 ├ 📂 drizzle              ← gerado pelo drizzle-kit
 ├ 📂 src
 │  └ 📂 app
 │     ├ 📜 _layout.tsx    ← migrações + seeding
 │     └ 📜 index.tsx      ← o ecrã relacional
 ├ 📜 babel.config.js
 ├ 📜 drizzle.config.ts
 ├ 📜 metro.config.js
 └ 📜 package.json`,
		},
		{
			type: "callout",
			alertType: "info",
			text: "Se a tua plantilla usar `app` na raiz em vez de `src/app`, move os ficheiros para lá e troca `../../db` por `../db`, e `../../drizzle/migrations` por `../drizzle/migrations`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "4. Configurar o Drizzle Kit, o Metro e o Babel" },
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

		{ type: "subtitle", text: "5. O esquema com relações" },
		{
			type: "paragraph",
			text: "Duas tabelas e duas declarações de `relations`. A chave estrangeira vive em `tasks.userId` e aponta para `users_table.id`. `relations` não altera o SQL: ensina ao Drizzle como unir as tabelas para poderes usar `with`.",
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
			text: "Não confundas os três nomes: `userId` é a **coluna**; `user` é o **alias** da relação e escolhes tu; `usersTable` é a tabela de destino. `fields` e `references` têm de apontar para as colunas reais, ou a relação não funciona.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "6. A ligação com chaves estrangeiras ativas" },
		{
			type: "paragraph",
			text: "O SQLite traz a verificação de chaves estrangeiras **desligada** por omissão. Sem o `PRAGMA`, `references()` fica escrito mas não é aplicado: podias inserir uma tarefa com um `userId` inexistente e a base não dizia nada.",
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
			text: "A definição é **por ligação**: cada vez que abres a base arranca em OFF. Por isso a linha vai logo depois de `openDatabaseSync`. E `schema` em `drizzle()` é o que ativa `db.query` com `with`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "7. Seeding idempotente" },
		{
			type: "paragraph",
			text: "O seed insere apenas se a tabela estiver vazia. Assim podes reiniciar a app sem duplicar utilizadores nem tarefas.",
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
    throw new Error('Não foi possível criar os utilizadores de teste');
  }

  await db.insert(tasks).values([
    { description: 'Comprar pão', userId: ana.id },
    { description: 'Estudar Drizzle', userId: ana.id, completed: true },
    { description: 'Pagar a luz', userId: luis.id },
  ]);
}`,
		},
		{
			type: "callout",
			alertType: "tip",
			text: "`.returning()` devolve as linhas inseridas com o `id` autogerado. Usamo-lo para saber o `id` da Ana e do Luis sem codificar números à mão.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "8. Migrações e seeding no layout" },
		{
			type: "paragraph",
			text: "O layout aplica as migrações e, só quando terminam, corre o seed. O ecrã não é renderizado até a base estar pronta.",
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
        <Text>Erro de migração: {error.message}</Text>
      </View>
    );
  }

  if (!success || !seeded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text>A preparar a base de dados...</Text>
      </View>
    );
  }

  return <Stack />;
}`,
		},
		{ type: "divider" },

		{ type: "subtitle", text: "9. Gerar a migração" },
		{
			type: "paragraph",
			text: "Acrescenta o script no `package.json` e corre a geração:",
		},
		{
			type: "code",
			language: "json",
			code: `"generate": "drizzle-kit generate"`,
		},
		{ type: "code", language: "bash", code: "bun run generate" },
		{
			type: "paragraph",
			text: "Para este esquema, o SQL gerado é exatamente este:",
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
			text: "`tasks` aparece antes de `users_table` e não é um erro: o SQLite não exige que a tabela referenciada exista no momento do `CREATE TABLE`; a chave resolve-se quando inseres ou apagas. Verifiquei-o a correr esta migração com `PRAGMA foreign_keys = ON`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "10. O ecrã relacional" },
		{
			type: "paragraph",
			text: "A consulta central é `db.query.usersTable.findMany({ with: { tasks: true } })`: devolve cada utilizador com um array `tasks` dentro. O resto é CRUD sobre essas tarefas.",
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
      .catch((e) => setError(e instanceof Error ? e.message : 'Não foi possível carregar os utilizadores'))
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
      setError(e instanceof Error ? e.message : 'Não foi possível criar a tarefa');
    }
  }

  async function toggleTask(task: Task) {
    try {
      await db.update(tasks).set({ completed: !task.completed }).where(eq(tasks.id, task.id));
      await loadUsers();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível atualizar a tarefa');
    }
  }

  async function deleteTask(id: number) {
    try {
      await db.delete(tasks).where(eq(tasks.id, id));
      await loadUsers();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível apagar a tarefa');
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
      setError(e instanceof Error ? e.message : 'Não foi possível apagar o utilizador');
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
      <Text style={styles.title}>Utilizadores e tarefas</Text>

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
              placeholder={\`Nova tarefa para \${selected.name}\`}
              value={draft}
              onChangeText={setDraft}
              onSubmitEditing={addTask}
              returnKeyType="done"
            />
            <Pressable style={styles.addButton} onPress={addTask}>
              <Text style={styles.addButtonText}>Adicionar</Text>
            </Pressable>
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          {selected.tasks.length === 0 ? (
            <Text style={styles.empty}>Este utilizador não tem tarefas.</Text>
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
                  <Text style={styles.deleteText}>Apagar</Text>
                </Pressable>
              </View>
            ))
          )}

          <Pressable style={styles.deleteUser} onPress={() => deleteUser(selected.id)}>
            <Text style={styles.deleteUserText}>Apagar {selected.name} e as suas tarefas</Text>
          </Pressable>
        </>
      ) : (
        <Text style={styles.empty}>Não há utilizadores. Volta a semear a base.</Text>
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

		{ type: "subtitle", text: "11. A transação: porque é que o callback é síncrono" },
		{
			type: "paragraph",
			text: "Apagar um utilizador com as suas tarefas tem de ser atómico: ou se apagam as duas coisas, ou não se apaga nada. Se apagares o utilizador primeiro, a chave estrangeira impede-o porque ainda tem tarefas. Se apagares as tarefas e depois o utilizador, e algo falhar a meio, ficas com um utilizador sem tarefas. A transação evita os dois problemas.",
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
			text: "Este callback é **síncrono** e cada query termina em `.run()`. Não o tornes `async` com `await` dentro: com `expo-sqlite`, `transaction()` executa o callback e faz COMMIT ao voltar, por isso um `await` interno deixa o COMMIT antes de as consultas resolverem e a transação não protege nada.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "12. Correr a app" },
		{
			type: "code",
			language: "bash",
			code: "bun expo start --clear",
		},
		{
			type: "paragraph",
			text: "O `--clear` é necessário na primeira vez porque alteraste o `metro.config.js` e o `babel.config.js`. Testa no simulador, no emulador ou num dispositivo físico.",
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Se vires `FOREIGN KEY constraint failed` ao inserir uma tarefa, confirma que o `userId` existe e que o `PRAGMA foreign_keys = ON` está no `db/index.ts`. Se vires `Erro de migração: Failed to run query \"CREATE TABLE ...\"`, a base ficou de uma execução anterior: desinstala a app e volta a arrancar.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "13. Boas práticas que aplicaste" },
		{
			type: "list",
			items: [
				"**Relações declaradas à parte**: `relations` não toca no SQL; ativa o `with` em TypeScript.",
				"**Chave estrangeira real**: `references(() => usersTable.id)` mais `PRAGMA foreign_keys = ON`.",
				"**Seed idempotente**: só insere se a tabela estiver vazia.",
				"**IDs sem valores fixos**: `.returning()` dá-te os `id` gerados.",
				"**Transação atómica**: apagar utilizador e tarefas num só passo, com callback síncrono.",
				"**Erros visíveis**: o ecrã mostra a mensagem, não só a consola.",
				"**Uma única ligação**: `db/index.ts` centraliza a base e o PRAGMA.",
				"**Migrações versionadas**: `drizzle/` vai para o Git.",
			],
		},
		{ type: "divider" },

		{ type: "heading", text: "Testa os teus conhecimentos!" },
		{
			type: "quiz",
			questions: [
				{
					question: "O que faz `with: { tasks: true }` em `db.query.usersTable.findMany(...)`?",
					options: [
						"Filtra os utilizadores que têm pelo menos uma tarefa.",
						"Traz cada utilizador junto com as suas tarefas relacionadas.",
						"Cria a tabela `tasks` automaticamente.",
						"Ativa as chaves estrangeiras.",
					],
					correctAnswer: 1,
				},
				{
					question: "Porque é preciso `PRAGMA foreign_keys = ON`?",
					options: [
						"Porque o SQLite traz a verificação de chaves estrangeiras desligada por omissão.",
						"Porque o Drizzle não gera as chaves estrangeiras sem esse PRAGMA.",
						"Porque sem ele a tabela `tasks` não é criada.",
						"Porque é obrigatório para usar `relations`.",
					],
					correctAnswer: 0,
				},
				{
					question:
						"Porque é que a transação usa um callback síncrono com `.run()` em vez de `async`/`await`?",
					options: [
						"Porque `db.transaction` não aceita funções async em TypeScript.",
						"Porque com `expo-sqlite` o COMMIT acontece ao voltar do callback, antes de um `await` interno resolver.",
						"Porque `.run()` é mais rápido do que `await`.",
						"Porque as transações só funcionam com SQLite em modo WAL.",
					],
					correctAnswer: 1,
				},
				{
					question: "O que faz o seed idempotente deste projeto?",
					options: [
						"Apaga todas as tabelas e volta a criá-las.",
						"Insere os dados só se a tabela de utilizadores estiver vazia.",
						"Insere dados cada vez que a app arranca.",
						"Atualiza os utilizadores existentes com novos emails.",
					],
					correctAnswer: 1,
				},
			],
		},
	],
};
