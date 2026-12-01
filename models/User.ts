/**
 * Mongoose User model.
 *
 * Guards against re-compilation during Next.js hot-reloads with the
 * standard `mongoose.models.User || mongoose.model(...)` pattern.
 *
 * Only the hashed password is stored — never the plaintext.
 */

import mongoose, { Document, Schema } from "mongoose";
import type {
  ProfileAchievement,
  ProfileProject,
  ProfileSocialLinks,
} from "@/types";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  campus?: string | null;
  branch?: string | null;
  year?: number | null;
  usn?: string | null;
  collegeIdentifier?: string | null;
  admissionYear?: number | null;
  branchCode?: string | null;
  studentNumber?: string | null;
  verifiedBranchCode?: string | null;
  profileImageUrl?: string;
  skills?: string[];
  interests?: string[];
  bio?: string;
  socialLinks?: ProfileSocialLinks;
  projects?: ProfileProject[];
  achievements?: ProfileAchievement[];
  createdAt: Date;
  updatedAt: Date;
}

const SocialLinksSchema = new Schema<ProfileSocialLinks>(
  {
    github: { type: String, trim: true, default: "" },
    linkedin: { type: String, trim: true, default: "" },
    portfolio: { type: String, trim: true, default: "" },
    instagram: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const ProjectSchema = new Schema<ProfileProject>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    technologies: { type: [String], default: [] },
    githubUrl: { type: String, trim: true, default: "" },
    liveUrl: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const AchievementSchema = new Schema<ProfileAchievement>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, required: true, trim: true, maxlength: 50 },
    description: { type: String, trim: true, maxlength: 500, default: "" },
    date: { type: String, trim: true, maxlength: 30, default: "" },
  },
  { _id: false }
);

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Name is required."],
      trim: true,
      minlength: [2, "Name must be at least 2 characters."],
      maxlength: [100, "Name must be at most 100 characters."],
    },

    email: {
      type: String,
      required: [true, "Email is required."],
      unique: true,
      lowercase: true, // Normalise on save
      trim: true,
    },

    passwordHash: {
      type: String,
      required: [true, "Password hash is required."],
      // Never select passwordHash by default
      select: false,
    },

    campus: {
      type: String,
      trim: true,
      default: null,
    },

    branch: {
      type: String,
      trim: true,
      default: null,
    },

    year: {
      type: Number,
      min: 1,
      max: 4,
      default: null,
    },

    usn: {
      type: String,
      trim: true,
      uppercase: true,
      default: null,
    },

    collegeIdentifier: {
      type: String,
      trim: true,
      uppercase: true,
      default: null,
    },

    admissionYear: {
      type: Number,
      min: 2000,
      max: 2099,
      default: null,
    },

    branchCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: null,
    },

    studentNumber: {
      type: String,
      trim: true,
      default: null,
    },

    verifiedBranchCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: null,
    },

    profileImageUrl: {
      type: String,
      trim: true,
      maxlength: 2048,
      default: "",
    },

    skills: {
      type: [String],
      default: [],
    },

    interests: {
      type: [String],
      default: [],
    },

    bio: {
      type: String,
      trim: true,
      maxlength: [500, "Bio must be at most 500 characters."],
      default: "",
    },

    socialLinks: {
      type: SocialLinksSchema,
      default: () => ({}),
    },

    projects: {
      type: [ProjectSchema],
      default: [],
    },

    achievements: {
      type: [AchievementSchema],
      default: [],
    },
  },
  {
    timestamps: true, // Adds createdAt + updatedAt automatically
  }
);

// Compound index — email already has a unique index from `unique: true`,
// but making it explicit improves clarity and ensures MongoDB creates it.
UserSchema.index({ email: 1 });

// Optional profile filter index for student discovery/recommendations.
UserSchema.index({ campus: 1, branch: 1, year: 1 });

/**
 * Exported User model.
 * The singleton guard prevents Mongoose from re-registering the model
 * during hot-reloads in Next.js development mode.
 */
const User = (mongoose.models.User as mongoose.Model<IUser>) || mongoose.model<IUser>("User", UserSchema);

export default User;
