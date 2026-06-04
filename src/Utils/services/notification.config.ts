import admin from "firebase-admin";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";

const serviceAccount = JSON.parse(
  readFileSync(resolve("./src/Config/socialapp-349e3-firebase-adminsdk-fbsvc-183424c0c3.json"), "utf-8"),
);

const firebaseApp = admin.apps.length > 0 ? admin.app() : admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

export default firebaseApp;

