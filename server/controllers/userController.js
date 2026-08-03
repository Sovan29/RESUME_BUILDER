import User from "../models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Resume from "../models/Resume.js";

/* =========================
   Generate JWT Token
========================= */
const generateToken = (userId) => {
    return jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};


/* =========================
   Register User
   POST: /api/user/register
========================= */
export const registerUser = async (req, res) => {
    try {
        let { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Missing required fields"
            });
        }

        email = email.toLowerCase();

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters"
            });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword
        });

        const token = generateToken(newUser._id);

        const userResponse = {
            _id: newUser._id,
            name: newUser.name,
            email: newUser.email
        };

        return res.status(201).json({
            message: "User created successfully",
            token,
            user: userResponse
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: error.message
        });
    }
};

/* =========================
   Login User
   POST: /api/user/login
========================= */
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check fields
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        // Generate token
        const token = generateToken(user._id);

        // Remove password
        user.password = undefined;

        return res.status(200).json({
            message: "Login successful",
            token,
            user
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


/* =========================
   Get User By ID (Protected)
   GET: /api/user/data
========================= */
export const getUserById = async (req, res) => {
    try {
        const userId = req.userId; // comes from auth middleware

        const user = await User.findById(userId).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            user
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

//controller for getting user resumes
//get : /api/user/resumes

export const getUserResumes = async(req,res)=>{
    try{
   const userId =req.userId;

   //return user resumes
   const resumes = await Resume.find({userId})
   return res.status(200).json({resumes})
    }catch(error){
        return res.status(500).json({ message: error.message })
    }
}
