import { EventEmitter } from "node:events";
import Mail from "nodemailer/lib/mailer";
import { templatey } from "../email/generateHtml";
import { sendEmail } from "../email/email.utils";

export const emailEvents = new EventEmitter();

interface IEmail extends Mail.Options {
  otp: string;
  username: string;
}

emailEvents.on("confirmEmail", async (data: IEmail) => {
  try {
    data.subject = "Confirm Your Email";
    data.html = templatey(data.otp, data.username);
    await sendEmail(data);
  } catch (error) {
    console.error("Fall To Send Email:", error);
  }
});
