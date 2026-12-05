import type { CurriculumTopic } from "../../../../types/types";

export const conference20: CurriculumTopic = {
	id: "conf-20",
	title: "Conf. 20: Esquemas Drizzle II",
	content: [
		{ type: "heading", text: "Definição de Esquemas com Drizzle ORM II" },
		{
			type: "paragraph",
			text: "Objetivo: aprofundar o esquema. Restrições de coluna, valores por defeito, relações entre tabelas e tipos `enum`. Tudo sobre a base da conferência 18, para que a estrutura de dados aguente dados reais.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "1. Restrições de coluna: `notNull` e `unique`" },
		{
			type: "paragraph",
			text: "Uma coluna sem restrições aceita `NULL` e valores repetidos. Para a maioria dos dados de uma app isso não serve: o email de um utilizador não pode faltar nem repetir-se. É aí que entram as restrições.",
		},
		{
			type: "list",
			items: [
				"**`.notNull()`**: a coluna não pode ficar em `NULL`. É o que torna um campo obrigatório.",
				"**`.unique()`**: não pode haver duas linhas com o mesmo valor nessa coluna.",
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
			text: "O `.unique()` gera um índice único, e no SQLite os `NULL` não colidem entre si: podes ter mil linhas com `email` em `NULL` e o índice aceita-as. Se o campo é obrigatório, `.notNull()` e `.unique()` vão juntos, como em `email`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "2. Valores por defeito: `default`" },
		{
			type: "paragraph",
			text: "O `.default()` define que valor se guarda quando o `INSERT` não o especifica. Serve para estados iniciais e datas de criação. Mas há três formas de o dar, e não são equivalentes:",
		},
		{
			type: "list",
			items: [
				"**Valor fixo**: `.default('media')`. Fica escrito no SQL da migração.",
				"**Expressão SQL**: um default escrito com `sql` e `CURRENT_TIMESTAMP`. É o SQLite que o avalia em cada inserção.",
				"**Função de JavaScript**: `.$defaultFn(() => new Date().toISOString())`. É o Drizzle que a avalia no cliente, ao inserir a partir da tua app. **Não aparece na migração.**",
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
			text: "Não escrevas `.default(new Date().toISOString())`. Essa expressão é avaliada **uma única vez, quando o módulo é carregado**, e esse timestamp fica congelado como defeito para sempre: todas as linhas nascem com a mesma data. Para uma data dinâmica usa um default com `sql` e `CURRENT_TIMESTAMP`, ou `$defaultFn`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "3. Relações one-to-many" },
		{
			type: "paragraph",
			text: "Um utilizador pode ter muitas tarefas, e cada tarefa pertence a um único utilizador. Na base isso representa-se com uma **chave estrangeira** em `tasks` que aponta para o `id` de `users_table`.",
		},
		{
			type: "code",
			language: "typescript",
			code: `export const tasks = sqliteTable('tasks', {
  // ... as colunas da secção anterior
  userId: integer('user_id').notNull().references(() => usersTable.id),
});`,
		},
		{
			type: "paragraph",
			text: "Isso chega para o SQL. Para que o Drizzle saiba navegar a relação em TypeScript, declara-se à parte com `relations`, fora das tabelas:",
		},
		{
			type: "code",
			language: "typescript",
			code: `import { relations } from 'drizzle-orm';

// Um utilizador tem muitas tarefas
export const usersRelations = relations(usersTable, ({ many }) => ({
  tasks: many(tasks),
}));

// Uma tarefa pertence a um utilizador
export const tasksRelations = relations(tasks, ({ one }) => ({
  userId: one(usersTable, {
    fields: [tasks.userId],
    references: [usersTable.id],
  }),
}));`,
		},
		{
			type: "paragraph",
			text: "Repara nos três nomes, que não são a mesma coisa: `userId` é a **coluna** (a chave estrangeira) dentro de `tasks`; `user` é o **alias da relação** que escolhes tu, e é o que usas nas consultas; `usersTable` é a tabela de destino. O alias podia chamar-se `author` ou `owner` e funcionaria igual. O que não se negocia é `fields` e `references`: têm de apontar para as colunas reais.",
		},
		{
			type: "callout",
			alertType: "info",
			text: 'O `relations` não toca na estrutura da base: não acrescenta colunas nem chaves. Só ensina ao Drizzle como unir as tabelas, para que possas pedir "um utilizador com todas as suas tarefas" sem escrever o `JOIN` à mão.',
		},
		{
			type: "paragraph",
			text: "Falta um passo para que tudo isto sirva: abre o `db/index.ts` que criaste na conferência 18 e acrescenta-lhe duas coisas. Primeiro, o import do esquema e o segundo argumento do `drizzle()`: sem isso, o `db.query` não existe e o TypeScript dá-te `DrizzleTypeError: Seems like the schema generic is missing`. Depois, o `PRAGMA` que ativa as chaves estrangeiras.",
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
			text: "Com o esquema ligado, a relação usa-se com `with`. Por exemplo, todos os utilizadores com as suas tarefas:",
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
			text: "Essa última linha precisa de explicação, porque não é óbvia:",
		},
		{
			type: "list",
			items: [
				"**`expoDb`** é a ligação crua ao SQLite que abriste com `openDatabaseSync`. O `db` é o cliente do Drizzle que a envolve.",
				"**`execSync`** executa SQL e não devolve linhas. É o que usas para DDL e para PRAGMAs. Para ler um valor usarias `getFirstSync`.",
				"**`PRAGMA`** é uma instrução própria do SQLite para ler ou alterar definições internas. Não faz parte do teu esquema e não viaja nas migrações.",
				"**`foreign_keys = ON`** ativa a verificação de chaves estrangeiras, que o SQLite traz desligada por defeito.",
			],
		},
		{
			type: "paragraph",
			text: "Com a verificação ativa, a base rejeita um `INSERT` em `tasks` cujo `user_id` não exista (`FOREIGN KEY constraint failed`), e também rejeita apagar um utilizador que ainda tem tarefas, salvo se definires `ON DELETE CASCADE`. A definição é por ligação: cada `openDatabaseSync` arranca em OFF, e por isso a linha vai logo depois de abrir a base.",
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Sem esta linha, o `references()` é decorativo: o `FOREIGN KEY` fica escrito na tabela, mas o SQLite não o faz cumprir. Podes inserir uma tarefa com um `user_id` que não existe e a base não diz nada.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "4. Tipos `enum`" },
		{
			type: "paragraph",
			text: "Para uma coluna que só aceita um conjunto fixo de valores, o `text` recebe a opção `enum` com os valores permitidos. O TypeScript rejeita qualquer outro texto.",
		},
		{
			type: "code",
			language: "typescript",
			code: `export const tasks = sqliteTable('tasks', {
  // ... as colunas anteriores
  priority: text('priority', { enum: ['baja', 'media', 'alta'] }).notNull().default('media'),
});`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "O `enum` é **só de TypeScript**: não acrescenta um `CHECK` na base. A migração sai `priority text DEFAULT 'media' NOT NULL`, sem restrição, por isso um `INSERT` feito fora do Drizzle pode guardar qualquer texto. Se precisares que a base o rejeite, acrescenta um `CHECK` no SQL ou usa uma tabela de estados com chave estrangeira.",
		},
		{ type: "divider" },

		{ type: "heading", text: "Testa os teus conhecimentos!" },
		{
			type: "quiz",
			questions: [
				{
					question: "Que restrição impede que uma coluna fique em `NULL`?",
					options: [".unique()", ".required()", ".notNull()", ".mandatory()"],
					correctAnswer: 2,
				},
				{
					question:
						"Para estabelecer uma relação em que uma tarefa (`tasks`) pertence a um utilizador (`users_table`), o que se acrescenta à tabela `tasks`?",
					options: [
						"Uma chave primária que referencia users_table",
						"Um array de IDs de utilizador",
						"Uma chave estrangeira (`references`) que aponta para o ID da tabela `users_table`",
						"Uma função `belongsTo`",
					],
					correctAnswer: 2,
				},
				{
					question:
						"Se queres que o TypeScript só aceite 'pendente', 'em_curso' ou 'concluido' numa coluna `status`, o que usarias?",
					options: [
						"Um tipo `integer` com um check",
						"Um tipo `text` com a opção `enum`",
						"Um tipo `blob`",
						"Uma relação a uma tabela de estados",
					],
					correctAnswer: 1,
				},
				{
					question: "A função `relations` do Drizzle usa-se para...",
					options: [
						"Criar as tabelas SQL com chaves estrangeiras.",
						"Informar o ORM sobre as relações entre tabelas para facilitar as consultas.",
						"Validar os dados inseridos.",
						"Criar índices na base de dados.",
					],
					correctAnswer: 1,
				},
			],
		},
	],
};
