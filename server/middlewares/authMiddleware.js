import jwt from "jsonwebtoken";

const protect = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "unauthorized" });
    }

    try {
        const token = authHeader.split(" ")[1]; // ✅ FIX HERE

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.userId = decoded.userId;

        next();
    } catch (error) {
        return res.status(401).json({ message: "unauthorized" });
    }
};

export default protect;