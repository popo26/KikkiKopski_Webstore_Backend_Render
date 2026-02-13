import dotenv from "dotenv";
import * as config from "../config.js";
import jwt from "jsonwebtoken";
import { emailTemplate } from "../helpers/email.js";
import { hashPassword, comparePassword } from "../helpers/auth.js";
import User from "../models/user.js";
import { nanoid } from "nanoid";
import validator from "email-validator";
import { decryptText } from "../helpers/asmcrypto.js";

dotenv.config();

const tokenAndUserReponse = (req, res, user) => {
  // const token = jwt.sign({ _id: user._id }, config.JWT_SECRET, {
  const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });

  // const refreshToken = jwt.sign({ _id: user._id }, config.JWT_SECRET, {
  const refreshToken = jwt.sign({ _id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  //4 Send the response
  user.password = undefined;
  user.resetCode = undefined;

  return res.json({
    token,
    refreshToken,
    user,
  });
};

export const welcome = (req, res) => {
  res.json({
    data: "hello from nodejs api from routes",
  });
};

export const preRegister = async (req, res) => {
  // create jwt with email and password then email as clickable link
  // only when user click on that email link, registration completes
  try {
    const secretKey = process.env.ASMCRYPTO_SECRET_KEY;

    const { email, password, himitsu } = req.body;
    // console.log("Inside =>", req.body)

    // console.log("Received encryptedText:", himitsu);

    const decryptedText = decryptText(himitsu, secretKey);

    // console.log("Decrypted Text:", decryptedText);
    // console.log("Env himitsu - 0", process.env.HIMITSU);

    //validation

    if (!validator.validate(email)) {
      return res.json({ error: "A valid email is required" });
    }
    if (!password) {
      return res.json({ error: "Password is required" });
    }
    if (password && password?.length < 6) {
      return res.json({ error: "Password should be at least 6 characters" });
    }
    // if (himitsu != config.HIMITSU) {
    // if (himitsu != process.env.HIMITSU) {
    if (decryptedText != process.env.HIMITSU) {
      // console.log("Decrypted", decryptedText);
      // console.log("Env himitsu -1", process.env.HIMITSU);

      return res.json({ error: "Wrong Himitsu! Totally not acceptable." });
    }

    const user = await User.findOne({ email });
    if (user) {
      return res.json({ error: "Email is taken" });
    }

    // const token = jwt.sign({ email, password }, config.JWT_SECRET, {
    const token = jwt.sign({ email, password }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    config.AWSSES.sendEmail(
      // process.env.AWSSES.sendEmail(

      emailTemplate(
        email,
        `
      <p>Please click the link below to activate your account.</p>
      // <a href="${config.CLIENT_URL}/auth/account-activate/${token}">Activate my account</a>
      <a href="${process.env.CLIENT_URL}/auth/account-activate/${token}">Activate my account</a>

      `,
        // config.REPLY_TO,
        process.env.REPLY_TO,

        "Activate your account"
      ),

      (err, data) => {
        if (err) {
          console.log(err);
          return res.json({ ok: false });
        } else {
          return res.json({ ok: true });
        }
      }
    );
  } catch (err) {
    console.log(err);
    return res.json({ error: "something went wrong. Try again" });
  }
};

export const register = async (req, res) => {
  try {
    // const { email, password } = jwt.verify(req.body.token, config.JWT_SECRET);
    const { email, password } = jwt.verify(
      req.body.token,
      process.env.JWT_SECRET
    );

    //In case user click the same link multiple times
    const userExist = await User.findOne({ email });
    if (userExist) {
      return res.json({ error: "Email is taken" });
    }

    const hashedPassword = await hashPassword(password);

    const user = await new User({
      username: nanoid(20),
      email,
      password: hashedPassword,
    }).save();

    tokenAndUserReponse(req, res, user);
  } catch (err) {
    console.log(err);
    return res.json({ error: "Something went wrong. Try again." });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    //1 Find user by email
    const user = await User.findOne({ email });

    if (!user) {
      return res.json({ error: "No user found. Please register." });
    }

    //2 Compare password
    const match = await comparePassword(password, user.password);
    if (!match) {
      return res.json({ error: "Wrong password" });
    }
    //3 Create jwt tokens

    tokenAndUserReponse(req, res, user);
  } catch (err) {
    console.log(err);
    return res.json({ error: "Something went wrong. Try again." });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ error: "Could not find user with that email" });
    } else {
      const resetCode = nanoid();
      user.resetCode = resetCode;
      user.save();
      // const token = jwt.sign({ resetCode }, config.JWT_SECRET, {
      const token = jwt.sign({ resetCode }, process.env.JWT_SECRET, {
        expiresIn: "1h",
      });

      config.AWSSES.sendEmail(
        // process.env.AWSSES.sendEmail(

        emailTemplate(
          email,
          `
          <p>Please click the link below to access your account.</p>
          // <a href="${config.CLIENT_URL}/auth/access-account/${token}">Access my account</a>
          <a href="${process.env.CLIENT_URL}/auth/access-account/${token}">Access my account</a>

      `,
          // config.REPLY_TO,
          process.env.REPLY_TO,

          "Access your account"
        ),
        (err, data) => {
          if (err) {
            console.log(err);
            return res.json({ ok: false });
          } else {
            return res.json({ ok: true });
          }
        }
      );
    }
  } catch (err) {
    console.log(err);
    return res.json({ error: "Something went wrong. Try again." });
  }
};

