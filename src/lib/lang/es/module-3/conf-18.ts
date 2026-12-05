import type { CurriculumTopic } from "../../../../types/types";

export const conference18: CurriculumTopic = {
	id: "conf-18",
	title: "Conf. 18: Drizzle ORM y Drizzle Kit",
	content: [
		{ type: "heading", text: "Primeros Pasos con Drizzle y Expo" },
		{
			type: "paragraph",
			text: "En la conferencia anterior instalamos `expo-sqlite` y entendimos para qué sirve un ORM. Ahora vamos a poner Drizzle a funcionar sobre esa base, dentro de la misma app que venís construyendo.",
		},
		{
			type: "callout",
			alertType: "warning",
			text: "**No crees un proyecto nuevo.** Muchos tutoriales de Drizzle arrancan con `create-expo-app --template blank-typescript`, pero esa plantilla no trae Expo Router y te hace empezar de cero. Tu app ya existe: se creó con `bun create expo` y su punto de entrada es `src/app/_layout.tsx`.",
		},
		{ type: "divider" },

		{ type: "subtitle", text: "Paso 1: Instalar Drizzle y Drizzle Kit" },
		{
			type: "paragraph",
			text: "Son dos paquetes con roles distintos. `drizzle-orm` es la librería que tu app usa en tiempo de ejecución; `drizzle-kit` es una herramienta de desarrollo que compara tu esquema contra la base y genera las migraciones. Kit no viaja en el bundle final.",
		},
		{
			type: "code",
			language: "bash",
			code: `bun add drizzle-orm@^0.45.4\nbun add -d drizzle-kit@^0.31.11\nbun add -d babel-plugin-inline-import`,
		},
		{
			type: "callout",
			alertType: "info",
			text: "El `^` instala la línea estable `0.45.x` y deja que los parches se actualicen solos, pero **no salta a `1.0`**. En ese salto cambió la API de relaciones (`defineRelations`) y las próximas dos conferencias no compilan. Ojo: hoy `bun add drizzle-orm` sin versión también da `0.45.4`, así que no estás usando nada viejo.",
		},

		{ type: "subtitle", text: "Paso 2: La estructura que vas a construir" },
		{
			type: "paragraph",
			text: "Antes de escribir código, mirá qué hay y qué vas a agregar. Las carpetas `src`, `assets` y `scripts` las generó Expo cuando creaste el proyecto; el resto lo creás vos en esta conferencia.",
		},
		{
			type: "code",
			language: "text",
			code: `📦 <raíz del proyecto>
 ├ 📂 src
 │  ├ 📂 app
 │  │  ├ 📜 _layout.tsx      ← acá aplicás las migraciones
 │  │  ├ 📜 index.tsx        ← acá consultás la base
 │  │  └ 📜 explore.tsx
 │  ├ 📂 components
 │  ├ 📂 constants
 │  └ 📂 hooks
 ├ 📂 db                    ← lo creás vos
 │  ├ 📜 index.ts            ← conexión SQLite + Drizzle
 │  └ 📜 schema.ts           ← definición de tablas
 ├ 📂 drizzle               ← lo genera drizzle-kit
 │  └ 📜 migrations.js
 ├ 📂 assets
 ├ 📂 scripts
 ├ 📜 app.json
 ├ 📜 babel.config.js       ← lo creás vos
 ├ 📜 drizzle.config.ts     ← lo creás vos
 ├ 📜 metro.config.js       ← lo creás vos
 ├ 📜 package.json
 └ 📜 tsconfig.json`,
		},
		{
			type: "callout",
			alertType: "tip",
			text: "`db/` y `drizzle/` viven en la raíz, fuera de `src/`. Por eso, desde `src/app/_layout.tsx` los vas a importar con `../../db`: dos niveles arriba.",
		},

		{ type: "subtitle", text: "Paso 3: Conectar Drizzle a la base de datos" },
		{
			type: "paragraph",
			text: "Crea `db/index.ts`. Lo separamos en su propio módulo porque tanto el layout como las pantallas necesitan la misma conexión, y abrir la base dos veces no tiene sentido.",
		},
		{
			type: "code",
			language: "typescript",
			code: `// db/index.ts
import * as SQLite from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';

// La conexión cruda de SQLite. La necesita Drizzle Studio.
export const expoDb = SQLite.openDatabaseSync('app.db');

// El cliente de Drizzle, que es el que usás para consultar.
export const db = drizzle(expoDb);`,
		},
		{
			type: "callout",
			alertType: "info",
			text: "Este archivo va a crecer. En la conferencia 20 le pasamos el esquema a `drizzle()` para habilitar las consultas relacionales, y activamos las claves foráneas. Por ahora, con esto alcanza.",
		},

		{ type: "subtitle", text: "Paso 4: Crear una tabla" },
		{
			type: "paragraph",
			text: "Crea `db/schema.ts` y declara tu primera tabla. El esquema es la única fuente de verdad: de acá salen los tipos de TypeScript y las migraciones SQL.",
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
			text: "Drizzle exporta `int` como alias de `integer`, así que ambos compilan. Usá `integer`: es el nombre que aparece en toda la documentación y el que vas a encontrar cuando busques ayuda.",
		},

		{ type: "subtitle", text: "Paso 5: Configurar drizzle.config.ts" },
		{
			type: "paragraph",
			text: "Crea `drizzle.config.ts` en la raíz. Es el archivo que le dice a Drizzle Kit dónde está tu esquema y dónde debe escribir las migraciones.",
		},
		{
			type: "code",
			language: "typescript",
			code: `// drizzle.config.ts
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'sqlite',
  driver: 'expo', // <-- imprescindible para Expo
  schema: './db/schema.ts',
  out: './drizzle',
});`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Si omitís `driver: 'expo'`, Drizzle Kit busca un archivo `.db` en tu máquina y falla: tu base vive en el dispositivo, no en tu disco.",
		},

		{ type: "subtitle", text: "Paso 6: Configurar Metro" },
		{
			type: "paragraph",
			text: "Metro no reconoce la extensión `.sql` por defecto. Crea `metro.config.js` en la raíz y registrala, o el bundler no va a poder leer las migraciones.",
		},
		{
			type: "code",
			language: "javascript",
			code: `// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

config.resolver.sourceExts.push('sql'); // <-- agregar esta línea

module.exports = config;`,
		},

		{ type: "subtitle", text: "Paso 7: Configurar Babel" },
		{
			type: "paragraph",
			text: "Falta que Babel convierta el contenido de esos `.sql` en strings. El archivo se llama `babel.config.js` — con extensión `.js`, no `.ts`. Si tu proyecto no lo tiene (las versiones recientes de Expo ya no lo incluyen), crealo en la raíz con el preset incluido:",
		},
		{
			type: "code",
			language: "javascript",
			code: `// babel.config.js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [['inline-import', { extensions: ['.sql'] }]], // <-- agregar
  };
};`,
		},
		{
			type: "callout",
			alertType: "warning",
			text: "Un `babel.config.ts` **se ignora en silencio**: Babel solo lee `.js`, `.cjs`, `.mjs` y `.json`. Y si creás el archivo a mano, no te olvides de `presets: ['babel-preset-expo']`, o perdés toda la configuración de Expo.",
		},

		{ type: "subtitle", text: "Paso 8: Añadir el script de generación" },
		{
			type: "paragraph",
			text: "Agregá una sola línea dentro del bloque `scripts` de tu `package.json`, **sin borrar las que ya están** (`start`, `android`, `ios`, `web`, `lint`). Notá que solo agregamos `generate`: en Expo no hacen falta `migrate` ni `studio` por línea de comandos, porque la base vive en el teléfono.",
		},
		{
			type: "code",
			language: "json",
			code: `// package.json  →  dentro de "scripts", conservá los que ya existen
"generate": "drizzle-kit generate"`,
		},

		{ type: "subtitle", text: "Paso 9: Generar la primera migración" },
		{
			type: "paragraph",
			text: "Este comando compara tu `schema.ts` con el historial y escribe un archivo SQL nuevo dentro de `drizzle/`. Los archivos generados se versionan con Git: son parte de tu app.",
		},
		{ type: "code", language: "bash", code: "bun run generate" },
		{
			type: "paragraph",
			text: "Vas a ver una carpeta nueva `drizzle/` con los `.sql` y un `migrations.js` que empaqueta todo. Ese `migrations.js` es el que vas a importar en el próximo paso.",
		},
		{
			type: "paragraph",
			text: "Abrí el `.sql` que se generó. Para la tabla del paso 4, el contenido es exactamente este:",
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
			text: "`CREATE TABLE` va **sin `IF NOT EXISTS`**, y no es un olvido: una migración es un paso de ida, no un script que se pueda repetir. El problema aparece cuando la tabla ya existe pero la migración no figura como aplicada en `__drizzle_migrations`: vuelve a correr, el `CREATE TABLE` choca y la app no arranca con `Error de migración: Failed to run query \"CREATE TABLE ...\"`. Pasa con una base que quedó de una corrida anterior, con una tabla que creaste a mano, o cuando regeneraste las migraciones. En desarrollo, la salida limpia es borrar la base y volver a arrancar; si preferís conservar los datos, agregá `IF NOT EXISTS` a mano en las **dos** sentencias (`CREATE TABLE IF NOT EXISTS` y `CREATE UNIQUE INDEX IF NOT EXISTS`). Ese parche funciona, pero `bun run generate` no lo repite: cada tabla nueva necesita el mismo retoque.",
		},

		{ type: "subtitle", text: "Paso 10: Aplicar las migraciones en src/app/_layout.tsx" },
		{
			type: "paragraph",
			text: "Acá está la diferencia más importante con los tutoriales que vas a encontrar por ahí: en Expo Router **no existe `App.tsx`**. El entry del proyecto es `expo-router/entry`, que renderiza `src/app/_layout.tsx`. Si creás un `App.tsx` en la raíz, nadie lo importa y tu código nunca se ejecuta.",
		},
		{
			type: "callout",
			alertType: "warning",
			text: "La documentación de Expo lo dice textual: el layout raíz es donde va el código de inicialización *\"que antes habría ido dentro de un `App.jsx`\"*. Migraciones, fuentes, splash screen y providers van todos acá.",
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
        <Text>Error de migración: {error.message}</Text>
      </View>
    );
  }

  if (!success) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text>Aplicando migraciones...</Text>
      </View>
    );
  }

  return <Stack />;
}`,
		},
		{
			type: "callout",
			alertType: "tip",
			text: "Fijate que el `<Stack />` solo se renderiza cuando `success` es `true`. Esa es la garantía de que ninguna pantalla consulte una tabla que todavía no existe.",
		},

		{ type: "subtitle", text: "Paso 11: Consultar desde src/app/index.tsx" },
		{
			type: "paragraph",
			text: "Ahora sí, una pantalla que usa la base. El `if` del seed importa: solo insertamos si la tabla está vacía. Borrar la tabla en cada montaje —como hacen varios ejemplos que circulan— destruye los datos del usuario cada vez que abre la app.",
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
			text: "`typeof usersTable.$inferSelect` saca el tipo de una fila directamente del esquema. Si mañana agregás una columna, este tipo se actualiza solo: no hay que escribirlo a mano.",
		},

		{ type: "subtitle", text: "Paso 12: Consultas reactivas con useLiveQuery" },
		{
			type: "paragraph",
			text: "El ejemplo anterior funciona, pero si otro componente inserta un usuario, esta lista no se entera. Drizzle trae un hook que observa los cambios de la base y vuelve a correr la consulta por vos:",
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
    return <Text>Error: {error.message}</Text>;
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
			text: "Un detalle de React Native que ya conocés: no escribas `display: 'flex'`. Todo `<View>` ya es un contenedor flex. Solo declarás `flexDirection`, `alignItems` o `gap` cuando querés cambiarlo.",
		},

		{ type: "subtitle", text: "Paso 13: Ver la base con Drizzle Studio" },
		{
			type: "paragraph",
			text: "`drizzle-kit studio` **no sirve** en Expo: la base está en el dispositivo y Kit no tiene forma de alcanzarla. Lo que sí funciona es un plugin de desarrollo de Expo que abre Studio conectado a tu app en ejecución.",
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

// ... dentro del componente RootLayout
useDrizzleStudio(expoDb);`,
		},
		{
			type: "paragraph",
			text: "Después, con `bun expo start` corriendo, presioná `Shift + M` en la terminal y elegí `expo-drizzle-studio-plugin`. Studio se abre en una pestaña del navegador apuntando a la base real del dispositivo. Web no está soportado.",
		},
		{
			type: "callout",
			alertType: "info",
			text: "Es una herramienta de desarrollo: quitá `useDrizzleStudio` y el paquete antes de publicar, o quedarán dentro del bundle de producción.",
		},

		{ type: "subtitle", text: "Paso 14: Ejecutar la app" },
		{
			type: "code",
			language: "bash",
			code: "bun expo start --clear",
		},
		{
			type: "callout",
			alertType: "warning",
			text: "El `--clear` no es opcional en este punto. Cambiaste `metro.config.js` y `babel.config.js`, y Metro guarda caché: sin limpiarla sigue usando la configuración vieja y los `.sql` no resuelven. Si algo falla después de este paso, `--clear` es lo primero que probás.",
		},

		{ type: "divider" },

		{ type: "subtitle", text: "Paso 15: Consideraciones de Desarrollo vs. Producción" },
		{
			type: "paragraph",
			text: "Es importante entender cómo manejamos la base de datos en los diferentes entornos:",
		},
		{
			type: "list",
			items: [
				{
					text: "**Desarrollo**",
					subItems: [
						"`drizzle-kit` es una dependencia de desarrollo (`-d`), no se incluye en la app final.",
						"Usamos `bun run generate` cada vez que cambiamos el esquema; los archivos de `drizzle/` se versionan en Git.",
						"Las migraciones se aplican en tiempo de ejecución al abrir la app, desde `src/app/_layout.tsx`.",
						"Drizzle Studio se abre con `Shift + M` y el plugin `expo-drizzle-studio-plugin`, no con `drizzle-kit studio`.",
					],
				},
				{
					text: "**Producción**",
					subItems: [
						"`drizzle-orm` es una dependencia de producción: sin ella la app no funciona.",
						"Las migraciones se aplican solas la primera vez que el usuario abre la app o después de una actualización.",
						"Quitá el plugin de Drizzle Studio y `useDrizzleStudio` del build final.",
						"Si la base guarda datos sensibles, necesita encriptación: `expo-sqlite` soporta SQLCipher con su config plugin, y eso exige build propio (lo vimos en la conferencia 17).",
					],
				},
			],
		},
	],
};
