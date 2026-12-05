import type { CurriculumTopic } from "../../../../types/types";

export const conference19: CurriculumTopic = {
	id: "conf-19",
	title: "Conf. 19: Esquemas Drizzle I",
	content: [
		{ type: "heading", text: "Definição de Esquemas com Drizzle ORM I" },
		{
			type: "paragraph",
			text: "Objetivo: perceber o que é um esquema no Drizzle, como se declara uma tabela coluna a coluna, como funcionam as chaves primárias e que tipos de dados oferece o SQLite. Tudo sobre a tabela que já criaste na conferência anterior.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "1. O que é um esquema?" },
		{
			type: "paragraph",
			text: "Um esquema é o plano da base de dados: que tabelas existem, que colunas tem cada uma, que tipo de dado guarda cada coluna e como se relacionam entre si. No Drizzle esse plano escreve-se em TypeScript, não em SQL.",
		},
		{
			type: "paragraph",
			text: "Na conferência 18 já criaste o primeiro: `db/schema.ts`, o caminho que declara o `drizzle.config.ts`. Agora vamos abri-lo e perceber cada peça.",
		},
		{
			type: "callout",
			alertType: "info",
			text: "O esquema é a única fonte de verdade. Daqui saem duas coisas: os tipos de TypeScript que a tua app usa e o SQL das migrações que o `bun run generate` gera. Se o esquema não muda, não há migração nova.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "2. Anatomia da tabela que já tens" },
		{
			type: "paragraph",
			text: "Este é o conteúdo do teu `db/schema.ts` depois da conferência anterior:",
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
				"**`sqliteTable('users_table', { ... })`**: cria a tabela. O primeiro argumento é o nome que vai ter em SQL; o segundo é o objeto que define as colunas.",
				"**`usersTable`** é o nome que usas em TypeScript; **`'users_table'`** é o que existe na base de dados. São dois nomes distintos de propósito, e és tu que os escolhes.",
				"**`id: integer('id')`**: a propriedade chama-se `id` em TS e a coluna chama-se `id` em SQL. `integer` é o tipo.",
				"**`name: text('name')`** e **`age: integer('age')`**: uma coluna de texto e uma de inteiros. O `.notNull()` torna-as obrigatórias.",
				"**`email: text('email')`**: o `.unique()` impede que duas linhas tenham o mesmo email.",
			],
		},
		{
			type: "callout",
			alertType: "warning",
			text: "O texto é o nome real da coluna: **não há conversão automática** de `camelCase` para `snake_case`. Se queres `full_name` em SQL e `fullName` em TS, escreves à mão: `fullName: text('full_name')`. Se omitires o texto, o Drizzle usa o nome da propriedade tal como está.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "3. Chaves primárias e `autoIncrement`" },
		{
			type: "paragraph",
			text: "Toda a tabela precisa de uma forma de identificar cada linha sem ambiguidade: a **chave primária** (`primaryKey`). Em `users_table` é o `id`.",
		},
		{
			type: "list",
			items: [
				"**`.primaryKey()`**: marca essa coluna como identificador único da linha. A base rejeita duas linhas com o mesmo valor.",
				"**`{ autoIncrement: true }`**: pede ao SQLite um número novo e consecutivo (1, 2, 3, …) em cada inserção. Não atribuis IDs à mão.",
				"**Só se aplica a uma chave primária de tipo `integer`**: é uma regra do SQLite, não do Drizzle. Com uma PK de texto, o `autoIncrement` não faz sentido.",
			],
		},
		{ type: "divider" },

		{ type: "subtitle", text: "4. Tipos de dados no SQLite" },
		{
			type: "paragraph",
			text: "O SQLite tem quatro tipos de armazenamento reais: `INTEGER`, `REAL`, `TEXT` e `BLOB` (mais `NULL`). O Drizzle dá-te um construtor para cada um e acrescenta `numeric`, que usa a afinidade `NUMERIC` do SQLite para guardar números de precisão arbitrária. Esta tabela de exemplo usa todos:",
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
				"**`text`**: cadeias de texto. Também datas em formato ISO (`text('created_at')`).",
				"**`integer`**: números inteiros. Com `mode: 'timestamp'` guarda datas como inteiros; com `mode: 'boolean'` guarda `true`/`false` como 1/0.",
				"**`real`**: números com casas decimais. É o tipo para um preço como `19.99`.",
				"**`blob`**: dados binários (uma imagem pequena, um ficheiro cifrado). Pouco frequente no dia a dia.",
				"**`numeric`**: precisão arbitrária; o Drizzle expõe-no como `string` para não perder dígitos.",
			],
		},
		{
			type: "callout",
			alertType: "warning",
			text: "**Não existe `boolean` em `drizzle-orm/sqlite-core`.** O SQLite não tem tipo booleano: guarda 0 ou 1. Se escreveres `import { boolean } from 'drizzle-orm/sqlite-core'`, o TypeScript dá-te `TS2305: Module has no exported member 'boolean'`. A forma correta é `integer('is_available', { mode: 'boolean' })`: na base é um inteiro, no TypeScript é um `boolean`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "5. Tipos que saem do esquema" },
		{
			type: "paragraph",
			text: "Não precisas de escrever as interfaces das tuas linhas à mão. Cada tabela traz dois tipos inferidos:",
		},
		{
			type: "code",
			language: "typescript",
			code: `// src/app/index.tsx
import { usersTable } from '../../db/schema';

// O que devolve um SELECT: todas as colunas
type User = typeof usersTable.$inferSelect;

// O que aceita um INSERT: sem as colunas que se geram sozinhas
type NewUser = typeof usersTable.$inferInsert;`,
		},
		{
			type: "paragraph",
			text: "`$inferSelect` é o que usaste em `src/app/index.tsx` na conferência 18 para tipar a lista de utilizadores. Se alterares uma coluna do esquema, estes tipos mudam sozinhos e o TypeScript assinala-te onde se rompe.",
		},
		{ type: "divider" },

		{ type: "heading", text: "Testa os teus conhecimentos!" },
		{
			type: "quiz",
			questions: [
				{
					question:
						"Em que ficheiro se definem as tabelas da base de dados ao usar o Drizzle?",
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
						"Que função do Drizzle se usa para definir uma nova tabela num esquema de SQLite?",
					options: ["createTable", "defineTable", "sqliteTable", "table"],
					correctAnswer: 2,
				},
				{
					question:
						"Para criar uma coluna de ID que é gerada automaticamente a cada nova linha, que configuração se utiliza?",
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
						"Se precisares de armazenar um preço como 19.99, que tipo de dado do Drizzle para SQLite é o mais adequado?",
					options: ["integer", "text", "numeric", "real"],
					correctAnswer: 3,
				},
			],
		},
	],
};
