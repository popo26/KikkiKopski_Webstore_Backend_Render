import dotenv from 'dotenv';
import * as config from "../config.js";
import { nanoid } from "nanoid";
import slugify from "slugify";
import Project from "../models/project.js";
import User from "../models/user.js";
import { emailTemplate } from "../helpers/email.js";

dotenv.config();

export const uploadImage = async (req, res) => {
  try {
    const { image } = req.body;
    const base64Image = new Buffer.from(
      image.replace(/^data:image\/\w+;base64,/, ""),
      "base64"
    );

    const type = image.split(";")[0].split("/")[1];

    //image params
    const params = {
      // Bucket: config.AWSS3_BUCKET_NAME,
      Bucket: process.env.AWSS3_BUCKET_NAME,

      Key: `${nanoid()}.${type}`,
      Body: base64Image,
      ACL: "public-read",
      ContentEncoding: "base64",
      ContentType: `image/${type}`,
    };

    config.AWSS3.upload(params, (err, data) => {
      // process.env.AWSS3.upload(params, (err, data) => {

      if (err) {
        console.log(err);
        res.sendStatus(400);
      } else {
        res.send(data);
      }
    });
  } catch (err) {
    console.log(err);
    res.json({ error: "Upload failed. Try again." });
  }
};

export const removeImage = (req, res) => {
  try {
    const { Key, Bucket } = req.body;
    config.AWSS3.deleteObject({ Bucket, Key }, (err, data) => {
      // process.env.AWSS3.deleteObject({ Bucket, Key }, (err, data) => {

      if (err) {
        console.log(err);
        res.sendStatus(400);
      } else {
        res.send({ ok: true });
      }
    });
  } catch (err) {
    console.log(err);
  }
};

export const create = async (req, res) => {
  try {
    const {
      photos,
      description,
      title,
      price,
      materials,
      type,
      testimonial_name,
      testimonial_role,
      testimonial_company,
      testimonial_description,
    } = req.body;

    if (!photos?.length) {
      return res.json({ error: "Photos are required" });
    }
    if (!materials) {
      return res.json({ error: "Materials are required" });
    }
    if (!type) {
      return res.json({ error: "What size is this project?" });
    }
    if (!description) {
      return res.json({ error: "Description is required" });
    }
    if (!title) {
      return res.json({ error: "Title is required" });
    }

    const project = await new Project({
      ...req.body,
      postedBy: req.user._id,
      slug: slugify(`${type}-${title}-${nanoid(6)}`),
    }).save();

    res.json({
      project,
    });
  } catch (err) {
    res.json({ error: "Something went wrong. Try again." });
    console.log(err);
  }
};

export const projects = async (req, res) => {
  try {
    const Earrings = await Project.find({ type: "EARRINGS" })
      .select("-photo.Key -photo.key -photo.ETag")
      .sort({ createdAt: -1 });
      // .limit(12);

    const Others = await Project.find({ type: "RINGS & OTHERS" })
      .select("-photo.Key -photo.key -photo.ETag")
      .sort({ createdAt: -1 })
      // .limit(12);

    const CustomWorks = await Project.find({ type: "CUSTOM WORK" })
      .select("-photo.Key -photo.key -photo.ETag")
      .sort({ createdAt: -1 })
      // .limit(12);

      console.log('Earrings:', Earrings.length);

    res.json({ Earrings, Others, CustomWorks });
  } catch (err) {
    console.log(err);
  }
};

export const read = async (req, res) => {
  try {
    const project = await Project.findOne({ slug: req.params.slug }).populate(
      "title photos.Location"
    );
    res.json({ project });
  } catch (err) {
    console.log(err);
  }
};

export const userProjects = async (req, res) => {
  try {
    const perPage = 4;
    const page = req.params.page ? req.params.page : 1;
    const total = await Project.find({ postedBy: req.user._id });
    const projects = await Project.find({ postedBy: req.user._id })
      // .select("-photos.Key -photos.key -photos.ETag -photos.Bucket -location")  ---works even if thsi line is left
      .populate("postedBy", "name email username")
      .skip((page - 1) * perPage)
      .limit(perPage)
      .sort({ createdAt: -1 });

    res.json({ projects, total: total.length });
  } catch (err) {
    console.log(err);
  }
};

export const update = async (req, res) => {
  try {
    //desctructure MUST items
    const { photos, title, price, type, materials, description } = req.body;
    const project = await Project.findById(req.params._id);
    const owner = req.user._id == project?.postedBy;

    if (!owner) {
      return res.json({ error: "Permission denied" });
    } else {
      //validation
      if (!photos.length) {
        return res.json({ error: "Photos are required" });
      }
      if (!materials) {
        return res.json({ error: "Materials are required" });
      }
      if (!type) {
        return res.json({ error: "Is this project small, medium, or large?" });
      }
      if (!title) {
        return res.json({ error: "Title is required" });
      }
      if (!description) {
        return res.json({ error: "Description is required" });
      }

      await project.updateOne({
        ...req.body,
        slug: project.slug,
      });

      res.json({ ok: true });
    }
  } catch (err) {
    console.log(err);
  }
};

export const removeProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params._id);
    const owner = req.user._id == project?.postedBy;

    if (!owner) {
      return res.json({ error: "Permission denied" });
    } else {
      await project.deleteOne();
      res.json({ ok: true });
    }
  } catch (err) {
    console.log(err);
  }
};

export const contact = async (req, res) => {
  try {
    const { name, email, message, projectLink } = req.body;

    //validation to add here!
    config.AWSSES.sendEmail(
      // process.env.AWSSES.sendEmail(

      emailTemplate(
        // config.EMAIL_TO,
        process.env.EMAIL_TO,

        `
      <p>You have received a new enquiry.</p>
      <h4>Customer details</h4>
      <p>Item: ${projectLink}</p>
      <p>Name: ${name}</p>
      <p>Email: ${email}</p>
      <p>Message: ${message}</p>
      `,
        email,
        "New enquiry received"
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
  }
};

export const contactItem = async (req, res) => {
  try {
    const project = await Project.findOne({ slug: req.params.slug }).populate(
      "title price slug"
    );
    res.json({ project });
  } catch (err) {
    console.log(err);
  }
};
