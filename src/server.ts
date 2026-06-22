//architectural pattern: MVC,Dependency Injection, For FRONT END => MVP
//bu bechendnign suyasi va undagi malumotlar oqimini tartibga soladigan vosita hisoblanadi; butun bir skeletdir
//MVC (Model-View-Controller)
//design pattern: MiddleWare, Decorator
// malum bir bolaklar strukturasini yechishda xizmat qiladi : masalaan faqat qolning suyagi

import dotenv from "dotenv";
dotenv.config({
  path: process.env.NODE_ENV === "production" ? ".env.production" : ".env",
});
import mongoose from "mongoose";
import app from "./app";

mongoose
  .connect(process.env.MONGO_URL as string, {})
  .then((data) => {
    console.log("Mongodb connection succeed");
    const PORT = process.env.PORT ?? 3005;
    app.listen(PORT, function () {
      console.info(`The server is running succesfully on port ${PORT}`);
      console.info(`Admin project on http://localhost:${PORT}/admin \n`);
    });
  })
  .catch((err) => console.log("error on connection mongodb", err));
