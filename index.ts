import Server from "./classes/server";
import router from "./routes/routes";
import bodyParser from "body-parser";
import cors from 'cors';

const server = Server.instance;

//body parser
server.app.use(bodyParser.urlencoded({ extended: true }));
server.app.use(bodyParser.json());
//cors
server.app.use(cors({
    origin: true,
    credentials:true
}))
//Rutas
server.app.use("/", router);
server.start((listeningPort) => {
  console.log(`SERVIDOR CORRIENDO EN EL PUERTO ${listeningPort}`);
});
