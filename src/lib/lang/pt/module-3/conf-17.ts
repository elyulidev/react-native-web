import type { CurriculumTopic } from "../../../../types/types";

export const conference17: CurriculumTopic = {
	id: "conf-17",
	title: "Conf. 17: Introdução a Bases de Dados Locais",
	content: [
		{ type: "heading", text: "Introdução a Bancos de Dados Locais" },
		{
			type: "paragraph",
			text: "No desenvolvimento móvel, nem sempre podemos depender de uma ligação à internet. A persistência de dados local permite-nos guardar informação diretamente no dispositivo do utilizador, criando aplicações mais rápidas, fiáveis e funcionais mesmo offline.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "1. Porque é Fundamental a Persistência Local?" },
		{
			type: "paragraph",
			text: "A persistência de dados local é um pilar no desenvolvimento de aplicações móveis robustas. As suas vantagens chave impactam diretamente na experiência do utilizador e no desempenho da aplicação. Mas não é de graça. Uma base de dados relacional obriga a definir um esquema e a mantê-lo com migrações, por isso o custo inicial é maior do que guardar um objeto JSON solto.",
		},
		{
			type: "featureCard",
			featureItems: [
				{
					icon: "BoltIcon",
					title: "Suporte Offline",
					text: "Permite que a aplicação funcione sem ligação à internet. Os dados importantes são armazenados no dispositivo, assegurando a disponibilidade contínua.",
				},
				{
					icon: "ArrowPathIcon",
					title: "Desempenho Melhorado",
					text: "Aceder a dados locais é significativamente mais rápido do que consultar um servidor remoto, o que reduz a latência e acelera os tempos de carregamento.",
				},
				{
					icon: "SparklesIcon",
					title: "Experiência Fluida",
					text: "Armazenar dados como o perfil do utilizador ou as suas preferências localmente evita recarregamentos desnecessários e mantém um estado consistente entre sessões.",
				},
				{
					icon: "RectangleStackIcon",
					title: "Gestão de Estado Global",
					text: "Ideal para armazenar informação que precisa de ser acessível globalmente, como dados de perfil, sem necessidade de pedidos repetitivos.",
				},
			],
		},
		{ type: "divider" },

		{ type: "subtitle", text: "2. Explorando Opções Populares" },
		{
			type: "paragraph",
			text: "Existem diversas opções para a persistência de dados no React Native. As duas mais conhecidas são o AsyncStorage e o SQLite, cada uma com um propósito diferente.",
		},
		{
			type: "twoColumn",
			columns: [
				{
					title: "AsyncStorage (Chave-Valor Simples)",
					content: [
						"Um sistema de armazenamento simples, assíncrono e não relacional.",
						"**Ideal para:** preferências e estado de UI (tema claro/escuro, último separador aberto). **Atenção:** os tokens de sessão não vão aqui — o AsyncStorage não encripta; para segredos usa o `expo-secure-store`.",
						"**Analogia:** Semelhante ao `localStorage` do navegador web.",
					],
				},
				{
					title: "SQLite (Base de Dados Relacional)",
					content: [
						"Uma base de dados relacional completa, robusta e potente.",
						"**Ideal para:** Grandes volumes de dados estruturados, relações complexas entre dados e consultas avançadas.",
						"**Exemplo:** Guardar uma lista de tarefas, produtos de um e-commerce ou mensagens de um chat.",
					],
				},
			],
		},
		{
			type: "paragraph",
			text: "Há uma terceira opção que vale a pena conhecer: o `expo-sqlite/kv-store` é um armazenamento chave-valor **suportado por SQLite** e compatível com a API do AsyncStorage. Se a tua app já usa `expo-sqlite`, não precisas de outra dependência.",
		},
		{
			type: "code",
			language: "typescript",
			code: `import Storage from 'expo-sqlite/kv-store';

await Storage.setItem('theme', 'dark');
const theme = await Storage.getItem('theme'); // 'dark' | null

// Também existe uma versão síncrona
const themeSync = Storage.getItemSync('theme');`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Mudar o import de `@react-native-async-storage/async-storage` para `expo-sqlite/kv-store` **não migra os dados existentes**: é outro backend. Se já tens dados guardados, copia-os e verifica a cópia antes de remover a dependência antiga.",
		},
		{
			type: "callout",
			alertType: "info",
			text: "Outras opções como o MMKV (chave-valor ultrarrápido) e o WatermelonDB (reativo, para grandes volumes de dados) também existem, mas **o MMKV exige um build nativo: não funciona no Expo Go**. Por isso neste bootcamp focamo-nos no SQLite, que vem incluído no Expo Go.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "3. O que é um ORM e porquê usar o Drizzle?" },
		{
			type: "paragraph",
			text: "Um ORM (Object-Relational Mapper) como o Drizzle atua como um tradutor entre o nosso código (JavaScript/TypeScript) e a base de dados relacional (SQL). Permite-nos interagir com as tabelas e dados usando objetos e métodos, em vez de escrever consultas SQL brutas.",
		},
		{
			type: "code",
			language: "text",
			code: `O teu código (TypeScript)
        │
        ▼
   Drizzle ORM      ← traduz objetos em SQL e valida tipos
        │
        ▼
   expo-sqlite      ← ponte nativa para o motor
        │
        ▼
   ficheiro .db     ← vive no disco do dispositivo`,
		},
		{
			type: "featureCard",
			featureItems: [
				{
					icon: "CodeBracketIcon",
					title: "Abstração de SQL",
					text: "Em vez de escrever `INSERT INTO users...`, usa um método como `db.insert(users)...`. Isto reduz erros e acelera o desenvolvimento.",
				},
				{
					icon: "ShieldCheckIcon",
					title: "Segurança de Tipos",
					text: "O Drizzle integra-se perfeitamente com o TypeScript, detetando erros de tipo antes de o seu código ser executado. Acabaram-se os erros de inserir um número numa coluna de texto!",
				},
				{
					icon: "RectangleGroupIcon",
					title: "Esquemas em Código",
					text: "Define a estrutura da sua base de dados diretamente em ficheiros TypeScript, o que facilita o controlo de versões e a colaboração.",
				},
				{
					icon: "UsersIcon",
					title: "Código Reutilizável",
					text: "Define o seu esquema uma vez e reutilize-o em toda a sua aplicação, assegurando consistência e reduzindo a duplicação de código.",
				},
			],
		},
		{ type: "divider" },

		{ type: "subtitle", text: "4. Instalação do Módulo `expo-sqlite`" },
		{
			type: "paragraph",
			text: "Para que o Drizzle ORM possa comunicar com a base de dados SQLite no dispositivo, primeiro devemos instalar a biblioteca que fornece essa ligação:",
		},
		{ type: "code", language: "bash", code: "bun expo install expo-sqlite" },
		{
			type: "callout",
			alertType: "tip",
			text: "Este pacote é a ponte fundamental que permite à nossa aplicação React Native aceder e manipular uma base de dados SQLite local. **Vem incluído no Expo Go**, por isso funciona sem prebuild nem development build. Também corre na web, embora exija configuração extra do Metro (ficheiros wasm e headers COOP/COEP). Na próxima conferência, instalaremos o Drizzle sobre esta base.",
		},
		{
			type: "callout",
			alertType: "info",
			text: "Por omissão o ficheiro de SQLite guarda os dados **sem encriptação**. Se precisares de dados sensíveis na base relacional, o `expo-sqlite` suporta SQLCipher através do seu config plugin (`useSQLCipher`); isso sim exige build próprio, não Expo Go.",
		},
		{ type: "divider" },
		{ type: "subtitle", text: "5. Tarefa Prática: Escolhe o Armazenamento Correto" },
		{
			type: "assignment",
			assignmentId: "conf-17-storage-decision",
			description: [
				"Nesta prática vais montar uma camada mínima de persistência usando cada ferramenta para aquilo que realmente serve. Não se pede interface gráfica: apenas o módulo e os seus tipos.",
				"1. Cria o ficheiro services/preferences.ts e exporta duas funções tipadas sobre o expo-sqlite/kv-store: saveTheme(theme: 'light' | 'dark'): Promise<void> e getTheme(): Promise<'light' | 'dark' | null>. Este é o armazém de preferências da app.",
				"2. Instala o pacote com bun expo install expo-secure-store e acrescenta no mesmo ficheiro saveSession(token: string): Promise<void> e getSession(): Promise<string | null>, que guardam e leem o token cifrado. O token nunca passa pelo AsyncStorage nem pelo armazém de preferências.",
				"3. Deixa um comentário de três linhas no ficheiro a justificar a decisão: porque é que o tema vive no kv-store e porque é que o token precisa do SecureStore.",
				"Critério de aceitação: ao reiniciar a app o tema escolhido mantém-se, getTheme() devolve null quando não há nada guardado, e o token não aparece em texto simples no armazenamento do dispositivo.",
			],
		},
	],
};
