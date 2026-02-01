import mongoose from "mongoose";

const profileSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },
    firstName: {
        type: String,
        required: true,
        trim: true
    },
    lastName: {
        type: String,
        required: true,
        trim: true
    },
    gender: {
        type: String,
        enum: ["Male", "Female", "Other"]
    },
    role: {
        type: String,
        enum: ["Admin", "Student", "Parent"],
        default: "Student"
    },
    phoneNumber: {
        type: String,
        required: true,
        trim: true
    },
    age: {
        type: Number,
        required: true,
        min: 1,
        max: 150
    },
    education: {
        type: String,
        required: function () {
            return this.role === "Student";
        },
        trim: true
    },
    bio: {
        type: String,
        maxlength: 500,
        trim: true
    },
    profilePicture: {
        type: String,
        default: null
    },
}, { timestamps: true });

// Index for faster queries
profileSchema.index({ userId: 1 });

export const Profile = mongoose.model("Profile", profileSchema);