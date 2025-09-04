import "dotenv/config";
import { PrismaClient } from "./generated/prisma/client";

const prisma = new PrismaClient();
export * from "./generated/prisma/client";
export default prisma;
