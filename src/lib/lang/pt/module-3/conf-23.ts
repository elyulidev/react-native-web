import type { CurriculumTopic } from "../../../../types/types";

export const conference23: CurriculumTopic = {
	id: "conf-23",
	title: "Conf. 23: CRUD (Atualizar e Eliminar)",
	content: [
		{ type: "heading", text: "Operações CRUD: Atualizar e Eliminar Dados" },
		{
			type: "paragraph",
			text: "Objetivo: completar o ciclo CRUD. Já sabes inserir e ler; agora vais modificar linhas existentes com `db.update()` e eliminá-las com `db.delete()`. Fecho com transações, para que várias operações se guardem todas ou nenhuma.",
		},
		{
			type: "callout",
			alertType: "info",
			text: "Continuamos com as tabelas da conferência 20: `usersTable` (`users_table`) e `tasks`, com a coluna `userId` que as relaciona. Os exemplos vão de `src/app/`, por isso o import sobe dois níveis: `../../db` e `../../db/schema`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "1. Atualizar dados (UPDATE)" },
		{
			type: "paragraph",
			text: "Para modificar linhas que já existem usas `db.update()`. O padrão é: a tabela, `.set()` com os valores novos e `.where()` com a condição que escolhe que linhas mudam.",
		},
		{
			type: "code",
			language: "typescript",
			code: `// src/app/index.tsx
import { eq } from 'drizzle-orm';
import { db } from '../../db';
import { tasks } from '../../db/schema';

async function toggleTaskCompletion(taskId: number) {
  try {
    const found = await db.select().from(tasks).where(eq(tasks.id, taskId));
    if (found.length === 0) {
      console.log('Tarefa não encontrada');
      return;
    }

    const updated = await db
      .update(tasks)
      .set({ completed: !found[0].completed })
      .where(eq(tasks.id, taskId))
      .returning();

    console.log('Tarefa atualizada:', updated[0]);
  } catch (error) {
    console.error('Erro ao atualizar a tarefa:', error);
  }
}`,
		},
		{
			type: "list",
			items: [
				"**`db.update(tasks)`**: a tabela que vais modificar.",
				"**`.set({ ... })`**: as colunas e os seus valores novos.",
				"**`.where(eq(tasks.id, taskId))`**: **que linhas** se atualizam. Sem `.where()`, atualizas todas.",
				"**`.returning()`**: devolve a linha já atualizada, tal como no `insert`.",
			],
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Sem `.where()` não há erro: o Drizzle atualiza **todas as linhas** da tabela. O `where` não é opcional na prática; é a diferença entre mudar uma tarefa e reescrever a tabela inteira.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "2. Eliminar dados (DELETE)" },
		{
			type: "paragraph",
			text: "Para eliminar linhas usas `db.delete()`. Tal como no `update`, a condição vai no `.where()`.",
		},
		{
			type: "code",
			language: "typescript",
			code: `// src/app/index.tsx
import { eq } from 'drizzle-orm';
import { db } from '../../db';
import { tasks } from '../../db/schema';

async function deleteTask(taskId: number) {
  try {
    const deleted = await db
      .delete(tasks)
      .where(eq(tasks.id, taskId))
      .returning();

    if (deleted.length > 0) {
      console.log('Tarefa eliminada:', deleted[0]);
    } else {
      console.log('Não se encontrou a tarefa.');
    }
  } catch (error) {
    console.error('Erro ao eliminar a tarefa:', error);
  }
}`,
		},
		{
			type: "list",
			items: [
				"**`db.delete(tasks)`**: a tabela de onde apagas.",
				"**`.where(eq(tasks.id, taskId))`**: a condição que decide que linhas se eliminam.",
				"**`.returning()`**: devolve-te a linha eliminada. Se o array vier vazio, não havia nada para apagar.",
			],
		},
		{
			type: "callout",
			alertType: "warning",
			text: "`delete` sem `.where()` esvazia a tabela inteira. Não há confirmação nem volta atrás fora de uma transação: o que apagaste, foi-se.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "3. Transações: tudo ou nada" },
		{
			type: "paragraph",
			text: "Há operações que não fazem sentido a meio. Por exemplo, eliminar um utilizador e as suas tarefas: se apagas as tarefas e depois falha a eliminação do utilizador, ficas com um estado estranho. Uma **transação** agrupa várias operações para que se guardem **todas ou nenhuma**.",
		},
		{
			type: "code",
			language: "typescript",
			code: `import { eq } from 'drizzle-orm';
import { db } from '../../db';
import { tasks, usersTable } from '../../db/schema';

function deleteUserAndTasks(userId: number) {
  db.transaction((tx) => {
    tx.delete(tasks).where(eq(tasks.userId, userId)).run();
    tx.delete(usersTable).where(eq(usersTable.id, userId)).run();
  });
}`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Com o `expo-sqlite` a ligação é **síncrona**. Por isso o callback de `db.transaction` NÃO é `async` e cada operação é executada com `.run()`. Se o escreveres `async` e usares `await` dentro, o driver faz `COMMIT` antes de as consultas terminarem e perdes a atomicidade. É um erro silencioso: não falha, simplesmente não protege nada.",
		},
		{
			type: "paragraph",
			text: "Se uma operação do callback lançar um erro, o Drizzle executa `ROLLBACK` e a base fica como estava antes do `db.transaction`. As transações são um tema avançado; basta saberes que existem e para que servem.",
		},
		{ type: "divider" },

		{
			type: "paragraph",
			text: "Com isto completaste o CRUD: criar, ler, atualizar e eliminar. Na próxima conferência vais popular a base com dados de teste (seeding).",
		},
		{ type: "divider" },

		{ type: "heading", text: "Testa os teus conhecimentos!" },
		{
			type: "quiz",
			questions: [
				{
					question:
						"Que método se utiliza para modificar um registo existente no Drizzle?",
					options: ["db.modify()", "db.change()", "db.update()", "db.set()"],
					correctAnswer: 2,
				},
				{
					question:
						"Numa operação `db.update(tasks).set({ ... })`, o que acontece se omitires a cláusula `.where()`?",
					options: [
						"O Drizzle lança um erro.",
						"Nenhuma linha é atualizada.",
						"Apenas a primeira linha é atualizada.",
						"Todas as linhas da tabela são atualizadas.",
					],
					correctAnswer: 3,
				},
				{
					question: "O método para eliminar uma linha de uma tabela é:",
					options: ["db.remove()", "db.destroy()", "db.erase()", "db.delete()"],
					correctAnswer: 3,
				},
				{
					question:
						"Para que serve uma transação no contexto de uma base de dados?",
					options: [
						"Para agrupar várias operações como uma única unidade atómica, garantindo que todas têm sucesso ou nenhuma tem.",
						"Para acelerar as consultas de leitura.",
						"Para fazer uma cópia de segurança da base de dados.",
						"Para encriptar os dados antes de os guardar.",
					],
					correctAnswer: 0,
				},
				{
					question:
						"Com o driver do `expo-sqlite`, como se escreve o callback de `db.transaction`?",
					options: [
						"`async` com `await` em cada consulta.",
						"Síncrono, executando cada consulta com `.run()`.",
						"Com `Promise.all()` dentro do callback.",
						"Não se pode usar `db.transaction` com o `expo-sqlite`.",
					],
					correctAnswer: 1,
				},
			],
		},
	],
};
