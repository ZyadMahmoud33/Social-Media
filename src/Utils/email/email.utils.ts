import { Transporter , createTransport} from "nodemailer";
import Mail from "nodemailer/lib/mailer/index.js";
import { USER_EMAIL, USER_PASSWORD } from "../../Config/config.service.js";
import SMTPTransport from "nodemailer/lib/smtp-transport/index.js";
import { BadRequestException } from "../response/error.response.js";

export const sendEmail = async (data: Mail.Options): Promise<any> => {

  if(!data.html && !data.attachments && !data.text) {
    throw new BadRequestException("Email must have html, attachments or text");
  }

  const transporter: Transporter<
  SMTPTransport.SentMessageInfo,
  SMTPTransport.Options
  > = createTransport({
   service: "gmail",
   auth: {
     user: USER_EMAIL as string,
     pass: USER_PASSWORD as string,
   },
  });

  const info = await transporter.sendMail({
    ...data,
    from: `"HUE Media" <${USER_EMAIL as string}>`
  });
  console.log(info.messageId);

  return info;

}