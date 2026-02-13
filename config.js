import SES from "aws-sdk/clients/ses.js";
import S3 from "aws-sdk/clients/s3.js";
import dotenv from "dotenv";

dotenv.config();

const awsConfig = {
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: "ap-southeast-2",
  apiVersion: "2010-12-01",
};

//using
export const AWSSES = new SES(awsConfig);
export const AWSS3 = new S3(awsConfig);
