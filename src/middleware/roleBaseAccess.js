import User from "../models/User.js";

const checkRole = (allowRole)=>{
    return async (req, res, next)=>{
        let user = await User.findById(req.userId)
        
        if(!allowRole.includes(user.role)){
            return res.status(403).json({ message: "Access denied", role: user.role });
        }
        next()
        
    }
}

export {checkRole};