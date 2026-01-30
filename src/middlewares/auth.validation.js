import bcrypt from "bcryptjs";
import User from "../models/user.models.js";


export const isValidEmail = (email) => typeof email === "string" && email.includes("@");

export const validateSignup = async (req, res, next) => {
    try {
        const { name, email, password, verificationCode } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters long" });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({ message: "Invalid email address" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: "User already exists with this email" });
        }

        const salt = bcrypt.genSaltSync(10);
        req.body.passwordHash = bcrypt.hashSync(password, salt);

        next();
    } catch (error) {
        next(error);
    }
};

export const validateLogin = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({ message: "Invalid email address" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        req.user = user;
        next();
    } catch (error) {
        next(error);
    }
};