export const accessAccount = async (req, res) => {
  try {
    // const { resetCode } = jwt.verify(req.body.resetCode, config.JWT_SECRET);
    const { resetCode } = jwt.verify(
      req.body.resetCode,
      process.env.JWT_SECRET
    );

    const user = await User.findOneAndUpdate({ resetCode }, { resetCode: "" });

    tokenAndUserReponse(req, res, user);
  } catch (err) {
    console.log(err);
    return res.json({ error: "Something went wrong. Try again." });
  }
};

export const refreshToken = async (req, res) => {
  try {
    // const { _id } = jwt.verify(req.headers.refresh_token, config.JWT_SECRET);
    const { _id } = jwt.verify(
      req.headers.refresh_token,
      process.env.JWT_SECRET
    );

    const user = await User.findById(_id);

    tokenAndUserReponse(req, res, user);
  } catch (err) {
    console.log(err);
    return res.status(403).json({ error: "Refresh token failed." });
  }
};

export const currentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.password = undefined;
    user.resetCode = undefined;
    res.json(user);
  } catch (err) {
    console.log(err);
    return res.status(403).json({ error: "Unauthorised" });
  }
};

//might not need later OR need requiredSignin for my case
export const publicProfile = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username });
    user.password = undefined;
    user.resetCode = undefined;
    res.json(user);
  } catch (err) {
    console.log(err);
    return res.json({ error: "User not found" });
  }
};

export const updatePassword = async (req, res) => {
  try {
    const { password } = req.body;
    if (!password) {
      return res.json({ error: "Password is required" });
    }
    if (password && password?.length < 6) {
      return res.json({ error: "Password should be minimum 6 characters" });
    }

    const user = await User.findByIdAndUpdate(req.user._id, {
      password: await hashPassword(password),
    });

    res.json({ ok: true });
  } catch (err) {
    console.log(err);
    return res.status(403).json({ error: "Unauthorised" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.user._id, req.body, {
      new: true,
    });
    user.password = undefined;
    user.resetCode = undefined;
    res.json(user);
  } catch (err) {
    console.log(err);

    if (err.codeName === "DuplicateKey") {
      return res.json({ error: "Username or email is already taken" });
    } else {
      return res.status(403).json({ error: "Unauthorised" });
    }
  }
};
