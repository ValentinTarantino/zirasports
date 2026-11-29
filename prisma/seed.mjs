import bcrypt from "bcryptjs";
import { PrismaClient, UserRole } from "@prisma/client";

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DIRECT_URL,
    },
  },
});

function parseCommaSeparated(value) {
  if (!value) return [];
  return value.split(",").map(v => v.trim()).filter(v => v.length > 0);
}

const emails = parseCommaSeparated(process.env.SUPER_ADMIN_EMAILS);
const passwords = parseCommaSeparated(process.env.SUPER_ADMIN_PASSWORDS);
const names = parseCommaSeparated(process.env.SUPER_ADMIN_NAMES);

if (emails.length === 0 || passwords.length === 0) {
  throw new Error("Faltan SUPER_ADMIN_EMAILS o SUPER_ADMIN_PASSWORDS en .env");
}

if (emails.length !== passwords.length) {
  throw new Error("SUPER_ADMIN_EMAILS y SUPER_ADMIN_PASSWORDS deben tener la misma cantidad de elementos");
}

for (let i = 0; i < emails.length; i++) {
  const email = emails[i].toLowerCase();
  const password = passwords[i];
  const name = names[i] ?? `Admin ${i + 1}`;

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.upsert({
    where: { email },
    update: { name, passwordHash, role: UserRole.SUPER_ADMIN, isActive: true },
    create: { email, name, passwordHash, role: UserRole.SUPER_ADMIN, adminProfile: { create: {} } },
  });

  console.log(`SUPER_ADMIN configurado: ${user.email}`);
}

// Seed teams for Liga Argentina
const teams = [
  // Primera A
  { name: "Boca Juniors", slug: "boca-juniors", espnId: 5, liga: "Argentina", division: "Primera A" },
  { name: "River Plate", slug: "river-plate", espnId: 16, liga: "Argentina", division: "Primera A" },
  { name: "Racing Club", slug: "racing-club", espnId: 15, liga: "Argentina", division: "Primera A" },
  { name: "Independiente", slug: "independiente", espnId: 11, liga: "Argentina", division: "Primera A" },
  { name: "San Lorenzo", slug: "san-lorenzo", espnId: 18, liga: "Argentina", division: "Primera A" },
  { name: "Huracán", slug: "huracan", espnId: 10, liga: "Argentina", division: "Primera A" },
  { name: "Gimnasia LP", slug: "gimnasia-lp", espnId: 9, liga: "Argentina", division: "Primera A" },
  { name: "Rosario Central", slug: "rosario-central", espnId: 17, liga: "Argentina", division: "Primera A" },
  { name: "Newell's Old Boys", slug: "newells-old-boys", espnId: 14, liga: "Argentina", division: "Primera A" },
  { name: "Banfield", slug: "banfield", espnId: 235, liga: "Argentina", division: "Primera A" },
  { name: "Lanús", slug: "lanus", espnId: 12, liga: "Argentina", division: "Primera A" },
  { name: "Ferro", slug: "ferro", espnId: 9743, liga: "Argentina", division: "Primera A" },
  { name: "Platense", slug: "platense", espnId: 7764, liga: "Argentina", division: "Primera A" },
  { name: "Belgrano", slug: "belgrano", espnId: 13, liga: "Argentina", division: "Primera A" },
  { name: "Talleres", slug: "talleres", espnId: null, liga: "Argentina", division: "Primera A" },
  { name: "Defensores de Belgrano", slug: "defensores-de-belgrano", espnId: null, liga: "Argentina", division: "Primera A" },
  { name: "SAT", slug: "sat", espnId: null, liga: "Argentina", division: "Primera A" },
  { name: "UAI Urquiza", slug: "uai-urquiza", espnId: null, liga: "Argentina", division: "Primera A" },
  { name: "Unión", slug: "union", espnId: 20, liga: "Argentina", division: "Primera A" },
  { name: "Aldosivi", slug: "aldosivi", espnId: 19, liga: "Argentina", division: "Primera A" },
  { name: "Sarmiento", slug: "sarmiento", espnId: null, liga: "Argentina", division: "Primera A" },
  { name: "Vélez", slug: "velez", espnId: 7, liga: "Argentina", division: "Primera A" },
  { name: "Estrella", slug: "estrella", espnId: null, liga: "Argentina", division: "Primera A" },
  // Primera B
  { name: "Argentino de Quilmes", slug: "argentino-de-quilmes", espnId: 2741, liga: "Argentina", division: "Primera B" },
  { name: "Camioneros", slug: "camioneros", espnId: null, liga: "Argentina", division: "Primera B" },
  { name: "Deportivo Español", slug: "deportivo-espanol", espnId: null, liga: "Argentina", division: "Primera B" },
  { name: "Morón", slug: "moron", espnId: 10154, liga: "Argentina", division: "Primera B" },
  { name: "Villa San Carlos", slug: "villa-san-carlos", espnId: null, liga: "Argentina", division: "Primera B" },
];

for (const team of teams) {
  await prisma.team.upsert({
    where: { slug: team.slug },
    update: team,
    create: team,
  });
  console.log(`Equipo creado/actualizado: ${team.name}`);
}

await prisma.$disconnect();