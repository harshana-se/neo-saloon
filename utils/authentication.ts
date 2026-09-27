import { NextRequest } from "next/server";
import * as jose from "jose";
import { RequestUserType } from "@/types/requestUser";

// This function retrieves the user from the request by verifying the JWT token stored in the cookies
export async function getUser(request : NextRequest): Promise<RequestUserType | null> {

    const loginToken = request.cookies.get("login-token")?.value
    
        const secretText = process.env.JOSE_SECRET_KEY;

        const secret = new TextEncoder().encode(secretText)

        try{

            const tokenData = await jose.jwtVerify (
            loginToken||"",
            secret
        )

        // Cast the payload to the RequestUserType interface
        const user: RequestUserType = tokenData.payload as unknown as RequestUserType

        return user

        }catch{
            return null
        }            
}

// This function checks if the user has the required privilege to access a resource
export async function isPrivileged(request : NextRequest, privilege : string){
    const user: RequestUserType | null = await getUser(request)

    if(user == null){
        return false
    }

    if(user.privileges.includes(privilege)){
        return true
    }
    else{
        return false
    }
}