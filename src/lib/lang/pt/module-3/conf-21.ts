import type { CurriculumTopic } from "../../../../types/types";

export const conference21: CurriculumTopic = {
	id: "conf-21",
	title: "Conf. 21: Migrações",
	content: [
		{ type: "heading", text: "Evolução do Esquema com Migrações" },
		{
			type: "paragraph",
			text: "Objetivo: entender o que acontece quando o esquema muda **depois** da primeira migração, com dados reais já guardados no dispositivo. Na conferência 18 criaste a migração inicial sobre uma base vazia; aqui vemos como evolui sem perder o que o utilizador já tem.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "1. O esquema muda; os dados não se podem perder" },
		{
			type: "paragraph",
			text: "Imagina que a tua app já está publicada e milhares de utilizadores têm dados. Agora queres acrescentar uma coluna a `users_table`. Não podes apagar a base e começar de novo: perderias tudo. Também não podes mexer na base à mão em cada telefone. A migração resolve exatamente isso.",
		},
		{
			type: "paragraph",
			text: "Uma migração é um passo ordenado de uma versão do esquema para a seguinte. O `drizzle-kit` **gera-a** na tua máquina; o `useMigrations` **aplica-a** no dispositivo ao arrancar. Esse circuito já o montaste na 18.",
		},
		{
			type: "callout",
			alertType: "info",
			text: "Não repetimos o da 18: `driver: 'expo'` em `drizzle.config.ts`, `metro.config.js` e `babel.config.js` para ler os `.sql`, e `useMigrations` em `src/app/_layout.tsx` já estão feitos. Esta conferência é sobre o que acontece quando o esquema **muda**.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "2. A segunda migração: `bun run generate`" },
		{
			type: "paragraph",
			text: "Supõe que queres acrescentar `age` a `users_table`. Primeiro editas o esquema:",
		},
		{
			type: "code",
			language: "typescript",
			code: `// db/schema.ts
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const usersTable = sqliteTable('users_table', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  age: integer('age').notNull().default(0), // <-- nova coluna
  email: text('email').notNull().unique(),
});`,
		},
		{
			type: "paragraph",
			text: "Depois corres o script que criaste na 18:",
		},
		{ type: "code", language: "bash", code: "bun run generate" },
		{
			type: "paragraph",
			text: "O Drizzle Kit compara o teu `schema.ts` com o último estado que guardou em `drizzle/meta/` e escreve um ficheiro novo, `0001_xxx.sql`, só com a alteração. Para este caso, o conteúdo é exatamente:",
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
			text: "O sufixo `xxx` do nome é aleatório, mas o **número** não: `0000`, `0001`, `0002` marcam a ordem. Nunca renomeies nem reordenes esses ficheiros: a ordem é o que garante que as migrações se aplicam em sequência.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "3. O que gera cada tipo de alteração" },
		{
			type: "paragraph",
			text: "Nem todas as alterações produzem o mesmo SQL, e convém saber qual te vai calhar:",
		},
		{
			type: "list",
			items: [
				"**Acrescentar uma coluna**: `ALTER TABLE ... ADD ...`. Simples.",
				"**Apagar uma coluna**: `ALTER TABLE ... DROP COLUMN ...`. Simples, mas **perde os dados** dessa coluna.",
				"**Mudar o tipo ou uma restrição**: o SQLite não suporta `ALTER COLUMN`, por isso o Drizzle Kit **recria a tabela** completa.",
			],
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Acrescentar uma coluna `notNull` **sem default** falha se a tabela já tiver linhas: o SQLite devolve `Cannot add a NOT NULL column with default value NULL`. Se a coluna é obrigatória, dá-lhe um `.default(...)` ou torna-a nullable. Por isso no exemplo `age` leva `.default(0)`.",
		},
		{
			type: "paragraph",
			text: "Apagar uma coluna sai assim tão curto, e é irreversível para os dados que tinha:",
		},
		{
			type: "code",
			language: "sql",
			code: `-- drizzle/0002_xxx.sql
ALTER TABLE \`users_table\` DROP COLUMN \`name\`;`,
		},
		{
			type: "paragraph",
			text: "Uma mudança de tipo, em contrapartida, gera uma recriação. Se passares `age` de `integer` para `text`, o ficheiro traz todo este bloco:",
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
			text: "Lê esse bloco com atenção: cria `__new_users_table`, copia as linhas com `INSERT ... SELECT`, apaga a velha, renomeia a nova e recria o índice. E copia **só as colunas que aparecem no `SELECT`**. Se acrescentares uma coluna à mão no esquema e não regenerares, a recriação pode deixá-la de fora. Por isso o passo de rever o SQL gerado não é opcional.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "4. O histórico: como sabe que migração já correu" },
		{
			type: "paragraph",
			text: "Na tua máquina, `drizzle/meta/_journal.json` guarda o índice ordenado de migrações, cada uma com um `when` (um timestamp). Esse journal viaja empacotado em `drizzle/migrations.js`.",
		},
		{
			type: "paragraph",
			text: "No dispositivo, o Drizzle mantém uma tabela própria, `__drizzle_migrations`, com `id`, `hash` e `created_at`. Ao arrancar, o `useMigrations` lê o último `created_at`, compara-o com o `when` do journal e executa **só as migrações mais novas** que esse valor. As que já correram não se repetem.",
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Por isso **nunca edites nem apagues uma migração que já foi publicada**: já correu nos telefones e o journal não a vai voltar a executar, portanto a tua alteração não chega a ninguém. Se te enganaste, acrescenta uma migração nova que corrija o estado.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "5. `generate` sim, `push` não" },
		{
			type: "paragraph",
			text: "Na documentação web do Drizzle vais ver `drizzle-kit push`, que empurra o esquema direto para uma base viva. No Expo isso é impossível: a base está no dispositivo e o Kit não tem forma de lá chegar. O comando simplesmente recusa:",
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
			text: "Se um tutorial te diz para correr `push` num projeto Expo, esse tutorial não é para este stack. Aqui o único caminho é `generate` + `useMigrations`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "6. O ciclo completo" },
		{
			type: "paragraph",
			text: "Quando o esquema muda, a ordem é sempre a mesma:",
		},
		{
			type: "list",
			items: [
				"Editas `db/schema.ts`.",
				"Corres `bun run generate`.",
				"Revês o `.sql` gerado, sobretudo se houver `DROP` ou uma recriação de tabela.",
				"Fazes commit da pasta `drizzle/` junto com a alteração do esquema.",
				"A app aplica o pendente ao arrancar, com `useMigrations`.",
			],
		},
		{ type: "divider" },

		{ type: "heading", text: "Testa os teus conhecimentos!" },
		{
			type: "quiz",
			questions: [
				{
					question:
						"Qual é o propósito principal de uma migração de base de dados?",
					options: [
						"Fazer uma cópia de segurança dos dados.",
						"Atualizar o esquema da base de dados de forma segura sem perder dados.",
						"Popular a base de dados com dados de teste.",
						"Otimizar as consultas SQL.",
					],
					correctAnswer: 1,
				},
				{
					question:
						"Qual comando do Drizzle Kit é utilizado para criar um ficheiro de migração SQL com base nas alterações do esquema?",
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
						"Numa aplicação Expo, quando e como as migrações são aplicadas à base de dados do utilizador?",
					options: [
						"Manualmente pelo utilizador nas configurações.",
						"São aplicadas em tempo de execução ao iniciar a app, usando o hook `useMigrations`.",
						"Automaticamente ao compilar a app.",
						"Não são aplicadas em produção, apenas em desenvolvimento.",
					],
					correctAnswer: 1,
				},
				{
					question:
						"O que devolve o hook `useMigrations` enquanto as migrações estão a ser aplicadas?",
					options: [
						"`{ success: false }`",
						"`{ success: true }`",
						"`{ success: false, error: 'pending' }`",
						"Não devolve nada até terminar.",
					],
					correctAnswer: 0,
				},
				{
					question:
						"Se alterares o tipo de uma coluna existente, o que gera o Drizzle Kit?",
					options: [
						"Um `ALTER TABLE ... ALTER COLUMN`.",
						"Uma recriação da tabela: cria uma nova, copia os dados, apaga a velha e renomeia-a.",
						"Nada, o SQLite fá-lo sozinho.",
						"Um `DROP TABLE` e um `CREATE TABLE` sem copiar dados.",
					],
					correctAnswer: 1,
				},
			],
		},
	],
};
