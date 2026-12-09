import type { CurriculumTopic } from "../../../../types/types";

export const conference25: CurriculumTopic = {
	id: "conf-25",
	title: "Conf. 25: Projeto Integrador — CRUD Completo",
	content: [
		{ type: "heading", text: "Projeto Integrador: App de Tarefas com CRUD Completo" },
		{
			type: "paragraph",
			text: "Objetivo: construir de raiz, num projeto novo, uma app de tarefas que faz as quatro operações de um CRUD: criar, ler, atualizar e apagar. Todos os ficheiros vão completos, por isso podes copiar e colar sem adivinhar nada. No fim tens uma app que corre e guarda dados no dispositivo.",
		},
		{
			type: "callout",
			alertType: "info",
			text: "Porquê um projeto novo? Até aqui trabalhastes sobre a app do curso, acrescentando peças uma a uma. Um integrador isolado obriga-te a montar o arranque completo —dependências, configuração, migrações e ecrã— e a ver como encaixam. Se preferires fazê-lo sobre a tua app existente, os ficheiros são os mesmos.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "1. O que vais construir" },
		{
			type: "list",
			items: [
				"**Criar**: escreves uma tarefa e ela é guardada no SQLite.",
				"**Ler**: a lista é carregada da base ao abrir o ecrã.",
				"**Atualizar**: tocas no círculo e a tarefa passa a concluída.",
				"**Apagar**: o botão `Apagar` elimina a linha.",
				"**Extras**: contador de pendentes, estado vazio, estado de carregamento e mensagens de erro.",
			],
		},
		{ type: "divider" },

		{ type: "subtitle", text: "2. Criar o projeto e instalar dependências" },
		{
			type: "paragraph",
			text: "Com o Bun o comando é `bun create expo`, não `bunx create-expo-app`.",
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
			text: "O `^` instala a linha `0.45.x` do `drizzle-orm` e deixa os patches atualizarem-se, mas **não salta para `1.0`**. Nesse salto mudou a API de relações e este projeto deixa de compilar.",
		},
		{
			type: "callout",
			alertType: "tip",
			text: "Se a plantilla trouxer ecrãs de exemplo (`explore.tsx`, uma pasta `(tabs)`), apaga-os: não os vais usar e só acrescentam ruído.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "3. A estrutura final" },
		{
			type: "code",
			language: "text",
			code: `📦 tasks-app
 ├ 📂 db
 │  ├ 📜 index.ts          ← ligação SQLite + Drizzle + change listener
 │  └ 📜 schema.ts         ← a tabela tasks
 ├ 📂 drizzle              ← gerado pelo drizzle-kit
 ├ 📂 src
 │  └ 📂 app
 │     ├ 📜 _layout.tsx    ← aplica as migrações
 │     └ 📜 index.tsx      ← o ecrã CRUD
 ├ 📜 babel.config.js      ← crias tu
 ├ 📜 drizzle.config.ts    ← crias tu
 ├ 📜 metro.config.js      ← crias tu
 └ 📜 package.json`,
		},
		{
			type: "callout",
			alertType: "info",
			text: "Consoante a versão da plantilla, a pasta de rotas pode chamar-se `src/app` ou `app`. Este projeto usa `src/app`. Se te calhou `app`, move os ficheiros para lá e troca `../../db` por `../db`, e `../../drizzle/migrations` por `../drizzle/migrations`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "4. Configurar o Drizzle Kit" },
		{
			type: "paragraph",
			text: "O `drizzle.config.ts` diz ao Drizzle Kit onde está o esquema e onde escrever as migrações. `driver: 'expo'` é obrigatório: a base vive no dispositivo, não no teu disco.",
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

		{ type: "subtitle", text: "5. Configurar o Metro e o Babel" },
		{
			type: "paragraph",
			text: "O Metro não reconhece os `.sql` e o Babel não sabe convertê-los em strings. Sem estes dois ficheiros, o import de `drizzle/migrations` falha no bundler.",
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
			text: "O ficheiro tem de se chamar `babel.config.js`, não `.ts`: o Babel ignora os `.ts` em silêncio. E não te esqueças de `presets: ['babel-preset-expo']`, ou perdes toda a configuração do Expo.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "6. O esquema" },
		{
			type: "paragraph",
			text: "Uma só tabela, quatro colunas. O esquema é a fonte de verdade: daqui saem o SQL da migração e os tipos de TypeScript.",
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
				"**`integer('completed', { mode: 'boolean' })`**: o SQLite não tem um tipo boolean. Guarda `0` e `1`, e `mode: 'boolean'` faz com que o Drizzle te devolva `true`/`false`. Atenção: `boolean()` não existe em `drizzle-orm/sqlite-core`.",
				"**`default(sql\\`(CURRENT_TIMESTAMP)\\`)`**: a data é avaliada pelo SQLite em cada `INSERT`. Se escreveres `default(new Date().toISOString())`, essa data congela-se ao carregar o módulo e todas as linhas nascem iguais.",
				"**`$inferSelect` / `$inferInsert`**: os tipos saem do esquema. Não escrevas uma interface `Task` à mão que depois se dessincroniza.",
			],
		},
		{ type: "divider" },

		{ type: "subtitle", text: "7. A ligação" },
		{
			type: "paragraph",
			text: "Um único módulo abre a base e cria o cliente. `expoDb` é a ligação crua do `expo-sqlite`; `db` é o cliente do Drizzle que a envolve. Passamos-lhe `schema` para que `db.query` esteja disponível e tipado.",
		},
		{
			type: "code",
			language: "typescript",
			code: `// db/index.ts
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as SQLite from 'expo-sqlite';
import * as schema from './schema';

export const expoDb = SQLite.openDatabaseSync('tasks-app.db', {
  // sem isto, o useLiveQuery nunca volta a executar
  enableChangeListener: true,
});
export const db = drizzle(expoDb, { schema });`,
		},
		{
			type: "callout",
			alertType: "tip",
			text: "`enableChangeListener: true` é a linha que faz o `useLiveQuery` funcionar. Sem ela, o `expo-sqlite` abre a base sem emitir notificações de mudança, o hook não recebe aviso nenhum e a lista **nunca volta a renderizar**: o `INSERT` fica gravado no disco, mas o ecrã continua a mostrar o mesmo até reiniciares a app. O nome é literal, está a escutar alterações da base para avisar a consulta.",
		},
		{
			type: "callout",
			alertType: "info",
			text: "Este projeto não tem chaves estrangeiras, por isso não é preciso `PRAGMA foreign_keys = ON`. Na conferência 20 precisavas dele porque `tasks` apontava para `users_table`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "8. Aplicar as migrações no layout" },
		{
			type: "paragraph",
			text: "No Expo Router não há `App.tsx`: o entry é `expo-router/entry` e renderiza `src/app/_layout.tsx`. É aí que vão as migrações. O `<Stack />` só é renderizado quando terminam, para que nenhum ecrã consulte uma tabela que ainda não existe.",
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
        <Text>Erro de migração: {error.message}</Text>
      </View>
    );
  }

  if (!success) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text>A aplicar migrações...</Text>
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
			text: "Acrescenta o script no `package.json`, dentro de `scripts`, sem apagar os que já existem:",
		},
		{
			type: "code",
			language: "json",
			code: `"generate": "drizzle-kit generate"`,
		},
		{
			type: "paragraph",
			text: "E corre a geração uma única vez:",
		},
		{ type: "code", language: "bash", code: "bun run generate" },
		{
			type: "paragraph",
			text: "O Drizzle Kit cria `drizzle/` com um `.sql` e um `migrations.js`. Para este esquema, o `.sql` é exatamente este:",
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
			text: "Versiona a pasta `drizzle/` no Git: faz parte da tua app. O `.sql` não leva `IF NOT EXISTS` de propósito, porque uma migração aplica-se uma única vez. Se a base ficou de uma execução anterior e a migração não figura como aplicada, o `CREATE TABLE` choca. Em desenvolvimento, a saída limpa é desinstalar a app (ou apagar os seus dados) e voltar a arrancar.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "10. O ecrã CRUD" },
		{
			type: "paragraph",
			text: "Este ficheiro é o coração do projeto. Cada função corresponde a uma operação do CRUD e todas passam pelo cliente `db`. A leitura não a fazes tu: faz-a o `useLiveQuery`, que volta a executar a consulta cada vez que a tabela muda.",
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
      setError(e instanceof Error ? e.message : 'Não foi possível criar a tarefa');
    }
  }

  async function toggleTask(task: Task) {
    try {
      await db.update(tasks).set({ completed: !task.completed }).where(eq(tasks.id, task.id));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível atualizar a tarefa');
    }
  }

  async function deleteTask(id: number) {
    try {
      await db.delete(tasks).where(eq(tasks.id, id));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível apagar a tarefa');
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
        {pending} pendente{pending === 1 ? '' : 's'} de {items.length}
      </Text>

      <View style={styles.row}>
        <TextInput
          style={styles.input}
          placeholder="Escreve uma nova tarefa..."
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={addTask}
          returnKeyType="done"
        />
        <Pressable style={styles.addButton} onPress={addTask}>
          <Text style={styles.addButtonText}>Adicionar</Text>
        </Pressable>
      </View>

      {displayedError ? <Text style={styles.error}>{displayedError}</Text> : null}

      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>Não há tarefas. Cria a primeira!</Text>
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
              <Text style={styles.deleteText}>Apagar</Text>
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
				"**Criar**: `addTask` valida com `trim()` e faz `db.insert(tasks).values({ description })`. `completed` e `createdAt` são preenchidos pelos defaults.",
				"**Ler**: `useLiveQuery(db.select().from(tasks).orderBy(desc(tasks.id)))` devolve `{ data, error, updatedAt }` e volta a correr a consulta sozinho cada vez que a tabela muda. Não é preciso `loadTasks()` nem voltar a buscar depois de escrever.",
				"**Atualizar**: `toggleTask` faz `db.update(tasks).set({ completed: !task.completed }).where(...)`.",
				"**Apagar**: `deleteTask` faz `db.delete(tasks).where(eq(tasks.id, id))`.",
			],
		},
		{ type: "divider" },

		{ type: "subtitle", text: "11. Correr a app" },
		{
			type: "code",
			language: "bash",
			code: "bun expo start --clear",
		},
		{
			type: "paragraph",
			text: "O `--clear` não é opcional na primeira vez: alteraste o `metro.config.js` e o `babel.config.js`, e o Metro guarda cache. Abre a app no simulador, no emulador ou num dispositivo físico. A web não serve para testar `expo-sqlite` com esta configuração.",
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Se vires `Erro de migração: Failed to run query \"CREATE TABLE ...\"`, a tabela já existe mas a migração não figura como aplicada. Desinstala a app do simulador/emulador (ou apaga os seus dados) e volta a arrancar. Não edites o `.sql` à mão para tapar o erro.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "12. Boas práticas que aplicaste" },
		{
			type: "list",
			items: [
				"**O esquema é a única fonte de verdade**: os tipos `Task` e `NewTask` saem dele com `$inferSelect` e `$inferInsert`.",
				"**O tipo correto para um boolean no SQLite**: `integer({ mode: 'boolean' })`, não um `boolean()` inexistente.",
				"**Defaults em SQL**: `CURRENT_TIMESTAMP` é avaliado pela base em cada inserção, não pelo JavaScript uma única vez.",
				"**Validação antes de escrever**: `trim()` e saída antecipada se o campo estiver vazio.",
				"**Erros visíveis**: são mostrados no ecrã, não só em `console.log`.",
				"**Listas com chave estável**: `keyExtractor` usa o `id` da linha.",
				"**Estilos tipados e organizados**: `StyleSheet.create` num único bloco no fim.",
				"**Migrações versionadas**: a pasta `drizzle/` vai para o Git com o resto do código.",
				"**Consultas reativas**: `useLiveQuery` mais `enableChangeListener: true` na ligação fazem o ecrã atualizar-se sozinho depois de cada escrita. Se te faltar essa opção, a base muda e a lista não.",
				"**Uma única ligação**: `db/index.ts` centraliza a base para toda a app.",
			],
		},
		{
			type: "callout",
			alertType: "tip",
			text: "Desafio opcional: acrescenta a edição do texto de uma tarefa. Reutiliza o input de cima com um estado `editingId` e, ao guardar, faz `db.update(tasks).set({ description }).where(eq(tasks.id, editingId))`. É o mesmo padrão de `toggleTask`, aplicado a outra coluna.",
		},
		{ type: "divider" },

		{ type: "heading", text: "Testa os teus conhecimentos!" },
		{
			type: "quiz",
			questions: [
				{
					question: "Que operação do CRUD executa `db.insert(tasks).values({ description })`?",
					options: ["Ler", "Criar", "Atualizar", "Apagar"],
					correctAnswer: 1,
				},
				{
					question:
						"Porque é que `completed` se declara com `integer('completed', { mode: 'boolean' })`?",
					options: [
						"Porque o SQLite não tem um tipo boolean nativo: guarda 0/1 e o Drizzle expõe-no como boolean.",
						"Porque `boolean()` é mais lento em React Native.",
						"Porque `integer` aceita texto e `boolean` não.",
						"Porque o Drizzle não suporta colunas boolean no SQLite.",
					],
					correctAnswer: 0,
				},
				{
					question: "Onde são aplicadas as migrações ao arrancar a app?",
					options: [
						"No `drizzle.config.ts`, com `driver: 'expo'`.",
						"No `package.json`, com o script `generate`.",
						"Em `src/app/_layout.tsx`, com `useMigrations`.",
						"No `metro.config.js`, ao registar a extensão `.sql`.",
					],
					correctAnswer: 2,
				},
				{
					question: "O que devolve `db.select().from(tasks)`?",
					options: [
						"Uma string com o SQL gerado.",
						"Um array de linhas tipadas segundo o esquema.",
						"Um booleano que indica se a consulta funcionou.",
						"A ligação crua do `expo-sqlite`.",
					],
					correctAnswer: 1,
				},
			],
		},
	],
};
