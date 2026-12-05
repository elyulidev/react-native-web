import type { CurriculumTopic } from "../../../../types/types";

export const conference17: CurriculumTopic = {
	id: "conf-17",
	title: "Conf. 17: Introducción a Bases de Datos Locales",
	content: [
		{ type: "heading", text: "Introducción a Bases de Datos Locales" },
		{
			type: "paragraph",
			text: "En el desarrollo móvil, no siempre podemos depender de una conexión a internet. La persistencia de datos local nos permite guardar información directamente en el dispositivo del usuario, creando aplicaciones más rápidas, fiables y funcionales incluso sin conexión.",
		},
		{ type: "divider" },

		{
			type: "subtitle",
			text: "1. ¿Por qué es Fundamental la Persistencia Local?",
		},
		{
			type: "paragraph",
			text: "La persistencia de datos local es un pilar en el desarrollo de aplicaciones móviles robustas. Sus ventajas clave impactan directamente en la experiencia del usuario y el rendimiento de la aplicación. Eso sí: no sale gratis. Una base de datos relacional obliga a definir un esquema y a mantenerlo con migraciones, así que el costo inicial es mayor que guardar un objeto JSON suelto.",
		},
		{
			type: "featureCard",
			featureItems: [
				{
					icon: "BoltIcon",
					title: "Soporte Offline",
					text: "Permite que la aplicación funcione sin conexión a internet. Los datos importantes se almacenan en el dispositivo, asegurando la disponibilidad continua.",
				},
				{
					icon: "ArrowPathIcon",
					title: "Rendimiento Mejorado",
					text: "Acceder a datos locales es significativamente más rápido que consultar un servidor remoto, lo que reduce la latencia y acelera los tiempos de carga.",
				},
				{
					icon: "SparklesIcon",
					title: "Experiencia Fluida",
					text: "Almacenar datos como el perfil del usuario o sus preferencias localmente evita recargas innecesarias y mantiene un estado consistente entre sesiones.",
				},
				{
					icon: "RectangleStackIcon",
					title: "Gestión de Estado Global",
					text: "Ideal para almacenar información que necesita ser accesible globalmente, como datos de perfil, sin necesidad de peticiones repetitivas.",
				},
			],
		},
		{ type: "divider" },

		{ type: "subtitle", text: "2. Explorando Opciones Populares" },
		{
			type: "paragraph",
			text: "Existen diversas opciones para la persistencia de datos en React Native. Las dos más conocidas son AsyncStorage y SQLite, cada una con un propósito diferente.",
		},
		{
			type: "twoColumn",
			columns: [
				{
					title: "AsyncStorage (Clave-Valor Simple)",
					content: [
						"Un sistema de almacenamiento simple, asíncrono y no relacional.",
						"**Ideal para:** preferencias y estado de UI (tema claro/oscuro, último tab abierto). **Ojo:** los tokens de sesión no van acá — AsyncStorage no encripta; para secretos usá `expo-secure-store`.",
						"**Analogía:** Similar al `localStorage` del navegador web.",
					],
				},
				{
					title: "SQLite (Base de Datos Relacional)",
					content: [
						"Una base de datos relacional completa, robusta y potente.",
						"**Ideal para:** Grandes volúmenes de datos estructurados, relaciones complejas entre datos y consultas avanzadas.",
						"**Ejemplo:** Guardar una lista de tareas, productos de un e-commerce o mensajes de un chat.",
					],
				},
			],
		},
		{
			type: "paragraph",
			text: "Hay una tercera opción que conviene conocer: `expo-sqlite/kv-store` es un almacenamiento clave-valor **respaldado por SQLite** y compatible con la API de AsyncStorage. Si tu app ya usa `expo-sqlite`, no necesitás una dependencia extra.",
		},
		{
			type: "code",
			language: "typescript",
			code: `import Storage from 'expo-sqlite/kv-store';

await Storage.setItem('theme', 'dark');
const theme = await Storage.getItem('theme'); // 'dark' | null

// También existe una versión síncrona
const themeSync = Storage.getItemSync('theme');`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Cambiar el import de `@react-native-async-storage/async-storage` a `expo-sqlite/kv-store` **no migra los datos existentes**: es otro backend. Si ya tenés datos guardados, copialos y verificá la copia antes de borrar la dependencia anterior.",
		},
		{
			type: "callout",
			alertType: "info",
			text: "Otras opciones como MMKV (clave-valor ultrarrápido) y WatermelonDB (reactivo, para grandes volúmenes de datos) también existen, pero **MMKV requiere un build nativo: no funciona en Expo Go**. Por eso en este bootcamp nos centramos en SQLite, que viene incluido en Expo Go.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "3. ¿Qué es un ORM y por qué usar Drizzle?" },
		{
			type: "paragraph",
			text: "Un ORM (Object-Relational Mapper) como Drizzle actúa como un traductor entre nuestro código (JavaScript/TypeScript) y la base de datos relacional (SQL). Nos permite interactuar con las tablas y datos usando objetos y métodos, en lugar de escribir consultas SQL crudas.",
		},
		{
			type: "code",
			language: "text",
			code: `Tu código (TypeScript)
        │
        ▼
   Drizzle ORM      ← traduce objetos a SQL y valida tipos
        │
        ▼
   expo-sqlite      ← puente nativo hacia el motor
        │
        ▼
   archivo .db      ← vive en el disco del dispositivo`,
		},
		{
			type: "featureCard",
			featureItems: [
				{
					icon: "CodeBracketIcon",
					title: "Abstracción de SQL",
					text: "En lugar de escribir `INSERT INTO users...`, usas un método como `db.insert(users)...`. Esto reduce errores y acelera el desarrollo.",
				},
				{
					icon: "ShieldCheckIcon",
					title: "Seguridad de Tipos",
					text: "Drizzle se integra perfectamente con TypeScript, detectando errores de tipo antes de que tu código se ejecute. ¡No más insertar un número en una columna de texto por error!",
				},
				{
					icon: "RectangleGroupIcon",
					title: "Esquemas en Código",
					text: "Defines la estructura de tu base de datos directamente en archivos TypeScript, lo que facilita el control de versiones y la colaboración.",
				},
				{
					icon: "UsersIcon",
					title: "Código Reutilizable",
					text: "Define tu esquema una vez y reutilízalo en toda tu aplicación, asegurando consistencia y reduciendo la duplicación de código.",
				},
			],
		},
		{ type: "divider" },

		{ type: "subtitle", text: "4. Instalación del Módulo `expo-sqlite`" },
		{
			type: "paragraph",
			text: "Para que Drizzle ORM pueda comunicarse con la base de datos SQLite en el dispositivo, primero debemos instalar la librería que proporciona esa conexión:",
		},
		{ type: "code", language: "bash", code: "bun expo install expo-sqlite" },
		{
			type: "callout",
			alertType: "tip",
			text: "Este paquete es el puente fundamental que permite a nuestra aplicación React Native acceder y manipular una base de datos SQLite local. **Viene incluido en Expo Go**, así que funciona sin prebuild ni development build. También corre en web, aunque requiere configuración extra de Metro (archivos wasm y headers COOP/COEP). En la próxima conferencia, instalaremos Drizzle sobre esta base.",
		},
		{
			type: "callout",
			alertType: "info",
			text: "Por defecto el archivo de SQLite guarda los datos **sin encriptar**. Si necesitás datos sensibles en la base relacional, `expo-sqlite` soporta SQLCipher mediante su config plugin (`useSQLCipher`); eso sí requiere build propio, no Expo Go.",
		},
		{ type: "divider" },
		{ type: "subtitle", text: "5. Tarea Práctica: Elige el Almacenamiento Correcto" },
		{
			type: "assignment",
			assignmentId: "conf-17-storage-decision",
			description: [
				"En esta práctica vas a armar una capa mínima de persistencia usando cada herramienta para lo que realmente sirve. No se pide interfaz gráfica: solo el módulo y sus tipos.",
				"1. Crea el archivo services/preferences.ts y exporta dos funciones tipadas sobre expo-sqlite/kv-store: saveTheme(theme: 'light' | 'dark'): Promise<void> y getTheme(): Promise<'light' | 'dark' | null>. Ese es el almacén de preferencias de la app.",
				"2. Instala el paquete con bun expo install expo-secure-store y añade en el mismo archivo saveSession(token: string): Promise<void> y getSession(): Promise<string | null>, que guardan y leen el token cifrado. El token nunca pasa por AsyncStorage ni por el almacén de preferencias.",
				"3. Deja un comentario de tres líneas en el archivo justificando la decisión: por qué el tema vive en kv-store y por qué el token necesita SecureStore.",
				"Criterio de aceptación: al reiniciar la app el tema elegido se conserva, getTheme() devuelve null cuando no hay nada guardado, y el token no aparece en texto plano en el almacenamiento del dispositivo.",
			],
		},
	],
};
