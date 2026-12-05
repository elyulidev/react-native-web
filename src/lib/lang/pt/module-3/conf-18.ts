import type { CurriculumTopic } from "../../../../types/types";

export const conference18: CurriculumTopic = {
	id: "conf-18",
	title: "Conf. 18: Drizzle ORM e Drizzle Kit",
	content: [
		{ type: "heading", text: "Primeiros Passos com Drizzle e Expo" },
		{
			type: "paragraph",
			text: "Na conferência anterior instalámos o `expo-sqlite` e percebemos para que serve um ORM. Agora vamos pôr o Drizzle a funcionar sobre essa base, dentro da mesma app que tens vindo a construir.",
		},
		{
			type: "callout",
			alertType: "warning",
			text: "**Não cries um projeto novo.** Muitos tutoriais do Drizzle arrancam com `create-expo-app --template blank-typescript`, mas esse template não traz Expo Router e obriga-te a começar de zero. A tua app já existe: foi criada com `bun create expo` e o seu ponto de entrada é `src/app/_layout.tsx`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "Passo 1: Instalar o Drizzle e o Drizzle Kit" },
		{
			type: "paragraph",
			text: "São dois pacotes com papéis distintos. O `drizzle-orm` é a biblioteca que a tua app usa em tempo de execução; o `drizzle-kit` é uma ferramenta de desenvolvimento que compara o teu esquema com a base e gera as migrações. O Kit não vai no bundle final.",
		},
		{
			type: "code",
			language: "bash",
			code: `bun add drizzle-orm@^0.45.4\nbun add -d drizzle-kit@^0.31.11\nbun add -d babel-plugin-inline-import`,
		},
		{
			type: "callout",
			alertType: "info",
			text: "O `^` instala a linha estável `0.45.x` e deixa que os patches se atualizem sozinhos, mas **não salta para a `1.0`**. Nesse salto mudou a API de relações (`defineRelations`) e as próximas duas conferências não compilam. Atenção: hoje `bun add drizzle-orm` sem versão também dá `0.45.4`, por isso não estás a usar nada antigo.",
		},

		{ type: "subtitle", text: "Passo 2: A estrutura que vais construir" },
		{
			type: "paragraph",
			text: "Antes de escreveres código, vê o que existe e o que vais acrescentar. As pastas `src`, `assets` e `scripts` foram geradas pelo Expo quando criaste o projeto; o resto és tu que crias nesta conferência.",
		},
		{
			type: "code",
			language: "text",
			code: `📦 <raiz do projeto>
 ├ 📂 src
 │  ├ 📂 app
 │  │  ├ 📜 _layout.tsx      ← aqui aplicas as migrações
 │  │  ├ 📜 index.tsx        ← aqui consultas a base
 │  │  └ 📜 explore.tsx
 │  ├ 📂 components
 │  ├ 📂 constants
 │  └ 📂 hooks
 ├ 📂 db                    ← crias tu
 │  ├ 📜 index.ts            ← ligação SQLite + Drizzle
 │  └ 📜 schema.ts           ← definição de tabelas
 ├ 📂 drizzle               ← é gerada pelo drizzle-kit
 │  └ 📜 migrations.js
 ├ 📂 assets
 ├ 📂 scripts
 ├ 📜 app.json
 ├ 📜 babel.config.js       ← crias tu
 ├ 📜 drizzle.config.ts     ← crias tu
 ├ 📜 metro.config.js       ← crias tu
 ├ 📜 package.json
 └ 📜 tsconfig.json`,
		},
		{
			type: "callout",
			alertType: "tip",
			text: "`db/` e `drizzle/` vivem na raiz, fora de `src/`. Por isso, a partir de `src/app/_layout.tsx`, vais importá-las com `../../db`: dois níveis acima.",
		},

		{ type: "subtitle", text: "Passo 3: Ligar o Drizzle à base de dados" },
		{
			type: "paragraph",
			text: "Cria `db/index.ts`. Separamos a ligação num módulo próprio porque tanto o layout como os ecrãs precisam da mesma ligação, e abrir a base duas vezes não faz sentido.",
		},
		{
			type: "code",
			language: "typescript",
			code: `// db/index.ts
import * as SQLite from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';

// A ligação direta ao SQLite. Precisa dela o Drizzle Studio.
export const expoDb = SQLite.openDatabaseSync('app.db');

// O cliente do Drizzle, que é o que usas para consultar.
export const db = drizzle(expoDb);`,
		},
		{
			type: "callout",
			alertType: "info",
			text: "Este ficheiro vai crescer. Na conferência 20 passamos-lhe o esquema ao `drizzle()` para ativar as consultas relacionais, e ligamos as chaves estrangeiras. Por agora, isto chega.",
		},

		{ type: "subtitle", text: "Passo 4: Criar uma tabela" },
		{
			type: "paragraph",
			text: "Cria `db/schema.ts` e declara a tua primeira tabela. O esquema é a única fonte de verdade: daqui saem os tipos de TypeScript e as migrações SQL.",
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
			alertType: "info",
			text: "O Drizzle exporta `int` como alias de `integer`, por isso ambos compilam. Usa `integer`: é o nome que aparece em toda a documentação e o que vais encontrar quando procurares ajuda.",
		},

		{ type: "subtitle", text: "Passo 5: Configurar o drizzle.config.ts" },
		{
			type: "paragraph",
			text: "Cria `drizzle.config.ts` na raiz. É o ficheiro que diz ao Drizzle Kit onde está o teu esquema e onde deve escrever as migrações.",
		},
		{
			type: "code",
			language: "typescript",
			code: `// drizzle.config.ts
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'sqlite',
  driver: 'expo', // <-- imprescindível para o Expo
  schema: './db/schema.ts',
  out: './drizzle',
});`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Se omitires `driver: 'expo'`, o Drizzle Kit procura um ficheiro `.db` na tua máquina e falha: a tua base vive no dispositivo, não no teu disco.",
		},

		{ type: "subtitle", text: "Passo 6: Configurar o Metro" },
		{
			type: "paragraph",
			text: "O Metro não reconhece a extensão `.sql` por omissão. Cria `metro.config.js` na raiz e registá-la, ou o bundler não vai conseguir ler as migrações.",
		},
		{
			type: "code",
			language: "javascript",
			code: `// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

config.resolver.sourceExts.push('sql'); // <-- acrescentar esta linha

module.exports = config;`,
		},

		{ type: "subtitle", text: "Passo 7: Configurar o Babel" },
		{
			type: "paragraph",
			text: "Falta que o Babel converta o conteúdo desses `.sql` em strings. O ficheiro chama-se `babel.config.js` — com extensão `.js`, não `.ts`. Se o teu projeto não o tiver (as versões recentes do Expo já não o incluem), cria-o na raiz com o preset incluído:",
		},
		{
			type: "code",
			language: "javascript",
			code: `// babel.config.js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [['inline-import', { extensions: ['.sql'] }]], // <-- acrescentar
  };
};`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Um `babel.config.ts` **é ignorado em silêncio**: o Babel só lê `.js`, `.cjs`, `.mjs` e `.json`. E se criares o ficheiro à mão, não te esqueças de `presets: ['babel-preset-expo']`, ou perdes toda a configuração do Expo.",
		},

		{ type: "subtitle", text: "Passo 8: Adicionar o script de geração" },
		{
			type: "paragraph",
			text: "Acrescenta uma única linha dentro do bloco `scripts` do teu `package.json`, **sem apagar as que já lá estão** (`start`, `android`, `ios`, `web`, `lint`). Repara que só acrescentamos `generate`: no Expo não são precisos `migrate` nem `studio` por linha de comandos, porque a base vive no telemóvel.",
		},
		{
			type: "code",
			language: "json",
			code: `// package.json  →  dentro de "scripts", mantém os que já existem
"generate": "drizzle-kit generate"`,
		},

		{ type: "subtitle", text: "Passo 9: Gerar a primeira migração" },
		{
			type: "paragraph",
			text: "Este comando compara o teu `schema.ts` com o histórico e escreve um ficheiro SQL novo dentro de `drizzle/`. Os ficheiros gerados são versionados no Git: fazem parte da tua app.",
		},
		{ type: "code", language: "bash", code: "bun run generate" },
		{
			type: "paragraph",
			text: "Vais ver uma pasta nova `drizzle/` com os `.sql` e um `migrations.js` que empacota tudo. É esse `migrations.js` que vais importar no próximo passo.",
		},
		{
			type: "paragraph",
			text: "Abre o `.sql` que foi gerado. Para a tabela do passo 4, o conteúdo é exatamente este:",
		},
		{
			type: "code",
			language: "sql",
			code: `-- drizzle/0000_xxx.sql
CREATE TABLE \`users_table\` (
  \`id\` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  \`name\` text NOT NULL,
  \`age\` integer NOT NULL,
  \`email\` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX \`users_table_email_unique\` ON \`users_table\` (\`email\`);`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "`CREATE TABLE` vai **sem `IF NOT EXISTS`**, e não é um esquecimento: uma migração é um passo em frente, não um script que se possa repetir. O problema aparece quando a tabela já existe mas a migração não surge como aplicada em `__drizzle_migrations`: volta a correr, o `CREATE TABLE` choca e a app não arranca com `Erro de migração: Failed to run query \"CREATE TABLE ...\"`. Acontece com uma base que ficou de uma execução anterior, com uma tabela que criaste à mão, ou quando regeneraste as migrações. Em desenvolvimento, a saída limpa é apagar a base e voltar a arrancar; se preferires manter os dados, acrescenta `IF NOT EXISTS` à mão nas **duas** instruções (`CREATE TABLE IF NOT EXISTS` e `CREATE UNIQUE INDEX IF NOT EXISTS`). Esse remendo funciona, mas `bun run generate` não o repete: cada tabela nova precisa do mesmo retoque.",
		},

		{ type: "subtitle", text: "Passo 10: Aplicar as migrações em src/app/_layout.tsx" },
		{
			type: "paragraph",
			text: "Aqui está a diferença mais importante em relação aos tutoriais que vais encontrar por aí: no Expo Router **não existe `App.tsx`**. O entry do projeto é `expo-router/entry`, que renderiza `src/app/_layout.tsx`. Se criares um `App.tsx` na raiz, ninguém o importa e o teu código nunca é executado.",
		},
		{
			type: "callout",
			alertType: "warning",
			text: "A documentação do Expo diz literalmente: o layout raiz é onde vai o código de inicialização *\"que antes iria dentro de um `App.jsx`\"*. Migrações, fontes, splash screen e providers vão todos aqui.",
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
		{
			type: "callout",
			alertType: "tip",
			text: "Repara que o `<Stack />` só é renderizado quando `success` é `true`. É essa a garantia de que nenhum ecrã consulta uma tabela que ainda não existe.",
		},

		{ type: "subtitle", text: "Passo 11: Consultar a partir de src/app/index.tsx" },
		{
			type: "paragraph",
			text: "Agora sim, um ecrã que usa a base. O `if` do seed importa: só inserimos se a tabela estiver vazia. Apagar a tabela em cada montagem — como fazem vários exemplos que circulam — destrói os dados do utilizador sempre que abre a app.",
		},
		{
			type: "code",
			language: "tsx",
			code: `// src/app/index.tsx
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { db } from '../../db';
import { usersTable } from '../../db/schema';

type User = typeof usersTable.$inferSelect;

export default function HomeScreen() {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    (async () => {
      const existing = await db.select().from(usersTable);

      if (existing.length === 0) {
        await db.insert(usersTable).values([
          { name: 'Lucía', age: 28, email: 'lucia@example.com' },
          { name: 'Mateo', age: 34, email: 'mateo@example.com' },
        ]);
      }

      setUsers(await db.select().from(usersTable));
    })();
  }, []);

  return (
    <View style={{ flex: 1, padding: 24, gap: 8 }}>
      {users.map((user) => (
        <Text key={user.id}>
          {user.name} — {user.email}
        </Text>
      ))}
    </View>
  );
}`,
		},
		{
			type: "callout",
			alertType: "info",
			text: "`typeof usersTable.$inferSelect` extrai o tipo de uma linha diretamente do esquema. Se amanhã acrescentares uma coluna, este tipo atualiza-se sozinho: não é preciso escrevê-lo à mão.",
		},

		{ type: "subtitle", text: "Passo 12: Consultas reativas com useLiveQuery" },
		{
			type: "paragraph",
			text: "O exemplo anterior funciona, mas se outro componente inserir um utilizador, esta lista não se apercebe. O Drizzle traz um hook que observa as alterações da base e volta a correr a consulta por ti:",
		},
		{
			type: "code",
			language: "tsx",
			code: `// src/app/index.tsx
import { Text, View } from 'react-native';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { db } from '../../db';
import { usersTable } from '../../db/schema';

export default function HomeScreen() {
  const { data, error } = useLiveQuery(db.select().from(usersTable));

  if (error) {
    return <Text>Erro: {error.message}</Text>;
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 8 }}>
      {data?.map((user) => (
        <Text key={user.id}>
          {user.name} — {user.email}
        </Text>
      ))}
    </View>
  );
}`,
		},
		{
			type: "callout",
			alertType: "tip",
			text: "Um detalhe de React Native que já conheces: não escrevas `display: 'flex'`. Todo o `<View>` já é um contentor flex. Só declaras `flexDirection`, `alignItems` ou `gap` quando queres alterar isso.",
		},

		{ type: "subtitle", text: "Passo 13: Ver a base com o Drizzle Studio" },
		{
			type: "paragraph",
			text: "`drizzle-kit studio` **não serve** no Expo: a base está no dispositivo e o Kit não tem forma de a alcançar. O que funciona é um plugin de desenvolvimento do Expo que abre o Studio ligado à tua app em execução.",
		},
		{
			type: "code",
			language: "bash",
			code: "bun add expo-drizzle-studio-plugin",
		},
		{
			type: "code",
			language: "tsx",
			code: `// src/app/_layout.tsx
import { useDrizzleStudio } from 'expo-drizzle-studio-plugin';
import { expoDb } from '../../db';

// ... dentro do componente RootLayout
useDrizzleStudio(expoDb);`,
		},
		{
			type: "paragraph",
			text: "Depois, com `bun expo start` a correr, prime `Shift + M` no terminal e escolhe `expo-drizzle-studio-plugin`. O Studio abre-se num separador do navegador a apontar para a base real do dispositivo. Web não está suportado.",
		},
		{
			type: "callout",
			alertType: "info",
			text: "É uma ferramenta de desenvolvimento: remove o `useDrizzleStudio` e o pacote antes de publicares, ou ficarão dentro do bundle de produção.",
		},

		{ type: "subtitle", text: "Passo 14: Executar a app" },
		{
			type: "code",
			language: "bash",
			code: "bun expo start --clear",
		},
		{
			type: "callout",
			alertType: "warning",
			text: "O `--clear` não é opcional neste ponto. Alteraste o `metro.config.js` e o `babel.config.js`, e o Metro guarda cache: sem a limpar continua a usar a configuração antiga e os `.sql` não resolvem. Se algo falhar depois deste passo, `--clear` é a primeira coisa que testas.",
		},

		{ type: "divider" },

		{ type: "subtitle", text: "Passo 15: Considerações de Desenvolvimento vs. Produção" },
		{
			type: "paragraph",
			text: "É importante perceber como gerimos a base de dados nos diferentes ambientes:",
		},
		{
			type: "list",
			items: [
				{
					text: "**Desenvolvimento**",
					subItems: [
						"O `drizzle-kit` é uma dependência de desenvolvimento (`-d`), não é incluído na app final.",
						"Usamos `bun run generate` sempre que mudamos o esquema; os ficheiros de `drizzle/` são versionados no Git.",
						"As migrações são aplicadas em tempo de execução ao abrir a app, a partir de `src/app/_layout.tsx`.",
						"O Drizzle Studio abre-se com `Shift + M` e o plugin `expo-drizzle-studio-plugin`, não com `drizzle-kit studio`.",
					],
				},
				{
					text: "**Produção**",
					subItems: [
						"O `drizzle-orm` é uma dependência de produção: sem ele a app não funciona.",
						"As migrações são aplicadas sozinhas na primeira vez que o utilizador abre a app ou depois de uma atualização.",
						"Remove o plugin do Drizzle Studio e o `useDrizzleStudio` do build final.",
						"Se a base guardar dados sensíveis, precisa de encriptação: o `expo-sqlite` suporta SQLCipher com o seu config plugin, e isso exige build próprio (vimo-lo na conferência 17).",
					],
				},
			],
		},
	],
};
