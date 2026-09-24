import { NextRequest } from "next/server";
import * as jose from "jose";

export async function GET(request: NextRequest) {

    const loginToken = request.cookies.get("login-token")?.value

    const secretText = process.env.JOSE_SECRET_KEY

    const secret = new TextEncoder().encode(secretText)

     try{
    
                const user = await jose.jwtVerify (
                loginToken||"",
                secret
            )
    
            return user.payload
    
            }catch{
                return null
            }   

}