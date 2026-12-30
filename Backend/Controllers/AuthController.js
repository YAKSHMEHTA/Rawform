import { Timestamp } from "mongodb";
import Usermodel from "../Schema/Schema.js"
import {createAccessToken,createRefreshToken} from "../Utils/SecretToken.js"
import bcrypt from 'bcryptjs'

export const Signup = async(req,res,next)=>{
    try{
        const {name,email,password} = req.body;
        if(name === null && email === null && password === null ) return;
        const existingUser = await Usermodel.findOne({email});
        if(existingUser){
            return res.json({msg:"user already exist"});
        }
        const hashedpassword = await bcrypt.hash(password,10)
        const user = await Usermodel.create({
            name,email,password:hashedpassword,Timestamp:true
        })

        return  res.json({msg:"user created"});;
    }catch(e){
        console.log("error :", e)
    }   
}

export const Login = async(req,res) =>{

    const {email,password} = req.body
    if(!email || !password){
        return res.status(400).json({ msg: "Email and password are required" });
    }

    const isUser = await Usermodel.findOne({email});

    if(!isUser){
        return res.status(401).json({ msg: "Invalid email or password" });
    }
    console.log(isUser);
    const match = await bcrypt.compare(password,isUser.password);

    if(!match){
        return res.status(401).json({ msg: "Invalid email or password" });
    }

    const accessToken = createAccessToken(isUser.id);
    const refreshToken = createRefreshToken(isUser.id);
    isUser.refreshtoken = refreshToken;
    console.log("access token : ",accessToken)
    console.log("logged in")
    res.cookie("token",accessToken,{
        secure: true,
        httpOnly: true,
        sameSite: "none",
    })
    res.cookie("refreshtoken",refreshToken,{
        secure:true,
        httpOnly: true,
        sameSite:"none",
    })
    await isUser.save();
    return res.status(200).json({ msg: "logged in" });
}