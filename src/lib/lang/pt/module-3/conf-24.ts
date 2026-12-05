import type { CurriculumTopic } from "../../../../types/types";

export const conference24: CurriculumTopic = {
	id: "conf-24",
	title: "Conf. 24: Seeding da Base de Dados",
	content: [
		{ type: "heading", text: "Semear a Base de Dados Local" },
		{
			type: "paragraph",
			text: 'Objetivo: perceber o que é o "seeding" da base de dados, porque é uma prática essencial durante o desenvolvimento e como implementar um script que a popule com dados de teste realistas.',
		},
		{ type: "divider" },

		{ type: "subtitle", text: "1. O que é o seeding e porque importa?" },
		{
			type: "paragraph",
			text: "O **seeding** é o processo de popular a base de dados com um conjunto inicial de dados. Em vez de acrescentar utilizadores e tarefas à mão cada vez que apagas a base ou começas do zero, um script fá-lo por ti, de forma automática e consistente.",
		},
		{
			type: "featureCard",
			featureItems: [
				{
					icon: "BoltIcon",
					title: "Acelera o desenvolvimento",
					text: "Podes trabalhar na UI e na lógica de negócio desde o primeiro minuto, sem perderes tempo a criar dados de teste à mão pela interface.",
				},
				{
					icon: "RectangleStackIcon",
					title: "Dados consistentes",
					text: "Toda a equipa arranca com o mesmo conjunto de dados, para que ninguém ande a depurar um bug que só aparece com as suas linhas inventadas.",
				},
				{
					icon: "SparklesIcon",
					title: "Testes realistas",
					text: "Testas a aplicação com uma quantidade de dados parecida com a de produção, e detetas problemas de desempenho ou de UI com listas longas.",
				},
				{
					icon: "ArrowPathIcon",
					title: "Estado reiniciável",
					text: "Voltas a um estado conhecido e limpo em qualquer momento. É o que mais te vai salvar quando algo se partir.",
				},
			],
		},
		{ type: "divider" },

		{ type: "subtitle", text: "2. Criar um script de seeding" },
		{
			type: "paragraph",
			text: "O script faz duas coisas: primeiro limpa as tabelas para não duplicar dados e depois insere os novos. Guarda-lo em `db/seed.ts`, ao lado de `schema.ts` e `index.ts`.",
		},
		{
			type: "code",
			language: "typescript",
			code: `// db/seed.ts
import { db } from './index';
import { tasks, usersTable } from './schema';

export async function seedDatabase() {
  try {
    console.log('A limpar a base de dados...');
    // As tarefas dependem dos utilizadores: eliminam-se primeiro.
    await db.delete(tasks);
    await db.delete(usersTable);

    console.log('A inserir dados de teste...');

    const insertedUsers = await db
      .insert(usersTable)
      .values([
        { name: 'Alice Johnson', age: 28, email: 'alice@example.com' },
        { name: 'Bob Williams', age: 35, email: 'bob@example.com' },
      ])
      .returning();

    const alice = insertedUsers.find((u) => u.email === 'alice@example.com');
    const bob = insertedUsers.find((u) => u.email === 'bob@example.com');

    if (!alice || !bob) {
      throw new Error('Não foi possível criar os utilizadores de teste');
    }

    await db.insert(tasks).values([
      { description: 'Comprar leite', userId: alice.id },
      { description: 'Passear com o cão', userId: alice.id, completed: true },
      { description: 'Terminar o relatório do projeto', userId: bob.id },
      { description: 'Ligar para o dentista', userId: bob.id },
    ]);

    console.log('Seeding concluído com sucesso!');
  } catch (error) {
    console.error('Erro durante o seeding:', error);
  }
}`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "A ordem da eliminação importa. `tasks.userId` aponta para `usersTable.id` e na conferência 20 ativámos `PRAGMA foreign_keys = ON`, por isso não podes apagar um utilizador que ainda tem tarefas. Eliminam-se as tarefas primeiro e depois os utilizadores.",
		},
		{
			type: "callout",
			alertType: "tip",
			text: "`age` é `notNull` e não tem default: cada utilizador do seeding tem de trazer o seu `age`. Se o omitires, o TypeScript marca-o e o `INSERT` falha em runtime.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "3. Executar o script de seeding" },
		{
			type: "paragraph",
			text: "Quando é que o `seedDatabase` corre? O habitual em desenvolvimento é dispará-lo à mão, por exemplo com um botão num ecrã de desenvolvimento, ou uma só vez depois de aplicares as migrações.",
		},
		{
			type: "paragraph",
			text: "A partir de um ecrã em `src/app/`, o import sobe dois níveis até `db/`.",
		},
		{
			type: "code",
			language: "tsx",
			code: `// src/app/dev.tsx
import { Button } from 'react-native';
import { seedDatabase } from '../../db/seed';

export default function DevScreen() {
  return (
    <Button title="Popular a base de dados" onPress={seedDatabase} />
  );
}`,
		},
		{ type: "divider" },

		{ type: "heading", text: "Testa os teus conhecimentos!" },
		{
			type: "quiz",
			questions: [
				{
					question: "Qual NÃO é um benefício do seeding de uma base de dados?",
					options: [
						"Acelerar o desenvolvimento ao ter dados prontos.",
						"Garantir que a base de dados de produção está sempre vazia.",
						"Permitir testes com dados consistentes e realistas.",
						"Facilitar o restabelecimento da base de dados a um estado conhecido.",
					],
					correctAnswer: 1,
				},
				{
					question:
						"Ao criar um script de seeding, o que se faz primeiro para evitar dados duplicados?",
					options: [
						"Inserir os novos dados.",
						"Fazer uma cópia de segurança das tabelas.",
						"Limpar (eliminar os dados de) as tabelas existentes.",
						"Criar novas tabelas.",
					],
					correctAnswer: 2,
				},
				{
					question:
						"Se a tabela `comments` tem uma chave estrangeira que aponta para `posts`, em que ordem limpas as tabelas?",
					options: [
						"A ordem não importa.",
						"Primeiro `posts`, depois `comments`.",
						"Primeiro `comments`, depois `posts`.",
						"Deves limpá-las ao mesmo tempo numa transação.",
					],
					correctAnswer: 2,
				},
				{
					question: "Quando é mais útil executar um script de seeding?",
					options: [
						"Apenas uma vez, em produção.",
						"Cada vez que um utilizador inicia sessão.",
						"Durante o desenvolvimento, para ter dados de teste consistentes.",
						"Antes de cada operação de leitura.",
					],
					correctAnswer: 2,
				},
			],
		},
	],
};
