import User from '../models/user.models.js';
import jwt from "jsonwebtoken";


const signToken = (user) => jwt.sign(
    {
        userId: user.userId,
        email: user.email,
        id: user._id,
    },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
);

export const loginUser = (req, res) => {
    const { user } = req;

    const token = signToken(user);

    res.status(200).json({
        message: "Login successful",
        token,
        user: {
            userId: user.userId,
            name: user.name,
            email: user.email,
        },
    });
};

export const signupUser = async (req, res) => {
    try{
        const { name, email, passwordHash} = req.body;
        
        if (!name || !email || !passwordHash) {
            return res.status(400).json({ message: "Missing required fields" });
        }
        
        const newUser = await User.create({ name, email, password: passwordHash });
        
        if (!newUser) {
            return res.status(500).json({ message: "Failed to create user" });
        }
        
        const token = signToken(newUser);
        
        res.status(201).json({
            message: "User registered successfully",
            token,
            user: {
                userId: newUser.userId || newUser._id,
                name: newUser.name,
                email: newUser.email,
            },
        });
    } catch (error) {
        res.status(500).json({ message: "Error registering user", error: error.message });
    }
};