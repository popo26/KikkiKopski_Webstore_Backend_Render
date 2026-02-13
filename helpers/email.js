import dotenv from 'dotenv';
import * as config from "../config.js";

dotenv.config();

const style = `
background:#eee;
padding: 20px;
border-radius: 20px;
`;

export const emailTemplate = (email, content, replyTo, subject) => {
  return {
    // Source: config.EMAIL_FROM,
    Source: process.env.EMAIL_FROM,

    Destination: {
      ToAddresses: [email],
    }, //Just testnig purpose
    Message: {
      Body: {
        Html: {
          Charset: "UTF-8",
          Data: `
              <html>
              <div style="${style}">
                    <h1>Welcome to Kikki Kopski Webstore</h1>
                    ${content}
                    <p>&copy; ${new Date().getFullYear()}</p>
                    </div>
                    </html>
                    `,
        },
      },
      Subject: {
        Charset: "UTF-8",
        Data: subject,
      },
    },
  };
};
