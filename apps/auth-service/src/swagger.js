import swaggerAutogen from "swagger-autogen";
const docs = {
  info: {
    title: "Auth Service",
    description: "Auth Service API Documentation",
    version: "1.0.0",
  },
  host: "localhost:6001",
  schemas: ["http"],
};

const outfile = "./swagger-output.json";
const endpointsFiles = ["./routes/auth.ts"];

swaggerAutogen()(outfile, endpointsFiles, docs);
