import type { CurriculumTopic } from "../../../../types/types";

export const conference22: CurriculumTopic = {
	id: "conf-22",
	title: "Conf. 22: CRUD (Criar e Ler)",
	content: [
		{ type: "heading", text: "Operações CRUD: Criar e Ler Dados" },
		{
			type: "paragraph",
			text: "Objetivo: fazer as duas primeiras operações de CRUD (Create, Read, Update, Delete) sobre a tabela que já tens definida: inserir linhas e consultá-las com o Drizzle ORM.",
		},
		{
			type: "callout",
			alertType: "info",
			text: "Não voltamos a montar a ligação: o `db/index.ts` já ficou pronto na conferência 20, com `drizzle(expoDb, { schema })` e o `PRAGMA foreign_keys = ON`. Aqui importas o `db` e trabalhas. A tabela é `usersTable` (`users_table`), com `name`, `age` e `email`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "1. Criar dados (INSERT)" },
		{
			type: "paragraph",
			text: "Para inserir uma linha usas `db.insert()`. O exemplo vai de um ecrã em `src/app/`, por isso o import sobe dois níveis até `db/`.",
		},
		{
			type: "code",
			language: "typescript",
			code: `// src/app/index.tsx
import { db } from '../../db';
import { usersTable } from '../../db/schema';

async function createUser() {
  try {
    const result = await db
      .insert(usersTable)
      .values({
        name: 'Jane Doe',
        age: 30,
        email: 'jane.doe@example.com',
      })
      .returning();

    console.log('Utilizador criado:', result[0]);
    // { id: 1, name: 'Jane Doe', age: 30, email: 'jane.doe@example.com' }
  } catch (error) {
    console.error('Erro ao criar utilizador:', error);
  }
}`,
		},
		{
			type: "list",
			items: [
				"**`db.insert(usersTable)`**: aponta para a tabela onde queres inserir.",
				"**`.values({ ... })`**: o objeto com os dados. As chaves são as **propriedades** do esquema (`name`, `age`, `email`), não os nomes de coluna SQL.",
				"**`.returning()`**: depois de inserir, devolve a linha completa, incluindo o `id` autogerado.",
			],
		},
		{
			type: "callout",
			alertType: "warning",
			text: "`age` é `notNull` no esquema, por isso é **obrigatório**: se o omitires, o TypeScript marca-o e, em runtime, o `INSERT` falha. Todo o campo que declaraste com `.notNull()` e sem `.default()` tem de vir no `.values()`.",
		},
		{
			type: "callout",
			alertType: "tip",
			text: "O `.returning()` funciona porque o SQLite o suporta desde a versão 3.35, e o `expo-sqlite` traz uma versão moderna. Sem ele, terias de fazer um `select` à parte para conhecer o `id` que se gerou.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "2. Inserir várias linhas de uma vez" },
		{
			type: "paragraph",
			text: "O `.values()` também aceita um array. É a forma de inserir um lote numa só instrução:",
		},
		{
			type: "code",
			language: "typescript",
			code: `await db.insert(usersTable).values([
  { name: 'Lucía', age: 28, email: 'lucia@example.com' },
  { name: 'Mateo', age: 34, email: 'mateo@example.com' },
]);`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "É uma só instrução: se uma linha violar uma restrição, falha **todo** o lote. Por exemplo, `email` tem um índice `unique`; se repetires um, o `INSERT` completo é rejeitado com `UNIQUE constraint failed`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "3. Ler dados (SELECT)" },
		{
			type: "paragraph",
			text: "Para ler usas `db.select()`. Sem colunas explícitas, traz todas (`SELECT *`).",
		},
		{
			type: "code",
			language: "typescript",
			code: `import { eq } from 'drizzle-orm';
import { db } from '../../db';
import { usersTable } from '../../db/schema';

async function getUsers() {
  // 1. Todos os utilizadores
  const allUsers = await db.select().from(usersTable);

  // 2. Um por id
  const userById = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, 1));

  // 3. Um por email
  const byEmail = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, 'jane.doe@example.com'));
}`,
		},
		{
			type: "list",
			items: [
				"**`db.select().from(usersTable)`**: monta `SELECT * FROM users_table`.",
				"**`.where(...)`**: acrescenta a condição, o equivalente ao `WHERE` do SQL.",
				"**`eq(usersTable.id, 1)`**: comparador do Drizzle que significa \"igual a\". Há mais: `gt`, `lt`, `like`, `inArray`, etc.",
			],
		},
		{
			type: "callout",
			alertType: "info",
			text: "O resultado está tipado: `allUsers` é um array de `{ id: number, name: string, age: number, email: string }`, o mesmo tipo que sai de `typeof usersTable.$inferSelect`. Se alterares o esquema, o tipo atualiza-se sozinho.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "4. Ordenar e limitar" },
		{
			type: "paragraph",
			text: "Quase nunca queres \"tudo\": queres o último, ou o primeiro de uma lista. Para isso estão `orderBy` e `limit`.",
		},
		{
			type: "code",
			language: "typescript",
			code: `import { desc } from 'drizzle-orm';

const latest = await db
  .select()
  .from(usersTable)
  .orderBy(desc(usersTable.id))
  .limit(10);`,
		},
		{
			type: "list",
			items: [
				"**`.orderBy(...)`**: ordena por uma coluna. `asc(...)` é ascendente (o default) e `desc(...)` descendente.",
				"**`.limit(n)`**: corta o resultado a `n` linhas. Serve para não trazer a tabela inteira para memória.",
			],
		},
		{ type: "divider" },

		{
			type: "paragraph",
			text: "Com isto já podes criar e ler. Na próxima conferência completamos o CRUD: atualizar e apagar linhas.",
		},
		{ type: "divider" },

		{ type: "heading", text: "Testa os teus conhecimentos!" },
		{
			type: "quiz",
			questions: [
				{
					question:
						"Qual método do Drizzle é utilizado para inserir novas linhas numa tabela?",
					options: ["db.create()", "db.add()", "db.insert()", "db.new()"],
					correctAnswer: 2,
				},
				{
					question:
						"Numa operação de inserção, para que serve o método `.returning()`?",
					options: [
						"Para desfazer a inserção se houver um erro.",
						"Para devolver a linha completa que acabou de ser criada, incluindo o ID.",
						"Para verificar se a inserção foi bem-sucedida.",
						"Para especificar quais colunas inserir.",
					],
					correctAnswer: 1,
				},
				{
					question:
						"Como se obtêm todos os registos de uma tabela chamada `products`?",
					options: [
						"`db.query(products)`",
						"`db.select().from(products)`",
						"`db.getAll(products)`",
						"`db.fetch(products)`",
					],
					correctAnswer: 1,
				},
				{
					question:
						"Para filtrar resultados numa consulta `select`, que método e comparador usarias para encontrar um utilizador onde `email` seja 'test@test.com'?",
					options: [
						".filter(usersTable.email = 'test@test.com')",
						".where(eq(usersTable.email, 'test@test.com'))",
						".find(usersTable.email === 'test@test.com')",
						".where(usersTable.email, 'test@test.com')",
					],
					correctAnswer: 1,
				},
				{
					question: "Qual método ordena os resultados de uma consulta?",
					options: [".orderBy()", ".sort()", ".order()", ".arrange()"],
					correctAnswer: 0,
				},
			],
		},
	],
};
